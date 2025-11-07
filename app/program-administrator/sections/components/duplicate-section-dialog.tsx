"use client";

import { useState, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Combobox, ComboboxOption } from "@/components/ui/combobox";
import { Loader2, Copy, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useActiveEffectivityYears } from "@/app/dashboard/settings/effectivity-years/hooks/use-effectivity-years";
import type { SectionData } from "@/app/dashboard/sections/data/schema";

interface DuplicateSectionDialogProps {
  section: SectionData | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDuplicate: (sectionId: string, newAcademicYear: string) => Promise<void>;
  isLoading?: boolean;
}

export function DuplicateSectionDialog({
  section,
  open,
  onOpenChange,
  onDuplicate,
  isLoading = false,
}: DuplicateSectionDialogProps) {
  const [selectedYear, setSelectedYear] = useState<string>("");
  const { data: effectivityYears = [], isLoading: yearsLoading } = useActiveEffectivityYears();

  // Prepare academic year options for Combobox
  const academicYearOptions: ComboboxOption[] = useMemo(() => {
    if (!effectivityYears || effectivityYears.length === 0) return [];

    return effectivityYears
      .filter((year) => year.yearRange && year.yearRange !== section?.academicYear)
      .map((year) => ({
        value: year.yearRange,
        label: year.yearRange,
        description: year.description,
        isCurrent: year.isCurrent,
      }))
      .sort((a, b) => b.label.localeCompare(a.label)); // Sort descending (newest first)
  }, [effectivityYears, section?.academicYear]);

  const handleDuplicate = async () => {
    if (!section || !selectedYear) return;
    await onDuplicate(section.id, selectedYear);
    setSelectedYear("");
  };

  const handleClose = () => {
    setSelectedYear("");
    onOpenChange(false);
  };

  if (!section) return null;

  const getCurriculumDisplay = () => {
    if (section.curriculum && typeof section.curriculum === "object") {
      return `${section.curriculum.program?.name || "Unknown Program"} (${section.curriculum.effectivity || "N/A"})`;
    }
    return "Unknown Curriculum";
  };

  const getSemesterDisplay = () => {
    const semesterMap: Record<string, string> = {
      FIRST_SEMESTER: "First Semester",
      SECOND_SEMESTER: "Second Semester",
      SUMMER: "Summer",
      INTERSESSION: "Intersession",
    };
    return semesterMap[section.semester] || section.semester;
  };

  const getYearLevelDisplay = () => {
    const yearLevelMap: Record<string, string> = {
      FIRST_YEAR: "First Year",
      SECOND_YEAR: "Second Year",
      THIRD_YEAR: "Third Year",
      FOURTH_YEAR: "Fourth Year",
      FIFTH_YEAR: "Fifth Year",
      GRADE_11: "Grade 11",
      GRADE_12: "Grade 12",
    };
    return yearLevelMap[section.yearLevel] || section.yearLevel;
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Copy className="h-5 w-5" />
            Duplicate Section
          </DialogTitle>
          <DialogDescription>
            Create a copy of this section for a different academic year
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Source Section Info */}
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <div className="space-y-1 text-sm">
                <div className="font-medium">Source Section</div>
                <div className="grid grid-cols-2 gap-2 text-muted-foreground">
                  <div>
                    <span className="font-medium">Name:</span> {section.name}
                  </div>
                  <div>
                    <span className="font-medium">Year:</span> {section.academicYear}
                  </div>
                  <div className="col-span-2">
                    <span className="font-medium">Curriculum:</span> {getCurriculumDisplay()}
                  </div>
                  <div>
                    <span className="font-medium">Semester:</span> {getSemesterDisplay()}
                  </div>
                  <div>
                    <span className="font-medium">Year Level:</span> {getYearLevelDisplay()}
                  </div>
                </div>
              </div>
            </AlertDescription>
          </Alert>

          {/* Academic Year Selection */}
          <div className="space-y-2">
            <Label htmlFor="academicYear">
              New Academic Year <span className="text-destructive">*</span>
            </Label>
            <Combobox
              options={academicYearOptions}
              value={selectedYear}
              onValueChange={setSelectedYear}
              placeholder={yearsLoading ? "Loading years..." : "Select academic year"}
              searchPlaceholder="Search years..."
              emptyText="No academic years available"
              disabled={yearsLoading || isLoading}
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
            <p className="text-xs text-muted-foreground">
              The section will be duplicated with the same name, curriculum, semester, and year level
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleDuplicate}
            disabled={!selectedYear || isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Duplicating...
              </>
            ) : (
              <>
                <Copy className="mr-2 h-4 w-4" />
                Duplicate Section
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
