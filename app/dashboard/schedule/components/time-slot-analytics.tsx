"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock, Users, TrendingUp, AlertCircle } from "lucide-react";
import type { ScheduleData } from "../data/schema";

interface TimeSlotAnalyticsProps {
  schedules: ScheduleData[];
}

export function TimeSlotAnalytics({ schedules }: TimeSlotAnalyticsProps) {
  // Calculate analytics
  const totalSchedules = schedules.length;
  
  // Group by time slots
  const timeSlotGroups = schedules.reduce((acc, schedule) => {
    const timeSlot = `${schedule.timeFrom}-${schedule.timeTo}`;
    acc[timeSlot] = (acc[timeSlot] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  // Find most used time slot
  const mostUsedTimeSlot = Object.entries(timeSlotGroups).reduce((a, b) => 
    a[1] > b[1] ? a : b, ["", 0]
  );
  
  // Calculate utilization by day
  const dayUtilization = schedules.reduce((acc, schedule) => {
    acc[schedule.day] = (acc[schedule.day] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  // Find busiest day
  const busiestDay = Object.entries(dayUtilization).reduce((a, b) => 
    a[1] > b[1] ? a : b, ["", 0]
  );
  
  // Count conflicts (same time slot and day)
  const conflicts = schedules.filter((schedule, index) => {
    return schedules.some((other, otherIndex) => 
      index !== otherIndex &&
      schedule.day === other.day &&
      schedule.timeFrom === other.timeFrom &&
      schedule.timeTo === other.timeTo
    );
  }).length / 2; // Divide by 2 to avoid counting pairs twice

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Schedules</CardTitle>
          <Clock className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalSchedules}</div>
          <p className="text-xs text-muted-foreground">
            Active time slots
          </p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Most Used Time</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {mostUsedTimeSlot[0] || "N/A"}
          </div>
          <p className="text-xs text-muted-foreground">
            {mostUsedTimeSlot[1]} schedules
          </p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Busiest Day</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {busiestDay[0] || "N/A"}
          </div>
          <p className="text-xs text-muted-foreground">
            {busiestDay[1]} schedules
          </p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Time Conflicts</CardTitle>
          <AlertCircle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{conflicts}</div>
          <p className="text-xs text-muted-foreground">
            Overlapping schedules
          </p>
        </CardContent>
      </Card>
    </div>
  );
}