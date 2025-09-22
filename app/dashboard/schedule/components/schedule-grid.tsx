"use client";

import { ScheduleData } from "../data/schema";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Clock,
  MapPin,
  User,
  Calendar,
  BookOpen,
  MoreVertical,
  Edit,
  Trash2,
  Forward
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EnumLabel } from "@/components/mappers/EnumLabel";
import { 
  mapDayOfWeek, 
  mapModality, 
  mapScheduleStatus,
  mapSetType 
} from "@/components/mappers/enum-mappers";

interface ScheduleGridProps {
  schedules: ScheduleData[];
  onEdit: (schedule: ScheduleData) => void;
  onDelete: (id: string) => void;
  isLoading?: boolean;
}

export function ScheduleGrid({ 
  schedules, 
  onEdit, 
  onDelete,
  isLoading 
}: ScheduleGridProps) {
  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="space-y-2">
              <div className="h-6 bg-muted rounded w-3/4" />
              <div className="h-4 bg-muted rounded w-1/2" />
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="h-4 bg-muted rounded" />
              <div className="h-4 bg-muted rounded w-5/6" />
              <div className="h-4 bg-muted rounded w-2/3" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (schedules.length === 0) {
    return (
      <div className="text-center py-12">
        <Calendar className="mx-auto h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-lg font-semibold">No schedules found</h3>
        <p className="text-muted-foreground">
          Try adjusting your filters or create a new schedule.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {schedules.map((schedule) => {
        const isForwarded = schedule.scheduleStatus === "FORWARDED";
        const statusColor =
          schedule.scheduleStatus === "CREATED" ? "default" :
          schedule.scheduleStatus === "FINAL" ? "secondary" :
          schedule.scheduleStatus === "CANCELLED" ? "destructive" :
          schedule.scheduleStatus === "FORWARDED" ? "warning" :
          "outline";

        return (
          <Card key={schedule.id} className={cn(
            "relative hover:shadow-md transition-shadow",
            isForwarded && "border-amber-400 bg-amber-50/50"
          )}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    {isForwarded && (
                      <Forward className="h-4 w-4 text-amber-600" />
                    )}
                    <h3 className="font-semibold text-lg leading-none">
                      {schedule.code}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>{schedule.units || 0} units</span>
                    {schedule.lec && <span>• {schedule.lec}L</span>}
                    {schedule.lab && <span>• {schedule.lab}Lab</span>}
                    {schedule.prep && <span>• {schedule.prep}P</span>}
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onEdit(schedule)}>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="text-destructive"
                      onClick={() => onDelete(schedule.id)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {/* Schedule Time */}
              <div className="flex items-center gap-2 text-sm">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Calendar className="h-3.5 w-3.5" />
                  <span className="font-medium">{mapDayOfWeek(schedule.day)}</span>
                </div>
                <span className="text-muted-foreground">•</span>
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{schedule.timeFrom} - {schedule.timeTo}</span>
                </div>
              </div>

              {/* Faculty */}
              {schedule.facultyName && (
                <div className="flex items-center gap-2 text-sm">
                  <User className="h-3.5 w-3.5 text-muted-foreground" />
                  <span>{schedule.facultyName}</span>
                </div>
              )}

              {/* Room */}
              {schedule.roomName && (
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                  <span>{schedule.roomName}</span>
                </div>
              )}

              {/* Badges */}
              <div className="flex flex-wrap gap-2 pt-2">
                <Badge variant={statusColor} className="text-xs">
                  {mapScheduleStatus(schedule.scheduleStatus)}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  {mapModality(schedule.modality)}
                </Badge>
                {schedule.setType !== "NA" && (
                  <Badge variant="secondary" className="text-xs">
                    {mapSetType(schedule.setType)}
                  </Badge>
                )}
              </div>

              {/* Academic Info */}
              <div className="pt-2 border-t text-xs text-muted-foreground">
                <div className="flex items-center justify-between">
                  <span>{schedule.academicYear} • <EnumLabel type="semester" value={schedule.semester} /></span>
                  <span className="font-medium">{schedule.assignedTo}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}