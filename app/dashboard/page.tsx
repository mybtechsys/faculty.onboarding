"use client";

import { format } from "date-fns";
import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  Building,
  Calendar,
  CalendarDays,
  CheckCircle,
  Clock,
  GraduationCap,
  School,
  TrendingUp,
  UserPlus,
  Users,
} from "lucide-react";
import Link from "next/link";
import * as React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
  useDashboardActivities,
  useDashboardStats,
  useDashboardTrends,
} from "./hooks/useDashboard";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8"];

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendValue,
  color = "blue",
  loading = false,
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ElementType;
  trend?: "up" | "down";
  trendValue?: string;
  color?: "blue" | "green" | "purple" | "orange" | "red";
  loading?: boolean;
}) {
  const colorClasses = {
    blue: "text-blue-600 bg-blue-100",
    green: "text-green-600 bg-green-100",
    purple: "text-purple-600 bg-purple-100",
    orange: "text-orange-600 bg-orange-100",
    red: "text-red-600 bg-red-100",
  };

  const trendColorClasses = {
    up: "text-green-600",
    down: "text-red-600",
  };

  if (loading) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <Skeleton className="h-4 w-[100px]" />
          <Skeleton className="h-8 w-8 rounded-full" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-8 w-[60px]" />
          <Skeleton className="h-4 w-[80px] mt-2" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div className={cn("p-2 rounded-lg", colorClasses[color])}>
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline justify-between">
          <div className="text-2xl font-bold">{value}</div>
          {trend && trendValue && (
            <div
              className={cn(
                "flex items-center text-sm",
                trendColorClasses[trend]
              )}
            >
              {trend === "up" ? (
                <ArrowUpRight className="h-4 w-4 mr-1" />
              ) : (
                <ArrowDownRight className="h-4 w-4 mr-1" />
              )}
              {trendValue}
            </div>
          )}
        </div>
        {subtitle && (
          <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
        )}
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const [timeRange, setTimeRange] = React.useState("12m");
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: trends, isLoading: trendsLoading } = useDashboardTrends();
  const { data: activities, isLoading: activitiesLoading } =
    useDashboardActivities();

  const pieData = stats
    ? [
        { name: "Full-time", value: stats.facultyByType.FULL_TIME },
        { name: "Part-time", value: stats.facultyByType.PART_TIME },
        { name: "Guest", value: stats.facultyByType.GUEST_LECTURER },
        { name: "Permanent", value: stats.facultyByType.PERMANENT },
        { name: "Casual", value: stats.facultyByType.CASUAL },
      ].filter((item) => item.value > 0)
    : [];

  const degreeData = stats
    ? [
        { degree: "Doctorate", count: stats.facultyByDegree.DOCTORATE },
        { degree: "Masters", count: stats.facultyByDegree.MASTERS },
        { degree: "Undergraduate", count: stats.facultyByDegree.UNDERGRADUATE },
      ]
    : [];

  const scheduleProgressPercentage = stats
    ? Math.round(
        (stats.scheduleProgress.forwarded / stats.scheduleProgress.created) *
          100
      )
    : 0;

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

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Faculty"
          value={stats?.totalFaculty || 0}
          subtitle={`${stats?.activeFaculty || 0} active members`}
          icon={Users}
          color="blue"
          trend="up"
          trendValue="+12.5%"
          loading={statsLoading}
        />
        <StatCard
          title="Active Programs"
          value={stats?.activePrograms || 0}
          subtitle={`${stats?.totalPrograms || 0} total programs`}
          icon={GraduationCap}
          color="green"
          trend="up"
          trendValue="+5.2%"
          loading={statsLoading}
        />
        <StatCard
          title="Active Sections"
          value={stats?.activeSections || 0}
          subtitle={`${stats?.totalSections || 0} total sections`}
          icon={School}
          color="purple"
          loading={statsLoading}
        />
        <StatCard
          title="Room Utilization"
          value={`${Math.round(
            stats?.performanceMetrics?.roomUtilization || 0
          )}%`}
          subtitle={`${stats?.totalRooms || 0} total rooms`}
          icon={Building}
          color="orange"
          trend="up"
          trendValue="+2.3%"
          loading={statsLoading}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-4 lg:grid-cols-7">
        {/* Left Column - 4 cols */}
        <div className="lg:col-span-4 space-y-4">
          {/* Enrollment Trends Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Student Enrollment Trends</CardTitle>
              <CardDescription>
                Monthly enrollment growth across programs
              </CardDescription>
            </CardHeader>
            <CardContent>
              {trendsLoading ? (
                <Skeleton className="h-[300px] w-full" />
              ) : (
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={trends?.enrollmentTrends || []}>
                    <defs>
                      <linearGradient
                        id="colorBtech"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#8884d8"
                          stopOpacity={0.8}
                        />
                        <stop
                          offset="95%"
                          stopColor="#8884d8"
                          stopOpacity={0}
                        />
                      </linearGradient>
                      <linearGradient id="colorIe" x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="5%"
                          stopColor="#82ca9d"
                          stopOpacity={0.8}
                        />
                        <stop
                          offset="95%"
                          stopColor="#82ca9d"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="month"
                      tickFormatter={(value) => {
                        const date = new Date(value);
                        return date.toLocaleDateString("en-US", {
                          month: "short",
                        });
                      }}
                    />
                    <YAxis />
                    <Tooltip
                      labelFormatter={(value) => {
                        return new Date(value).toLocaleDateString("en-US", {
                          month: "long",
                          year: "numeric",
                        });
                      }}
                    />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="btech"
                      stroke="#8884d8"
                      fillOpacity={1}
                      fill="url(#colorBtech)"
                      name="BTECH"
                    />
                    <Area
                      type="monotone"
                      dataKey="ie"
                      stroke="#82ca9d"
                      fillOpacity={1}
                      fill="url(#colorIe)"
                      name="IE"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          {/* Faculty Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Faculty Analytics</CardTitle>
              <CardDescription>
                Employment type and academic distribution
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="employment" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="employment">Employment Type</TabsTrigger>
                  <TabsTrigger value="degree">Degree Distribution</TabsTrigger>
                </TabsList>
                <TabsContent value="employment" className="mt-4">
                  {statsLoading ? (
                    <Skeleton className="h-[250px] w-full" />
                  ) : (
                    <div className="flex items-center justify-center">
                      <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                          <Pie
                            data={pieData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) =>
                              `${name}: ${(percent * 100).toFixed(0)}%`
                            }
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {pieData.map((entry, index) => (
                              <Cell
                                key={`cell-${index}`}
                                fill={COLORS[index % COLORS.length]}
                              />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </TabsContent>
                <TabsContent value="degree" className="mt-4">
                  {statsLoading ? (
                    <Skeleton className="h-[250px] w-full" />
                  ) : (
                    <ResponsiveContainer width="100%" height={250}>
                      <BarChart data={degreeData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="degree" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="count" fill="#8884d8" />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - 3 cols */}
        <div className="lg:col-span-3 space-y-4">
          {/* Performance Metrics */}
          <Card>
            <CardHeader>
              <CardTitle>Key Performance Indicators</CardTitle>
              <CardDescription>
                Institutional performance metrics
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Student Retention</span>
                  <span className="text-sm font-bold text-green-600">
                    {stats?.performanceMetrics?.studentRetention || 0}%
                  </span>
                </div>
                <Progress
                  value={stats?.performanceMetrics?.studentRetention || 0}
                  className="h-2"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    Graduate Employment
                  </span>
                  <span className="text-sm font-bold text-blue-600">
                    {stats?.performanceMetrics?.graduateEmployment || 0}%
                  </span>
                </div>
                <Progress
                  value={stats?.performanceMetrics?.graduateEmployment || 0}
                  className="h-2"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Room Utilization</span>
                  <span className="text-sm font-bold text-purple-600">
                    {Math.round(
                      stats?.performanceMetrics?.roomUtilization || 0
                    )}
                    %
                  </span>
                </div>
                <Progress
                  value={Math.round(
                    stats?.performanceMetrics?.roomUtilization || 0
                  )}
                  className="h-2"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Budget Utilized</span>
                  <span className="text-sm font-bold text-orange-600">
                    {stats?.performanceMetrics?.budgetUtilized || 0}%
                  </span>
                </div>
                <Progress
                  value={stats?.performanceMetrics?.budgetUtilized || 0}
                  className="h-2"
                />
              </div>
            </CardContent>
          </Card>

          {/* Schedule Progress */}
          <Card>
            <CardHeader>
              <CardTitle>Schedule Management</CardTitle>
              <CardDescription>
                Current semester scheduling progress
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Overall Progress</span>
                    <span className="font-medium">
                      {scheduleProgressPercentage}%
                    </span>
                  </div>
                  <Progress
                    value={scheduleProgressPercentage}
                    className="h-3"
                  />
                </div>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-green-600">
                      {stats?.scheduleProgress?.finalized || 0}
                    </div>
                    <p className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                      <CheckCircle className="h-3 w-3" />
                      Finalized
                    </p>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-blue-600">
                      {stats?.scheduleProgress?.created || 0}
                    </div>
                    <p className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                      <Clock className="h-3 w-3" />
                      Created
                    </p>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-orange-600">
                      {stats?.scheduleProgress?.forwarded || 0}
                    </div>
                    <p className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                      <TrendingUp className="h-3 w-3" />
                      Forwarded
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Top Institutes */}
          <Card>
            <CardHeader>
              <CardTitle>Top Institutes</CardTitle>
              <CardDescription>By program and faculty count</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {statsLoading
                  ? Array.from({ length: 5 }).map((_, i) => (
                      <Skeleton key={i} className="h-12 w-full" />
                    ))
                  : stats?.topInstitutes?.slice(0, 5).map((institute) => (
                      <div
                        key={institute.id}
                        className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <span className="text-xs font-bold text-primary">
                              {institute.shortName.slice(0, 2)}
                            </span>
                          </div>
                          <div>
                            <p className="text-sm font-medium">
                              {institute.shortName}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {institute.name}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-4 text-right">
                          <div>
                            <p className="text-sm font-bold">
                              {institute.programCount}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Programs
                            </p>
                          </div>
                          <div>
                            <p className="text-sm font-bold">
                              {institute.facultyCount}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Faculty
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Recent Activities */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activities</CardTitle>
            <CardDescription>Latest system updates and changes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activitiesLoading
                ? Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))
                : activities?.recentActivities
                    ?.slice(0, 5)
                    .map((activity, index) => (
                      <div key={index} className="flex items-start gap-3">
                        <div
                          className={cn(
                            "mt-1 p-2 rounded-lg",
                            activity.type === "faculty"
                              ? "bg-blue-100 text-blue-600"
                              : "bg-green-100 text-green-600"
                          )}
                        >
                          <UserPlus className="h-4 w-4" />
                        </div>
                        <div className="flex-1 space-y-1">
                          <p className="text-sm font-medium">
                            {activity.title}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {activity.description}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {format(
                              new Date(activity.timestamp),
                              "MMM d, h:mm a"
                            )}
                          </p>
                        </div>
                      </div>
                    ))}
            </div>
            <Button variant="link" className="mt-4 p-0" asChild>
              <Link href="/dashboard/activities">View all activities</Link>
            </Button>
          </CardContent>
        </Card>

        {/* Quick Actions & Upcoming Events */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions & Events</CardTitle>
            <CardDescription>Shortcuts and upcoming deadlines</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="actions" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="actions">Quick Actions</TabsTrigger>
                <TabsTrigger value="events">Upcoming Events</TabsTrigger>
              </TabsList>
              <TabsContent value="actions" className="mt-4 space-y-2">
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  asChild
                >
                  <Link href="/dashboard/faculty/new">
                    <UserPlus className="mr-2 h-4 w-4" />
                    Add New Faculty
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  asChild
                >
                  <Link href="/dashboard/schedule">
                    <Calendar className="mr-2 h-4 w-4" />
                    Manage Schedules
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  asChild
                >
                  <Link href="/dashboard/programs/new">
                    <GraduationCap className="mr-2 h-4 w-4" />
                    Create Program
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  asChild
                >
                  <Link href="/dashboard/reports">
                    <BarChart3 className="mr-2 h-4 w-4" />
                    Generate Reports
                  </Link>
                </Button>
              </TabsContent>
              <TabsContent value="events" className="mt-4 space-y-3">
                {activitiesLoading
                  ? Array.from({ length: 4 }).map((_, i) => (
                      <Skeleton key={i} className="h-14 w-full" />
                    ))
                  : activities?.upcomingEvents
                      ?.slice(0, 4)
                      .map((event, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors"
                        >
                          <div className="p-2 rounded-lg bg-primary/10 text-primary">
                            <CalendarDays className="h-4 w-4" />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-medium">{event.title}</p>
                            <p className="text-xs text-muted-foreground">
                              {format(new Date(event.date), "MMM d, yyyy")}
                            </p>
                          </div>
                          <Badge variant="outline" className="text-xs">
                            {event.type}
                          </Badge>
                        </div>
                      ))}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
