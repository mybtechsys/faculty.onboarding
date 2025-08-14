import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../utils/backend-client";

export const GET = withAPIHandler(async (req: NextRequest) => {
  // Fetch data from multiple endpoints
  const [coursesRes, sectionsRes, programsRes, curriculumRes] = await Promise.all([
    backendApi.get(req, "/api/v1/courses?size=100"),
    backendApi.get(req, "/api/v1/sections?size=100"),
    backendApi.get(req, "/api/v1/programs?size=100"),
    backendApi.get(req, "/api/v1/curriculums?size=100"),
  ]);

  const coursesList = coursesRes.data.content || [];
  const sectionsList = sectionsRes.data.content || [];
  const programsList = programsRes.data.content || [];
  const curriculumList = curriculumRes.data.content || [];

    // Group courses by program
    const coursesByProgram: Record<string, number> = {};
    coursesList.forEach((course: any) => {
      const programName = course.programName || "General";
      coursesByProgram[programName] = (coursesByProgram[programName] || 0) + 1;
    });

    // Group sections by course for enrollment data
    const sectionsByCourse: Record<string, any> = {};
    sectionsList.forEach((section: any) => {
      const courseName = section.courseName || "Unknown";
      if (!sectionsByCourse[courseName]) {
        sectionsByCourse[courseName] = {
          sections: 0,
          totalEnrollment: 0,
          capacity: 0,
        };
      }
      sectionsByCourse[courseName].sections += 1;
      sectionsByCourse[courseName].totalEnrollment += section.currentEnrollment || 0;
      sectionsByCourse[courseName].capacity += section.enrollmentCapacity || 0;
    });

    // Convert to chart format for enrollment
    const enrollmentChartData = Object.entries(sectionsByCourse)
      .map(([course, data]) => ({
        course: course.length > 20 ? course.substring(0, 20) + "..." : course,
        enrollment: data.totalEnrollment,
        capacity: data.capacity,
        sections: data.sections,
        utilizationRate: data.capacity > 0 ? Math.round((data.totalEnrollment / data.capacity) * 100) : 0,
      }))
      .sort((a, b) => b.enrollment - a.enrollment)
      .slice(0, 10); // Top 10 courses by enrollment

    // Course type distribution
    const courseTypeDistribution: Record<string, number> = {};
    coursesList.forEach((course: any) => {
      const courseType = course.courseType || "LECTURE";
      courseTypeDistribution[courseType] = (courseTypeDistribution[courseType] || 0) + 1;
    });

    const courseTypeChartData = Object.entries(courseTypeDistribution)
      .map(([type, count]) => ({
        type: type.toLowerCase().replace(/_/g, " "),
        count,
        percentage: Math.round((count / coursesList.length) * 100),
      }));

    // Units distribution
    const unitsDistribution: Record<number, number> = {};
    coursesList.forEach((course: any) => {
      const units = course.units || 3;
      unitsDistribution[units] = (unitsDistribution[units] || 0) + 1;
    });

    const unitsChartData = Object.entries(unitsDistribution)
      .map(([units, count]) => ({
        units: `${units} units`,
        courses: count,
      }))
      .sort((a, b) => parseInt(a.units) - parseInt(b.units));

    // Program-wise course distribution for bar chart
    const programChartData = Object.entries(coursesByProgram)
      .map(([program, count]) => ({
        program: program.length > 15 ? program.substring(0, 15) + "..." : program,
        courses: count,
      }))
      .sort((a, b) => b.courses - a.courses)
      .slice(0, 8); // Top 8 programs

    // Calculate statistics
    const totalEnrollment = Object.values(sectionsByCourse).reduce(
      (sum: number, data: any) => sum + data.totalEnrollment,
      0
    );
    const totalCapacity = Object.values(sectionsByCourse).reduce(
      (sum: number, data: any) => sum + data.capacity,
      0
    );
    const overallUtilization = totalCapacity > 0 ? Math.round((totalEnrollment / totalCapacity) * 100) : 0;

  const responseData = {
    success: true,
    data: {
        enrollmentData: enrollmentChartData,
        courseTypeDistribution: courseTypeChartData,
        unitsDistribution: unitsChartData,
        programDistribution: programChartData,
        statistics: {
          totalCourses: coursesList.length,
          totalSections: sectionsList.length,
          totalPrograms: programsList.length,
          totalEnrollment,
          totalCapacity,
          overallUtilization,
          averageSectionsPerCourse: coursesList.length > 0 
            ? Math.round(sectionsList.length / coursesList.length * 10) / 10 
            : 0,
      },
    },
  };
  
  return NextResponse.json(responseData, { status: 200 });
});