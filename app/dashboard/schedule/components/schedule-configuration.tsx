"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Combobox, ComboboxOption } from "@/components/ui/combobox";
import { Label } from "@/components/ui/label";
import { Loader2, Search } from "lucide-react";
import { useCurriculumOptions } from "../hooks/use-dropdown-options";
import { useAcademicYears } from "../hooks/use-academic-years";

export interface ScheduleConfig {
  curriculumId: string;
  academicYear: string;
  semester: string;
  curriculumDetails?: {
    name?: string;
    instituteName?: string;
    instituteShortName?: string;
    programName?: string;
    programShortName?: string;
  };
}

interface ScheduleConfigurationProps {
  onConfigurationComplete: (config: ScheduleConfig) => void;
  compact?: boolean;
  initialConfig?: ScheduleConfig | null;
}

const semesters = [
  { value: 'FIRST_SEMESTER', label: 'First Semester' },
  { value: 'SECOND_SEMESTER', label: 'Second Semester' },
  { value: 'SUMMER', label: 'Summer' },
  { value: 'INTERSESSION', label: 'Intersession' }
];

export function ScheduleConfiguration({ onConfigurationComplete, compact = false, initialConfig }: ScheduleConfigurationProps) {
  // Initialize with URL params or default values
  const [curriculumId, setCurriculumId] = useState<string>(initialConfig?.curriculumId || "");
  const [academicYear, setAcademicYear] = useState<string>(initialConfig?.academicYear || "");
  const [semester, setSemester] = useState<string>(initialConfig?.semester || "");
  const [isLoading, setIsLoading] = useState(false);

  const { data: curriculums = [], isLoading: curriculumsLoading } = useCurriculumOptions();
  const { data: academicYears = [], isLoading: yearsLoading } = useAcademicYears();
  
  // Auto-load when initial config is provided and data is loaded
  useEffect(() => {
    if (initialConfig && curriculums.length > 0 && academicYears.length > 0 && !isLoading) {
      // Check if all initial values are still valid
      const curriculumExists = curriculums.some(c => c.value === initialConfig.curriculumId);
      const yearExists = academicYears.includes(parseInt(initialConfig.academicYear));
      
      if (curriculumExists && yearExists && isValid) {
        // Trigger automatic loading with initial config
        handleGetSections();
      }
    }
  }, [initialConfig, curriculums.length, academicYears.length]);

  // Convert curriculum options for combobox
  const curriculumComboboxOptions: ComboboxOption[] = curriculums.map((c) => ({
    value: c.value,
    label: c.instituteShortName && c.programShortName && c.effectivity
      ? `${c.instituteShortName} - ${c.programShortName} AY ${c.effectivity}`
      : c.label,
    effectivity: c.effectivity,
    programName: c.programName,
    instituteShortName: c.instituteShortName,
    programShortName: c.programShortName,
    originalName: c.label, // Keep original name for additional context
  }));

  const isValid = curriculumId && academicYear && semester;

  const handleGetSections = () => {
    if (!isValid) return;
    
    setIsLoading(true);
    
    // Find the selected curriculum to get its details
    const selectedCurriculum = curriculums.find(c => c.value === curriculumId);
    
    // Simulate loading
    setTimeout(() => {
      onConfigurationComplete({
        curriculumId,
        academicYear,
        semester,
        curriculumDetails: selectedCurriculum ? {
          name: selectedCurriculum.label,
          instituteName: selectedCurriculum.instituteName,
          instituteShortName: selectedCurriculum.instituteShortName,
          programName: selectedCurriculum.programName,
          programShortName: selectedCurriculum.programShortName,
        } : undefined
      });
      setIsLoading(false);
    }, 300);
  };

  if (compact) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr_1fr_auto] gap-3 items-end">
        {/* Curriculum Selection */}
        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Curriculum</Label>
          <Combobox
            options={curriculumComboboxOptions}
            value={curriculumId}
            onValueChange={setCurriculumId}
            placeholder={curriculumsLoading ? "Loading..." : "Select curriculum..."}
            searchPlaceholder="Search curriculum..."
            disabled={curriculumsLoading}
            className="h-9"
            renderOption={(option) => (
              <div className="flex flex-col">
                <span className="font-medium">
                  {option.instituteShortName && option.programShortName && option.effectivity
                    ? `${option.instituteShortName} - ${option.programShortName} AY ${option.effectivity}`
                    : option.label}
                </span>
                {option.programName && (
                  <span className="text-xs text-muted-foreground">
                    {option.programName}
                  </span>
                )}
              </div>
            )}
          />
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
        <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr_1fr] gap-4">
          {/* Curriculum Selection */}
          <div className="space-y-2">
            <Label htmlFor="curriculum">Curriculum</Label>
            <Combobox
              options={curriculumComboboxOptions}
              value={curriculumId}
              onValueChange={setCurriculumId}
              placeholder={curriculumsLoading ? "Loading..." : "Select curriculum..."}
              searchPlaceholder="Search curriculum..."
              disabled={curriculumsLoading}
              renderOption={(option) => (
                <div className="flex flex-col">
                  <span className="font-medium">
                    {option.instituteShortName && option.programShortName && option.effectivity
                      ? `${option.instituteShortName} - ${option.programShortName} AY ${option.effectivity}`
                      : option.label}
                  </span>
                  {option.programName && (
                    <span className="text-xs text-muted-foreground">
                      {option.programName}
                    </span>
                  )}
                </div>
              )}
            />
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