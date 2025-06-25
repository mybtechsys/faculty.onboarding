"use client";

import { useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Edit, MoreHorizontal, Trash2, ArrowUpDown } from "lucide-react";
import type { CurriculumData } from "../data/schema";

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

interface CurriculumTableProps {
  curricula: CurriculumData[];
  onEdit: (curriculum: CurriculumData) => void;
  onToggleStatus: (id: string) => void;
  toggleStatusMutation?: any;
  onDelete: (id: string) => void;
  isLoading?: boolean;
}

export function CurriculumTable({
  curricula,
  onEdit,
  onToggleStatus,
  toggleStatusMutation,
  onDelete,
  isLoading = false,
}: CurriculumTableProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [curriculumToDelete, setCurriculumToDelete] = useState<CurriculumData | null>(null);

  // Extract unique effectivity values for filter
  const effectivityOptions = Array.from(
    new Set(curricula.map(curriculum => curriculum.effectivity))
  )
    .sort()
    .map(effectivity => ({
      label: effectivity,
      value: effectivity,
    }));

  const handleDeleteClick = (curriculum: CurriculumData) => {
    setCurriculumToDelete(curriculum);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (curriculumToDelete) {
      onDelete(curriculumToDelete.id);
      setDeleteDialogOpen(false);
      setCurriculumToDelete(null);
    }
  };

  const handleExport = (data: CurriculumData[]) => {
    const exportData = data.map(({ id, createdAt, updatedAt, ...rest }) => ({
      ...rest,
      program: rest.program.name,
    }));
    exportToCSV(exportData, `curriculum-export-${new Date().toISOString().split('T')[0]}`, [
      { key: "program", label: "Program" },
      { key: "effectivity", label: "Effectivity" },
      { key: "status", label: "Status" },
    ]);
  };

  const columns: ColumnDef<CurriculumData>[] = [
    {
      accessorKey: "program.name",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Program
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
    },
    {
      accessorKey: "effectivity",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Effectivity
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id));
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const curriculum = row.original;
        return (
          <StatusSwitch
            checked={curriculum.status === "active"}
            onToggle={() => onToggleStatus(curriculum.id)}
            mutationFn={
              toggleStatusMutation
                ? () => toggleStatusMutation.mutateAsync(curriculum.id)
                : undefined
            }
            id={`status-switch-${curriculum.id}`}
            entityName={`${curriculum.program.name} - ${curriculum.effectivity}`}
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
        const curriculum = row.original;

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(curriculum)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-destructive"
                onClick={() => handleDeleteClick(curriculum)}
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
        data={curricula}
        searchPlaceholder="Search curricula by program or effectivity..."
        filterableColumns={[
          {
            id: "status",
            title: "Status",
            options: statusOptions,
          },
          {
            id: "effectivity",
            title: "Effectivity",
            options: effectivityOptions,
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
              curriculum for "{curriculumToDelete?.program.name}" with effectivity "{curriculumToDelete?.effectivity}".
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