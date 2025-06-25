"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, Users, Calendar, BookOpen, TrendingUp, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const enrollmentData = [
  { month: "2024-01", BTECH: 1245, IE: 387 },
  { month: "2024-02", BTECH: 1298, IE: 392 },
  { month: "2024-03", BTECH: 1325, IE: 405 },
  { month: "2024-04", BTECH: 1289, IE: 398 },
  { month: "2024-05", BTECH: 1356, IE: 412 },
  { month: "2024-06", BTECH: 1378, IE: 418 },
  { month: "2024-07", BTECH: 1402, IE: 425 },
  { month: "2024-08", BTECH: 1387, IE: 420 },
  { month: "2024-09", BTECH: 1425, IE: 435 },
  { month: "2024-10", BTECH: 1456, IE: 442 },
  { month: "2024-11", BTECH: 1489, IE: 448 },
  { month: "2024-12", BTECH: 1512, IE: 455 },
];

const chartConfig = {
  BTECH: {
    label: "BTECH",
    color: "hsl(var(--chart-1))",
  },
  IE: {
    label: "IE",
    color: "hsl(var(--chart-2))",
  },
} satisfies ChartConfig;

export default function DashboardPage() {
  const [timeRange, setTimeRange] = React.useState("12m");
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">PROGRAM DIRECTOR'S DASHBOARD</h1>
        <p className="text-muted-foreground">
          Academic Year 2025-2026 1st Semester
        </p>
      </div>

      {/* Critical Alerts - Top Priority */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="bg-red-50 border-red-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-red-700">
              Critical Issues
            </CardTitle>
            <AlertCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">1</div>
            <p className="text-xs text-red-600">
              BEED-1F needs immediate attention
            </p>
            <Button variant="link" size="sm" className="mt-1 px-0 text-red-600" asChild>
              <Link href="/dashboard/sections">Resolve Issues</Link>
            </Button>
          </CardContent>
        </Card>
        
        <Card className="bg-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Programs
            </CardTitle>
            <BookOpen className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">37</div>
            <p className="text-xs text-muted-foreground">
              BTECH: 34 | IE: 3
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Faculty
            </CardTitle>
            <Users className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">550</div>
            <p className="text-xs text-muted-foreground">
              BTECH: 497 | IE: 53
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Active Sections
            </CardTitle>
            <Calendar className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">29</div>
            <p className="text-xs text-muted-foreground">
              Across all year levels
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Faculty Distribution */}
      <Card className="bg-white">
        <CardHeader>
          <CardTitle>Faculty Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="employment" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="employment">Employment Type</TabsTrigger>
              <TabsTrigger value="degree">Degree Level</TabsTrigger>
            </TabsList>
            <TabsContent value="employment" className="space-y-3">
              <div className="grid gap-3 grid-cols-3 md:grid-cols-5">
                <div className="text-center">
                  <div className="text-xl font-bold text-blue-600">15</div>
                  <p className="text-xs text-muted-foreground">Full-time</p>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold text-green-600">29</div>
                  <p className="text-xs text-muted-foreground">Part-time</p>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold text-purple-600">8</div>
                  <p className="text-xs text-muted-foreground">Guest Lecturer</p>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold text-gray-500">0</div>
                  <p className="text-xs text-muted-foreground">Permanent</p>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold text-orange-600">1</div>
                  <p className="text-xs text-muted-foreground">Casual</p>
                </div>
              </div>
            </TabsContent>
            <TabsContent value="degree" className="space-y-3">
              <div className="grid gap-4 grid-cols-3">
                <div className="text-center">
                  <div className="text-xl font-bold text-indigo-600">20</div>
                  <p className="text-xs text-muted-foreground">Doctorate</p>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold text-blue-600">27</div>
                  <p className="text-xs text-muted-foreground">Masters</p>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold text-green-600">6</div>
                  <p className="text-xs text-muted-foreground">Undergraduate</p>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Student Enrollment Trends */}
      <Card className="bg-white">
        <CardHeader className="flex items-center gap-2 space-y-0 border-b py-5 sm:flex-row">
          <div className="grid flex-1 gap-1">
            <CardTitle>Student Enrollment Trends</CardTitle>
            <CardDescription>
              Monthly enrollment across BTECH and IE programs
            </CardDescription>
          </div>
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger
              className="hidden w-[160px] rounded-lg sm:ml-auto sm:flex"
              aria-label="Select a value"
            >
              <SelectValue placeholder="Last 12 months" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="12m" className="rounded-lg">
                Last 12 months
              </SelectItem>
              <SelectItem value="6m" className="rounded-lg">
                Last 6 months
              </SelectItem>
              <SelectItem value="3m" className="rounded-lg">
                Last 3 months
              </SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
          <ChartContainer
            config={chartConfig}
            className="aspect-auto h-[250px] w-full"
          >
            <AreaChart data={enrollmentData}>
              <defs>
                <linearGradient id="fillBTECH" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="var(--color-BTECH)"
                    stopOpacity={0.8}
                  />
                  <stop
                    offset="95%"
                    stopColor="var(--color-BTECH)"
                    stopOpacity={0.1}
                  />
                </linearGradient>
                <linearGradient id="fillIE" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="var(--color-IE)"
                    stopOpacity={0.8}
                  />
                  <stop
                    offset="95%"
                    stopColor="var(--color-IE)"
                    stopOpacity={0.1}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="month"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={32}
                tickFormatter={(value) => {
                  const date = new Date(value)
                  return date.toLocaleDateString("en-US", {
                    month: "short",
                    year: "2-digit",
                  })
                }}
              />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    labelFormatter={(value) => {
                      return new Date(value).toLocaleDateString("en-US", {
                        month: "long",
                        year: "numeric",
                      })
                    }}
                    indicator="dot"
                  />
                }
              />
              <Area
                dataKey="IE"
                type="natural"
                fill="url(#fillIE)"
                stroke="var(--color-IE)"
                stackId="a"
              />
              <Area
                dataKey="BTECH"
                type="natural"
                fill="url(#fillBTECH)"
                stroke="var(--color-BTECH)"
                stackId="a"
              />
              <ChartLegend content={<ChartLegendContent />} />
            </AreaChart>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Schedule & Resource Status */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="bg-white">
          <CardHeader>
            <CardTitle>Schedule Progress</CardTitle>
            <CardDescription>Current semester scheduling status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Finalized
                </span>
                <span className="text-sm font-bold">0</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm flex items-center gap-2">
                  <Clock className="h-4 w-4 text-blue-500" />
                  Created
                </span>
                <span className="text-sm font-bold">112</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-orange-500" />
                  Forwarded
                </span>
                <span className="text-sm font-bold">96</span>
              </div>
              <div className="h-2 w-full rounded-full bg-muted">
                <div className="h-2 rounded-full bg-blue-500" style={{ width: "85%" }}></div>
              </div>
              <p className="text-xs text-muted-foreground">85% schedules in progress</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardHeader>
            <CardTitle>Key Performance Metrics</CardTitle>
            <CardDescription>Essential academic indicators</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Student Retention</span>
                <span className="text-sm font-bold text-green-600">92.5%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Graduate Employment</span>
                <span className="text-sm font-bold text-blue-600">94.3%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Room Utilization</span>
                <span className="text-sm font-bold text-purple-600">78.4%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Budget Utilized</span>
                <span className="text-sm font-bold text-orange-600">76.2%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="bg-white">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common tasks and reports</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-4">
            <Button variant="outline" className="justify-start" asChild>
              <Link href="/dashboard/sections">
                <AlertTriangle className="mr-2 h-4 w-4" />
                Resolve Section Issues
              </Link>
            </Button>
            <Button variant="outline" className="justify-start" asChild>
              <Link href="/dashboard/schedule">
                <Calendar className="mr-2 h-4 w-4" />
                Manage Schedules
              </Link>
            </Button>
            <Button variant="outline" className="justify-start" asChild>
              <Link href="/dashboard/faculty">
                <Users className="mr-2 h-4 w-4" />
                Faculty Workload
              </Link>
            </Button>
            <Button variant="outline" className="justify-start" asChild>
              <Link href="/dashboard/rooms">
                <BookOpen className="mr-2 h-4 w-4" />
                Room Allocation
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}