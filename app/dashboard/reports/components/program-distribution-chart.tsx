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
} from "@/components/ui/chart";
import { useCourseAnalytics } from "../hooks/use-reports";
import { Skeleton } from "@/components/ui/skeleton";

const chartConfig = {
  courses: {
    label: "Courses",
    color: "hsl(var(--chart-3))",
  },
} satisfies ChartConfig;

export function ProgramDistributionChart() {
  const { data, isLoading } = useCourseAnalytics();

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

  const programData = data?.programDistribution || [];
  const stats = data?.statistics || {};

  return (
    <Card>
      <CardHeader>
        <CardTitle>Courses by Program</CardTitle>
        <CardDescription>
          Course distribution across academic programs
        </CardDescription>
      </CardHeader>
      <CardContent>
        {programData.length > 0 ? (
          <ChartContainer config={chartConfig} className="h-[250px] w-full">
            <BarChart
              data={programData}
              layout="horizontal"
              margin={{
                top: 10,
                right: 10,
                bottom: 10,
                left: 80,
              }}
            >
              <CartesianGrid horizontal={false} strokeDasharray="3 3" />
              <XAxis
                type="number"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11 }}
              />
              <YAxis
                dataKey="program"
                type="category"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11 }}
                width={70}
              />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent 
                    formatter={(value) => [`${value} courses`, ""]}
                  />
                }
              />
              <Bar
                dataKey="courses"
                fill="var(--color-courses)"
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ChartContainer>
        ) : (
          <div className="flex items-center justify-center h-[250px] text-muted-foreground">
            No program data available
          </div>
        )}
      </CardContent>
      <CardFooter className="flex-col gap-2 text-sm">
        <div className="flex items-center gap-2 leading-none font-medium">
          Total: {stats.totalCourses} courses across {stats.totalPrograms} programs
        </div>
        <div className="text-muted-foreground leading-none">
          Average: {stats.averageSectionsPerCourse} sections per course
        </div>
      </CardFooter>
    </Card>
  );
}