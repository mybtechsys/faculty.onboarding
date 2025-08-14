"use client";

import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { 
  Edit, 
  MoreHorizontal, 
  Trash2,
  Eye,
  Download,
  Plus
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { DataTable } from "./data-table";
import { exportToCSV } from "@/lib/utils/export";
import { StatusSwitch } from "@/components/mappers";
import { PaginationParams } from "@/lib/types/pagination";

// Standard table configuration interface
export interface StandardTableConfig<TData> {
  // Entity identification
  entityName: string;
  entityNamePlural?: string;
  
  // Data & columns
  data: TData[];
  columns: ColumnDef<TData>[];
  
  // Search configuration
  searchPlaceholder?: string;
  searchKey?: string;
  
  // Filter configuration
  filterableColumns?: {
    id: string;
    title: string;
    options: {
      label: string;
      value: string;
      icon?: React.ComponentType<{ className?: string }>;
    }[];
  }[];
  
  // Export configuration
  enableExport?: boolean;
  exportColumns?: {
    key: string;
    label: string;
  }[];
  
  // Actions configuration
  actions?: {
    view?: (item: TData) => void;
    edit?: (item: TData) => void;
    delete?: (item: TData) => void;
    toggleStatus?: (id: string) => void;
    custom?: Array<{
      label: string;
      icon?: React.ComponentType<{ className?: string }>;
      onClick: (item: TData) => void;
      variant?: "default" | "destructive";
    }>;
  };
  
  // Mutations for optimistic updates
  mutations?: {
    toggleStatus?: any;
    delete?: any;
  };
  
  // Loading & pagination
  isLoading?: boolean;
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalElements: number;
    pageSize: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
  };
  
  // Sorting
  onSortChange?: (sortBy: string, sortDirection: "ASC" | "DESC") => void;
  
  // Additional features
  enableSelection?: boolean;
  enableColumnVisibility?: boolean;
  initialFilters?: any[];
}

interface StandardDataTableProps<TData extends { id: string; status?: string }> 
  extends StandardTableConfig<TData> {
  // Additional props for the wrapper
  headerActions?: React.ReactNode;
}

export function StandardDataTable<TData extends { id: string; status?: string }>({
  entityName,
  entityNamePlural,
  data,
  columns: baseColumns,
  searchPlaceholder,
  searchKey,
  filterableColumns,
  enableExport = true,
  exportColumns,
  actions,
  mutations,
  isLoading = false,
  pagination,
  onSortChange,
  enableSelection = false,
  enableColumnVisibility = true,
  initialFilters,
  headerActions,
}: StandardDataTableProps<TData>) {
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [itemToDelete, setItemToDelete] = React.useState<TData | null>(null);
  
  const plural = entityNamePlural || `${entityName}s`;
  
  // Handle delete confirmation
  const handleDeleteClick = React.useCallback((item: TData) => {
    setItemToDelete(item);
    setDeleteDialogOpen(true);
  }, []);
  
  const handleConfirmDelete = React.useCallback(async () => {
    if (itemToDelete && actions?.delete) {
      try {
        if (mutations?.delete) {
          await mutations.delete.mutateAsync(itemToDelete.id);
        } else {
          actions.delete(itemToDelete);
        }
        toast.success(`${entityName} deleted successfully`);
      } catch (error: any) {
        toast.error(error.message || `Failed to delete ${entityName.toLowerCase()}`);
      } finally {
        setDeleteDialogOpen(false);
        setItemToDelete(null);
      }
    }
  }, [itemToDelete, actions, mutations, entityName]);
  
  // Handle export
  const handleExport = React.useCallback((dataToExport: TData[]) => {
    if (!exportColumns || exportColumns.length === 0) {
      // If no export columns defined, export all data except id and timestamps
      const exportData = dataToExport.map((item) => {
        const { id, createdAt, updatedAt, ...rest } = item as any;
        return rest;
      });
      exportToCSV(
        exportData,
        `${plural.toLowerCase()}-export-${new Date().toISOString().split("T")[0]}`
      );
    } else {
      // Use defined export columns
      exportToCSV(
        dataToExport,
        `${plural.toLowerCase()}-export-${new Date().toISOString().split("T")[0]}`,
        exportColumns
      );
    }
  }, [exportColumns, plural]);
  
  // Build columns with actions
  const columnsWithActions = React.useMemo(() => {
    const cols = [...baseColumns];
    
    // Add status column if toggleStatus action exists and not already present
    if (actions?.toggleStatus && !cols.find(col => col.id === 'status')) {
      const statusCol: ColumnDef<TData> = {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
          const item = row.original;
          return (
            <StatusSwitch
              checked={item.status === "ACTIVE"}
              onToggle={() => actions.toggleStatus!(item.id)}
              mutationFn={
                mutations?.toggleStatus
                  ? () => mutations.toggleStatus.mutateAsync(item.id)
                  : undefined
              }
              entityName={entityName}
            />
          );
        },
        filterFn: (row, id, value) => {
          return value.includes(row.getValue(id));
        },
        enableColumnFilter: true,
      };
      cols.push(statusCol);
    }
    
    // Add actions column if any actions are defined
    if (actions && (actions.view || actions.edit || actions.delete || actions.custom)) {
      const actionsCol: ColumnDef<TData> = {
        id: "actions",
        enableHiding: false,
        cell: ({ row }) => {
          const item = row.original;
          
          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <span className="sr-only">Open menu</span>
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {actions.view && (
                  <DropdownMenuItem onClick={() => actions.view!(item)}>
                    <Eye className="mr-2 h-4 w-4" />
                    View
                  </DropdownMenuItem>
                )}
                {actions.edit && (
                  <DropdownMenuItem onClick={() => actions.edit!(item)}>
                    <Edit className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                )}
                {actions.custom?.map((customAction, index) => (
                  <DropdownMenuItem
                    key={index}
                    onClick={() => customAction.onClick(item)}
                    className={customAction.variant === "destructive" ? "text-destructive" : ""}
                  >
                    {customAction.icon && <customAction.icon className="mr-2 h-4 w-4" />}
                    {customAction.label}
                  </DropdownMenuItem>
                ))}
                {actions.delete && (
                  <DropdownMenuItem
                    className="text-destructive"
                    onClick={() => handleDeleteClick(item)}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
      };
      cols.push(actionsCol);
    }
    
    return cols;
  }, [baseColumns, actions, mutations, entityName, handleDeleteClick]);
  
  return (
    <>
      <DataTable
        columns={columnsWithActions}
        data={data}
        searchPlaceholder={searchPlaceholder || `Search ${plural.toLowerCase()}...`}
        searchKey={searchKey}
        filterableColumns={filterableColumns}
        onExport={enableExport ? handleExport : undefined}
        isLoading={isLoading}
        pagination={pagination}
        initialFilters={initialFilters}
      />
      
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete this {entityName.toLowerCase()}.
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