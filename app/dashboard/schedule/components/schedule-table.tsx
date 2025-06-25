"use client";

import { useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Edit, MoreHorizontal, Trash2, ArrowUpDown, Clock } from "lucide-react";
import type { ScheduleData } from "../data/schema";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { StatusSwitch } from "@/components/mappers/status-switch";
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

interface ScheduleTableProps {
  schedules: ScheduleData[];
  onEdit: (schedule: ScheduleData) => void;
  onToggleStatus: (id: string) => void;
  toggleStatusMutation?: any;
  onDelete: (id: string) => void;
  isLoading?: boolean;
}

export function ScheduleTable({
  schedules,
  onEdit,
  onToggleStatus,
  toggleStatusMutation,
  onDelete,
  isLoading = false,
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
    const exportData = data.map(({ id, createdAt, updatedAt, ...rest }) => rest);
    exportToCSV(exportData, `schedules-export-${new Date().toISOString().split('T')[0]}`, [
      { key: "subject", label: "Subject" },
      { key: "section", label: "Section" },
      { key: "days", label: "Days" },
      { key: "timeStart", label: "Start Time" },
      { key: "timeEnd", label: "End Time" },
      { key: "room", label: "Room" },
      { key: "instructor", label: "Instructor" },
      { key: "status", label: "Status" },
    ]);
  };

  const columns: ColumnDef<ScheduleData>[] = [
    {
      accessorKey: "subject",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Subject
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
    },
    {
      accessorKey: "section",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Section
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
    },
    {
      accessorKey: "days",
      header: "Days",
      cell: ({ row }) => {
        const days = row.getValue("days") as string;
        return (
          <Badge variant="outline">
            {days}
          </Badge>
        );
      },
    },
    {
      accessorKey: "timeStart",
      header: "Time",
      cell: ({ row }) => {
        const timeStart = row.getValue("timeStart") as string;
        const timeEnd = row.original.timeEnd;
        return (
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3 text-muted-foreground" />
            <span className="text-sm">{timeStart} - {timeEnd}</span>
          </div>
        );
      },
    },
    {
      accessorKey: "room",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Room
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
    },
    {
      accessorKey: "instructor",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Instructor
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const schedule = row.original;
        return (
          <StatusSwitch
            checked={schedule.status === "active"}
            onToggle={() => onToggleStatus(schedule.id)}
            mutationFn={
              toggleStatusMutation
                ? () => toggleStatusMutation.mutateAsync(schedule.id)
                : undefined
            }
            id={`status-switch-${schedule.id}`}
            entityName={`${schedule.subject} - ${schedule.section}`}
          />
        );
      },
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id));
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

  const statusOptions = [
    { label: "Active", value: "active" },
    { label: "Inactive", value: "inactive" },
  ];

  return (
    <>
      <DataTable
        columns={columns}
        data={schedules}
        searchPlaceholder="Search schedules by subject, section, room, or instructor..."
        filterableColumns={[
          {
            id: "status",
            title: "Status",
            options: statusOptions,
          },
        ]}
        onExport={handleExport}
        isLoading={isLoading}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              schedule for "{scheduleToDelete?.subject}" in section "{scheduleToDelete?.section}".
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