"use client";

import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge, ActionsMenu } from "@/components/ui/data-table";
import { Faculty } from "@/lib/types/entities";

interface CreateColumnsProps {
  onView: (faculty: Faculty) => void;
  onEdit: (faculty: Faculty) => void;
  onDelete: (faculty: Faculty) => void;
  onToggleStatus: (faculty: Faculty) => void;
}

export function createFacultyColumns({
  onView,
  onEdit,
  onDelete,
  onToggleStatus,
}: CreateColumnsProps): ColumnDef<Faculty>[] {
  return [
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
      cell: ({ row }) => (
        <div className="font-mono text-sm">{row.getValue("facultyId")}</div>
      ),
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
      cell: ({ row }) => (
        <div className="font-medium">{row.getValue("name")}</div>
      ),
    },
    {
      accessorKey: "email",
      header: "Email",
      cell: ({ row }) => (
        <div className="text-sm">{row.getValue("email")}</div>
      ),
    },
    {
      accessorKey: "type",
      header: "Type",
      cell: ({ row }) => (
        <div className="capitalize">{row.getValue("type")}</div>
      ),
    },
    {
      accessorKey: "designationLevel",
      header: "Designation",
      cell: ({ row }) => <div>{row.getValue("designationLevel")}</div>,
    },
    {
      accessorKey: "officePrimary",
      header: "Office",
      cell: ({ row }) => <div>{row.getValue("officePrimary")}</div>,
    },
    {
      accessorKey: "enroll",
      header: "Enrolled",
      cell: ({ row }) => (
        <StatusBadge
          status={row.getValue("enroll") === "Yes" ? "active" : "inactive"}
        />
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <StatusBadge status={row.getValue("status")} />,
    },
    {
      accessorKey: "reportsTo",
      header: "Reports To",
      cell: ({ row }) => <div>{row.getValue("reportsTo")}</div>,
    },
    {
      accessorKey: "createdAt",
      header: "Created",
      cell: ({ row }) => (
        <div className="text-sm text-muted-foreground">
          {new Date(row.getValue("createdAt")).toLocaleDateString()}
        </div>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const faculty = row.original;
        return (
          <ActionsMenu
            onView={() => onView(faculty)}
            onEdit={() => onEdit(faculty)}
            onDelete={() => onDelete(faculty)}
            onToggleStatus={() => onToggleStatus(faculty)}
          />
        );
      },
    },
  ];
}
