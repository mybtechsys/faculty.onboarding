"use client";

import * as React from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DashboardStats } from "../components/dashboard-stats";
import { EnrollmentTrendsChart } from "../components/enrollment-trends-chart";
import { ErrorBoundary } from "../components/error-boundary";
import { FacultyAnalytics } from "../components/faculty-analytics";
import { PerformanceMetrics } from "../components/performance-metrics";
import { QuickActionsEvents } from "../components/quick-actions-events";
import { RecentActivities } from "../components/recent-activities";
import { ScheduleProgress } from "../components/schedule-progress";
import { TopInstitutes } from "../components/top-institutes";

export default function DashboardOverviewPage() {
  const [timeRange, setTimeRange] = React.useState("12m");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Dashboard Overview
          </h1>
          <p className="text-muted-foreground">
            Academic Year 2025-2026 • Real-time institutional analytics
          </p>
        </div>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-[180px] mt-4 sm:mt-0">
            <SelectValue placeholder="Select time range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7d">Last 7 days</SelectItem>
            <SelectItem value="30d">Last 30 days</SelectItem>
            <SelectItem value="3m">Last 3 months</SelectItem>
            <SelectItem value="6m">Last 6 months</SelectItem>
            <SelectItem value="12m">Last 12 months</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* KPI Cards - Independent component with error boundary */}
      <ErrorBoundary title="Dashboard Statistics" description="Failed to load statistics">
        <DashboardStats />
      </ErrorBoundary>

      {/* Main Content Grid */}
      <div className="grid gap-4 lg:grid-cols-7">
        {/* Left Column - 4 cols */}
        <div className="lg:col-span-4 space-y-4">
          {/* Enrollment Trends Chart - Independent component with error boundary */}
          <ErrorBoundary title="Enrollment Trends" description="Failed to load enrollment data">
            <EnrollmentTrendsChart />
          </ErrorBoundary>

          {/* Faculty Analytics - Independent component with error boundary */}
          <ErrorBoundary title="Faculty Analytics" description="Failed to load faculty data">
            <FacultyAnalytics />
          </ErrorBoundary>
        </div>

        {/* Right Column - 3 cols */}
        <div className="lg:col-span-3 space-y-4">
          {/* Performance Metrics - Independent component with error boundary */}
          <ErrorBoundary title="Performance Metrics" description="Failed to load metrics">
            <PerformanceMetrics />
          </ErrorBoundary>

          {/* Schedule Progress - Independent component with error boundary */}
          <ErrorBoundary title="Schedule Progress" description="Failed to load schedule data">
            <ScheduleProgress />
          </ErrorBoundary>

          {/* Top Institutes - Independent component with error boundary */}
          <ErrorBoundary title="Top Institutes" description="Failed to load institutes">
            <TopInstitutes />
          </ErrorBoundary>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Recent Activities - Independent component with error boundary */}
        <ErrorBoundary title="Recent Activities" description="Failed to load activities">
          <RecentActivities />
        </ErrorBoundary>

        {/* Quick Actions & Events - Independent component with error boundary */}
        <ErrorBoundary title="Quick Actions & Events" description="Failed to load events">
          <QuickActionsEvents />
        </ErrorBoundary>
      </div>
    </div>
  );
}