"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ColumnDef } from "@tanstack/react-table";
import {
  Edit,
  Eye,
  MoreHorizontal,
  Trash2,
  ArrowUpDown,
  Calendar,
} from "lucide-react";
import type { FacultyData } from "../data/schema";

import { Button } from "@/components/ui/button";
import { SortableHeader } from "@/components/ui/data-table/sortable-header";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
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
  FacultyTypeLabel,
  StatusLabel,
  DesignationLabel,
  designationOptions,
  StatusSwitch,
  facultyTypeOptions,
  statusOptions,
} from "@/components/mappers";
import { Institute } from "@/lib/types/entities";
import { InstituteData } from "@/app/dashboard/institutes/data/schema";

interface FacultyTableProps {
  faculties: FacultyData[];
  onView: (faculty: FacultyData) => void;
  onEdit: (faculty: FacultyData) => void;
  onToggleStatus: (id: string) => void;
  toggleStatusMutation?: any;
  onDelete: (id: string) => void;
  isLoading?: boolean;
}

export function FacultyTable({
  faculties,
  onView,
  onEdit,
  onToggleStatus,
  toggleStatusMutation,
  onDelete,
  isLoading = false,
}: FacultyTableProps) {
  const router = useRouter();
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
      id: "schedule",
      header: "Schedule",
      cell: ({ row }) => {
        const faculty = row.original;
        return (
          <Button
            variant="default"
            size="sm"
            onClick={() => router.push(`/dashboard/faculty/${faculty.id}/schedule`)}
          >
            <Calendar className="h-4 w-4 mr-1" />
            View
          </Button>
        );
      },
    },
    {
      accessorKey: "name",
      header: ({ column }) => (
        <SortableHeader column={column}>Name</SortableHeader>
      ),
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
        return <FacultyTypeLabel value={type} />;
      },
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id));
      },
      enableColumnFilter: true,
    },
    {
      accessorKey: "officePrimary",
      header: "Office",
      cell: ({ row }) => {
        const institute = row.original.institutePrimary;
        return institute?.shortName || row.getValue("officePrimary") || "N/A";
      },
      filterFn: (row, id, value) => {
        const institute = row.original.institutePrimary;
        const officeValue = institute?.shortName || row.getValue(id) || "";
        return value.includes(officeValue);
      },
    },
    {
      accessorKey: "designation",
      header: "Designation",
      cell: ({ row }) => {
        const designation = row.getValue("designation") as string;
        return <DesignationLabel value={designation} />;
      },
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id));
      },
      enableColumnFilter: true,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const faculty = row.original;
        return (
          <StatusSwitch
            checked={faculty.status === "ACTIVE"}
            onToggle={() => onToggleStatus(faculty.id)}
            mutationFn={toggleStatusMutation ? () => toggleStatusMutation.mutateAsync(faculty.id) : undefined}
            entityName="Faculty"
          />
        );
      },
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id));
      },
      enableColumnFilter: true,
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
              <DropdownMenuItem
                onClick={() =>
                  router.push(`/dashboard/faculty/${faculty.id}/schedule`)
                }
              >
                <Calendar className="mr-2 h-4 w-4" />
                View Schedule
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
          {
            id: "designation",
            title: "Designation", 
            options: designationOptions,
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
