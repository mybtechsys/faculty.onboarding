"use client";

import * as React from "react";
import { Table } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DataTableViewOptions } from "./data-table-view-options";
import { XIcon } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

interface ServerDataTableToolbarProps<TData> {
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
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  filters?: Record<string, string[]>;
  onFilterChange?: (filters: Record<string, string[]>) => void;
}

export function ServerDataTableToolbar<TData>({
  table,
  filterableColumns = [],
  searchKey,
  searchQuery = "",
  onSearchChange,
  filters = {},
  onFilterChange,
}: ServerDataTableToolbarProps<TData>) {
  const hasFilters = Object.values(filters).some((values) => values.length > 0);

  const handleFilterChange = (columnId: string, value: string) => {
    if (!onFilterChange) return;

    const currentValues = filters[columnId] || [];
    let newValues: string[];

    if (currentValues.includes(value)) {
      // Remove the value
      newValues = currentValues.filter((v) => v !== value);
    } else {
      // Add the value
      newValues = [...currentValues, value];
    }

    const newFilters = {
      ...filters,
      [columnId]: newValues,
    };

    // Clean up empty arrays
    Object.keys(newFilters).forEach((key) => {
      if (newFilters[key].length === 0) {
        delete newFilters[key];
      }
    });

    onFilterChange(newFilters);
  };

  const handleResetFilters = () => {
    if (onFilterChange) {
      onFilterChange({});
    }
    if (onSearchChange) {
      onSearchChange("");
    }
  };

  return (
    <div className="flex items-center justify-between">
      <div className="flex flex-1 items-center space-x-2">
        {searchKey && onSearchChange && (
          <Input
            placeholder={`Filter ${searchKey}...`}
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            className="h-8 w-[150px] lg:w-[250px]"
          />
        )}
        {filterableColumns.map((column) => (
          <div key={column.id} className="relative">
            <Select
              value=""
              onValueChange={(value) => handleFilterChange(column.id, value)}
            >
              <SelectTrigger className="h-8 w-[130px] lg:w-[150px]">
                <SelectValue placeholder={column.title} />
              </SelectTrigger>
              <SelectContent>
                {column.options.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    <div className="flex items-center">
                      {option.icon && (
                        <option.icon className="mr-2 h-4 w-4 text-muted-foreground" />
                      )}
                      <span>{option.label}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {filters[column.id] && filters[column.id].length > 0 && (
              <div className="absolute -top-1 -right-1 z-10">
                <Badge
                  variant="secondary"
                  className="h-5 w-5 rounded-full p-0 text-xs flex items-center justify-center"
                >
                  {filters[column.id].length}
                </Badge>
              </div>
            )}
          </div>
        ))}
        {filterableColumns.map((column) =>
          filters[column.id]?.map((value) => {
            const option = column.options.find((opt) => opt.value === value);
            return (
              <Badge key={`${column.id}-${value}`} variant="secondary">
                {option?.label || value}
                <button
                  onClick={() => handleFilterChange(column.id, value)}
                  className="ml-1 rounded-full hover:bg-secondary"
                >
                  <XIcon className="h-3 w-3" />
                </button>
              </Badge>
            );
          })
        )}
        {(hasFilters || searchQuery) && (
          <Button
            variant="ghost"
            onClick={handleResetFilters}
            className="h-8 px-2 lg:px-3"
          >
            Reset
            <XIcon className="ml-2 h-4 w-4" />
          </Button>
        )}
      </div>
      <DataTableViewOptions table={table} />
    </div>
  );
}