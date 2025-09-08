"use client";

import { useState } from "react";
import { Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDesignations } from "../../designations/hooks/use-designations";
import { AddDesignationDialog } from "../../designations/components/add-designation-dialog";
import { EditDesignationDialog } from "../../designations/components/edit-designation-dialog";
import { designationColumns } from "../../designations/components/designation-columns";
import type { Designation } from "../../designations/data/schema";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { flexRender, getCoreRowModel, useReactTable } from "@tanstack/react-table";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

export default function DesignationsPage() {
  const [page, setPage] = useState(0);
  const [pageSize] = useState(10);
  const [addOpen, setAddOpen] = useState(false);
  const [editItem, setEditItem] = useState<Designation | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  
  const { data, isLoading } = useDesignations(page, pageSize);
  
  const table = useReactTable({
    data: data?.content || [],
    columns: designationColumns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    pageCount: data?.totalPages || 0,
    meta: {
      onEdit: (item: Designation) => setEditItem(item),
    },
  });

  // Filter data based on search query
  const filteredData = searchQuery
    ? (data?.content || []).filter(item =>
        item.label.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : data?.content || [];

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <Skeleton className="h-8 w-[200px]" />
          <Skeleton className="h-10 w-[150px]" />
        </div>
        <Skeleton className="h-[400px] w-full" />
      </div>
    );
  }
  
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
      
      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search designations..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder
                      ? null
                      : flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {filteredData.length ? (
              filteredData.map((row, index) => (
                <TableRow key={row.id}>
                  {table.getRow(String(index)).getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={designationColumns.length}
                  className="h-24 text-center"
                >
                  No designations found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">
          Showing {data?.content?.length || 0} of {data?.totalElements || 0} designations
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(page - 1)}
            disabled={page === 0}
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </Button>
          <div className="text-sm">
            Page {page + 1} of {data?.totalPages || 1}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage(page + 1)}
            disabled={page >= (data?.totalPages || 1) - 1}
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
      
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