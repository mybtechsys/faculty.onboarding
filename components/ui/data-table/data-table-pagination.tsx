import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { Table } from "@tanstack/react-table";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface DataTablePaginationProps<TData> {
  table: Table<TData>;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  currentPage?: number;
  totalPages?: number;
  totalElements?: number;
  pageSize?: number;
}

export function DataTablePagination<TData>({
  table,
  onPageChange,
  onPageSizeChange,
  currentPage,
  totalPages,
  totalElements,
  pageSize,
}: DataTablePaginationProps<TData>) {
  // Use server-side pagination values if provided, otherwise use client-side values
  const isServerSide = currentPage !== undefined && totalPages !== undefined && totalElements !== undefined && pageSize !== undefined;
  
  
  const currentPageValue = isServerSide ? currentPage : table.getState().pagination.pageIndex;
  const totalPagesValue = isServerSide ? totalPages : Math.max(1, table.getPageCount());
  const totalElementsValue = isServerSide ? totalElements : table.getFilteredRowModel().rows.length;
  const pageSizeValue = isServerSide ? pageSize : table.getState().pagination.pageSize;
  const canPreviousPage = isServerSide ? currentPage > 0 : table.getCanPreviousPage();
  const canNextPage = isServerSide ? currentPage < totalPages - 1 : table.getCanNextPage();

  return (
    <div className="flex items-center justify-between px-2">
      <div className="flex-1 text-sm text-muted-foreground">
        {table.getFilteredSelectedRowModel()?.rows?.length || 0} of{" "}
        {totalElementsValue} row(s) selected.
      </div>
      <div className="flex items-center space-x-6 lg:space-x-8">
        <div className="flex items-center space-x-2">
          <p className="text-sm font-medium">Rows per page</p>
          <Select
            value={`${pageSizeValue}`}
            onValueChange={(value) => {
              const newSize = Number(value);
              if (isServerSide) {
                onPageSizeChange?.(newSize);
              } else {
                table.setPageSize(newSize);
                onPageSizeChange?.(newSize);
              }
            }}
          >
            <SelectTrigger className="h-8 w-[70px]">
              <SelectValue placeholder={pageSizeValue} />
            </SelectTrigger>
            <SelectContent side="top">
              {[10, 20, 30, 40, 50].map((pageSize) => (
                <SelectItem key={pageSize} value={`${pageSize}`}>
                  {pageSize}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex w-[100px] items-center justify-center text-sm font-medium">
          Page {currentPageValue + 1} of{" "}
          {totalPagesValue}
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            className="hidden h-8 w-8 p-0 lg:flex"
            onClick={() => {
              if (isServerSide) {
                onPageChange?.(0);
              } else {
                table.setPageIndex(0);
                onPageChange?.(0);
              }
            }}
            disabled={!canPreviousPage}
          >
            <span className="sr-only">Go to first page</span>
            <ChevronsLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            className="h-8 w-8 p-0"
            onClick={() => {
              if (isServerSide) {
                onPageChange?.(currentPage - 1);
              } else {
                table.previousPage();
                onPageChange?.(table.getState().pagination.pageIndex);
              }
            }}
            disabled={!canPreviousPage}
          >
            <span className="sr-only">Go to previous page</span>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            className="h-8 w-8 p-0"
            onClick={() => {
              if (isServerSide) {
                onPageChange?.(currentPage + 1);
              } else {
                table.nextPage();
                onPageChange?.(table.getState().pagination.pageIndex);
              }
            }}
            disabled={!canNextPage}
          >
            <span className="sr-only">Go to next page</span>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            className="hidden h-8 w-8 p-0 lg:flex"
            onClick={() => {
              if (isServerSide) {
                onPageChange?.(totalPages - 1);
              } else {
                const lastPage = table.getPageCount() - 1;
                table.setPageIndex(lastPage);
                onPageChange?.(lastPage);
              }
            }}
            disabled={!canNextPage}
          >
            <span className="sr-only">Go to last page</span>
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}