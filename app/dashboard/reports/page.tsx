"use client";

import { Users, GraduationCap, BookOpen, TrendingUp, Building, Calendar, Award, Activity } from "lucide-react";
import { KPICard } from "./components/kpi-card";
import { FacultyDistributionChart } from "./components/faculty-distribution-chart";
import { CourseEnrollmentChart } from "./components/course-enrollment-chart";
import { ScheduleAnalyticsChart } from "./components/schedule-analytics-chart";
import { FacultyLoadChart } from "./components/faculty-load-chart";
import { ProgramDistributionChart } from "./components/program-distribution-chart";
import { RoomUtilizationChart } from "./components/room-utilization-chart";
import { useKPIData } from "./hooks/use-reports";
import { Skeleton } from "@/components/ui/skeleton";

const iconMap: { [key: string]: any } = {
  Users,
  GraduationCap,
  BookOpen,
  TrendingUp,
  Building,
  Calendar,
  Award,
  Activity,
};

export default function ReportsPage() {
  const { data: kpiData, isLoading: kpiLoading } = useKPIData();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Reports & Analytics</h1>
        <p className="text-muted-foreground">
          Real-time overview of key metrics and performance indicators
        </p>
      </div>

      {/* KPI Cards */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Key Performance Indicators</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {kpiLoading ? (
            <>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <Skeleton key={i} className="h-32" />
              ))}
            </>
          ) : (
            kpiData?.kpis?.map((kpi: any) => {
              const Icon = iconMap[kpi.icon] || Activity;
              return (
                <KPICard
                  key={kpi.id}
                  title={kpi.title}
                  value={kpi.value}
                  description={kpi.description}
                  icon={Icon}
                  trend={kpi.trend}
                />
              );
            })
          )}
        </div>
      </div>

      {/* Main Charts Grid */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Faculty & Institute Analytics</h2>
        <div className="grid gap-4 lg:grid-cols-2">
          <FacultyDistributionChart />
          <FacultyLoadChart />
        </div>
      </div>

      {/* Course and Program Analytics */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Academic Analytics</h2>
        <div className="grid gap-4 lg:grid-cols-2">
          <CourseEnrollmentChart />
          <ProgramDistributionChart />
        </div>
      </div>

      {/* Schedule and Room Analytics */}
      <div>
        <h2 className="text-lg font-semibold mb-4">Schedule & Resource Utilization</h2>
        <div className="grid gap-4 lg:grid-cols-2">
          <ScheduleAnalyticsChart />
          <RoomUtilizationChart />
        </div>
      </div>
    </div>
  );
}