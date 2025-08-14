"use client";

import { useState, useCallback, useMemo } from "react";
import { PaginationParams } from "@/lib/types/pagination";
import { toast } from "sonner";

// Standard table state management hook
export interface UseStandardTableOptions<TData> {
  entityName: string;
  defaultPageSize?: number;
  defaultSortBy?: string;
  defaultSortDirection?: "ASC" | "DESC";
}

export interface StandardTableState<TData> {
  // Dialog states
  isAddDialogOpen: boolean;
  isEditDialogOpen: boolean;
  selectedItem: TData | null;
  
  // Pagination state
  paginationParams: PaginationParams;
  
  // Dialog handlers
  openAddDialog: () => void;
  closeAddDialog: () => void;
  openEditDialog: (item: TData) => void;
  closeEditDialog: () => void;
  
  // Pagination handlers
  handlePageChange: (page: number) => void;
  handlePageSizeChange: (size: number) => void;
  handleSortChange: (sortBy: string, sortDirection: "ASC" | "DESC") => void;
  
  // CRUD handlers
  handleAdd: (onSuccess?: () => void) => (data: any) => Promise<void>;
  handleEdit: (onSuccess?: () => void) => (data: any) => Promise<void>;
  handleDelete: (onSuccess?: () => void) => (id: string) => Promise<void>;
  handleToggleStatus: (id: string) => void;
}

export function useStandardTable<TData extends { id: string }>({
  entityName,
  defaultPageSize = 10,
  defaultSortBy = "createdAt",
  defaultSortDirection = "DESC",
}: UseStandardTableOptions<TData>): StandardTableState<TData> {
  // Dialog states
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<TData | null>(null);
  
  // Pagination state
  const [paginationParams, setPaginationParams] = useState<PaginationParams>({
    page: 0,
    size: defaultPageSize,
    sortBy: defaultSortBy,
    sortDirection: defaultSortDirection,
  });
  
  // Dialog handlers
  const openAddDialog = useCallback(() => {
    setIsAddDialogOpen(true);
  }, []);
  
  const closeAddDialog = useCallback(() => {
    setIsAddDialogOpen(false);
  }, []);
  
  const openEditDialog = useCallback((item: TData) => {
    setSelectedItem(item);
    setIsEditDialogOpen(true);
  }, []);
  
  const closeEditDialog = useCallback(() => {
    setIsEditDialogOpen(false);
    setSelectedItem(null);
  }, []);
  
  // Pagination handlers
  const handlePageChange = useCallback((page: number) => {
    setPaginationParams((prev) => ({ ...prev, page }));
  }, []);
  
  const handlePageSizeChange = useCallback((size: number) => {
    setPaginationParams((prev) => ({ ...prev, size, page: 0 }));
  }, []);
  
  const handleSortChange = useCallback(
    (sortBy: string, sortDirection: "ASC" | "DESC") => {
      setPaginationParams((prev) => ({ ...prev, sortBy, sortDirection, page: 0 }));
    },
    []
  );
  
  // CRUD handlers with mutation integration
  const handleAdd = useCallback(
    (onSuccess?: () => void) => async (data: any) => {
      try {
        // The actual mutation is handled by the parent component
        // This just provides the wrapper for success/error handling
        closeAddDialog();
        if (onSuccess) onSuccess();
        toast.success(`${entityName} added successfully`);
      } catch (error: any) {
        const errorMessage = error.message || `Failed to add ${entityName.toLowerCase()}`;
        toast.error(errorMessage);
        throw error;
      }
    },
    [entityName, closeAddDialog]
  );
  
  const handleEdit = useCallback(
    (onSuccess?: () => void) => async (data: any) => {
      try {
        closeEditDialog();
        if (onSuccess) onSuccess();
        toast.success(`${entityName} updated successfully`);
      } catch (error: any) {
        const errorMessage = error.message || `Failed to update ${entityName.toLowerCase()}`;
        toast.error(errorMessage);
        throw error;
      }
    },
    [entityName, closeEditDialog]
  );
  
  const handleDelete = useCallback(
    (onSuccess?: () => void) => async (id: string) => {
      try {
        if (onSuccess) onSuccess();
        toast.success(`${entityName} deleted successfully`);
      } catch (error: any) {
        const errorMessage = error.message || `Failed to delete ${entityName.toLowerCase()}`;
        toast.error(errorMessage);
        throw error;
      }
    },
    [entityName]
  );
  
  const handleToggleStatus = useCallback((id: string) => {
    // Status toggle is typically handled by the StatusSwitch component
    // This is just a placeholder for consistency
    console.log(`Toggle status for ${entityName} with id: ${id}`);
  }, [entityName]);
  
  return {
    // States
    isAddDialogOpen,
    isEditDialogOpen,
    selectedItem,
    paginationParams,
    
    // Handlers
    openAddDialog,
    closeAddDialog,
    openEditDialog,
    closeEditDialog,
    handlePageChange,
    handlePageSizeChange,
    handleSortChange,
    handleAdd,
    handleEdit,
    handleDelete,
    handleToggleStatus,
  };
}

// Hook for managing table filters
export interface UseTableFiltersOptions {
  defaultFilters?: Record<string, any>;
}

export function useTableFilters(options?: UseTableFiltersOptions) {
  const [filters, setFilters] = useState<Record<string, any>>(
    options?.defaultFilters || {}
  );
  
  const updateFilter = useCallback((key: string, value: any) => {
    setFilters((prev) => {
      if (value === undefined || value === null || value === "") {
        const { [key]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [key]: value };
    });
  }, []);
  
  const clearFilter = useCallback((key: string) => {
    setFilters((prev) => {
      const { [key]: _, ...rest } = prev;
      return rest;
    });
  }, []);
  
  const clearAllFilters = useCallback(() => {
    setFilters({});
  }, []);
  
  const hasActiveFilters = useMemo(() => {
    return Object.keys(filters).length > 0;
  }, [filters]);
  
  return {
    filters,
    updateFilter,
    clearFilter,
    clearAllFilters,
    hasActiveFilters,
  };
}

// Hook for managing table selection
export function useTableSelection<TData extends { id: string }>() {
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  
  const toggleSelection = useCallback((id: string) => {
    setSelectedItems((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  }, []);
  
  const selectAll = useCallback((items: TData[]) => {
    setSelectedItems(new Set(items.map((item) => item.id)));
  }, []);
  
  const clearSelection = useCallback(() => {
    setSelectedItems(new Set());
  }, []);
  
  const isSelected = useCallback(
    (id: string) => {
      return selectedItems.has(id);
    },
    [selectedItems]
  );
  
  return {
    selectedItems: Array.from(selectedItems),
    selectedCount: selectedItems.size,
    toggleSelection,
    selectAll,
    clearSelection,
    isSelected,
  };
}