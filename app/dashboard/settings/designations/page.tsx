"use client";

import { useState, useMemo, useCallback } from "react";
import { Plus, Edit, Lock, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table/data-table";
import { useDesignations } from "../../designations/hooks/use-designations";
import { AddDesignationDialog } from "../../designations/components/add-designation-dialog";
import { EditDesignationDialog } from "../../designations/components/edit-designation-dialog";
import { DeleteDesignationDialog } from "../../designations/components/delete-designation-dialog";
import { designationColumns } from "../../designations/components/designation-columns";
import type { Designation } from "../../designations/data/schema";
import { PaginationParams } from "@/lib/types/pagination";

export default function DesignationsPage() {
  const [addOpen, setAddOpen] = useState(false);
  const [editItem, setEditItem] = useState<Designation | null>(null);
  const [deleteItem, setDeleteItem] = useState<Designation | null>(null);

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

  // Handle delete action
  const handleDelete = useCallback((item: Designation) => {
    setDeleteItem(item);
  }, []);

  // Create columns with edit handler
  const columnsWithActions = useMemo(() => {
    return designationColumns.map(col => {
      if (col.id === "actions") {
        return {
          ...col,
          cell: ({ row }: any) => {
            const designation = row.original;
            return (
              <div className="flex space-x-2">
                {designation.isSystem ? (
                  <div className="flex items-center gap-2 cursor-help">
                    <Lock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">System Protected</span>
                  </div>
                ) : (
                  <>
                    <Button variant="outline" size="sm" onClick={() => handleEdit(designation)}>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleDelete(designation)} className="text-red-600 hover:text-red-700">
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </Button>
                  </>
                )}
              </div>
            );
          },
        };
      }
      return col;
    });
  }, [handleEdit, handleDelete]);

  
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
        columns={columnsWithActions}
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
      />
      
      <AddDesignationDialog open={addOpen} onOpenChange={setAddOpen} />
      {editItem && (
        <EditDesignationDialog
          open={!!editItem}
          onOpenChange={(open) => !open && setEditItem(null)}
          designation={editItem}
        />
      )}
      {deleteItem && (
        <DeleteDesignationDialog
          open={!!deleteItem}
          onOpenChange={(open) => !open && setDeleteItem(null)}
          designation={deleteItem}
        />
      )}
    </div>
  );
}