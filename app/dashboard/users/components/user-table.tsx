"use client";

import { useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import {
  Edit,
  Eye,
  MoreHorizontal,
  Trash2,
  Download,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SortableHeader } from "@/components/ui/data-table/sortable-header";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DataTable } from "@/components/ui/data-table/data-table";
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
import { exportToCSV } from "@/lib/utils/export";
import type { UserData } from "../data/schema";
import { USER_STATUS } from "../data/schema";
import { EnumLabel } from "@/components/mappers";

interface UserTableProps {
  users: UserData[];
  onView: (user: UserData) => void;
  onEdit: (user: UserData) => void;
  onToggleStatus: (id: string) => void;
  onUpdateStatus?: (id: string, status: UserData["status"]) => void;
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
  onSortChange?: (sortBy: string, sortDirection: "ASC" | "DESC") => void;
}

export function UserTable({
  users,
  onView,
  onEdit,
  onToggleStatus,
  onUpdateStatus,
  toggleStatusMutation,
  onDelete,
  isLoading = false,
  pagination,
  onSortChange,
}: UserTableProps) {
  const [deleteUserId, setDeleteUserId] = useState<string | null>(null);

  const columns: ColumnDef<UserData>[] = [
    {
      accessorKey: "username",
      header: ({ column }) => (
        <SortableHeader column={column}>Username</SortableHeader>
      ),
    },
    {
      accessorKey: "email",
      header: ({ column }) => (
        <SortableHeader column={column}>Email</SortableHeader>
      ),
    },
    {
      id: "name",
      header: "Name",
      cell: ({ row }) => {
        const firstName = row.original.firstName || "";
        const lastName = row.original.lastName || "";
        return `${firstName} ${lastName}`.trim() || "-";
      },
    },
    {
      accessorKey: "code",
      header: "Code",
      cell: ({ row }) => row.getValue("code") || "-",
    },
    {
      accessorKey: "position",
      header: "Position",
      cell: ({ row }) => {
        const position = row.getValue("position") as string | undefined;
        return position ? (
          <EnumLabel type="userPosition" value={position} />
        ) : (
          "-"
        );
      },
    },
    {
      accessorKey: "institute",
      header: "Institute",
      cell: ({ row }) => row.getValue("institute") || "-",
    },
    {
      accessorKey: "role",
      header: "Role",
      cell: ({ row }) => {
        const role = row.getValue("role") as string;
        const roleColors = {
          ADMIN: "destructive",
          FACULTY: "default",
          STAFF: "secondary",
          USER: "outline",
        } as const;
        return (
          <Badge variant={roleColors[role as keyof typeof roleColors] || "outline"}>
            {role.charAt(0).toUpperCase() + role.slice(1).toLowerCase()}
          </Badge>
        );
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
        const user = row.original;
        const status = row.getValue("status") as UserData["status"];
        
        const handleStatusChange = (newStatus: UserData["status"]) => {
          if (onUpdateStatus) {
            onUpdateStatus(user.id, newStatus);
          } else {
            // Fallback to toggle for backward compatibility
            onToggleStatus(user.id);
          }
        };
        
        return (
          <Select value={status} onValueChange={handleStatusChange}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              {USER_STATUS.map((statusOption) => (
                <SelectItem key={statusOption.value} value={statusOption.value}>
                  <div className="flex items-center gap-2">
                    <Badge 
                      variant={
                        statusOption.value === "ACTIVE" ? "default" :
                        statusOption.value === "INACTIVE" ? "secondary" :
                        statusOption.value === "PENDING" ? "outline" :
                        statusOption.value === "SUSPENDED" ? "destructive" :
                        "outline"
                      }
                      className="h-2 w-2 rounded-full p-0"
                    />
                    {statusOption.label}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
        const user = row.original;
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onView(user)}>
                <Eye className="mr-2 h-4 w-4" />
                View
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit(user)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setDeleteUserId(user.id)}
                className="text-red-600"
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

  const handleConfirmDelete = () => {
    if (deleteUserId) {
      onDelete(deleteUserId);
      setDeleteUserId(null);
    }
  };

  const handleExport = (data: UserData[]) => {
    const cleanedData = data.map(
      ({ id, createdAt, updatedAt, ...rest }) => rest
    );
    exportToCSV(
      cleanedData,
      `users-export-${new Date().toISOString().split("T")[0]}`,
      [
        { key: "username", label: "Username" },
        { key: "email", label: "Email" },
        { key: "firstName", label: "First Name" },
        { key: "lastName", label: "Last Name" },
        { key: "code", label: "Code" },
        { key: "position", label: "Position" },
        { key: "institute", label: "Institute" },
        { key: "role", label: "Role" },
        { key: "status", label: "Status" },
      ]
    );
  };

  const statusOptions = [
    { label: "Active", value: "ACTIVE" },
    { label: "Inactive", value: "INACTIVE" },
  ];

  const roleOptions = [
    { label: "Admin", value: "ADMIN" },
    { label: "Faculty", value: "FACULTY" },
    { label: "Staff", value: "STAFF" },
    { label: "User", value: "USER" },
  ];

  return (
    <>
      <DataTable
        columns={columns}
        data={users}
        searchPlaceholder="Search users by username or email..."
        filterableColumns={[
          {
            id: "status",
            title: "Status",
            options: statusOptions,
          },
          {
            id: "role",
            title: "Role",
            options: roleOptions,
          },
        ]}
        onExport={handleExport}
        isLoading={isLoading}
        pagination={pagination}
      />

      <AlertDialog
        open={!!deleteUserId}
        onOpenChange={(open) => !open && setDeleteUserId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              user account.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
