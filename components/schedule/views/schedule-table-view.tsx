"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Edit, Trash, Copy, Eye } from "lucide-react";
import { useScheduleContext } from "../schedule-context";
import type { Schedule } from "@/lib/types";
import type { ScheduleViewItemDto } from "../types";

interface ScheduleTableViewProps {
  schedules: Schedule[] | ScheduleViewItemDto[];
}

export function ScheduleTableView({ schedules }: ScheduleTableViewProps) {
  const { config } = useScheduleContext();
  const [selectedSchedule, setSelectedSchedule] = useState<any>(null);

  const getModalityBadge = (modality: string) => {
    if (!modality) {
      return <Badge variant="outline">Not Set</Badge>;
    }

    switch (modality) {
      case 'FACE_TO_FACE':
      case 'F2F':
        return <Badge variant="default">Face to Face</Badge>;
      case 'ONLINE':
        return <Badge variant="secondary">Online</Badge>;
      case 'HYBRID':
        return <Badge variant="outline">Hybrid</Badge>;
      case 'MODULAR':
        return <Badge>Modular</Badge>;
      case 'BLENDED_FLEXIBLE':
        return <Badge variant="secondary">Blended Flexible</Badge>;
      default:
        return <Badge variant="outline">{modality}</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'CREATED':
        return <Badge>Created</Badge>;
      case 'PUBLISHED':
        return <Badge variant="secondary">Published</Badge>;
      case 'CANCELLED':
        return <Badge variant="destructive">Cancelled</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Course</TableHead>
            <TableHead>Day</TableHead>
            <TableHead>Time</TableHead>
            {config.type !== 'faculty' && <TableHead>Faculty</TableHead>}
            {config.type !== 'room' && <TableHead>Room</TableHead>}
            {config.type !== 'section' && <TableHead>Section</TableHead>}
            <TableHead>Modality</TableHead>
            <TableHead>Status</TableHead>
            {(config.features.allowEdit || config.features.allowDelete) && (
              <TableHead className="w-[70px]">Actions</TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {schedules.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={9}
                className="h-24 text-center text-muted-foreground"
              >
                No schedules found.
              </TableCell>
            </TableRow>
          ) : (
            schedules.map((schedule: any) => (
              <TableRow key={schedule.id}>
                <TableCell>
                  <div>
                    <div className="font-medium">
                      {schedule.courseCode || schedule.courseName}
                    </div>
                    {schedule.courseCode && schedule.courseName && (
                      <div className="text-sm text-muted-foreground">
                        {schedule.courseName}
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell>{schedule.day}</TableCell>
                <TableCell>
                  {schedule.timeSlot || `${schedule.timeFrom || schedule.startTime} - ${schedule.timeTo || schedule.endTime}`}
                </TableCell>
                {config.type !== 'faculty' && (
                  <TableCell>{schedule.faculty || schedule.facultyName || '-'}</TableCell>
                )}
                {config.type !== 'room' && (
                  <TableCell>{schedule.room || schedule.roomName || '-'}</TableCell>
                )}
                {config.type !== 'section' && (
                  <TableCell>{schedule.section || schedule.sectionName || '-'}</TableCell>
                )}
                <TableCell>
                  {getModalityBadge(schedule.modality || schedule.deliveryMode)}
                </TableCell>
                <TableCell>
                  {schedule.scheduleStatus && getStatusBadge(schedule.scheduleStatus)}
                </TableCell>
                {(config.features.allowEdit || config.features.allowDelete) && (
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setSelectedSchedule(schedule)}>
                          <Eye className="mr-2 h-4 w-4" />
                          View Details
                        </DropdownMenuItem>
                        {config.features.allowEdit && (
                          <DropdownMenuItem>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                        )}
                        {config.features.allowDuplicate && (
                          <DropdownMenuItem>
                            <Copy className="mr-2 h-4 w-4" />
                            Duplicate
                          </DropdownMenuItem>
                        )}
                        {config.features.allowDelete && (
                          <DropdownMenuItem className="text-red-600">
                            <Trash className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                )}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}