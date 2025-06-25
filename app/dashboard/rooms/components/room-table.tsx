"use client";

import { useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Edit, MoreHorizontal, Trash2, ArrowUpDown } from "lucide-react";
import type { RoomData } from "../data/schema";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { StatusSwitch } from "@/components/mappers/status-switch";
import { Checkbox } from "@/components/ui/checkbox";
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

interface RoomTableProps {
  rooms: RoomData[];
  onEdit: (room: RoomData) => void;
  onToggleStatus: (id: string) => void;
  toggleStatusMutation?: any;
  onDelete: (id: string) => void;
  isLoading?: boolean;
}

export function RoomTable({
  rooms,
  onEdit,
  onToggleStatus,
  toggleStatusMutation,
  onDelete,
  isLoading = false,
}: RoomTableProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [roomToDelete, setRoomToDelete] = useState<RoomData | null>(null);

  const handleDeleteClick = (room: RoomData) => {
    setRoomToDelete(room);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (roomToDelete) {
      onDelete(roomToDelete.id);
      setDeleteDialogOpen(false);
      setRoomToDelete(null);
    }
  };

  const handleExport = (data: RoomData[]) => {
    const exportData = data.map(({ id, createdAt, updatedAt, ...rest }) => ({
      ...rest,
      lecture: rest.lecture ? "Yes" : "No",
      lab: rest.lab ? "Yes" : "No",
    }));
    exportToCSV(exportData, `rooms-export-${new Date().toISOString().split('T')[0]}`, [
      { key: "name", label: "Name" },
      { key: "lecture", label: "Lecture" },
      { key: "lab", label: "Laboratory" },
      { key: "location", label: "Location" },
      { key: "primaryOffice", label: "Primary Office" },
      { key: "secondaryOffice", label: "Secondary Office" },
      { key: "status", label: "Status" },
    ]);
  };

  const columns: ColumnDef<RoomData>[] = [
    {
      accessorKey: "name",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Name
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
    },
    {
      accessorKey: "lecture",
      header: "Lecture",
      cell: ({ row }) => {
        const isLecture = row.getValue("lecture") as boolean;
        return (
          <div className="flex justify-center">
            <Checkbox checked={isLecture} disabled />
          </div>
        );
      },
      filterFn: (row, id, value) => {
        if (value === "lecture") return row.getValue(id) === true;
        if (value === "no-lecture") return row.getValue(id) === false;
        return true;
      },
    },
    {
      accessorKey: "lab",
      header: "Lab",
      cell: ({ row }) => {
        const isLab = row.getValue("lab") as boolean;
        return (
          <div className="flex justify-center">
            <Checkbox checked={isLab} disabled />
          </div>
        );
      },
      filterFn: (row, id, value) => {
        if (value === "lab") return row.getValue(id) === true;
        if (value === "no-lab") return row.getValue(id) === false;
        return true;
      },
    },
    {
      accessorKey: "location",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Location
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
    },
    {
      accessorKey: "primaryOffice",
      header: "Primary Office",
    },
    {
      accessorKey: "secondaryOffice",
      header: "Secondary Office",
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const room = row.original;
        return (
          <StatusSwitch
            checked={room.status === "active"}
            onToggle={() => onToggleStatus(room.id)}
            mutationFn={
              toggleStatusMutation
                ? () => toggleStatusMutation.mutateAsync(room.id)
                : undefined
            }
            id={`status-switch-${room.id}`}
            entityName={`${room.name}`}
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
        const room = row.original;

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(room)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-destructive"
                onClick={() => handleDeleteClick(room)}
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

  const roomTypeOptions = [
    { label: "Lecture", value: "lecture" },
    { label: "No Lecture", value: "no-lecture" },
  ];

  const labOptions = [
    { label: "Lab", value: "lab" },
    { label: "No Lab", value: "no-lab" },
  ];

  return (
    <>
      <DataTable
        columns={columns}
        data={rooms}
        searchPlaceholder="Search rooms by name or location..."
        filterableColumns={[
          {
            id: "status",
            title: "Status",
            options: statusOptions,
          },
          {
            id: "lecture",
            title: "Type",
            options: roomTypeOptions,
          },
          {
            id: "lab",
            title: "Lab",
            options: labOptions,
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
              room "{roomToDelete?.name}".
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