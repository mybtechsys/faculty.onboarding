"use client";

import { useState, useMemo } from "react";
import { ColumnDef } from "@tanstack/react-table";
import {
  Edit,
  MoreHorizontal,
  Trash2,
  Loader2,
  User,
  Search,
  Key,
} from "lucide-react";
import type { UserData } from "../data/schema";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SortableHeader } from "@/components/ui/data-table/sortable-header";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import { ServerPaginatedDataTable } from "@/components/ui/data-table/server-paginated-data-table";
import { PaginatedResponse } from "@/lib/types/pagination";
import { exportToCSV } from "@/lib/utils/export";
import { ChangePasswordDialog } from "./change-password-dialog";

interface UserTableProps {
  data: PaginatedResponse<UserData> | undefined;
  loading?: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onSortChange?: (sortBy: string, sortDirection: "ASC" | "DESC") => void;
  filters?: Record<string, string[]>;
  onFilterChange?: (filters: Record<string, string[]>) => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  isSearching?: boolean;
  onEdit: (user: UserData) => void;
  onToggleStatus: (id: string) => void;
  onStatusUpdate?: (id: string, newStatus: string) => void;
  toggleStatusMutation?: any;
  onDelete: (id: string) => void;
}

export function UserTable({
  data,
  loading = false,
  onPageChange,
  onPageSizeChange,
  onSortChange,
  filters = {},
  onFilterChange,
  searchQuery,
  onSearchChange,
  isSearching = false,
  onEdit,
  onToggleStatus,
  onStatusUpdate,
  toggleStatusMutation,
  onDelete,
}: UserTableProps) {
  const [deleteUserId, setDeleteUserId] = useState<string | null>(null);
  const [changePasswordUser, setChangePasswordUser] = useState<UserData | null>(null);

  const statusOptions = useMemo(() => [
    { label: "Active", value: "ACTIVE" },
    { label: "Inactive", value: "INACTIVE" },
    { label: "Pending", value: "PENDING" },
    { label: "Suspended", value: "SUSPENDED" },
  ], []);

  const columns: ColumnDef<UserData>[] = useMemo(() => [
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
        
        const handleStatusChange = (newStatus: string) => {
          // Don't change if it's the same status
          if (newStatus === status) return;
          
          // Use the new status update function if available, otherwise fallback to toggle
          console.log('Status change requested:', { userId: user.id, from: status, to: newStatus });
          if (onStatusUpdate) {
            onStatusUpdate(user.id, newStatus);
          } else {
            onToggleStatus(user.id);
          }
        };
        
        const getStatusBadgeVariant = (status: string) => {
          switch (status) {
            case "ACTIVE": return "default";
            case "INACTIVE": return "secondary"; 
            case "PENDING": return "outline";
            case "SUSPENDED": return "destructive";
            default: return "outline";
          }
        };
        
        return (
          <Select key={`${user.id}-${status}`} defaultValue={status} onValueChange={handleStatusChange}>
            <SelectTrigger className="w-32">
              <SelectValue>
                <Badge variant={getStatusBadgeVariant(status)}>
                  {status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()}
                </Badge>
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map((statusOption) => (
                <SelectItem key={statusOption.value} value={statusOption.value}>
                  <div className="flex items-center gap-2">
                    <Badge 
                      variant={getStatusBadgeVariant(statusOption.value)}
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

        // Don't show actions for admin user
        if (user.username === "admin") {
          return null;
        }

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(user)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit Username
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setChangePasswordUser(user)}>
                <Key className="mr-2 h-4 w-4" />
                Change Password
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
  ], [onEdit, onToggleStatus, toggleStatusMutation, statusOptions]);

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
        { key: "role", label: "Role" },
        { key: "status", label: "Status" },
      ]
    );
  };

  const roleOptions = useMemo(() => [
    { label: "Admin", value: "ADMIN" },
    { label: "Program Administrator", value: "PROGRAM_ADMIN" },
    { label: "Faculty", value: "FACULTY" },
    { label: "Staff", value: "STAFF" },
    { label: "User", value: "USER" },
  ], []);

  // Mobile Card Component
  const MobileUserCard = ({ user }: { user: UserData }) => {
    const getStatusBadgeVariant = (status: string) => {
      switch (status) {
        case "ACTIVE": return "default";
        case "INACTIVE": return "secondary"; 
        case "PENDING": return "outline";
        case "SUSPENDED": return "destructive";
        default: return "outline";
      }
    };

    const handleStatusChange = (newStatus: string) => {
      if (newStatus === user.status) return;
      console.log('Mobile status change requested:', { userId: user.id, from: user.status, to: newStatus });
      if (onStatusUpdate) {
        onStatusUpdate(user.id, newStatus);
      } else {
        onToggleStatus(user.id);
      }
    };

    return (
      <Card className="w-full">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <h3 className="font-semibold">{user.username}</h3>
              <p className="text-sm text-muted-foreground">{user.email}</p>
              {(user.firstName || user.lastName) && (
                <p className="text-sm">
                  {`${user.firstName || ""} ${user.lastName || ""}`.trim()}
                </p>
              )}
            </div>
            {user.username !== "admin" && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-8 w-8 p-0">
                    <span className="sr-only">Open menu</span>
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => onEdit(user)}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit Username
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setChangePasswordUser(user)}>
                    <Key className="mr-2 h-4 w-4" />
                    Change Password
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
            )}
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {user.code && (
              <div>
                <p className="text-xs font-medium text-muted-foreground">Code</p>
                <p className="text-sm">{user.code}</p>
              </div>
            )}
            <div>
              <p className="text-xs font-medium text-muted-foreground">Role</p>
              <Badge variant={
                user.role === "ADMIN" ? "destructive" :
                user.role === "FACULTY" ? "default" :
                user.role === "STAFF" ? "secondary" : "outline"
              }>
                {user.role.charAt(0).toUpperCase() + user.role.slice(1).toLowerCase()}
              </Badge>
            </div>
            <div className="sm:col-span-2">
              <p className="text-xs font-medium text-muted-foreground mb-2">Status</p>
              <Select 
                key={`mobile-${user.id}-${user.status}`} 
                defaultValue={user.status} 
                onValueChange={handleStatusChange}
              >
                <SelectTrigger className="w-full">
                  <SelectValue>
                    <Badge variant={getStatusBadgeVariant(user.status)}>
                      {user.status.charAt(0).toUpperCase() + user.status.slice(1).toLowerCase()}
                    </Badge>
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map((statusOption) => (
                    <SelectItem key={statusOption.value} value={statusOption.value}>
                      <div className="flex items-center gap-2">
                        <Badge 
                          variant={getStatusBadgeVariant(statusOption.value)}
                          className="h-2 w-2 rounded-full p-0"
                        />
                        {statusOption.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const users = data?.content || [];

  return (
    <>
      {/* Desktop Table View */}
      <div className="hidden md:block">
        <ServerPaginatedDataTable
          columns={columns}
          data={data}
          loading={loading}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
          onSortChange={onSortChange}
          searchKey="username"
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
          filters={filters}
          onFilterChange={onFilterChange}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          isSearching={isSearching}
          onExport={handleExport}
        />
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden">
        <div className="space-y-4">
          {/* Mobile Search and Filters */}
          <div className="flex flex-col gap-2">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search users..."
                value={searchQuery || ""}
                onChange={(e) => onSearchChange?.(e.target.value)}
                className="pl-8"
              />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {/* Status Filter */}
              <Select 
                value={filters.status?.[0] || "all"} 
                onValueChange={(value) => {
                  const newFilters = { ...filters };
                  if (value === "all") {
                    delete newFilters.status;
                  } else {
                    newFilters.status = [value];
                  }
                  onFilterChange?.(newFilters);
                }}
              >
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  {statusOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              {/* Role Filter */}
              <Select 
                value={filters.role?.[0] || "all"} 
                onValueChange={(value) => {
                  const newFilters = { ...filters };
                  if (value === "all") {
                    delete newFilters.role;
                  } else {
                    newFilters.role = [value];
                  }
                  onFilterChange?.(newFilters);
                }}
              >
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  {roleOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          )}

          {/* User Cards */}
          {!loading && users.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <User className="h-12 w-12 text-muted-foreground mb-2" />
              <p className="text-muted-foreground">No users found</p>
            </div>
          )}

          {!loading && users.length > 0 && (
            <div className="space-y-3">
              {users.map((user) => (
                <MobileUserCard key={user.id} user={user} />
              ))}
            </div>
          )}

          {/* Mobile Pagination */}
          {data && data.totalPages > 1 && (
            <div className="flex items-center justify-center space-x-2 py-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange(Math.max(0, (data.number || 0) - 1))}
                disabled={data.number === 0}
              >
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">
                Page {(data.number || 0) + 1} of {data.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange((data.number || 0) + 1)}
                disabled={(data.number || 0) >= (data.totalPages - 1)}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      </div>

      <AlertDialog
        open={!!deleteUserId}
        onOpenChange={(open) => !open && setDeleteUserId(null)}
      >
        <AlertDialogContent className="mx-4 max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              user account.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col gap-2 sm:flex-row">
            <AlertDialogCancel className="w-full sm:w-auto">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete} className="w-full sm:w-auto">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {changePasswordUser && (
        <ChangePasswordDialog
          userId={changePasswordUser.id}
          userName={changePasswordUser.username}
          userEmail={changePasswordUser.email}
          open={!!changePasswordUser}
          onOpenChange={(open) => {
            if (!open) {
              setChangePasswordUser(null);
            }
          }}
          onSuccess={() => {
            // Optionally refresh the user list or show a success message
          }}
        />
      )}
    </>
  );
}
