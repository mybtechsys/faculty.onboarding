"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Loader2, Search } from "lucide-react";
import { useCurriculumOptions } from "../hooks/use-dropdown-options";
import { useAcademicYears } from "../hooks/use-academic-years";

export interface ScheduleConfig {
  curriculumId: string;
  academicYear: string;
  semester: string;
}

interface ScheduleConfigurationProps {
  onConfigurationComplete: (config: ScheduleConfig) => void;
  compact?: boolean;
}

const semesters = [
  { value: 'FIRST_SEMESTER', label: 'First Semester' },
  { value: 'SECOND_SEMESTER', label: 'Second Semester' },
  { value: 'SUMMER', label: 'Summer' },
  { value: 'INTERSESSION', label: 'Intersession' }
];

export function ScheduleConfiguration({ onConfigurationComplete, compact = false }: ScheduleConfigurationProps) {
  const [curriculumId, setCurriculumId] = useState<string>("");
  const [academicYear, setAcademicYear] = useState<string>("");
  const [semester, setSemester] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  const { data: curriculums = [], isLoading: curriculumsLoading } = useCurriculumOptions();
  const { data: academicYears = [], isLoading: yearsLoading } = useAcademicYears();

  const isValid = curriculumId && academicYear && semester;

  const handleGetSections = () => {
    if (!isValid) return;
    
    setIsLoading(true);
    // Simulate loading
    setTimeout(() => {
      onConfigurationComplete({
        curriculumId,
        academicYear,
        semester
      });
      setIsLoading(false);
    }, 300);
  };

  if (compact) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_1fr_auto] gap-3 items-end">
        {/* Curriculum Selection */}
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Curriculum</Label>
          <Select
            value={curriculumId}
            onValueChange={setCurriculumId}
            disabled={curriculumsLoading}
          >
            <SelectTrigger className="h-9">
              <SelectValue placeholder={curriculumsLoading ? "Loading..." : "Select curriculum"} />
            </SelectTrigger>
            <SelectContent>
              {curriculums.map((curriculum) => (
                <SelectItem key={curriculum.value} value={curriculum.value}>
                  {curriculum.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Academic Year Selection */}
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Academic Year</Label>
          <Select
            value={academicYear}
            onValueChange={setAcademicYear}
            disabled={yearsLoading}
          >
            <SelectTrigger className="h-9">
              <SelectValue placeholder={yearsLoading ? "Loading..." : "Select year"} />
            </SelectTrigger>
            <SelectContent>
              {academicYears.map((year) => (
                <SelectItem key={year} value={year}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Semester Selection */}
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Semester</Label>
          <Select
            value={semester}
            onValueChange={setSemester}
          >
            <SelectTrigger className="h-9">
              <SelectValue placeholder="Select semester" />
            </SelectTrigger>
            <SelectContent>
              {semesters.map((sem) => (
                <SelectItem key={sem.value} value={sem.value}>
                  {sem.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Get Sections Button */}
        <Button 
          onClick={handleGetSections}
          disabled={!isValid || isLoading}
          size="sm"
          className="h-9 min-w-[120px]"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Loading...
            </>
          ) : (
            <>
              <Search className="mr-2 h-4 w-4" />
              Get Sections
            </>
          )}
        </Button>
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Schedule Configuration</CardTitle>
        <CardDescription>
          Select curriculum, academic year, and semester to view schedules
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Curriculum Selection */}
          <div className="space-y-2">
            <Label htmlFor="curriculum">Curriculum</Label>
            <Select
              value={curriculumId}
              onValueChange={setCurriculumId}
              disabled={curriculumsLoading}
            >
              <SelectTrigger id="curriculum">
                <SelectValue placeholder={curriculumsLoading ? "Loading..." : "Select curriculum"} />
              </SelectTrigger>
              <SelectContent>
                {curriculums.map((curriculum) => (
                  <SelectItem key={curriculum.value} value={curriculum.value}>
                    {curriculum.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Academic Year Selection */}
          <div className="space-y-2">
            <Label htmlFor="academicYear">Academic Year</Label>
            <Select
              value={academicYear}
              onValueChange={setAcademicYear}
              disabled={yearsLoading}
            >
              <SelectTrigger id="academicYear">
                <SelectValue placeholder={yearsLoading ? "Loading..." : "Select academic year"} />
              </SelectTrigger>
              <SelectContent>
                {academicYears.map((year) => (
                  <SelectItem key={year} value={year}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Semester Selection */}
          <div className="space-y-2">
            <Label htmlFor="semester">Semester</Label>
            <Select
              value={semester}
              onValueChange={setSemester}
            >
              <SelectTrigger id="semester">
                <SelectValue placeholder="Select semester" />
              </SelectTrigger>
              <SelectContent>
                {semesters.map((sem) => (
                  <SelectItem key={sem.value} value={sem.value}>
                    {sem.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Get Sections Button */}
        <div className="flex justify-end">
          <Button 
            onClick={handleGetSections}
            disabled={!isValid || isLoading}
            className="min-w-[140px]"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Loading...
              </>
            ) : (
              <>
                <Search className="mr-2 h-4 w-4" />
                Get Sections
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}