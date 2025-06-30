"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Clock, Users, BookOpen } from "lucide-react";
import { ScheduleData } from "../data/schema";
import { mapScheduleStatus } from "@/components/mappers/enum-mappers";

interface ScheduleStatsProps {
  schedules: ScheduleData[];
  isLoading?: boolean;
}

export function ScheduleStats({ schedules, isLoading }: ScheduleStatsProps) {
  // Calculate statistics
  const stats = {
    total: schedules.length,
    byStatus: schedules.reduce((acc, schedule) => {
      const status = schedule.scheduleStatus;
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>),
    totalHours: schedules.reduce((total, schedule) => {
      const start = schedule.timeFrom.split(':');
      const end = schedule.timeTo.split(':');
      const startMinutes = parseInt(start[0]) * 60 + parseInt(start[1]);
      const endMinutes = parseInt(end[0]) * 60 + parseInt(end[1]);
      return total + (endMinutes - startMinutes) / 60;
    }, 0),
    uniqueFaculty: new Set(schedules.filter(s => s.facultyId).map(s => s.facultyId)).size,
    uniqueRooms: new Set(schedules.filter(s => s.roomId).map(s => s.roomId)).size,
  };

  const statCards = [
    {
      title: "Total Schedules",
      value: stats.total,
      icon: Calendar,
      description: `${stats.byStatus.CREATED || 0} active`,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "Total Hours",
      value: stats.totalHours.toFixed(1),
      icon: Clock,
      description: "Teaching hours",
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      title: "Faculty Assigned",
      value: stats.uniqueFaculty,
      icon: Users,
      description: "Unique instructors",
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      title: "Rooms Used",
      value: stats.uniqueRooms,
      icon: BookOpen,
      description: "Active classrooms",
      color: "text-orange-600",
      bgColor: "bg-orange-50",
    },
  ];

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                <div className="h-4 w-24 bg-muted animate-pulse rounded" />
              </CardTitle>
              <div className="h-8 w-8 bg-muted animate-pulse rounded" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                <div className="h-8 w-16 bg-muted animate-pulse rounded" />
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                <div className="h-3 w-20 bg-muted animate-pulse rounded" />
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {statCards.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                <Icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}