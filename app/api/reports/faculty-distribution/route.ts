import { NextRequest, NextResponse } from "next/server";
import { withAPIHandler } from "@/lib/utils/withAPIHandler";
import { backendApi } from "../../utils/backend-client";

export const GET = withAPIHandler(async (req: NextRequest) => {
  // Fetch faculty and institutes data
  const [facultyRes, institutesRes] = await Promise.all([
    backendApi.get(req, "/api/v1/faculty?size=100"),
    backendApi.get(req, "/api/v1/institutes?size=100"),
  ]);

  const facultyList = facultyRes.data.content || [];
  const institutesList = institutesRes.data.content || [];

    // Group faculty by institute
    const instituteDistribution: Record<string, number> = {};
    const facultyTypeDistribution: Record<string, number> = {};
    
    facultyList.forEach((faculty: any) => {
      // Count by institute
      const instituteName = faculty.institutePrimaryName || "Unassigned";
      instituteDistribution[instituteName] = (instituteDistribution[instituteName] || 0) + 1;
      
      // Count by faculty type
      const facultyType = faculty.facultyType || "REGULAR";
      facultyTypeDistribution[facultyType] = (facultyTypeDistribution[facultyType] || 0) + 1;
    });

    // Convert to chart format
    const instituteChartData = Object.entries(instituteDistribution)
      .map(([institute, count], index) => ({
        institute,
        faculty: count,
        fill: `var(--color-chart-${(index % 5) + 1})`,
      }))
      .sort((a, b) => b.faculty - a.faculty)
      .slice(0, 6); // Top 6 institutes

    const facultyTypeChartData = Object.entries(facultyTypeDistribution)
      .map(([type, count], index) => ({
        type: type.toLowerCase().replace(/_/g, " "),
        count,
        fill: `var(--color-chart-${(index % 5) + 1})`,
      }));

    // Calculate statistics
    const totalFaculty = facultyList.length;
    const averageFacultyPerInstitute = institutesList.length > 0 
      ? Math.round(totalFaculty / institutesList.length) 
      : 0;

    // Calculate load distribution
    const loadDistribution = facultyList.reduce((acc: any, faculty: any) => {
      const loadRange = getLoadRange(faculty.currentLoadUnits || 0);
      acc[loadRange] = (acc[loadRange] || 0) + 1;
      return acc;
    }, {});

    const loadChartData = Object.entries(loadDistribution)
      .map(([range, count]) => ({
        range,
        faculty: count as number,
      }))
      .sort((a, b) => {
        const order = ["0-5", "6-10", "11-15", "16-20", "21+"];
        return order.indexOf(a.range) - order.indexOf(b.range);
      });

  const responseData = {
    success: true,
    data: {
        instituteDistribution: instituteChartData,
        facultyTypeDistribution: facultyTypeChartData,
        loadDistribution: loadChartData,
        statistics: {
          totalFaculty,
          totalInstitutes: institutesList.length,
          averageFacultyPerInstitute,
          facultyTypes: Object.keys(facultyTypeDistribution).length,
      },
    },
  };
  
  return NextResponse.json(responseData, { status: 200 });
});

function getLoadRange(units: number): string {
  if (units <= 5) return "0-5";
  if (units <= 10) return "6-10";
  if (units <= 15) return "11-15";
  if (units <= 20) return "16-20";
  return "21+";
}