"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "lucide-react";
import { SectionScheduleSection } from "@/app/dashboard/sections/[sectionId]/components/section-schedule-section";

interface Section {
  id: string;
  name: string;
  code?: string;
  yearLevel?: string;
  semester?: string;
  academicYear?: string;
  curriculumId?: string;
  programName?: string;
  status?: string;
  curriculum?: any;
}

interface SectionScheduleViewerProps {
  section: Section | null;
  isLoading?: boolean;
  academicYearFilter?: string;
  effectivityYears?: any[];
  onAcademicYearChange?: (year: string) => void;
  yearsLoading?: boolean;
  semesterFilter?: string;
  onSemesterChange?: (semester: string) => void;
}

export function SectionScheduleViewer({
  section,
  isLoading,
  academicYearFilter,
  semesterFilter,
  onSemesterChange,
  effectivityYears = [],
  onAcademicYearChange,
  yearsLoading = false,
}: SectionScheduleViewerProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Section Schedule
          </CardTitle>
          <CardDescription>Loading schedule...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="h-8 bg-muted animate-pulse rounded" />
            <div className="h-96 bg-muted animate-pulse rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!section) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Section Schedule
          </CardTitle>
          <CardDescription>
            Select a section from the table above to view its schedule
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <Calendar className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground">
              No section selected. Click on a row in the table above.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <SectionScheduleSection
      sectionId={section.id}
      sectionName={section.name}
      academicYear={section.academicYear || new Date().getFullYear().toString()}
      semester={section.semester || "FIRST_SEMESTER"}
      curriculumId={section.curriculumId}
      sectionData={section}
      curriculumDetails={{
        programName: section.curriculum?.program?.name || section.programName,
        instituteName: section.curriculum?.program?.institute?.name || "N/A",
      }}
      readOnly={true}
      academicYearFilter={academicYearFilter}
      effectivityYears={effectivityYears}
      onAcademicYearChange={onAcademicYearChange}
      yearsLoading={yearsLoading}
      semesterFilter={semesterFilter}
      onSemesterChange={onSemesterChange}
    />
  );
}
