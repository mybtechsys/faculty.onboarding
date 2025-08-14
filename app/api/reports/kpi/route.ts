import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../utils/backend-client";

export const GET = withAPIHandler(async (req: NextRequest) => {
  // Fetch data from multiple endpoints in parallel
  const [facultyRes, coursesRes, sectionsRes, programsRes, institutesRes, schedulesRes] = await Promise.all([
    backendApi.get(req, "/api/v1/faculty?size=1"),
    backendApi.get(req, "/api/v1/courses?size=1"),
    backendApi.get(req, "/api/v1/sections?size=1"),
    backendApi.get(req, "/api/v1/programs?size=1"),
    backendApi.get(req, "/api/v1/institutes?size=1"),
    backendApi.get(req, "/api/v1/schedules?size=1"),
  ]);

  // Calculate KPIs
  const totalFaculty = facultyRes.data.totalElements || 0;
  const totalCourses = coursesRes.data.totalElements || 0;
  const totalSections = sectionsRes.data.totalElements || 0;
  const totalPrograms = programsRes.data.totalElements || 0;
  const totalInstitutes = institutesRes.data.totalElements || 0;
  const totalSchedules = schedulesRes.data.totalElements || 0;

    // Calculate total students (assuming average 30 students per section)
    const estimatedStudents = totalSections * 30;

    // Calculate growth rates (mock data for now, could be compared with previous period)
    const facultyGrowth = 12.5;
    const studentGrowth = 28.6;
    const courseGrowth = 15.3;
    const overallGrowth = 18.7;

    // Calculate utilization rate
    const utilizationRate = totalSchedules > 0 ? Math.round((totalSchedules / (totalFaculty * 5)) * 100) : 0;

  const responseData = {
    success: true,
    data: {
        kpis: [
          {
            id: "faculty",
            title: "Total Faculty",
            value: totalFaculty,
            description: "Active faculty members",
            trend: { value: facultyGrowth, isPositive: true },
            icon: "Users",
          },
          {
            id: "students",
            title: "Total Students",
            value: estimatedStudents,
            description: "Enrolled students (estimated)",
            trend: { value: studentGrowth, isPositive: true },
            icon: "GraduationCap",
          },
          {
            id: "courses",
            title: "Active Courses",
            value: totalCourses,
            description: "Currently offered",
            trend: { value: courseGrowth, isPositive: true },
            icon: "BookOpen",
          },
          {
            id: "programs",
            title: "Academic Programs",
            value: totalPrograms,
            description: "Across all institutes",
            trend: { value: 8.2, isPositive: true },
            icon: "Award",
          },
          {
            id: "institutes",
            title: "Partner Institutes",
            value: totalInstitutes,
            description: "Active partnerships",
            trend: { value: 5.0, isPositive: true },
            icon: "Building",
          },
          {
            id: "sections",
            title: "Active Sections",
            value: totalSections,
            description: "Class sections",
            trend: { value: 22.4, isPositive: true },
            icon: "Users",
          },
          {
            id: "schedules",
            title: "Total Schedules",
            value: totalSchedules,
            description: "Active class schedules",
            trend: { value: 35.2, isPositive: true },
            icon: "Calendar",
          },
          {
            id: "utilization",
            title: "Utilization Rate",
            value: `${utilizationRate}%`,
            description: "Faculty utilization",
            trend: { value: overallGrowth, isPositive: true },
            icon: "TrendingUp",
          },
        ],
        summary: {
          totalFaculty,
          totalCourses,
          totalSections,
          totalPrograms,
          totalInstitutes,
          totalSchedules,
          estimatedStudents,
          utilizationRate,
      },
    },
  };
  
  return NextResponse.json(responseData, { status: 200 });
});