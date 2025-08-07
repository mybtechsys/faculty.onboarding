"use client";

import { Building, GraduationCap, School, Users } from "lucide-react";
import React from "react";

import { useDashboardKpi } from "../hooks/useDashboard";
import { StatCard } from "./stat-card";

export function DashboardStats() {
  // Use granular KPI endpoint for better independence
  const { data: stats, isLoading, error } = useDashboardKpi();

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatCard
        title="Total Faculty"
        value={stats?.totalFaculty || 0}
        subtitle={`${stats?.activeFaculty || 0} active members`}
        icon={Users}
        color="blue"
        trend="up"
        trendValue="+12.5%"
        loading={isLoading}
        error={!!error}
      />
      <StatCard
        title="Active Programs"
        value={stats?.activePrograms || 0}
        subtitle={`${stats?.totalPrograms || 0} total programs`}
        icon={GraduationCap}
        color="green"
        trend="up"
        trendValue="+5.2%"
        loading={isLoading}
        error={!!error}
      />
      <StatCard
        title="Active Sections"
        value={stats?.activeSections || 0}
        subtitle={`${stats?.totalSections || 0} total sections`}
        icon={School}
        color="purple"
        loading={isLoading}
        error={!!error}
      />
      <StatCard
        title="Room Utilization"
        value={`${Math.round(
          stats?.roomUtilization || 0
        )}%`}
        subtitle={`${stats?.totalRooms || 0} total rooms`}
        icon={Building}
        color="orange"
        trend="up"
        trendValue="+2.3%"
        loading={isLoading}
        error={!!error}
      />
    </div>
  );
}