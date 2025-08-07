"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useFacultyAnalytics } from "../hooks/useDashboard";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8"];

export function FacultyAnalytics() {
  // Use granular faculty analytics endpoint
  const { data: stats, isLoading, error } = useFacultyAnalytics();

  const pieData = stats
    ? [
        { name: "Full-time", value: stats.facultyByType?.FULL_TIME || 0 },
        { name: "Part-time", value: stats.facultyByType?.PART_TIME || 0 },
        { name: "Guest", value: stats.facultyByType?.GUEST_LECTURER || 0 },
        { name: "Permanent", value: stats.facultyByType?.PERMANENT || 0 },
        { name: "Casual", value: stats.facultyByType?.CASUAL || 0 },
      ].filter((item) => item.value > 0)
    : [];

  const degreeData = stats
    ? [
        { degree: "Doctorate", count: stats.facultyByDegree?.DOCTORATE || 0 },
        { degree: "Masters", count: stats.facultyByDegree?.MASTERS || 0 },
        { degree: "Undergraduate", count: stats.facultyByDegree?.UNDERGRADUATE || 0 },
      ]
    : [];

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Faculty Analytics</CardTitle>
          <CardDescription>
            Employment type and academic distribution
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[250px] flex items-center justify-center text-muted-foreground">
            Failed to load faculty data
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Faculty Analytics</CardTitle>
        <CardDescription>
          Employment type and academic distribution
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="employment" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="employment">Employment Type</TabsTrigger>
            <TabsTrigger value="degree">Degree Distribution</TabsTrigger>
          </TabsList>
          <TabsContent value="employment" className="mt-4">
            {isLoading ? (
              <Skeleton className="h-[250px] w-full" />
            ) : (
              <div className="flex items-center justify-center">
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) =>
                        `${name}: ${(percent * 100).toFixed(0)}%`
                      }
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </TabsContent>
          <TabsContent value="degree" className="mt-4">
            {isLoading ? (
              <Skeleton className="h-[250px] w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={degreeData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="degree" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}