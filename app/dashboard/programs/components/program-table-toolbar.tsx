"use client";

import { Table } from "@tanstack/react-table";
import { Download, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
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
}: ProgramTableToolbarProps<TData>) {
  const isFiltered = Object.keys(filters).length > 0;

  return (
    <div className="flex items-center justify-between">
      <div className="flex flex-1 items-center space-x-2">
        {searchKey && (
          <Input
            placeholder={`Filter ${searchKey}...`}
            value={
              (table.getColumn(searchKey)?.getFilterValue() as string) ?? ""
            }
            onChange={(event) =>
              table.getColumn(searchKey)?.setFilterValue(event.target.value)
            }
            className="h-8 w-[150px] lg:w-[250px]"
          />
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
            onClick={() => onFilterChange && onFilterChange({})}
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
        <DataTableViewOptions table={table} />
      </div>
    </div>
  );
}