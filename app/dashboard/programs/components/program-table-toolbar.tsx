"use client";

import { Table } from "@tanstack/react-table";
import { Download, XIcon, ArrowUpDown, ArrowUp, ArrowDown, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { DataTableViewOptions } from "@/components/ui/data-table/data-table-view-options";
import { ServerFacetedFilter } from "./server-faceted-filter";
import { Skeleton } from "@/components/ui/skeleton";

interface ProgramTableToolbarProps<TData> {
  table: Table<TData>;
  filterableColumns?: {
    id: string;
    title: string;
    options: {
      label: string;
      value: string;
      icon?: React.ComponentType<{ className?: string }>;
    }[];
  }[];
  searchKey?: string;
  onExport?: () => void;
  exportDisabled?: boolean;
  filters?: Record<string, string[]>;
  onFilterChange?: (filters: Record<string, string[]>) => void;
  isLoading?: boolean;
  onSortChange?: (sortBy: string, sortDirection: "ASC" | "DESC") => void;
  currentSort?: { sortBy: string; sortDirection: "ASC" | "DESC" };
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  isSearching?: boolean;
}

export function ProgramTableToolbar<TData>({
  table,
  filterableColumns = [],
  searchKey,
  onExport,
  exportDisabled = false,
  filters = {},
  onFilterChange,
  isLoading = false,
  onSortChange,
  currentSort,
  searchQuery = "",
  onSearchChange,
  isSearching = false,
}: ProgramTableToolbarProps<TData>) {
  const isFiltered = Object.keys(filters).length > 0 || searchQuery.length > 0;

  return (
    <div className="flex items-center justify-between">
      <div className="flex flex-1 items-center space-x-2">
        {searchKey && onSearchChange && (
          <div className="relative">
            <Input
              placeholder="Search by name or short name..."
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              className="h-8 w-[150px] lg:w-[250px] pr-8"
            />
            {isSearching && (
              <Loader2 className="absolute right-2 top-2 h-4 w-4 animate-spin text-muted-foreground" />
            )}
          </div>
        )}
        {isLoading ? (
          // Show skeleton loaders for filters while loading
          <>
            <Skeleton className="h-8 w-[100px]" />
            <Skeleton className="h-8 w-[120px]" />
            <Skeleton className="h-8 w-[90px]" />
          </>
        ) : (
          filterableColumns.map((column) => (
            <ServerFacetedFilter
              key={column.id}
              id={column.id}
              title={column.title}
              options={column.options}
              selectedValues={filters[column.id] || []}
              onSelectionChange={(values) => {
                if (onFilterChange) {
                  const newFilters = { ...filters };
                  if (values.length === 0) {
                    delete newFilters[column.id];
                  } else {
                    newFilters[column.id] = values;
                  }
                  onFilterChange(newFilters);
                }
              }}
            />
          ))
        )}
        {isFiltered && (
          <Button
            variant="ghost"
            onClick={() => {
              onFilterChange && onFilterChange({});
              onSearchChange && onSearchChange("");
            }}
            className="h-8 px-2 lg:px-3"
          >
            Reset
            <XIcon className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
      <div className="flex items-center space-x-2">
        {onExport && (
          <Button
            variant="outline"
            size="sm"
            onClick={onExport}
            disabled={exportDisabled}
            className="h-8"
          >
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        )}
        {onSortChange && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-8">
                {currentSort?.sortBy === "createdAt" ? (
                  currentSort.sortDirection === "DESC" ? (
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
                onClick={() => onSortChange("createdAt", "DESC")}
              >
                <ArrowDown className="mr-2 h-4 w-4" />
                Newest First
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => onSortChange("createdAt", "ASC")}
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
  );
}