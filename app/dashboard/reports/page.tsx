"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";

export default function ReportsPage() {
  const [isExporting, setIsExporting] = useState(false);

  // Simple overview query
  const { data: overview, isLoading: overviewLoading } = useQuery({
    queryKey: ["reports-overview"],
    queryFn: async () => {
      const response = await api.get("/reports/overview");
      return response.data?.data || response.data;
    },
  });

  // Simple faculty report query
  const { data: facultyData, isLoading: facultyLoading } = useQuery({
    queryKey: ["reports-faculty"],
    queryFn: async () => {
      const response = await api.get("/reports/faculty?size=100");
      return response.data?.data || response.data;
    },
  });

  // Simple CSV export
  const handleExportCSV = () => {
    if (!facultyData?.data || facultyData.data.length === 0) {
      alert("No data to export");
      return;
    }

    setIsExporting(true);
    
    try {
      // Get headers
      const headers = Object.keys(facultyData.data[0]);
      let csv = headers.join(",") + "\n";
      
      // Add data rows
      facultyData.data.forEach((row: any) => {
        const values = headers.map(header => {
          const value = row[header];
          return value === null || value === undefined ? "" : String(value);
        });
        csv += values.join(",") + "\n";
      });
      
      // Download
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `report_${new Date().toISOString().split("T")[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Reports</h1>
        <p className="text-muted-foreground">System overview and data export</p>
      </div>

      {/* Simple Overview Card */}
      <Card>
        <CardHeader>
          <CardTitle>System Overview</CardTitle>
          <CardDescription>Current system statistics</CardDescription>
        </CardHeader>
        <CardContent>
          {overviewLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[...Array(8)].map((_, i) => (
                <Skeleton key={i} className="h-16" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Total Faculty</p>
                <p className="text-2xl font-bold">{overview?.totalFaculty || 0}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Courses</p>
                <p className="text-2xl font-bold">{overview?.totalCourses || 0}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Sections</p>
                <p className="text-2xl font-bold">{overview?.totalSections || 0}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Schedules</p>
                <p className="text-2xl font-bold">{overview?.totalSchedules || 0}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Institutes</p>
                <p className="text-2xl font-bold">{overview?.totalInstitutes || 0}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Programs</p>
                <p className="text-2xl font-bold">{overview?.totalPrograms || 0}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Subjects</p>
                <p className="text-2xl font-bold">{overview?.totalSubjects || 0}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Rooms</p>
                <p className="text-2xl font-bold">{overview?.totalRooms || 0}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Simple Export Card */}
      <Card>
        <CardHeader>
          <CardTitle>Export Data</CardTitle>
          <CardDescription>Download system data as CSV</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Faculty Report</p>
                <p className="text-sm text-muted-foreground">
                  {facultyLoading ? "Loading..." : `${facultyData?.totalRecords || 0} records available`}
                </p>
              </div>
              <Button 
                onClick={handleExportCSV} 
                disabled={facultyLoading || isExporting}
              >
                <Download className="mr-2 h-4 w-4" />
                Export CSV
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Simple Data Preview */}
      {facultyData?.data && facultyData.data.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Data Preview</CardTitle>
            <CardDescription>First 5 records</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    {Object.keys(facultyData.data[0]).slice(0, 5).map((key) => (
                      <th key={key} className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                        {key}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {facultyData.data.slice(0, 5).map((row: any, idx: number) => (
                    <tr key={idx}>
                      {Object.keys(row).slice(0, 5).map((key) => (
                        <td key={key} className="px-4 py-2 text-sm">
                          {row[key] || "-"}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}