"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ColumnDef } from "@tanstack/react-table";
import { Edit, MoreHorizontal, Trash2, ArrowUpDown, Calendar } from "lucide-react";
import type { SectionData, Semester, YearLevel, Status } from "../data/schema";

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

interface SectionTableProps {
  sections: SectionData[];
  onEdit: (section: SectionData) => void;
  onToggleStatus: (id: string) => void;
  toggleStatusMutation?: any;
  onDelete: (id: string) => void;
  isLoading?: boolean;
}

export function SectionTable({
  sections,
  onEdit,
  onToggleStatus,
  toggleStatusMutation,
  onDelete,
  isLoading = false,
}: SectionTableProps) {
  const router = useRouter();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [sectionToDelete, setSectionToDelete] = useState<SectionData | null>(null);

  const handleDeleteClick = (section: SectionData) => {
    setSectionToDelete(section);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (sectionToDelete) {
      onDelete(sectionToDelete.id);
      setDeleteDialogOpen(false);
      setSectionToDelete(null);
    }
  };

  const handleExport = (data: SectionData[]) => {
    const exportData = data.map(({ id, createdAt, updatedAt, ...rest }) => rest);
    exportToCSV(exportData, `sections-export-${new Date().toISOString().split('T')[0]}`, [
      { key: "name", label: "Section Name" },
      { key: "curriculum", label: "Curriculum" },
      { key: "academicYear", label: "Academic Year" },
      { key: "semester", label: "Semester" },
      { key: "yearLevel", label: "Year Level" },
      { key: "status", label: "Status" },
    ]);
  };

  const columns: ColumnDef<SectionData>[] = [
    {
      accessorKey: "name",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Section Name
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
    },
    {
      accessorKey: "curriculum",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Curriculum
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
    },
    {
      accessorKey: "academicYear",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Academic Year
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
    },
    {
      accessorKey: "semester",
      header: "Semester",
      cell: ({ row }) => {
        const semester = row.getValue("semester") as Semester;
        const displayText = {
          "FIRST_SEMESTER": "First Semester",
          "SECOND_SEMESTER": "Second Semester",
          "SUMMER": "Summer",
          "INTERSESSION": "Intersession"
        }[semester] || semester;
        return (
          <Badge variant="outline">
            {displayText}
          </Badge>
        );
      },
    },
    {
      accessorKey: "yearLevel",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Year Level
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
      cell: ({ row }) => {
        const yearLevel = row.getValue("yearLevel") as YearLevel;
        const displayText = {
          "FIRST_YEAR": "First Year",
          "SECOND_YEAR": "Second Year",
          "THIRD_YEAR": "Third Year",
          "FOURTH_YEAR": "Fourth Year",
          "FIFTH_YEAR": "Fifth Year"
        }[yearLevel] || yearLevel;
        return displayText;
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const section = row.original;
        return (
          <StatusSwitch
            checked={section.status === "ACTIVE"}
            onToggle={() => onToggleStatus(section.id)}
            mutationFn={
              toggleStatusMutation
                ? () => toggleStatusMutation.mutateAsync(section.id)
                : undefined
            }
            id={`status-switch-${section.id}`}
            entityName={`${section.name}`}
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
        const section = row.original;

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => router.push(`/dashboard/sections/${section.id}/schedule`)}>
                <Calendar className="mr-2 h-4 w-4" />
                View Schedule
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit(section)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-destructive"
                onClick={() => handleDeleteClick(section)}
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

  const semesterOptions = [
    { label: "First Semester", value: "FIRST_SEMESTER" },
    { label: "Second Semester", value: "SECOND_SEMESTER" },
    { label: "Summer", value: "SUMMER" },
    { label: "Intersession", value: "INTERSESSION" },
  ];

  const yearLevelOptions = [
    { label: "First Year", value: "FIRST_YEAR" },
    { label: "Second Year", value: "SECOND_YEAR" },
    { label: "Third Year", value: "THIRD_YEAR" },
    { label: "Fourth Year", value: "FOURTH_YEAR" },
    { label: "Fifth Year", value: "FIFTH_YEAR" },
  ];

  return (
    <>
      <DataTable
        columns={columns}
        data={sections}
        searchPlaceholder="Search sections by name, curriculum, or academic year..."
        filterableColumns={[
          {
            id: "status",
            title: "Status",
            options: statusOptions,
          },
          {
            id: "semester",
            title: "Semester",
            options: semesterOptions,
          },
          {
            id: "yearLevel",
            title: "Year Level",
            options: yearLevelOptions,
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
              section "{sectionToDelete?.name}" for {sectionToDelete?.curriculum}.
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