"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Clock, BookOpen, Building, Users } from "lucide-react";

interface ScheduleStatsProps {
  metadata: {
    totalClasses: number;
    totalHours: number;
    department?: string;
    primaryLocation?: string;
  };
}

export function ScheduleStats({ metadata }: ScheduleStatsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardContent className="flex items-center p-4">
          <BookOpen className="h-8 w-8 text-muted-foreground mr-3" />
          <div>
            <p className="text-sm font-medium text-muted-foreground">Total Classes</p>
            <p className="text-2xl font-bold">{metadata.totalClasses}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex items-center p-4">
          <Clock className="h-8 w-8 text-muted-foreground mr-3" />
          <div>
            <p className="text-sm font-medium text-muted-foreground">Total Hours</p>
            <p className="text-2xl font-bold">{metadata.totalHours}</p>
          </div>
        </CardContent>
      </Card>

      {metadata.department && (
        <Card>
          <CardContent className="flex items-center p-4">
            <Building className="h-8 w-8 text-muted-foreground mr-3" />
            <div>
              <p className="text-sm font-medium text-muted-foreground">Department</p>
              <p className="text-lg font-semibold">{metadata.department}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {metadata.primaryLocation && (
        <Card>
          <CardContent className="flex items-center p-4">
            <Building className="h-8 w-8 text-muted-foreground mr-3" />
            <div>
              <p className="text-sm font-medium text-muted-foreground">Location</p>
              <p className="text-lg font-semibold">{metadata.primaryLocation}</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}