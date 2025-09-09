"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Users, Calendar, TrendingUp } from "lucide-react";
import { useAuthStore } from "@/lib/store/auth-store";
import api from "@/lib/api";

interface DashboardStats {
  totalSections: number;
  totalSchedules: number;
  activeSections: number;
  activeSchedules: number;
}

export default function ProgramAdministratorDashboard() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<DashboardStats>({
    totalSections: 0,
    totalSchedules: 0,
    activeSections: 0,
    activeSchedules: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Fetch sections count
      const sectionsResponse = await api.get("/sections?size=1");
      const schedulesResponse = await api.get("/schedules?size=1");
      
      setStats({
        totalSections: sectionsResponse.data?.data?.totalElements || 0,
        totalSchedules: schedulesResponse.data?.data?.totalElements || 0,
        activeSections: sectionsResponse.data?.data?.totalElements || 0,
        activeSchedules: schedulesResponse.data?.data?.totalElements || 0,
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
          Welcome, {user?.firstName || "Program Administrator"}
        </h1>
        <p className="text-muted-foreground">
          Manage sections and schedules for your institute
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Sections
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalSections}</div>
            <p className="text-xs text-muted-foreground">
              Sections in your institute
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Sections
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeSections}</div>
            <p className="text-xs text-muted-foreground">Currently active</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Schedules
            </CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalSchedules}</div>
            <p className="text-xs text-muted-foreground">
              Schedules created
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Schedules
            </CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeSchedules}</div>
            <p className="text-xs text-muted-foreground">Currently active</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <a
              href="/program-administrator/sections"
              className="flex items-center p-3 rounded-lg border hover:bg-accent transition-colors"
            >
              <Users className="h-5 w-5 mr-3 text-muted-foreground" />
              <div>
                <p className="font-medium">Manage Sections</p>
                <p className="text-sm text-muted-foreground">
                  View and manage sections in your institute
                </p>
              </div>
            </a>
            <a
              href="/program-administrator/schedules"
              className="flex items-center p-3 rounded-lg border hover:bg-accent transition-colors"
            >
              <Calendar className="h-5 w-5 mr-3 text-muted-foreground" />
              <div>
                <p className="font-medium">Manage Schedules</p>
                <p className="text-sm text-muted-foreground">
                  View and manage schedules for your sections
                </p>
              </div>
            </a>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              No recent activity to display
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}