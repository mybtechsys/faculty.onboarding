"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Combobox, ComboboxOption } from "@/components/ui/combobox";
import { Label } from "@/components/ui/label";
import { Loader2, Search } from "lucide-react";
import { useCurriculumOptions } from "../hooks/use-dropdown-options";
import { useAcademicYears } from "../hooks/use-academic-years";
import { useActiveEffectivityYears } from "@/app/dashboard/settings/effectivity-years/hooks/use-effectivity-years";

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
  const { data: effectivityYears = [], isLoading: effectivityYearsLoading } = useActiveEffectivityYears();

  // Prepare academic year options for Combobox
  const academicYearOptions: ComboboxOption[] = useMemo(() => {
    const yearSet = new Set<string>();
    const options: ComboboxOption[] = [];

    // Add effectivity years from API
    if (effectivityYears && effectivityYears.length > 0) {
      effectivityYears.forEach((year) => {
        if (year.yearRange && !yearSet.has(year.yearRange)) {
          yearSet.add(year.yearRange);
          options.push({
            value: year.yearRange,
            label: year.yearRange,
            description: year.description,
            isCurrent: year.isCurrent,
          });
        }
      });
    }

    // Add academic years from existing sections (legacy support)
    if (academicYears && academicYears.length > 0) {
      academicYears.forEach((year) => {
        if (!yearSet.has(year)) {
          yearSet.add(year);
          options.push({
            value: year,
            label: year,
          });
        }
      });
    }

    // Fallback to generated options if no data available
    if (options.length === 0) {
      const currentYear = new Date().getFullYear();
      options.push(
        { value: `${currentYear - 1}-${currentYear}`, label: `${currentYear - 1}-${currentYear}` },
        { value: `${currentYear}-${currentYear + 1}`, label: `${currentYear}-${currentYear + 1}` },
        { value: `${currentYear + 1}-${currentYear + 2}`, label: `${currentYear + 1}-${currentYear + 2}` }
      );
    }

    // Sort options by year
    return options.sort((a, b) => a.label.localeCompare(b.label));
  }, [effectivityYears, academicYears]);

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

  // Auto-load when initial config is provided and data is loaded
  // Use a ref to track if we've already auto-loaded to prevent loops
  const hasAutoLoadedRef = React.useRef(false);

  useEffect(() => {
    if (!hasAutoLoadedRef.current &&
        initialConfig &&
        curriculums.length > 0 &&
        academicYearOptions.length > 0 &&
        !isLoading &&
        curriculumId === initialConfig.curriculumId &&
        academicYear === initialConfig.academicYear &&
        semester === initialConfig.semester) {

      // Check if all initial values are still valid
      const curriculumExists = curriculums.some(c => c.value === initialConfig.curriculumId);
      const yearExists = academicYearOptions.some(opt => opt.value === initialConfig.academicYear);

      if (curriculumExists && yearExists) {
        hasAutoLoadedRef.current = true;
        handleGetSections();
      }
    }
  }, [curriculums, isLoading]); // Minimal dependencies to prevent loops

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
          <Combobox
            options={academicYearOptions}
            value={academicYear}
            onValueChange={setAcademicYear}
            placeholder={effectivityYearsLoading ? "Loading..." : "Select year"}
            searchPlaceholder="Search years..."
            emptyText="No academic year found"
            className="h-9"
            disabled={effectivityYearsLoading}
            renderOption={(option) => (
              <div className="flex items-center justify-between w-full">
                <span>{option.label}</span>
                {option.isCurrent && (
                  <span className="text-xs bg-primary/10 text-primary px-1.5 py-0.5 rounded">
                    Current
                  </span>
                )}
              </div>
            )}
          />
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
            <Combobox
              options={academicYearOptions}
              value={academicYear}
              onValueChange={setAcademicYear}
              placeholder={effectivityYearsLoading ? "Loading..." : "Select academic year"}
              searchPlaceholder="Search years..."
              emptyText="No academic year found"
              className="w-full"
              disabled={effectivityYearsLoading}
              renderOption={(option) => (
                <div className="flex items-center justify-between w-full">
                  <span>{option.label}</span>
                  {option.isCurrent && (
                    <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                      Current
                    </span>
                  )}
                </div>
              )}
            />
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