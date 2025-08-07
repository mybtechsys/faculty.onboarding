"use client";

import { CheckCircle, Clock, TrendingUp } from "lucide-react";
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
import { useScheduleProgress } from "../hooks/useDashboard";

export function ScheduleProgress() {
  // Use granular schedule progress endpoint
  const { data: stats, isLoading, error } = useScheduleProgress();

  const scheduleProgressPercentage = stats?.progressPercentage || 0;

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Schedule Management</CardTitle>
          <CardDescription>
            Current semester scheduling progress
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[150px] flex items-center justify-center text-muted-foreground">
            Failed to load schedule data
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Schedule Management</CardTitle>
        <CardDescription>
          Current semester scheduling progress
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-8 w-full" />
            <div className="grid grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Overall Progress</span>
                <span className="font-medium">
                  {scheduleProgressPercentage}%
                </span>
              </div>
              <Progress value={scheduleProgressPercentage} className="h-3" />
            </div>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {stats?.finalized || 0}
                </div>
                <p className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                  <CheckCircle className="h-3 w-3" />
                  Finalized
                </p>
              </div>
              <div>
                <div className="text-2xl font-bold text-blue-600">
                  {stats?.created || 0}
                </div>
                <p className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                  <Clock className="h-3 w-3" />
                  Created
                </p>
              </div>
              <div>
                <div className="text-2xl font-bold text-orange-600">
                  {stats?.forwarded || 0}
                </div>
                <p className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  Forwarded
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}