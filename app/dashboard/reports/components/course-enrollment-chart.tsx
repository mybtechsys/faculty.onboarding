"use client";

import { TrendingUp } from "lucide-react";
import { Bar, BarChart, XAxis, YAxis } from "recharts";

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

const chartData = [
  {
    program: "computer-science",
    enrolled: 120,
    fill: "var(--color-computer-science)",
  },
  { program: "electrical", enrolled: 85, fill: "var(--color-electrical)" },
  { program: "mechanical", enrolled: 75, fill: "var(--color-mechanical)" },
  {
    program: "business-admin",
    enrolled: 60,
    fill: "var(--color-business-admin)",
  },
  { program: "other", enrolled: 20, fill: "var(--color-other)" },
];

const chartConfig = {
  enrolled: {
    label: "Enrolled Students",
  },
  "computer-science": {
    label: "Computer Science",
    color: "hsl(var(--chart-1))",
  },
  electrical: {
    label: "Electrical Engineering",
    color: "hsl(var(--chart-2))",
  },
  mechanical: {
    label: "Mechanical Engineering",
    color: "hsl(var(--chart-3))",
  },
  "business-admin": {
    label: "Business Administration",
    color: "hsl(var(--chart-4))",
  },
  other: {
    label: "Other Programs",
    color: "hsl(var(--chart-5))",
  },
} satisfies ChartConfig;

export function CourseEnrollmentChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Course Enrollment</CardTitle>
        <CardDescription>
          Students per Program - Current Semester
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <BarChart
            accessibilityLayer
            data={chartData}
            layout="vertical"
            margin={{
              left: 0,
            }}
          >
            <YAxis
              dataKey="program"
              type="category"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              tickFormatter={(value) =>
                chartConfig[value as keyof typeof chartConfig]?.label
              }
            />
            <XAxis dataKey="enrolled" type="number" hide />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <Bar dataKey="enrolled" layout="vertical" radius={5} />
          </BarChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 leading-none font-medium">
          Enrollment increased by 28.6% this semester{" "}
          <TrendingUp className="h-4 w-4" />
        </div>
        <div className="text-muted-foreground leading-none">
          Total of 360 students enrolled across all programs
        </div>
      </CardFooter>
    </Card>
  );
}
