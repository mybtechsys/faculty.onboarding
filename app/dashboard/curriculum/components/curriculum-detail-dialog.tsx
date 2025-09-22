"use client";

import { useState, useEffect } from "react";
import { Loader2, BookOpen, Clock, Calendar, Layers } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { CurriculumData } from "../data/schema";
import type { CourseData } from "../../courses/data/schema";
import { useCurriculumCourses } from "../hooks/use-curriculum";
import {
  YearLevelLabels,
  SemesterLabels,
  getEnumLabel,
} from "@/lib/constants/enums";

interface CurriculumDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  curriculum: CurriculumData | null;
}

interface GroupedCourses {
  [yearLevel: string]: {
    [semester: string]: CourseData[];
  };
}

export function CurriculumDetailDialog({
  open,
  onOpenChange,
  curriculum,
}: CurriculumDetailDialogProps) {
  const { data: courses, isLoading } = useCurriculumCourses(curriculum?.id || "");
  const [groupedCourses, setGroupedCourses] = useState<GroupedCourses>({});

  useEffect(() => {
    if (courses) {
      // Group courses by year level and semester
      const grouped: GroupedCourses = {};
      courses.forEach((course) => {
        const yearLevel = course.yearLevel || "UNASSIGNED";
        const semester = course.semester || "UNASSIGNED";
        
        if (!grouped[yearLevel]) {
          grouped[yearLevel] = {};
        }
        if (!grouped[yearLevel][semester]) {
          grouped[yearLevel][semester] = [];
        }
        grouped[yearLevel][semester].push(course);
      });
      setGroupedCourses(grouped);
    }
  }, [courses]);

  if (!curriculum) return null;

  // Calculate total units
  const totalUnits = courses?.reduce((sum, course) => {
    const courseUnits = course.totalUnits ?? course.units ?? 0;
    return sum + courseUnits;
  }, 0) || 0;

  // Sort year levels
  const yearLevelOrder = ["FIRST_YEAR", "SECOND_YEAR", "THIRD_YEAR", "FOURTH_YEAR", "FIFTH_YEAR", "GRADE_11", "GRADE_12", "UNASSIGNED"];
  const sortedYearLevels = Object.keys(groupedCourses).sort(
    (a, b) => yearLevelOrder.indexOf(a) - yearLevelOrder.indexOf(b)
  );

  // Sort semesters
  const semesterOrder = ["FIRST_SEMESTER", "SECOND_SEMESTER", "SUMMER", "UNASSIGNED"];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Curriculum Details
          </DialogTitle>
          <DialogDescription>
            View courses and subjects for this curriculum
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Curriculum Info */}
          <div className="flex flex-col space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Program</p>
                <p className="font-medium">{curriculum.program?.name || "Unknown Program"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Curriculum Year</p>
                <p className="font-medium">{curriculum.effectivity}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                <Badge variant={curriculum.status === "ACTIVE" ? "default" : "secondary"}>
                  {curriculum.status}
                </Badge>
              </div>
            </div>
            <Separator />
            <div className="flex items-center gap-4 text-sm">
              <span className="flex items-center gap-1">
                <Layers className="h-4 w-4" />
                {courses?.length || 0} Courses
              </span>
              <span className="flex items-center gap-1">
                <BookOpen className="h-4 w-4" />
                {totalUnits} Total Units
              </span>
            </div>
          </div>

          <Separator />

          {/* Courses List */}
          <ScrollArea className="h-[400px]">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            ) : courses && courses.length > 0 ? (
              <Accordion type="multiple" className="w-full">
                {sortedYearLevels.map((yearLevel) => (
                  <div key={yearLevel} className="mb-4">
                    <h3 className="font-semibold text-lg mb-2">
                      {getEnumLabel(YearLevelLabels, yearLevel)}
                    </h3>
                    {Object.keys(groupedCourses[yearLevel])
                      .sort((a, b) => semesterOrder.indexOf(a) - semesterOrder.indexOf(b))
                      .map((semester) => (
                        <AccordionItem key={`${yearLevel}-${semester}`} value={`${yearLevel}-${semester}`}>
                          <AccordionTrigger className="hover:no-underline">
                            <div className="flex items-center justify-between w-full pr-4">
                              <span className="flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                {getEnumLabel(SemesterLabels, semester)}
                              </span>
                              <div className="flex items-center gap-2">
                                <Badge variant="outline">
                                  {groupedCourses[yearLevel][semester].length} courses
                                </Badge>
                                <Badge variant="secondary">
                                  {groupedCourses[yearLevel][semester].reduce(
                                    (sum, course) => sum + (course.totalUnits ?? course.units ?? 0),
                                    0
                                  )} units
                                </Badge>
                              </div>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent>
                            <div className="space-y-2 pt-2">
                              {groupedCourses[yearLevel][semester].map((course) => (
                                <div
                                  key={course.id}
                                  className="border rounded-lg p-3 space-y-2"
                                >
                                  <div className="flex items-center justify-between">
                                    <div>
                                      <p className="font-medium">{course.code || "No Code"}</p>
                                      {course.name && (
                                        <p className="text-sm text-muted-foreground">{course.name}</p>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <Badge variant="outline">{course.type || "Regular"}</Badge>
                                      <Badge>
                                        {course.totalUnits ?? course.units ?? 0} units
                                      </Badge>
                                    </div>
                                  </div>
                                  
                                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                    <span>Lec: {course.totalLec ?? course.lec ?? 0}</span>
                                    <span>Lab: {course.totalLab ?? course.lab ?? 0}</span>
                                    <span>Prep: {course.totalPrep ?? course.prep ?? 0}</span>
                                  </div>

                                  {/* Show subjects if available */}
                                  {course.subjects && course.subjects.length > 0 && (
                                    <div className="mt-2 pt-2 border-t">
                                      <p className="text-sm font-medium mb-1">Subjects:</p>
                                      <div className="space-y-1">
                                        {course.subjects.map((subject: any, index: number) => (
                                          <div key={subject.id || index} className="text-sm pl-2">
                                            <span className="font-mono">{subject.code}</span> - {subject.name}
                                            <span className="text-muted-foreground ml-2">
                                              ({subject.units} units)
                                            </span>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                  </div>
                ))}
              </Accordion>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No courses found for this curriculum
              </div>
            )}
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}