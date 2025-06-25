import { Users, GraduationCap, BookOpen, TrendingUp } from "lucide-react";
import { KPICard } from "./components/kpi-card";
import { DepartmentDistributionChart } from "./components/department-distribution-chart";
import { CourseEnrollmentChart } from "./components/course-enrollment-chart";

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Reports</h1>
        <p className="text-muted-foreground">
          Overview of key metrics and performance indicators
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title="Total Faculty"
          value="62"
          description="Active faculty members"
          icon={Users}
          trend={{ value: 12.5, isPositive: true }}
        />
        <KPICard
          title="Total Students"
          value="360"
          description="Enrolled students"
          icon={GraduationCap}
          trend={{ value: 28.6, isPositive: true }}
        />
        <KPICard
          title="Active Courses"
          value="20"
          description="Currently running"
          icon={BookOpen}
          trend={{ value: 66.7, isPositive: true }}
        />
        <KPICard
          title="Growth Rate"
          value="24%"
          description="Overall growth"
          icon={TrendingUp}
          trend={{ value: 8.2, isPositive: true }}
        />
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <DepartmentDistributionChart />
        <CourseEnrollmentChart />
      </div>
    </div>
  );
}