"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "lucide-react";
import { FacultyScheduleSection } from "@/app/dashboard/faculty/[facultyId]/components/faculty-schedule-section";

interface Faculty {
  id: string;
  name: string;
  designation?: string;
  employeeNumber?: string;
  email: string;
  type?: string;
  currentLoadUnits?: number;
  maxRegularUnits?: number;
  status?: string;
  institutePrimary?: {
    id?: string;
    shortName?: string;
    name?: string;
  };
}

interface FacultyScheduleViewerProps {
  faculty: Faculty | null;
  isLoading: boolean;
  academicYear?: string;
  effectivityYears?: any[];
  onAcademicYearChange?: (year: string) => void;
  yearsLoading?: boolean;
  semester?: string;
  onSemesterChange?: (semester: string) => void;
}

export function FacultyScheduleViewer({
  faculty,
  isLoading,
  academicYear,
  semester,
  onSemesterChange,
  effectivityYears = [],
  onAcademicYearChange,
  yearsLoading = false,
}: FacultyScheduleViewerProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Faculty Schedule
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

  if (!faculty) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Faculty Schedule
          </CardTitle>
          <CardDescription>
            Select a faculty member from the table above to view their schedule
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <Calendar className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground">
              No faculty selected. Click "View Schedule" on a faculty row.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <FacultyScheduleSection
      facultyId={faculty.id}
      facultyName={faculty.name}
      department={faculty.institutePrimary?.name}
      facultyData={faculty}
      readOnly={true}
      academicYear={academicYear}
      effectivityYears={effectivityYears}
      onAcademicYearChange={onAcademicYearChange}
      yearsLoading={yearsLoading}
      semester={semester}
      onSemesterChange={onSemesterChange}
    />
  );
}
