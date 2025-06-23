"use client";

import { useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Edit, MoreHorizontal, Trash2, ArrowUpDown } from "lucide-react";
import type { ProgramData } from "../data/schema";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { StatusSwitch } from "@/app/dashboard/components/status-switch";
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
import { DataTable } from "@/components/ui/data-table";
import { exportToCSV } from "@/lib/utils/export";

interface ProgramTableProps {
  programs: ProgramData[];
  onEdit: (program: ProgramData) => void;
  onToggleStatus: (id: string) => void;
  onDelete: (id: string) => void;
  isLoading?: boolean;
}

export function ProgramTable({
  programs,
  onEdit,
  onToggleStatus,
  onDelete,
  isLoading = false,
}: ProgramTableProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [programToDelete, setProgramToDelete] = useState<ProgramData | null>(
    null
  );

  const handleDeleteClick = (program: ProgramData) => {
    setProgramToDelete(program);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (programToDelete) {
      onDelete(programToDelete.id);
      setDeleteDialogOpen(false);
      setProgramToDelete(null);
    }
  };

  const handleExport = (data: ProgramData[]) => {
    const exportData = data.map(
      ({ id, createdAt, updatedAt, ...rest }) => rest
    );
    exportToCSV(
      exportData,
      `programs-export-${new Date().toISOString().split("T")[0]}`,
      [
        { key: "shortName", label: "Short Name" },
        { key: "name", label: "Name" },
        { key: "office", label: "Office" },
        { key: "focalPerson", label: "Focal Person" },
        { key: "status", label: "Status" },
      ]
    );
  };

  const columns: ColumnDef<ProgramData>[] = [
    {
      accessorKey: "shortName",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Short Name
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
    },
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
      accessorKey: "office",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Office
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => {
        const program = row.original;
        return <div>{program.institute.shortName}</div>;
      },
    },
    {
      accessorKey: "focalPerson",
      header: "Focal Person",
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const program = row.original;
        return (
          <StatusSwitch
            checked={program.status?.toLowerCase() === "active"}
            onCheckedChange={() => onToggleStatus(program.id)}
          />
        );
      },
      filterFn: (row, id, value) => {
        const status = row.getValue(id) as string;
        return value.includes(status?.toLowerCase());
      },
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const program = row.original;

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(program)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-destructive"
                onClick={() => handleDeleteClick(program)}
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
        data={programs}
        searchPlaceholder="Search programs by name, short name, or office..."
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
              program "{programToDelete?.name}".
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
