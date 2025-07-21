"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { useAcademicYears } from "@/app/dashboard/schedule/hooks/use-academic-years";

export interface FacultyScheduleConfig {
  academicYear: string;
  semester: string;
}

interface FacultyScheduleConfigurationProps {
  onConfigurationComplete: (config: FacultyScheduleConfig) => void;
  compact?: boolean;
}

const semesters = [
  { value: 'FIRST_SEMESTER', label: 'First Semester' },
  { value: 'SECOND_SEMESTER', label: 'Second Semester' },
  { value: 'SUMMER', label: 'Summer' },
  { value: 'INTERSESSION', label: 'Intersession' }
];

export function FacultyScheduleConfiguration({ 
  onConfigurationComplete, 
  compact = false 
}: FacultyScheduleConfigurationProps) {
  const [academicYear, setAcademicYear] = useState<string>("");
  const [semester, setSemester] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  const { data: academicYears = [], isLoading: yearsLoading } = useAcademicYears();

  const handleComplete = () => {
    if (!academicYear || !semester) return;
    
    setIsLoading(true);
    const config: FacultyScheduleConfig = {
      academicYear,
      semester,
    };
    
    // Small delay for UX
    setTimeout(() => {
      onConfigurationComplete(config);
      setIsLoading(false);
    }, 200);
  };

  const isComplete = academicYear && semester;

  return (
    <div className="flex items-end gap-3">
      {/* Academic Year Selection */}
      <div className="flex-1 space-y-1">
        <Label htmlFor="academic-year" className="text-xs">Academic Year</Label>
        <Select value={academicYear} onValueChange={setAcademicYear}>
          <SelectTrigger id="academic-year" className="h-9">
            <SelectValue placeholder="Select year" />
          </SelectTrigger>
          <SelectContent>
            {yearsLoading ? (
              <div className="flex items-center justify-center py-2">
                <Loader2 className="h-4 w-4 animate-spin" />
              </div>
            ) : academicYears.length > 0 ? (
              academicYears.map((year) => (
                <SelectItem key={year} value={year}>
                  {year}
                </SelectItem>
              ))
            ) : (
              <div className="py-2 text-center text-sm text-muted-foreground">
                No academic years available
              </div>
            )}
          </SelectContent>
        </Select>
      </div>

      {/* Semester Selection */}
      <div className="flex-1 space-y-1">
        <Label htmlFor="semester" className="text-xs">Semester</Label>
        <Select value={semester} onValueChange={setSemester}>
          <SelectTrigger id="semester" className="h-9">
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

      <Button 
        onClick={handleComplete} 
        disabled={!isComplete || isLoading}
        size="sm"
        className="h-9"
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          'View'
        )}
      </Button>
    </div>
  );
}