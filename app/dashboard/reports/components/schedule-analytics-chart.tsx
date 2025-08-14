"use client";

import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { useScheduleAnalytics } from "../hooks/use-reports";
import { Skeleton } from "@/components/ui/skeleton";
import { Calendar, Clock } from "lucide-react";

const chartConfig = {
  schedules: {
    label: "Schedules",
    color: "hsl(var(--chart-1))",
  },
} satisfies ChartConfig;

export function ScheduleAnalyticsChart() {
  const { data, isLoading } = useScheduleAnalytics();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-64 mt-2" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[250px] w-full" />
        </CardContent>
      </Card>
    );
  }

  const dayData = data?.dayDistribution || [];
  const timeSlotData = data?.timeSlotDistribution || [];
  const stats = data?.statistics || {};

  return (
    <Card>
      <CardHeader>
        <CardTitle>Schedule Distribution</CardTitle>
        <CardDescription>
          Class schedules by day of week and time slots
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Day Distribution */}
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Weekly Distribution
            </p>
            {dayData.length > 0 ? (
              <ChartContainer config={chartConfig} className="h-[120px] w-full">
                <LineChart
                  data={dayData}
                  margin={{
                    top: 5,
                    right: 10,
                    bottom: 20,
                    left: 10,
                  }}
                >
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis
                    dataKey="abbreviation"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11 }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11 }}
                  />
                  <ChartTooltip
                    cursor={false}
                    content={
                      <ChartTooltipContent 
                        formatter={(value) => [`${value} schedules`, ""]}
                      />
                    }
                  />
                  <Line
                    type="monotone"
                    dataKey="schedules"
                    stroke="var(--color-schedules)"
                    strokeWidth={2}
                    dot={{ fill: "var(--color-schedules)", r: 4 }}
                  />
                </LineChart>
              </ChartContainer>
            ) : (
              <div className="flex items-center justify-center h-[120px] text-muted-foreground text-sm">
                No schedule data available
              </div>
            )}
          </div>

          {/* Time Slot Distribution */}
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Time Slot Distribution
            </p>
            {timeSlotData.length > 0 ? (
              <ChartContainer config={chartConfig} className="h-[100px] w-full">
                <BarChart
                  data={timeSlotData}
                  layout="horizontal"
                  margin={{
                    top: 5,
                    right: 10,
                    bottom: 20,
                    left: 10,
                  }}
                >
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis
                    dataKey="timeSlot"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11 }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11 }}
                  />
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent hideLabel />}
                  />
                  <Bar
                    dataKey="schedules"
                    fill="var(--color-schedules)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ChartContainer>
            ) : (
              <div className="flex items-center justify-center h-[100px] text-muted-foreground text-sm">
                No time slot data available
              </div>
            )}
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex-col gap-2 text-sm">
        <div className="flex items-center gap-2 leading-none font-medium">
          Total: {stats.totalSchedules} schedules ({stats.activeSchedules} active)
        </div>
        <div className="text-muted-foreground leading-none">
          Peak hours: {stats.peakHours?.join(", ") || "N/A"}
        </div>
      </CardFooter>
    </Card>
  );
}