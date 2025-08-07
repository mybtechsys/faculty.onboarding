"use client";

import { format } from "date-fns";
import { UserPlus } from "lucide-react";
import Link from "next/link";
import React from "react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useDashboardActivities } from "../hooks/useDashboard";

export function RecentActivities() {
  const { data: activities, isLoading, error } = useDashboardActivities();

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Activities</CardTitle>
          <CardDescription>Latest system updates and changes</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[200px] flex items-center justify-center text-muted-foreground">
            Failed to load activities
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activities</CardTitle>
        <CardDescription>Latest system updates and changes</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {isLoading
            ? Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))
            : activities?.recentActivities
                ?.slice(0, 5)
                .map((activity, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div
                      className={cn(
                        "mt-1 p-2 rounded-lg",
                        activity.type === "faculty"
                          ? "bg-blue-100 text-blue-600"
                          : "bg-green-100 text-green-600"
                      )}
                    >
                      <UserPlus className="h-4 w-4" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium">{activity.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {activity.description}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {format(
                          new Date(activity.timestamp),
                          "MMM d, h:mm a"
                        )}
                      </p>
                    </div>
                  </div>
                ))}
        </div>
        <Button variant="link" className="mt-4 p-0" asChild>
          <Link href="/dashboard/activities">View all activities</Link>
        </Button>
      </CardContent>
    </Card>
  );
}