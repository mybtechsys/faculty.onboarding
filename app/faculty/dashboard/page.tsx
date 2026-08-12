"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store/auth-store";
import { useFacultyByEmail } from "@/app/dashboard/faculty/hooks/use-faculty";
import { FacultyScheduleSection } from "@/app/dashboard/faculty/[facultyId]/components/faculty-schedule-section";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { AlertCircle, Mail, LogOut, Calendar, Settings } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { getMaxRegularUnits, getLoadStatusMessage } from "@/lib/utils/faculty-load";
import { useActiveEffectivityYears } from "@/app/dashboard/settings/effectivity-years/hooks/use-effectivity-years";
import { ALL_SEMESTERS } from "@/components/schedule/semester-filter";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function FacultyDashboard() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [selectedAcademicYear, setSelectedAcademicYear] = useState<string>("");
  const [selectedSemester, setSelectedSemester] = useState<string>(ALL_SEMESTERS);

  // Call hooks unconditionally at the top level
  const {
    data: faculty,
    isLoading: facultyLoading,
    error: facultyError,
  } = useFacultyByEmail(user?.email || "");

  // Fetch effectivity years for year filter
  const { data: effectivityYears = [], isLoading: yearsLoading } = useActiveEffectivityYears();

  useEffect(() => {
    // Redirect if not logged in or not faculty
    if (!user) {
      router.push("/");
      return;
    }
    if (user.role !== "FACULTY") {
      router.push("/");
      return;
    }
  }, [user, router]);

  // Auto-select current academic year
  useEffect(() => {
    if (!selectedAcademicYear && effectivityYears.length > 0) {
      const currentYear = effectivityYears.find((year) => year.isCurrent);
      if (currentYear) {
        setSelectedAcademicYear(currentYear.yearRange);
      }
    }
  }, [effectivityYears, selectedAcademicYear]);

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  // Show loading state
  if (!user || facultyLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  // Show error state
  if (facultyError || !faculty) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Failed to load your information. Please try logging in again.
            </AlertDescription>
          </Alert>
          <Button onClick={handleLogout} variant="outline" className="mt-4">
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </div>
    );
  }

  const currentUnits = faculty.currentLoadUnits || 0;
  const maxRegularUnits = faculty.maxRegularUnits || getMaxRegularUnits(faculty.type || "FULL_TIME");
  const overloadUnits = faculty.overloadUnits || 0;
  const loadPercentage = (currentUnits / maxRegularUnits) * 100;
  const isOverloaded = faculty.isOverloaded || currentUnits > maxRegularUnits;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Calendar className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-semibold">Faculty Portal</h1>
                <p className="text-sm text-muted-foreground">View your teaching schedule</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => router.push("/faculty/settings")}
                variant="outline"
                size="sm"
              >
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </Button>
              <Button onClick={handleLogout} variant="outline" size="sm">
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Faculty Info Card */}
        <Card className="overflow-hidden">
          <div className="bg-gradient-to-r from-primary/5 to-primary/10 px-6 py-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-bold">{faculty.name}</h2>
                  <Badge variant={faculty.status === "ACTIVE" ? "success" : "destructive"}>
                    {faculty.status}
                  </Badge>
                </div>
                <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-muted-foreground">
                  {faculty.employeeNumber && (
                    <span className="font-mono">#{faculty.employeeNumber}</span>
                  )}
                  {faculty.designation && <span>{faculty.designation}</span>}
                  {faculty.email && (
                    <div className="flex items-center gap-1">
                      <Mail className="h-3 w-3" />
                      <span>{faculty.email}</span>
                    </div>
                  )}
                  {faculty.type && (
                    <Badge variant="outline" className="text-xs">
                      {faculty.type === "FULL_TIME" ? "Full Time" :
                       faculty.type === "PART_TIME" ? "Part Time" :
                       faculty.type?.replace(/_/g, " ")}
                    </Badge>
                  )}
                </div>
              </div>
              
              {/* Teaching Load Summary */}
              <div className="flex items-center gap-6">
                <div className="text-right">
                  <p className="text-2xl font-bold">
                    {currentUnits}/{maxRegularUnits}
                  </p>
                  <p className="text-xs text-muted-foreground">Teaching Units</p>
                </div>
                {isOverloaded && (
                  <Badge variant="warning" className="h-fit">
                    +{overloadUnits} Overload
                  </Badge>
                )}
              </div>
            </div>
            
            {/* Progress Bar */}
            <div className="mt-4">
              <Progress 
                value={Math.min(loadPercentage, 100)} 
                className={`h-2 ${isOverloaded ? "[&>div]:bg-warning" : ""}`}
              />
              <p className="text-xs text-muted-foreground mt-1">
                {getLoadStatusMessage(currentUnits, faculty.type || "FULL_TIME")}
              </p>
            </div>
          </div>
        </Card>

        {/* Schedule Section */}
        <FacultyScheduleSection
          facultyId={faculty.id}
          facultyName={faculty.name}
          department={faculty.department}
          facultyData={faculty}
          readOnly={true}
          academicYear={selectedAcademicYear}
          effectivityYears={effectivityYears}
          onAcademicYearChange={setSelectedAcademicYear}
          yearsLoading={yearsLoading}
          semester={selectedSemester}
          onSemesterChange={setSelectedSemester}
        />
      </div>
    </div>
  );
}