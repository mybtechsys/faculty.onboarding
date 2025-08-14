"use client";

import { TrendingUp } from "lucide-react";
import { Bar, BarChart, CartesianGrid, LabelList, RadialBar, RadialBarChart, XAxis, YAxis } from "recharts";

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
import { useFacultyDistribution } from "../hooks/use-reports";
import { Skeleton } from "@/components/ui/skeleton";

const chartConfig = {
  faculty: {
    label: "Faculty",
  },
  chart1: {
    label: "Institute 1",
    color: "hsl(var(--chart-1))",
  },
  chart2: {
    label: "Institute 2",
    color: "hsl(var(--chart-2))",
  },
  chart3: {
    label: "Institute 3",
    color: "hsl(var(--chart-3))",
  },
  chart4: {
    label: "Institute 4",
    color: "hsl(var(--chart-4))",
  },
  chart5: {
    label: "Institute 5",
    color: "hsl(var(--chart-5))",
  },
} satisfies ChartConfig;

export function FacultyDistributionChart() {
  const { data, isLoading } = useFacultyDistribution();

  if (isLoading) {
    return (
      <Card className="flex flex-col">
        <CardHeader className="items-center pb-0">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-32 mt-2" />
        </CardHeader>
        <CardContent className="flex-1 pb-0">
          <Skeleton className="h-[250px] w-full" />
        </CardContent>
      </Card>
    );
  }

  const chartData = data?.instituteDistribution || [];
  const stats = data?.statistics || {};

  return (
    <Card className="flex flex-col">
      <CardHeader className="items-center pb-0">
        <CardTitle>Faculty Distribution by Institute</CardTitle>
        <CardDescription>Faculty allocation across institutes</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        {chartData.length > 0 ? (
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
                content={<ChartTooltipContent hideLabel nameKey="institute" />}
              />
              <RadialBar dataKey="faculty" background>
                <LabelList
                  position="insideStart"
                  dataKey="institute"
                  className="fill-white capitalize mix-blend-luminosity"
                  fontSize={11}
                  formatter={(value: string) => 
                    value.length > 10 ? value.substring(0, 10) + "..." : value
                  }
                />
              </RadialBar>
            </RadialBarChart>
          </ChartContainer>
        ) : (
          <div className="flex items-center justify-center h-[250px] text-muted-foreground">
            No data available
          </div>
        )}
      </CardContent>
      <CardFooter className="flex-col gap-2 text-sm">
        <div className="flex items-center gap-2 leading-none font-medium">
          Total: {stats.totalFaculty} faculty across {stats.totalInstitutes} institutes
          <TrendingUp className="h-4 w-4" />
        </div>
        <div className="text-muted-foreground leading-none">
          Average of {stats.averageFacultyPerInstitute} faculty per institute
        </div>
      </CardFooter>
    </Card>
  );
}