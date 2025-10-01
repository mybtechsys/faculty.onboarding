"use client";

import { useState, useMemo, useCallback } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table/data-table";
import { useLocations, useSetDefaultLocation, useToggleLocationStatus } from "./hooks/use-locations";
import { AddLocationDialog } from "./components/add-location-dialog";
import { EditLocationDialog } from "./components/edit-location-dialog";
import { DeleteLocationDialog } from "./components/delete-location-dialog";
import { getLocationColumns } from "./components/location-columns";
import type { Location } from "./data/schema";
import { PaginationParams } from "@/lib/types/pagination";

export default function LocationsPage() {
  const [addOpen, setAddOpen] = useState(false);
  const [editItem, setEditItem] = useState<Location | null>(null);
  const [deleteItem, setDeleteItem] = useState<Location | null>(null);

  // Pagination state
  const [paginationParams, setPaginationParams] = useState<PaginationParams>({
    page: 0,
    size: 10,
    sortBy: "createdAt",
    sortDirection: "DESC",
  });

  const { data, isLoading } = useLocations(
    paginationParams.page,
    paginationParams.size
  );

  const setDefaultMutation = useSetDefaultLocation();
  const toggleStatusMutation = useToggleLocationStatus();

  // Handle pagination changes
  const handlePageChange = useCallback((page: number) => {
    setPaginationParams((prev) => ({ ...prev, page }));
  }, []);

  const handlePageSizeChange = useCallback((size: number) => {
    setPaginationParams((prev) => ({ ...prev, page: 0, size }));
  }, []);

  // Handle edit action
  const handleEdit = useCallback((item: Location) => {
    setEditItem(item);
  }, []);

  // Handle delete action
  const handleDelete = useCallback((item: Location) => {
    setDeleteItem(item);
  }, []);

  // Handle set default
  const handleSetDefault = useCallback(
    (id: string) => {
      setDefaultMutation.mutate(id);
    },
    [setDefaultMutation]
  );

  // Handle toggle status
  const handleToggleStatus = useCallback(
    (id: string) => {
      toggleStatusMutation.mutate(id);
    },
    [toggleStatusMutation]
  );

  const columns = useMemo(
    () =>
      getLocationColumns({
        onEdit: handleEdit,
        onDelete: handleDelete,
        onSetDefault: handleSetDefault,
        onToggleStatus: handleToggleStatus,
      }),
    [handleEdit, handleDelete, handleSetDefault, handleToggleStatus]
  );

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Locations</h1>
          <p className="text-muted-foreground">
            Manage campus locations for institutes and rooms
          </p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Location
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={data?.content || []}
        isLoading={isLoading}
        pagination={{
          pageIndex: paginationParams.page,
          pageSize: paginationParams.size,
          totalPages: data?.totalPages || 0,
          onPageChange: handlePageChange,
          onPageSizeChange: handlePageSizeChange,
        }}
      />

      <AddLocationDialog open={addOpen} onOpenChange={setAddOpen} />

      <EditLocationDialog
        open={!!editItem}
        onOpenChange={(open) => !open && setEditItem(null)}
        location={editItem}
      />

      <DeleteLocationDialog
        open={!!deleteItem}
        onOpenChange={(open) => !open && setDeleteItem(null)}
        location={deleteItem}
      />
    </div>
  );
}
