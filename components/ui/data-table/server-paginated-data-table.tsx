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
import { Search } from "lucide-react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { DataTablePagination } from "./data-table-pagination";
import { DataTableViewOptions } from "./data-table-view-options";
import { DataTableFacetedFilter } from "./data-table-faceted-filter";
import { PaginatedResponse } from "@/lib/types/pagination";

interface ServerPaginatedDataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: PaginatedResponse<TData> | undefined;
  loading?: boolean;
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
}

export function ServerPaginatedDataTable<TData, TValue>({
  columns,
  data,
  loading = false,
  onPageChange,
  onPageSizeChange,
  onSortChange,
  searchKey = "name",
  filterableColumns = [],
  filters = {},
  onFilterChange,
  searchQuery = "",
  onSearchChange,
}: ServerPaginatedDataTableProps<TData, TValue>) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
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
    setColumnFilters(newColumnFilters);
  }, [filters]);

  // Handle sorting changes
  React.useEffect(() => {
    if (sorting.length > 0 && onSortChange) {
      const { id, desc } = sorting[0];
      onSortChange(id, desc ? "DESC" : "ASC");
    }
  }, [sorting, onSortChange]);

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
        pageIndex: data?.number || 0,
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
                className="h-8 w-[150px] lg:w-[250px] pl-8"
              />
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
        <DataTableViewOptions table={table} />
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
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  Loading...
                </TableCell>
              </TableRow>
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
      <DataTablePagination
        table={table}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
        currentPage={data?.number}
        totalPages={data?.totalPages}
        totalElements={data?.totalElements}
        pageSize={data?.size}
      />
    </div>
  );
}
