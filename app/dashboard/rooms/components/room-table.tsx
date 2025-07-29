"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ColumnDef } from "@tanstack/react-table";
import {
  Edit,
  MoreHorizontal,
  Trash2,
  ArrowUpDown,
  Calendar,
} from "lucide-react";
import type { RoomData } from "../data/schema";

import { Button } from "@/components/ui/button";
import { SortableHeader } from "@/components/ui/data-table/sortable-header";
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
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalElements: number;
    pageSize: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
  };
}

export function RoomTable({
  rooms,
  onEdit,
  onToggleStatus,
  toggleStatusMutation,
  onDelete,
  isLoading = false,
  pagination,
}: RoomTableProps) {
  const router = useRouter();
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
    const exportData = data.map(
      ({
        id,
        createdAt,
        updatedAt,
        institutePrimary,
        instituteSecondary,
        ...rest
      }) => ({
        ...rest,
        isLecture: rest.isLecture ? "Yes" : "No",
        isLaboratory: rest.isLaboratory ? "Yes" : "No",
        institutes:
          [
            institutePrimary
              ? `Primary: ${
                  institutePrimary.shortName || institutePrimary.name
                }`
              : "",
            instituteSecondary
              ? `Secondary: ${
                  instituteSecondary.shortName || instituteSecondary.name
                }`
              : "",
          ]
            .filter(Boolean)
            .join(" | ") || "-",
      })
    );
    exportToCSV(
      exportData,
      `rooms-export-${new Date().toISOString().split("T")[0]}`,
      [
        { key: "roomNumber", label: "Room Number" },
        { key: "isLecture", label: "Lecture" },
        { key: "isLaboratory", label: "Laboratory" },
        { key: "capacity", label: "Capacity" },
        { key: "location", label: "Location" },
        { key: "equipment", label: "Equipment" },
        { key: "institutes", label: "Institutes" },
      ]
    );
  };

  const columns: ColumnDef<RoomData>[] = [
    {
      id: "schedule",
      header: "Schedule",
      cell: ({ row }) => {
        const room = row.original;
        return (
          <Button
            variant="default"
            size="sm"
            onClick={() => router.push(`/dashboard/rooms/${room.id}`)}
          >
            <Calendar className="h-4 w-4 mr-1" />
            View
          </Button>
        );
      },
    },
    {
      accessorKey: "roomNumber",
      header: "Room Number",
      cell: ({ row }) => {
        return (
          <span className="font-medium">{row.getValue("roomNumber")}</span>
        );
      },
    },
    {
      accessorKey: "isLecture",
      header: "Lecture",
      cell: ({ row }) => {
        const isLecture = row.getValue("isLecture") as boolean;
        return (
          <div className="flex justify-center">
            {isLecture ? (
              <Badge variant="secondary">Yes</Badge>
            ) : (
              <Badge variant="outline">No</Badge>
            )}
          </div>
        );
      },
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id) ? "true" : "false");
      },
    },
    {
      accessorKey: "isLaboratory",
      header: "Laboratory",
      cell: ({ row }) => {
        const isLaboratory = row.getValue("isLaboratory") as boolean;
        return (
          <div className="flex justify-center">
            {isLaboratory ? (
              <Badge variant="secondary">Yes</Badge>
            ) : (
              <Badge variant="outline">No</Badge>
            )}
          </div>
        );
      },
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id) ? "true" : "false");
      },
    },
    {
      accessorKey: "capacity",
      header: "Capacity",
      cell: ({ row }) => {
        const capacity = row.getValue("capacity") as number | undefined;
        return capacity ? capacity : "-";
      },
    },
    {
      accessorKey: "location",
      header: ({ column }) => (
        <SortableHeader column={column}>Location</SortableHeader>
      ),
    },
    {
      id: "institutes",
      header: "Institutes",
      cell: ({ row }) => {
        const primary = row.original.institutePrimary;
        const secondary = row.original.instituteSecondary;

        if (!primary && !secondary) return "-";

        return (
          <div className="flex flex-col gap-1">
            {primary && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Primary:</span>
                <span className="text-sm">{primary.shortName}</span>
              </div>
            )}
            {secondary && (
              <div className="flex items-center gap-2 border-t pt-1">
                <span className="text-xs text-muted-foreground">
                  Secondary:
                </span>
                <span className="text-sm">{secondary.shortName}</span>
              </div>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const room = row.original;
        return (
          <StatusSwitch
            checked={room.status === "ACTIVE"}
            onToggle={() => onToggleStatus(room.id)}
            mutationFn={
              toggleStatusMutation
                ? () => toggleStatusMutation.mutateAsync(room.id)
                : undefined
            }
            id={`status-switch-${room.id}`}
            entityName={`Room ${room.roomNumber}`}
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
              <DropdownMenuItem
                onClick={() => router.push(`/dashboard/rooms/${room.id}`)}
              >
                <Calendar className="mr-2 h-4 w-4" />
                View Schedule
              </DropdownMenuItem>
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
    { label: "Active", value: "ACTIVE" },
    { label: "Inactive", value: "INACTIVE" },
  ];

  const lectureOptions = [
    { label: "Yes", value: "true" },
    { label: "No", value: "false" },
  ];

  const laboratoryOptions = [
    { label: "Yes", value: "true" },
    { label: "No", value: "false" },
  ];

  return (
    <>
      <DataTable
        columns={columns}
        data={rooms}
        searchPlaceholder="Search rooms by number or location..."
        filterableColumns={[
          {
            id: "status",
            title: "Status",
            options: statusOptions,
          },
          {
            id: "isLecture",
            title: "Lecture",
            options: lectureOptions,
          },
          {
            id: "isLaboratory",
            title: "Laboratory",
            options: laboratoryOptions,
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
              room "{roomToDelete?.roomNumber}".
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
