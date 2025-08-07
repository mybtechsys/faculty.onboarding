"use client";

import React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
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
import { useEnrollmentTrends } from "../hooks/useDashboard";

export function EnrollmentTrendsChart() {
  // Use granular enrollment trends endpoint
  const { data: trends, isLoading, error } = useEnrollmentTrends();

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Student Enrollment Trends</CardTitle>
          <CardDescription>
            Monthly enrollment growth across programs
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] flex items-center justify-center text-muted-foreground">
            Failed to load enrollment data
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Student Enrollment Trends</CardTitle>
        <CardDescription>
          Monthly enrollment growth across programs
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-[300px] w-full" />
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={trends || []}>
              <defs>
                <linearGradient
                  id="colorBtech"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="5%"
                    stopColor="#8884d8"
                    stopOpacity={0.8}
                  />
                  <stop
                    offset="95%"
                    stopColor="#8884d8"
                    stopOpacity={0}
                  />
                </linearGradient>
                <linearGradient id="colorIe" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="#82ca9d"
                    stopOpacity={0.8}
                  />
                  <stop
                    offset="95%"
                    stopColor="#82ca9d"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="month"
                tickFormatter={(value) => {
                  const date = new Date(value);
                  return date.toLocaleDateString("en-US", {
                    month: "short",
                  });
                }}
              />
              <YAxis />
              <Tooltip
                labelFormatter={(value) => {
                  return new Date(value).toLocaleDateString("en-US", {
                    month: "long",
                    year: "numeric",
                  });
                }}
              />
              <Legend />
              <Area
                type="monotone"
                dataKey="btech"
                stroke="#8884d8"
                fillOpacity={1}
                fill="url(#colorBtech)"
                name="BTECH"
              />
              <Area
                type="monotone"
                dataKey="ie"
                stroke="#82ca9d"
                fillOpacity={1}
                fill="url(#colorIe)"
                name="IE"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}