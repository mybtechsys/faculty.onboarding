"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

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
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";
import { useScheduleAnalytics } from "../hooks/use-reports";
import { Skeleton } from "@/components/ui/skeleton";
import { Building } from "lucide-react";

const chartConfig = {
  schedules: {
    label: "Schedules",
    color: "hsl(var(--chart-4))",
  },
  utilization: {
    label: "Utilization %",
    color: "hsl(var(--chart-2))",
  },
} satisfies ChartConfig;

export function RoomUtilizationChart() {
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

  const roomData = data?.roomUtilization || [];
  const stats = data?.statistics || {};

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Room Utilization</CardTitle>
          <CardDescription>
            Top utilized rooms and facilities
          </CardDescription>
        </div>
        <Building className="h-5 w-5 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        {roomData.length > 0 ? (
          <ChartContainer config={chartConfig} className="h-[250px] w-full">
            <BarChart
              data={roomData}
              margin={{
                top: 20,
                right: 10,
                bottom: 60,
                left: 10,
              }}
            >
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis
                dataKey="room"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                angle={-45}
                textAnchor="end"
                height={80}
                interval={0}
                tick={{ fontSize: 10 }}
              />
              <YAxis
                yAxisId="left"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11 }}
                label={{ value: "Schedules", angle: -90, position: "insideLeft" }}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11 }}
                label={{ value: "Utilization %", angle: 90, position: "insideRight" }}
              />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent 
                    formatter={(value, name) => {
                      if (name === "schedules") return [`Schedules: ${value}`, ""];
                      if (name === "utilization") return [`Utilization: ${value}%`, ""];
                      return [value, name];
                    }}
                  />
                }
              />
              <Bar
                yAxisId="left"
                dataKey="schedules"
                fill="var(--color-schedules)"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                yAxisId="right"
                dataKey="utilization"
                fill="var(--color-utilization)"
                radius={[4, 4, 0, 0]}
                opacity={0.6}
              />
            </BarChart>
          </ChartContainer>
        ) : (
          <div className="flex items-center justify-center h-[250px] text-muted-foreground">
            No room utilization data available
          </div>
        )}
      </CardContent>
      <CardFooter className="flex-col gap-2 text-sm">
        <div className="flex items-center gap-2 leading-none font-medium">
          Room Occupancy Rate: {stats.roomOccupancyRate}%
        </div>
        <div className="text-muted-foreground leading-none">
          {stats.totalRooms} rooms available, {Math.round(stats.totalRooms * stats.roomOccupancyRate / 100)} in use
        </div>
      </CardFooter>
    </Card>
  );
}