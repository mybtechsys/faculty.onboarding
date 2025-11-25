"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Calendar } from "lucide-react";
import { useAuthStore } from "@/lib/store/auth-store";
import api from "@/lib/api";

interface DashboardStats {
  totalSectionsCreated: number;
  totalSchedulesCreated: number;
}

export default function ProgramAdministratorDashboard() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<DashboardStats>({
    totalSectionsCreated: 0,
    totalSchedulesCreated: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, [user?.id]);

  const fetchStats = async () => {
    try {
      const response = await api.get("/program-administrator/statistics");
      setStats(response.data?.data || {
        totalSectionsCreated: 0,
        totalSchedulesCreated: 0,
      });
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Welcome, {user?.firstName ? `${user.firstName}${user.lastName ? ` ${user.lastName}` : ''}` : "Program Administrator"}
        </h1>
        <p className="text-muted-foreground">
          Manage sections and schedules for your institute
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sections</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? "..." : stats.totalSectionsCreated}
            </div>
            <p className="text-xs text-muted-foreground">Sections you manage</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Schedules</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loading ? "..." : stats.totalSchedulesCreated}
            </div>
            <p className="text-xs text-muted-foreground">Schedules created</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2">
            <a
              href="/program-administrator/sections"
              className="flex items-center p-4 rounded-lg border hover:bg-accent transition-colors"
            >
              <Users className="h-5 w-5 mr-3 text-muted-foreground" />
              <div>
                <p className="font-medium">Manage Sections</p>
                <p className="text-sm text-muted-foreground">
                  View and manage sections
                </p>
              </div>
            </a>
            <a
              href="/program-administrator/schedules"
              className="flex items-center p-4 rounded-lg border hover:bg-accent transition-colors"
            >
              <Calendar className="h-5 w-5 mr-3 text-muted-foreground" />
              <div>
                <p className="font-medium">Manage Schedules</p>
                <p className="text-sm text-muted-foreground">
                  View and manage schedules
                </p>
              </div>
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}