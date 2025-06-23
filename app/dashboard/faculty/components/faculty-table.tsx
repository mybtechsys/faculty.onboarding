"use client";

import { useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Edit, Eye, MoreHorizontal, Trash2, ArrowUpDown } from "lucide-react";
import type { FacultyData } from "../data/schema";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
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

interface FacultyTableProps {
  faculties: FacultyData[];
  onView: (faculty: FacultyData) => void;
  onEdit: (faculty: FacultyData) => void;
  onToggleStatus: (id: string) => void;
  onDelete: (id: string) => void;
  isLoading?: boolean;
}

export function FacultyTable({
  faculties,
  onView,
  onEdit,
  onToggleStatus,
  onDelete,
  isLoading = false,
}: FacultyTableProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [facultyToDelete, setFacultyToDelete] = useState<FacultyData | null>(
    null
  );

  const handleDeleteClick = (faculty: FacultyData) => {
    setFacultyToDelete(faculty);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (facultyToDelete) {
      onDelete(facultyToDelete.id);
      setDeleteDialogOpen(false);
      setFacultyToDelete(null);
    }
  };

  const handleExport = (data: FacultyData[]) => {
    const exportData = data.map(
      ({ id, createdAt, updatedAt, ...rest }) => rest
    );
    exportToCSV(
      exportData,
      `faculty-export-${new Date().toISOString().split("T")[0]}`,
      [
        { key: "facultyId", label: "Faculty ID" },
        { key: "name", label: "Name" },
        { key: "email", label: "Email" },
        { key: "type", label: "Type" },
        { key: "officePrimary", label: "Office" },
        { key: "designationLevel", label: "Designation" },
        { key: "enroll", label: "Enrollment" },
        { key: "citation", label: "Citation" },
        { key: "reportsTo", label: "Reports To" },
        { key: "status", label: "Status" },
      ]
    );
  };

  const columns: ColumnDef<FacultyData>[] = [
    {
      accessorKey: "facultyId",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Faculty ID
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
      accessorKey: "email",
      header: "Email",
    },
    {
      accessorKey: "type",
      header: "Type",
      cell: ({ row }) => {
        const type = row.getValue("type") as string;
        return (
          <Badge
            variant={
              type === "Full-time"
                ? "default"
                : type === "Part-time"
                ? "secondary"
                : "outline"
            }
          >
            {type}
          </Badge>
        );
      },
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id));
      },
    },
    {
      accessorKey: "officePrimary",
      header: "Office",
    },
    {
      accessorKey: "designationLevel",
      header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Designation
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const faculty = row.original;
        return (
          <div className="flex items-center gap-2">
            <Switch
              checked={faculty.status === "active"}
              onCheckedChange={() => onToggleStatus(faculty.id)}
            />
            <Badge
              variant={faculty.status === "active" ? "default" : "secondary"}
            >
              {faculty.status === "active" ? "Active" : "Inactive"}
            </Badge>
          </div>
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
        const faculty = row.original;

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onView(faculty)}>
                <Eye className="mr-2 h-4 w-4" />
                View
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit(faculty)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-destructive"
                onClick={() => handleDeleteClick(faculty)}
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

  const facultyTypeOptions = [
    { label: "Full-time", value: "Full-time" },
    { label: "Part-time", value: "Part-time" },
    { label: "Adjunct", value: "Adjunct" },
    { label: "Visiting", value: "Visiting" },
  ];

  const statusOptions = [
    { label: "Active", value: "active" },
    { label: "Inactive", value: "inactive" },
  ];

  return (
    <>
      <DataTable
        columns={columns}
        data={faculties}
        searchPlaceholder="Search faculty by name, email, or ID..."
        filterableColumns={[
          {
            id: "type",
            title: "Type",
            options: facultyTypeOptions,
          },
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
              faculty member "{facultyToDelete?.name}".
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
