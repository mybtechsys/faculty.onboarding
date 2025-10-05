"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { ColumnDef } from "@tanstack/react-table";
import {
  Edit,
  MoreHorizontal,
  Trash2,
  ArrowUpDown,
  Calendar,
  UserPlus,
  BookOpen,
  Building2,
  RefreshCw,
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
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ServerPaginatedDataTable } from "@/components/ui/data-table/server-paginated-data-table";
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
import { CreateUserDialog } from "./create-user-dialog";

interface FacultyTableProps {
  faculties: FacultyData[];
  institutes?: InstituteData[];
  onView: (faculty: FacultyData) => void;
  onEdit: (faculty: FacultyData) => void;
  onToggleStatus: (id: string) => void;
  onDelete: (id: string) => void;
  onSyncUnits?: (id: string) => void;
  isLoading?: boolean;
  isProgramAdmin?: boolean;
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalElements: number;
    pageSize: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
  };
  onSortChange?: (sortBy: string, sortDirection: "ASC" | "DESC") => void;
  filters?: Record<string, string[]>;
  onFilterChange?: (filters: Record<string, string[]>) => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  isSearching?: boolean;
}

export function FacultyTable({
  faculties,
  institutes = [],
  onView,
  onEdit,
  onToggleStatus,
  onDelete,
  onSyncUnits,
  isLoading = false,
  isProgramAdmin = false,
  pagination,
  onSortChange,
  filters = {},
  onFilterChange,
  searchQuery,
  onSearchChange,
  isSearching = false,
}: FacultyTableProps) {
  const router = useRouter();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [facultyToDelete, setFacultyToDelete] = useState<FacultyData | null>(
    null
  );
  const [createUserDialogOpen, setCreateUserDialogOpen] = useState(false);
  const [facultyForUser, setFacultyForUser] = useState<FacultyData | null>(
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

  const handleCreateUserClick = (faculty: FacultyData) => {
    setFacultyForUser(faculty);
    setCreateUserDialogOpen(true);
  };

  // Use all institutes for filtering
  const instituteOptions = useMemo(() => {
    return institutes.map((institute) => ({
      value: institute.shortName || institute.id,
      label: institute.shortName || institute.name,
      icon: Building2, // Add icon for institute
    }));
  }, [institutes]);

  const handleExport = (data: FacultyData[]) => {
    const exportData = data.map((faculty) => ({
      name: faculty.name,
      email: faculty.email,
      type: faculty.type,
      designation: faculty.designation,
      degreeLevel: faculty.degreeLevel,
      reportsTo: faculty.reportsTo,
      status: faculty.status,
      registerDate: faculty.createdAt
        ? new Date(faculty.createdAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })
        : "N/A",
      currentLoadUnits: faculty.currentLoadUnits,
      maxRegularUnits: faculty.maxRegularUnits,
      isOverloaded: faculty.isOverloaded ? "Yes" : "No",
    }));
    exportToCSV(
      exportData,
      `faculty-export-${new Date().toISOString().split("T")[0]}`,
      [
        { key: "name", label: "Name" },
        { key: "email", label: "Email" },
        { key: "type", label: "Type" },
        { key: "designation", label: "Designation" },
        { key: "degreeLevel", label: "Degree Level" },
        { key: "reportsTo", label: "Reports To" },
        { key: "status", label: "Status" },
        { key: "registerDate", label: "Register Date" },
        { key: "currentLoadUnits", label: "Current Load (Units)" },
        { key: "maxRegularUnits", label: "Max Regular Units" },
        { key: "isOverloaded", label: "Overloaded" },
      ]
    );
  };

  const columns: ColumnDef<FacultyData>[] = useMemo(
    () => [
      {
        id: "schedules",
        header: "Schedules",
        cell: ({ row }) => {
          const faculty = row.original;
          return (
            <Button
              size="sm"
              onClick={() => router.push(`/dashboard/faculty/${faculty.id}`)}
            >
              Schedules
            </Button>
          );
        },
      },
      {
        accessorKey: "name",
        header: ({ column }) => (
          <SortableHeader column={column}>Faculty Member</SortableHeader>
        ),
        cell: ({ row }) => {
          const faculty = row.original;
          const nameParts = faculty.name.split(" ");
          const firstInitial = nameParts[0]?.[0]?.toUpperCase() || "";
          const lastInitial =
            nameParts[nameParts.length - 1]?.[0]?.toUpperCase() || "";
          const initials = firstInitial + lastInitial;

          return (
            <div className="flex items-center gap-3">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="text-xs">{initials}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <span className="font-medium">{faculty.name}</span>
                <span className="text-sm text-muted-foreground">
                  {faculty.email}
                </span>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "employeeNumber",
        header: "Employee No.",
        cell: ({ row }) => {
          const employeeNumber = row.getValue("employeeNumber") as string | null;
          return employeeNumber ? (
            <span className="font-mono text-sm">{employeeNumber}</span>
          ) : (
            <span className="text-muted-foreground">-</span>
          );
        },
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
        accessorKey: "institute",
        header: () => (
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4" />
            <span>Institute</span>
          </div>
        ),
        cell: ({ row }) => {
          const primary = row.original.institutePrimary;
          const secondary = row.original.instituteTagged;

          return (
            <div className="flex flex-col gap-1">
              {primary && (
                <div className="flex items-center gap-2">
                  <Building2 className="h-3 w-3 text-muted-foreground" />
                  <span>{primary.shortName}</span>
                  <span className="text-xs text-muted-foreground">(Primary)</span>
                </div>
              )}
              {secondary && (
                <div className="flex items-center gap-2">
                  <Building2 className="h-3 w-3 text-muted-foreground" />
                  <span>{secondary.shortName}</span>
                  <span className="text-xs text-muted-foreground">(Secondary)</span>
                </div>
              )}
              {!primary && !secondary && <span className="text-muted-foreground">N/A</span>}
            </div>
          );
        },
        filterFn: (row, id, value) => {
          const primary = row.original.institutePrimary;
          const secondary = row.original.instituteTagged;
          const primaryValue = primary?.shortName || "";
          const secondaryValue = secondary?.shortName || "";
          // Check if either primary or secondary matches the filter
          return value.includes(primaryValue) || value.includes(secondaryValue);
        },
        enableColumnFilter: true,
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
        accessorKey: "reportsTo",
        header: "Reports To",
        cell: ({ row }) => {
          const reportsTo = row.getValue("reportsTo") as string;
          return reportsTo || "N/A";
        },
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
        accessorKey: "currentLoadUnits",
        header: "Load",
        cell: ({ row }) => {
          const faculty = row.original;
          const current = faculty.currentLoadUnits || 0;
          const max =
            faculty.maxRegularUnits || (faculty.type === "PART_TIME" ? 12 : 24);
          const isOverloaded = faculty.isOverloaded || false;

          return (
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span
                  className={`font-medium ${
                    isOverloaded ? "text-red-600" : ""
                  }`}
                >
                  {current}/{max} units
                </span>
                {isOverloaded && (
                  <Badge variant="destructive" className="text-xs">
                    +{current - max}
                  </Badge>
                )}
              </div>
              {faculty.type === "PART_TIME" && (
                <span className="text-xs text-muted-foreground">Part-time</span>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "createdAt",
        header: ({ column }) => (
          <SortableHeader column={column}>Register Date</SortableHeader>
        ),
        cell: ({ row }) => {
          const createdAt = row.getValue("createdAt") as string;
          if (!createdAt) return "N/A";

          const date = new Date(createdAt);
          const formattedDate = date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          });

          return (
            <div className="flex flex-col">
              <span className="text-sm">{formattedDate}</span>
              <span className="text-xs text-muted-foreground">
                {date.toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          );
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
                {faculty.designation === "PROGRAM_ADMINISTRATOR" && (
                  <DropdownMenuItem
                    onClick={() =>
                      router.push(`/dashboard/faculty/${faculty.id}/sections`)
                    }
                  >
                    <BookOpen className="mr-2 h-4 w-4" />
                    Sections
                  </DropdownMenuItem>
                )}
                {(faculty.designation === "FACULTY" || faculty.designation === "PROGRAM_ADMINISTRATOR") && (
                  <DropdownMenuItem onClick={() => handleCreateUserClick(faculty)}>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Create User
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={() => onEdit(faculty)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
                {onSyncUnits && (
                  <DropdownMenuItem onClick={() => onSyncUnits(faculty.id)}>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Sync Units
                  </DropdownMenuItem>
                )}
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
    ],
    [router, onToggleStatus, onEdit, onDelete, onView]
  );

  return (
    <>
      <ServerPaginatedDataTable
        columns={columns}
        data={{
          content: faculties,
          totalElements: pagination?.totalElements || 0,
          totalPages: pagination?.totalPages || 0,
          number: pagination?.currentPage || 0,
          size: pagination?.pageSize || 10,
        }}
        loading={isLoading}
        onPageChange={pagination?.onPageChange}
        onPageSizeChange={pagination?.onPageSizeChange}
        onSortChange={onSortChange}
        searchKey="name"
        filterableColumns={[
          {
            id: "type",
            title: "Type",
            options: facultyTypeOptions,
            selectedValues: filters.type || [],
          },
          {
            id: "status",
            title: "Status",
            options: statusOptions,
            selectedValues: filters.status || [],
          },
          {
            id: "designation",
            title: "Designation",
            options: designationOptions,
            selectedValues: filters.designation || [],
          },
          {
            id: "institute",
            title: "Institute",
            icon: Building2,
            options: instituteOptions,
            selectedValues: filters.institute || [],
          },
        ]}
        filters={filters}
        onFilterChange={onFilterChange}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        isSearching={isSearching}
        onExport={handleExport}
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

      {facultyForUser && (
        <CreateUserDialog
          facultyId={facultyForUser.id}
          facultyName={facultyForUser.name}
          facultyEmail={facultyForUser.email}
          facultyDesignation={facultyForUser.designation}
          facultyInstituteId={
            facultyForUser.institutePrimaryId ||
            facultyForUser.institutePrimary?.id
          }
          open={createUserDialogOpen}
          onOpenChange={(open) => {
            setCreateUserDialogOpen(open);
            if (!open) {
              setFacultyForUser(null);
            }
          }}
          onSuccess={() => {
            // Optionally refresh the faculty list or show a success message
          }}
        />
      )}
    </>
  );
}
