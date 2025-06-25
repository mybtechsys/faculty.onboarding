"use client";

import type { CourseData } from "../data/schema";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface CourseSummaryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  course?: CourseData;
}

export function CourseSummaryDialog({ open, onOpenChange, course }: CourseSummaryDialogProps) {
  // Use mock data if no course is provided
  const mockCourse: CourseData = {
    id: "1",
    name: "Introduction to Programming",
    units: "3",
    status: "active",
    yearLevel: "1st Year",
    semester: "1st Semester",
    lectureHrs: 3,
    labHrs: 2,
    preparatoryHrs: 1,
  };
  const displayCourse = course || mockCourse;

  // Totals (mocked as same as above for now)
  const totalLectureHrs = displayCourse.lectureHrs || 0;
  const totalLabHrs = displayCourse.labHrs || 0;
  const totalPreparatoryHrs = displayCourse.preparatoryHrs || 0;
  const totalUnits = displayCourse.units || 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] p-0">
        <div className="rounded-lg overflow-hidden bg-white dark:bg-muted shadow-lg">
          <DialogHeader className="px-6 pt-6 pb-2">
            <DialogTitle className="text-xl">Course Summary</DialogTitle>
            <DialogDescription className="text-base text-muted-foreground">
              Quick overview of the course details.
            </DialogDescription>
          </DialogHeader>

          {/* Main Details Table */}
          <div className="px-6 py-4">
            <div className="grid grid-cols-8 gap-4 text-xs font-semibold text-muted-foreground border-b pb-2">
              <div>Year Level</div>
              <div>Semester</div>
              <div>Code</div>
              <div>Title</div>
              <div>Lecture Hrs</div>
              <div>Lab Hrs</div>
              <div>Preparatory Hrs</div>
              <div>Types</div>
            </div>
            <div className="grid grid-cols-8 gap-4 text-base font-medium py-3 items-center">
              <div>{displayCourse.yearLevel}</div>
              <div>{displayCourse.semester}</div>
              <div>{displayCourse.code}</div>
              <div>{displayCourse.name}</div>
              <div>{displayCourse.lectureHrs}</div>
              <div>{displayCourse.labHrs}</div>
              <div>{displayCourse.preparatoryHrs}</div>
              <div>{Array.isArray(displayCourse.types) ? displayCourse.types.join(", ") : displayCourse.types}</div>
            </div>
          </div>

          {/* Totals Section - Total row on top, then Type row with course name(s) below */}
          <div className="bg-muted/50 px-6 py-4 rounded-b-lg">
            {/* Totals header row */}
            <div className="grid grid-cols-5 gap-4 text-xs font-semibold text-muted-foreground border-b pb-2">
              <div>Type</div>
              <div>Lecture Hrs</div>
              <div>Laboratory Hrs</div>
              <div>Preparatory Hrs</div>
              <div>Units</div>
            </div>
            {/* Totals data row */}
            <div className="grid grid-cols-5 gap-4 text-base font-medium py-3 items-center border-b">
              <div className="col-span-1 truncate" title={displayCourse.name}>{displayCourse.name}</div>
              <div>{totalLectureHrs}</div>
              <div>{totalLabHrs}</div>
              <div>{totalPreparatoryHrs}</div>
              <div>{totalUnits}</div>
            </div>
          </div>

          <DialogFooter className="px-6 py-4 bg-white dark:bg-muted border-t flex justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Close
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
} 