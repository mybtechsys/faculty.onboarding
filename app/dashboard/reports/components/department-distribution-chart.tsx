"use client";

import { TrendingUp } from "lucide-react";
import { LabelList, RadialBar, RadialBarChart } from "recharts";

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
  { department: "engineering", faculty: 18, fill: "var(--color-engineering)" },
  { department: "science", faculty: 15, fill: "var(--color-science)" },
  { department: "business", faculty: 12, fill: "var(--color-business)" },
  { department: "arts", faculty: 10, fill: "var(--color-arts)" },
  { department: "other", faculty: 7, fill: "var(--color-other)" },
];

const chartConfig = {
  faculty: {
    label: "Faculty",
  },
  engineering: {
    label: "Engineering",
    color: "hsl(var(--chart-1))",
  },
  science: {
    label: "Science",
    color: "hsl(var(--chart-2))",
  },
  business: {
    label: "Business",
    color: "hsl(var(--chart-3))",
  },
  arts: {
    label: "Arts",
    color: "hsl(var(--chart-4))",
  },
  other: {
    label: "Other",
    color: "hsl(var(--chart-5))",
  },
} satisfies ChartConfig;

export function DepartmentDistributionChart() {
  return (
    <Card className="flex flex-col">
      <CardHeader className="items-center pb-0">
        <CardTitle>Faculty Distribution</CardTitle>
        <CardDescription>By Department - 2024</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square max-h-[250px]"
        >
          <RadialBarChart
            data={chartData}
            startAngle={-90}
            endAngle={380}
            innerRadius={30}
            outerRadius={110}
          >
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel nameKey="department" />}
            />
            <RadialBar dataKey="faculty" background>
              <LabelList
                position="insideStart"
                dataKey="department"
                className="fill-white capitalize mix-blend-luminosity"
                fontSize={11}
              />
            </RadialBar>
          </RadialBarChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col gap-2 text-sm">
        <div className="flex items-center gap-2 leading-none font-medium">
          Faculty count increased by 12.5% <TrendingUp className="h-4 w-4" />
        </div>
        <div className="text-muted-foreground leading-none">
          Total of 62 faculty members across all departments
        </div>
      </CardFooter>
    </Card>
  );
}
