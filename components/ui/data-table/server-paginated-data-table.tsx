"use client";

import * as React from "react";
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { Search, ArrowUpDown, ArrowUp, ArrowDown, Download, Loader2 } from "lucide-react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DataTablePagination } from "./data-table-pagination";
import { DataTableViewOptions } from "./data-table-view-options";
import { DataTableFacetedFilter } from "./data-table-faceted-filter";
import { PaginatedResponse } from "@/lib/types/pagination";
import { Skeleton } from "@/components/ui/skeleton";

// Stable empty object to prevent unnecessary re-renders
const EMPTY_FILTERS: Record<string, string[]> = {};

interface ServerPaginatedDataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: PaginatedResponse<TData> | undefined;
  loading?: boolean;
  currentPage?: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onSortChange?: (sortBy: string, sortDirection: "ASC" | "DESC") => void;
  searchKey?: string;
  filterableColumns?: {
    id: string;
    title: string;
    options: {
      label: string;
      value: string;
      icon?: React.ComponentType<{ className?: string }>;
    }[];
    selectedValues?: string[];
  }[];
  filters?: Record<string, string[]>;
  onFilterChange?: (filters: Record<string, string[]>) => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  onExport?: (data: TData[]) => void;
  isSearching?: boolean;
}

export function ServerPaginatedDataTable<TData, TValue>({
  columns,
  data,
  loading = false,
  currentPage,
  onPageChange,
  onPageSizeChange,
  onSortChange,
  searchKey = "name",
  filterableColumns = [],
  filters = EMPTY_FILTERS,
  onFilterChange,
  searchQuery = "",
  onSearchChange,
  onExport,
  isSearching = false,
}: ServerPaginatedDataTableProps<TData, TValue>) {
  const [sorting, setSorting] = React.useState<SortingState>([
    { id: "createdAt", desc: true } // Default to newest first
  ]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    []
  );
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});

  // Sync external filters with column filters
  React.useEffect(() => {
    const newColumnFilters: ColumnFiltersState = [];
    Object.entries(filters).forEach(([key, values]) => {
      if (values && values.length > 0) {
        newColumnFilters.push({
          id: key,
          value: values,
        });
      }
    });

    // Only update if filters actually changed (deep comparison)
    const hasChanged =
      newColumnFilters.length !== columnFilters.length ||
      newColumnFilters.some((filter, index) => {
        const existing = columnFilters[index];
        return !existing || filter.id !== existing.id ||
               JSON.stringify(filter.value) !== JSON.stringify(existing.value);
      });

    if (hasChanged) {
      setColumnFilters(newColumnFilters);
    }
  }, [filters, columnFilters]);

  // Handle sorting changes
  React.useEffect(() => {
    if (sorting.length > 0 && onSortChange) {
      const { id, desc } = sorting[0];
      onSortChange(id, desc ? "DESC" : "ASC");
    }
  }, [sorting, onSortChange]);

  // Set initial visibility to hide filter-only columns (only on mount)
  React.useEffect(() => {
    const visibility: VisibilityState = {};
    columns.forEach(column => {
      const meta = column.meta as any;
      if (meta?.isFilterOnly && 'id' in column) {
        visibility[column.id as string] = false;
      }
    });
    setColumnVisibility(visibility);
  }, []); // Empty dependency array - only run on mount

  const table = useReactTable({
    data: data?.content || [],
    columns,
    pageCount: data?.totalPages || 0,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
      pagination: {
        pageIndex: currentPage !== undefined ? currentPage : (data?.number || 0),
        pageSize: data?.size || 10,
      },
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualSorting: true,
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex flex-1 items-center space-x-2">
          {onSearchChange && (
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={`Search ${searchKey}...`}
                value={searchQuery}
                onChange={(event) => onSearchChange(event.target.value)}
                className="h-8 w-[150px] lg:w-[250px] pl-8 pr-8"
              />
              {isSearching && (
                <Loader2 className="absolute right-2 top-2 h-4 w-4 animate-spin text-muted-foreground" />
              )}
            </div>
          )}
          {filterableColumns.map((column) => {
            const columnSelectedValues = filters[column.id] || [];
            return (
              <DataTableFacetedFilter
                key={column.id}
                column={table.getColumn(column.id)}
                title={column.title}
                options={column.options}
                selectedValues={columnSelectedValues}
                onSelectionChange={(values) => {
                  if (onFilterChange) {
                    onFilterChange({
                      ...filters,
                      [column.id]: values,
                    });
                  }
                }}
              />
            );
          })}
        </div>
        <div className="flex items-center space-x-2">
          {onExport && (
            <Button
              variant="outline"
              size="sm"
              className="h-8"
              onClick={() => onExport(data?.content || [])}
              disabled={!data?.content || data.content.length === 0}
            >
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
          )}
          {onSortChange && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-8">
                  {sorting.length > 0 ? (
                    sorting[0].desc ? (
                      <ArrowDown className="mr-2 h-4 w-4" />
                    ) : (
                      <ArrowUp className="mr-2 h-4 w-4" />
                    )
                  ) : (
                    <ArrowUpDown className="mr-2 h-4 w-4" />
                  )}
                  Sort
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => {
                    setSorting([{ id: "createdAt", desc: true }]);
                  }}
                >
                  <ArrowDown className="mr-2 h-4 w-4" />
                  Newest First
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    setSorting([{ id: "createdAt", desc: false }]);
                  }}
                >
                  <ArrowUp className="mr-2 h-4 w-4" />
                  Oldest First
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          <DataTableViewOptions table={table} />
        </div>
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {loading ? (
              // Show skeleton rows while loading
              Array.from({ length: 5 }).map((_, index) => (
                <TableRow key={index}>
                  {columns.map((_, cellIndex) => (
                    <TableCell key={cellIndex}>
                      <Skeleton className="h-8 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      {loading ? (
        <div className="flex items-center justify-between px-2 py-4">
          <Skeleton className="h-8 w-[200px]" />
          <div className="flex items-center space-x-2">
            <Skeleton className="h-8 w-[100px]" />
            <Skeleton className="h-8 w-[70px]" />
          </div>
        </div>
      ) : (
        <DataTablePagination
          table={table}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
          currentPage={currentPage !== undefined ? currentPage : data?.number}
          totalPages={data?.totalPages}
          totalElements={data?.totalElements}
          pageSize={data?.size}
        />
      )}
    </div>
  );
}
