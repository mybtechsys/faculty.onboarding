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
  enrollment: {
    label: "Enrolled",
    color: "hsl(var(--chart-1))",
  },
  capacity: {
    label: "Capacity",
    color: "hsl(var(--chart-2))",
  },
} satisfies ChartConfig;

export function CourseEnrollmentChart() {
  const { data, isLoading } = useCourseAnalytics();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-60 mt-2" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[250px] w-full" />
        </CardContent>
      </Card>
    );
  }

  const chartData = data?.enrollmentData?.slice(0, 8) || [];
  const stats = data?.statistics || {};

  return (
    <Card>
      <CardHeader>
        <CardTitle>Course Enrollment Analysis</CardTitle>
        <CardDescription>
          Top courses by enrollment with capacity utilization
        </CardDescription>
      </CardHeader>
      <CardContent>
        {chartData.length > 0 ? (
          <ChartContainer config={chartConfig} className="h-[250px] w-full">
            <BarChart
              accessibilityLayer
              data={chartData}
              margin={{
                top: 20,
                right: 12,
                bottom: 60,
                left: 12,
              }}
            >
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="course"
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
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                tick={{ fontSize: 10 }}
              />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent 
                    formatter={(value, name) => {
                      if (name === "enrollment") return [`Enrolled: ${value}`, ""];
                      if (name === "capacity") return [`Capacity: ${value}`, ""];
                      return [value, name];
                    }}
                  />
                }
              />
              <Bar
                dataKey="enrollment"
                fill="var(--color-enrollment)"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="capacity"
                fill="var(--color-capacity)"
                radius={[4, 4, 0, 0]}
                opacity={0.3}
              />
            </BarChart>
          </ChartContainer>
        ) : (
          <div className="flex items-center justify-center h-[250px] text-muted-foreground">
            No enrollment data available
          </div>
        )}
      </CardContent>
      <CardFooter className="flex-col gap-2 text-sm">
        <div className="flex items-center gap-2 leading-none font-medium">
          Overall Utilization: {stats.overallUtilization}%
        </div>
        <div className="text-muted-foreground leading-none">
          {stats.totalEnrollment} students enrolled across {stats.totalSections} sections
        </div>
      </CardFooter>
    </Card>
  );
}
