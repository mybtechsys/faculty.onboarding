"use client";

import { format } from "date-fns";
import {
  BarChart3,
  Calendar,
  CalendarDays,
  GraduationCap,
  UserPlus,
} from "lucide-react";
import Link from "next/link";
import React from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDashboardActivities } from "../hooks/useDashboard";

export function QuickActionsEvents() {
  const { data: activities, isLoading, error } = useDashboardActivities();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions & Events</CardTitle>
        <CardDescription>Shortcuts and upcoming deadlines</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="actions" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="actions">Quick Actions</TabsTrigger>
            <TabsTrigger value="events">Upcoming Events</TabsTrigger>
          </TabsList>
          <TabsContent value="actions" className="mt-4 space-y-2">
            <Button
              variant="outline"
              className="w-full justify-start"
              asChild
            >
              <Link href="/dashboard/faculty">
                <UserPlus className="mr-2 h-4 w-4" />
                Add New Faculty
              </Link>
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start"
              asChild
            >
              <Link href="/dashboard/schedule">
                <Calendar className="mr-2 h-4 w-4" />
                Manage Schedules
              </Link>
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start"
              asChild
            >
              <Link href="/dashboard/programs">
                <GraduationCap className="mr-2 h-4 w-4" />
                Create Program
              </Link>
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start"
              asChild
            >
              <Link href="/dashboard/reports">
                <BarChart3 className="mr-2 h-4 w-4" />
                Generate Reports
              </Link>
            </Button>
          </TabsContent>
          <TabsContent value="events" className="mt-4 space-y-3">
            {error ? (
              <div className="h-[200px] flex items-center justify-center text-muted-foreground">
                Failed to load events
              </div>
            ) : isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))
            ) : (
              activities?.upcomingEvents
                ?.slice(0, 4)
                .map((event, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="p-2 rounded-lg bg-primary/10 text-primary">
                      <CalendarDays className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{event.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(event.date), "MMM d, yyyy")}
                      </p>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {event.type}
                    </Badge>
                  </div>
                ))
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}