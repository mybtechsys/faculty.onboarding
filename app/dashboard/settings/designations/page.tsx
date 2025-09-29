"use client";

import { useState, useMemo, useCallback } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table/data-table";
import { useDesignations } from "../../designations/hooks/use-designations";
import { AddDesignationDialog } from "../../designations/components/add-designation-dialog";
import { EditDesignationDialog } from "../../designations/components/edit-designation-dialog";
import { designationColumns } from "../../designations/components/designation-columns";
import type { Designation } from "../../designations/data/schema";
import { PaginationParams } from "@/lib/types/pagination";

export default function DesignationsPage() {
  const [addOpen, setAddOpen] = useState(false);
  const [editItem, setEditItem] = useState<Designation | null>(null);

  // Pagination state
  const [paginationParams, setPaginationParams] = useState<PaginationParams>({
    page: 0,
    size: 10,
    sortBy: "createdAt",
    sortDirection: "DESC",
  });

  const { data, isLoading } = useDesignations(
    paginationParams.page,
    paginationParams.size
  );

  // Handle pagination changes
  const handlePageChange = useCallback((page: number) => {
    setPaginationParams((prev) => ({ ...prev, page }));
  }, []);

  const handlePageSizeChange = useCallback((size: number) => {
    setPaginationParams((prev) => ({ ...prev, page: 0, size }));
  }, []);


  // Handle edit action
  const handleEdit = useCallback((item: Designation) => {
    setEditItem(item);
  }, []);

  // Column definition with meta for edit action
  const columnsWithMeta = useMemo(
    () => designationColumns.map(col => ({
      ...col,
      meta: {
        ...col.meta,
        onEdit: handleEdit,
      },
    })),
    [handleEdit]
  );

  
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Designations</h1>
          <p className="text-muted-foreground">
            Manage faculty designations and positions
          </p>
        </div>
        <Button onClick={() => setAddOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Designation
        </Button>
      </div>

      {/* DataTable with built-in search and pagination */}
      <DataTable
        columns={columnsWithMeta}
        data={data?.content || []}
        searchKey="label"
        searchPlaceholder="Search designations..."
        isLoading={isLoading}
        pagination={
          data
            ? {
                currentPage: paginationParams.page,
                totalPages: data.totalPages,
                totalElements: data.totalElements,
                pageSize: paginationParams.size,
                onPageChange: handlePageChange,
                onPageSizeChange: handlePageSizeChange,
              }
            : undefined
        }
        onExport={() => {
          if (data?.content) {
            const exportData = data.content.map((item) => ({
              Label: item.label,
              "Short Name": item.shortName || "-",
              "Created At": new Date(item.createdAt).toLocaleDateString(),
            }));

            const csv = [
              Object.keys(exportData[0]).join(","),
              ...exportData.map((row) => Object.values(row).join(",")),
            ].join("\n");

            const blob = new Blob([csv], { type: "text/csv" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `designations-${new Date().toISOString().split("T")[0]}.csv`;
            a.click();
            URL.revokeObjectURL(url);
          }
        }}
      />
      
      <AddDesignationDialog open={addOpen} onOpenChange={setAddOpen} />
      {editItem && (
        <EditDesignationDialog
          open={!!editItem}
          onOpenChange={(open) => !open && setEditItem(null)}
          designation={editItem}
        />
      )}
    </div>
  );
}