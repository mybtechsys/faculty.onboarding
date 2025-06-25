"use client";

import { Edit, MoreHorizontal } from "lucide-react";
import type { ScheduleData } from "@/app/dashboard/schedule/data/schema";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";

interface ScheduleTableProps {
  schedules: ScheduleData[];
  onEdit: (schedule: ScheduleData) => void;
  onToggleStatus: (id: string) => void;
}

export function ScheduleTable({
  schedules,
  onEdit,
  onToggleStatus,
}: ScheduleTableProps) {
  return (
    <div className="rounded-md border overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[80px]">ID</TableHead>
            <TableHead>Subject</TableHead>
            <TableHead className="w-[100px]">Section</TableHead>
            <TableHead className="w-[80px]">Days</TableHead>
            <TableHead className="w-[180px]">Time</TableHead>
            <TableHead className="hidden md:table-cell">Room</TableHead>
            <TableHead className="hidden lg:table-cell">Instructor</TableHead>
            <TableHead className="w-[120px]">Status</TableHead>
            <TableHead className="w-[80px] text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {schedules.length === 0 ? (
            <TableRow>
              <TableCell colSpan={9} className="h-24 text-center">
                No schedules found.
              </TableCell>
            </TableRow>
          ) : (
            schedules.map((schedule) => (
              <TableRow key={schedule.id}>
                <TableCell className="font-medium">{schedule.id}</TableCell>
                <TableCell>{schedule.subject}</TableCell>
                <TableCell>{schedule.section}</TableCell>
                <TableCell>{schedule.days}</TableCell>
                <TableCell>{`${schedule.timeStart} - ${schedule.timeEnd}`}</TableCell>
                <TableCell className="hidden md:table-cell">
                  {schedule.room}
                </TableCell>
                <TableCell className="hidden lg:table-cell">
                  {schedule.instructor}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={schedule.status === "active"}
                      onCheckedChange={() => onToggleStatus(schedule.id)}
                    />
                    <Badge
                      variant={
                        schedule.status === "active" ? "default" : "secondary"
                      }
                    >
                      {schedule.status === "active" ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Open menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => onEdit(schedule)}>
                        <Edit className="mr-2 h-4 w-4" />
                        Edit
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
