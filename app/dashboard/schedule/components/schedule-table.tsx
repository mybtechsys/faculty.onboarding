"use client";

import { useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Edit, MoreHorizontal, Trash2, Clock, Calendar, MapPin, User, Copy } from "lucide-react";
import type { ScheduleData } from "../data/schema";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SortableHeader } from "@/components/ui/data-table/sortable-header";
import { Badge } from "@/components/ui/badge";
import { EnumLabel } from "@/components/mappers/EnumLabel";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { DataTable } from "@/components/ui/data-table/data-table";
import { exportToCSV } from "@/lib/utils/export";
import { 
  mapDayOfWeek, 
  mapModality, 
  mapScheduleStatus, 
  mapSemester,
  mapSetType 
} from "@/components/mappers/enum-mappers";

interface ScheduleTableProps {
  schedules: ScheduleData[];
  onEdit: (schedule: ScheduleData) => void;
  onDelete: (id: string) => void;
  onDuplicate?: (schedule: ScheduleData) => void;
  isLoading?: boolean;
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalElements: number;
    pageSize: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
  };
}

export function ScheduleTable({
  schedules,
  onEdit,
  onDelete,
  onDuplicate,
  isLoading = false,
  pagination,
}: ScheduleTableProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [scheduleToDelete, setScheduleToDelete] = useState<ScheduleData | null>(null);

  const handleDeleteClick = (schedule: ScheduleData) => {
    setScheduleToDelete(schedule);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (scheduleToDelete) {
      onDelete(scheduleToDelete.id);
      setDeleteDialogOpen(false);
      setScheduleToDelete(null);
    }
  };

  const handleExport = (data: ScheduleData[]) => {
    const exportData = data.map((schedule) => ({
      academicYear: schedule.academicYear,
      semester: mapSemester(schedule.semester),
      courseName: schedule.courseName,
      facultyName: schedule.facultyName,
      roomName: schedule.roomName,
      day: mapDayOfWeek(schedule.day),
      timeFrom: schedule.timeFrom,
      timeTo: schedule.timeTo,
      modality: mapModality(schedule.modality),
      setType: mapSetType(schedule.setType),
      scheduleStatus: mapScheduleStatus(schedule.scheduleStatus),
      assignedTo: schedule.assignedTo,
      createdDate: schedule.createdAt ? new Date(schedule.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
      }) : "N/A",
    }));
    exportToCSV(exportData, `schedules-export-${new Date().toISOString().split('T')[0]}`, [
      { key: "academicYear", label: "Academic Year" },
      { key: "semester", label: "Semester" },
      { key: "courseName", label: "Course" },
      { key: "facultyName", label: "Faculty" },
      { key: "roomName", label: "Room" },
      { key: "day", label: "Day" },
      { key: "timeFrom", label: "Start Time" },
      { key: "timeTo", label: "End Time" },
      { key: "modality", label: "Modality" },
      { key: "setType", label: "Set" },
      { key: "scheduleStatus", label: "Status" },
      { key: "assignedTo", label: "Assigned To" },
      { key: "createdDate", label: "Created Date" },
    ]);
  };

  const columns: ColumnDef<ScheduleData>[] = [
    {
      id: "course",
      header: "Course",
      cell: ({ row }) => {
        const schedule = row.original;
        const isOverload = schedule.isOverload || false;
        return (
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">
                {schedule.courseName || schedule.code}
              </span>
              {isOverload && (
                <Badge variant="destructive" className="text-xs">
                  OL
                </Badge>
              )}
            </div>
            {schedule.code && schedule.courseName && (
              <div className="text-xs text-muted-foreground">
                {schedule.code} • {schedule.units || 0} units
              </div>
            )}
          </div>
        );
      },
    },
    {
      id: "scheduleTime",
      header: "Schedule",
      cell: ({ row }) => {
        const schedule = row.original;
        return (
          <div className="space-y-1">
            <div className="flex items-center gap-1 text-sm">
              <Calendar className="h-3 w-3 text-muted-foreground" />
              <EnumLabel type="dayOfWeek" value={schedule.day} />
              {schedule.setType !== "NA" && (
                <Badge variant="outline" className="ml-1 text-xs">
                  <EnumLabel type="setType" value={schedule.setType} />
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Clock className="h-3 w-3" />
              {schedule.timeFrom} - {schedule.timeTo}
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "facultyName",
      header: ({ column }) => (
        <SortableHeader column={column}>Faculty</SortableHeader>
      ),
      cell: ({ row }) => {
        const facultyName = row.getValue("facultyName") as string;
        return facultyName ? (
          <div className="flex items-center gap-1">
            <User className="h-3 w-3 text-muted-foreground" />
            <span className="text-sm">{facultyName}</span>
          </div>
        ) : (
          <span className="text-sm text-muted-foreground">Unassigned</span>
        );
      },
    },
    {
      accessorKey: "roomName",
      header: ({ column }) => (
        <SortableHeader column={column}>Room</SortableHeader>
      ),
      cell: ({ row }) => {
        const roomName = row.getValue("roomName") as string;
        return roomName ? (
          <div className="flex items-center gap-1">
            <MapPin className="h-3 w-3 text-muted-foreground" />
            <span className="text-sm">{roomName}</span>
          </div>
        ) : (
          <span className="text-sm text-muted-foreground">No room</span>
        );
      },
    },
    {
      accessorKey: "modality",
      header: "Modality",
      cell: ({ row }) => {
        const modality = row.getValue("modality") as string;
        return (
          <Badge variant="outline">
            <EnumLabel type="modality" value={modality} />
          </Badge>
        );
      },
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id));
      },
    },
    {
      accessorKey: "scheduleStatus",
      header: "Status",
      cell: ({ row }) => {
        const status = row.getValue("scheduleStatus") as string;
        const variant = 
          status === "CREATED" ? "default" :
          status === "FINAL" ? "secondary" :
          status === "CANCELLED" ? "destructive" :
          status === "FORWARDED" ? "outline" :
          "outline";
        
        return (
          <Badge variant={variant}>
            <EnumLabel type="scheduleStatus" value={status} />
          </Badge>
        );
      },
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id));
      },
    },
    {
      accessorKey: "createdAt",
      header: ({ column }) => (
        <SortableHeader column={column}>Created Date</SortableHeader>
      ),
      cell: ({ row }) => {
        const createdAt = row.getValue("createdAt") as string;
        if (!createdAt) return "N/A";
        
        const date = new Date(createdAt);
        const formattedDate = date.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric"
        });
        
        return (
          <div className="flex flex-col">
            <span className="text-sm">{formattedDate}</span>
            <span className="text-xs text-muted-foreground">
              {date.toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit"
              })}
            </span>
          </div>
        );
      },
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const schedule = row.original;

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(schedule)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              {onDuplicate && (
                <DropdownMenuItem onClick={() => onDuplicate(schedule)}>
                  <Copy className="mr-2 h-4 w-4" />
                  Duplicate
                </DropdownMenuItem>
              )}
              <DropdownMenuItem
                className="text-destructive"
                onClick={() => handleDeleteClick(schedule)}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    },
  ];

  const modalityOptions = [
    { label: "Modular", value: "MODULAR" },
    { label: "Online", value: "ONLINE" },
    { label: "Face to Face", value: "FACE_TO_FACE" },
    { label: "Blended/Flexible", value: "BLENDED_FLEXIBLE" },
    { label: "Hybrid", value: "HYBRID" },
  ];

  const statusOptions = [
    { label: "Created", value: "CREATED" },
    { label: "Cancelled", value: "CANCELLED" },
    { label: "Forwarded", value: "FORWARDED" },
    { label: "Dissolved", value: "DISSOLVED" },
    { label: "Final", value: "FINAL" },
  ];

  const semesterOptions = [
    { label: "First Semester", value: "FIRST_SEMESTER" },
    { label: "Second Semester", value: "SECOND_SEMESTER" },
    { label: "Summer", value: "SUMMER" },
    { label: "Intersession", value: "INTERSESSION" },
  ];

  return (
    <>
      <DataTable
        columns={columns}
        data={schedules}
        searchPlaceholder="Search schedules by faculty or room..."
        filterableColumns={[
          {
            id: "modality",
            title: "Modality",
            options: modalityOptions,
          },
          {
            id: "scheduleStatus",
            title: "Status",
            options: statusOptions,
          },
        ]}
        onExport={handleExport}
        isLoading={isLoading}
        pagination={pagination}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              schedule for "{scheduleToDelete?.courseName || 'this course'}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}