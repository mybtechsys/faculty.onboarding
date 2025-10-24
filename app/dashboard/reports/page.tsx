"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";

export default function ReportsPage() {
  // Simple overview query
  const { data: overview, isLoading: overviewLoading } = useQuery({
    queryKey: ["reports-overview"],
    queryFn: async () => {
      const response = await api.get("/reports/overview");
      return response.data?.data || response.data;
    },
  });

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
                <p className="text-sm text-muted-foreground">Total Curriculum</p>
                <p className="text-2xl font-bold">{overview?.totalCurriculum || 0}</p>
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

    </div>
  );
}