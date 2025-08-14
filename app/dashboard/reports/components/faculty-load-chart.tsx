"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Pie, PieChart, Cell } from "recharts";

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
    label: "Faculty Count",
    color: "hsl(var(--chart-1))",
  },
} satisfies ChartConfig;

const COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

export function FacultyLoadChart() {
  const { data, isLoading } = useFacultyDistribution();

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

  const loadData = data?.loadDistribution || [];
  const typeData = data?.facultyTypeDistribution || [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Faculty Load Distribution</CardTitle>
        <CardDescription>
          Teaching load distribution across faculty members
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          {/* Load Distribution Bar Chart */}
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-2">Load Units Range</p>
            {loadData.length > 0 ? (
              <ChartContainer config={chartConfig} className="h-[200px] w-full">
                <BarChart
                  data={loadData}
                  margin={{
                    top: 10,
                    right: 10,
                    bottom: 20,
                    left: 10,
                  }}
                >
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis
                    dataKey="range"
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
                    dataKey="faculty"
                    fill="var(--color-faculty)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ChartContainer>
            ) : (
              <div className="flex items-center justify-center h-[200px] text-muted-foreground text-sm">
                No load data available
              </div>
            )}
          </div>

          {/* Faculty Type Pie Chart */}
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-2">Faculty Types</p>
            {typeData.length > 0 ? (
              <ChartContainer config={chartConfig} className="h-[200px] w-full">
                <PieChart>
                  <ChartTooltip
                    cursor={false}
                    content={
                      <ChartTooltipContent 
                        formatter={(value, name) => {
                          return [`Count: ${value}`, ""];
                        }}
                      />
                    }
                  />
                  <Pie
                    data={typeData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ type, count }) => `${type}: ${count}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                    nameKey="type"
                  >
                    {typeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ChartContainer>
            ) : (
              <div className="flex items-center justify-center h-[200px] text-muted-foreground text-sm">
                No faculty type data
              </div>
            )}
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex-col gap-2 text-sm">
        <div className="flex items-center gap-2 leading-none font-medium">
          Total Faculty: {data?.statistics?.totalFaculty || 0}
        </div>
        <div className="text-muted-foreground leading-none">
          Distributed across {data?.statistics?.facultyTypes || 0} employment types
        </div>
      </CardFooter>
    </Card>
  );
}