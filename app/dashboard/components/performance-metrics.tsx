"use client";

import React from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { usePerformanceMetrics } from "../hooks/useDashboard";

export function PerformanceMetrics() {
  // Use granular performance metrics endpoint
  const { data: stats, isLoading, error } = usePerformanceMetrics();

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Key Performance Indicators</CardTitle>
          <CardDescription>
            Institutional performance metrics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[200px] flex items-center justify-center text-muted-foreground">
            Failed to load metrics
          </div>
        </CardContent>
      </Card>
    );
  }

  const metrics = [
    {
      label: "Student Retention",
      value: stats?.studentRetention || 0,
      color: "text-green-600",
    },
    {
      label: "Graduate Employment",
      value: stats?.graduateEmployment || 0,
      color: "text-blue-600",
    },
    {
      label: "Room Utilization",
      value: Math.round(stats?.roomUtilization || 0),
      color: "text-purple-600",
    },
    {
      label: "Budget Utilized",
      value: stats?.budgetUtilized || 0,
      color: "text-orange-600",
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Key Performance Indicators</CardTitle>
        <CardDescription>Institutional performance metrics</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-2 w-full" />
              </div>
            ))}
          </>
        ) : (
          metrics.map((metric, index) => (
            <div key={index} className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{metric.label}</span>
                <span className={`text-sm font-bold ${metric.color}`}>
                  {metric.value}%
                </span>
              </div>
              <Progress value={metric.value} className="h-2" />
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}