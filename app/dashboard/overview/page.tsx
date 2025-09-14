"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Users, 
  GraduationCap, 
  School, 
  Building,
  TrendingUp,
  Activity,
  BookOpen,
  Home
} from "lucide-react";
import { 
  useDashboardKpi, 
  useFacultyAnalytics,
  useEnrollmentTrends,
  usePerformanceMetrics,
  useTopInstitutes
} from "../hooks/useDashboard";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export default function DashboardOverviewPage() {
  const { data: stats, isLoading: statsLoading } = useDashboardKpi();
  const { data: facultyAnalytics, isLoading: facultyLoading } = useFacultyAnalytics();
  const { data: enrollmentTrends, isLoading: trendsLoading } = useEnrollmentTrends();
  const { data: performance, isLoading: perfLoading } = usePerformanceMetrics();
  const { data: topInstitutes, isLoading: instituteLoading } = useTopInstitutes();

  // Transform faculty data for pie chart
  const facultyByTypeData = React.useMemo(() => {
    if (!facultyAnalytics?.facultyByType) return [];
    return Object.entries(facultyAnalytics.facultyByType)
      .filter(([_, value]) => value > 0)
      .map(([key, value]) => ({
        name: key.replace('_', ' '),
        value: value as number
      }));
  }, [facultyAnalytics]);

  const facultyByDegreeData = React.useMemo(() => {
    if (!facultyAnalytics?.facultyByDegree) return [];
    return Object.entries(facultyAnalytics.facultyByDegree)
      .filter(([_, value]) => value > 0)
      .map(([key, value]) => ({
        name: key === 'DOCTORATE' ? 'Doctorate' : key === 'MASTERS' ? 'Masters' : 'Undergraduate',
        value: value as number
      }));
  }, [facultyAnalytics]);

  // Format enrollment trends for chart
  const enrollmentChartData = React.useMemo(() => {
    if (!enrollmentTrends || !Array.isArray(enrollmentTrends)) return [];
    return enrollmentTrends.slice(-6).map(trend => ({
      month: trend.month.split('-')[1] + '/' + trend.month.split('-')[0].slice(2),
      BTech: trend.btech,
      IE: trend.ie,
      Total: trend.total
    }));
  }, [enrollmentTrends]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Real-time system analytics and reports
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Faculty</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">{stats?.totalFaculty || 0}</div>
                <p className="text-xs text-muted-foreground">
                  {stats?.activeFaculty || 0} active
                </p>
                <div className="mt-1 text-xs text-green-600">
                  {stats?.totalFaculty > 0 
                    ? `${Math.round((stats.activeFaculty / stats.totalFaculty) * 100)}% active`
                    : '0% active'}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Programs</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">{stats?.activePrograms || 0}</div>
                <p className="text-xs text-muted-foreground">
                  {stats?.totalPrograms || 0} total
                </p>
                <div className="mt-1 text-xs text-blue-600">
                  {stats?.totalPrograms > 0 
                    ? `${Math.round((stats.activePrograms / stats.totalPrograms) * 100)}% active`
                    : '0% active'}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sections</CardTitle>
            <School className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">{stats?.activeSections || 0}</div>
                <p className="text-xs text-muted-foreground">
                  {stats?.totalSections || 0} total
                </p>
                <div className="mt-1 text-xs text-purple-600">
                  {stats?.totalSections > 0 
                    ? `${Math.round((stats.activeSections / stats.totalSections) * 100)}% active`
                    : '0% active'}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Room Utilization</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <>
                <div className="text-2xl font-bold">
                  {Math.round(stats?.roomUtilization || 0)}%
                </div>
                <p className="text-xs text-muted-foreground">
                  {stats?.totalRooms || 0} total rooms
                </p>
                <div className="mt-1 text-xs text-orange-600">
                  {stats?.roomUtilization > 75 ? 'High utilization' : 
                   stats?.roomUtilization > 50 ? 'Moderate utilization' : 
                   'Low utilization'}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Faculty Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Faculty Distribution by Type</CardTitle>
          </CardHeader>
          <CardContent>
            {facultyLoading ? (
              <Skeleton className="h-[350px]" />
            ) : facultyByTypeData.length > 0 ? (
              <ResponsiveContainer width="100%" height={350}>
                <PieChart>
                  <Pie
                    data={facultyByTypeData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={120}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {facultyByTypeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[350px] text-muted-foreground">
                No faculty data available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Faculty by Degree */}
        <Card>
          <CardHeader>
            <CardTitle>Faculty by Degree Level</CardTitle>
          </CardHeader>
          <CardContent>
            {facultyLoading ? (
              <Skeleton className="h-[350px]" />
            ) : facultyByDegreeData.length > 0 ? (
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={facultyByDegreeData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#8884d8">
                    {facultyByDegreeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-[350px] text-muted-foreground">
                No degree data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Section Creation Trends Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Section Trends (Estimated Enrollment)</CardTitle>
        </CardHeader>
        <CardContent>
          {trendsLoading ? (
            <Skeleton className="h-[300px]" />
          ) : enrollmentChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={enrollmentChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="BTech" stroke="#8884d8" strokeWidth={2} />
                <Line type="monotone" dataKey="IE" stroke="#82ca9d" strokeWidth={2} />
                <Line type="monotone" dataKey="Total" stroke="#ffc658" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-muted-foreground">
              No enrollment data available
            </div>
          )}
        </CardContent>
      </Card>

      {/* Bottom Row */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Performance Metrics */}
        <Card>
          <CardHeader>
            <CardTitle>Performance Metrics</CardTitle>
          </CardHeader>
          <CardContent>
            {perfLoading ? (
              <Skeleton className="h-[150px]" />
            ) : (
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm">
                    <span>Faculty Utilization</span>
                    <span className="font-medium">{Math.round(performance?.studentRetention || 0)}%</span>
                  </div>
                  <div className="mt-1 h-2 bg-gray-200 rounded">
                    <div 
                      className="h-2 bg-blue-500 rounded" 
                      style={{ width: `${performance?.studentRetention || 0}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm">
                    <span>Section Fill Rate</span>
                    <span className="font-medium">{Math.round(performance?.graduateEmployment || 0)}%</span>
                  </div>
                  <div className="mt-1 h-2 bg-gray-200 rounded">
                    <div 
                      className="h-2 bg-green-500 rounded" 
                      style={{ width: `${performance?.graduateEmployment || 0}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm">
                    <span>Room Utilization</span>
                    <span className="font-medium">{Math.round(performance?.roomUtilization || 0)}%</span>
                  </div>
                  <div className="mt-1 h-2 bg-gray-200 rounded">
                    <div 
                      className="h-2 bg-purple-500 rounded" 
                      style={{ width: `${performance?.roomUtilization || 0}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm">
                    <span>System Activity Rate</span>
                    <span className="font-medium">{Math.round(performance?.budgetUtilized || 0)}%</span>
                  </div>
                  <div className="mt-1 h-2 bg-gray-200 rounded">
                    <div 
                      className="h-2 bg-orange-500 rounded" 
                      style={{ width: `${performance?.budgetUtilized || 0}%` }}
                    />
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Institutes */}
        <Card>
          <CardHeader>
            <CardTitle>Top Institutes by Programs</CardTitle>
          </CardHeader>
          <CardContent>
            {instituteLoading ? (
              <Skeleton className="h-[150px]" />
            ) : topInstitutes && topInstitutes.length > 0 ? (
              <div className="space-y-3">
                {topInstitutes.slice(0, 5).map((institute, index) => (
                  <div key={institute.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-sm font-medium">
                        {index + 1}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{institute.shortName}</p>
                        <p className="text-xs text-muted-foreground">
                          {institute.programCount} programs, {institute.facultyCount} faculty
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center h-[150px] text-muted-foreground">
                No institute data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}