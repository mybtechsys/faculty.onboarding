"use client";

import * as React from "react";
import { Column } from "@tanstack/react-table";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SortableHeaderProps<TData, TValue> {
  column: Column<TData, TValue>;
  children: React.ReactNode;
  className?: string;
}

export function SortableHeader<TData, TValue>({
  column,
  children,
  className,
}: SortableHeaderProps<TData, TValue>) {
  const [isHovered, setIsHovered] = React.useState(false);
  const sorted = column.getIsSorted();

  const getSortIcon = () => {
    if (sorted === "asc") {
      return <ArrowUp className="ml-2 h-4 w-4" />;
    }
    if (sorted === "desc") {
      return <ArrowDown className="ml-2 h-4 w-4" />;
    }
    return <ArrowUpDown className="ml-2 h-4 w-4" />;
  };

  return (
    <Button
      variant="ghost"
      onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        "h-full w-full justify-between rounded-none px-0 py-0 font-medium hover:bg-transparent hover:text-muted-foreground",
        className
      )}
    >
      {children}
      <span
        className={cn(
          "transition-opacity duration-200",
          sorted ? "opacity-100" : isHovered ? "opacity-80" : "opacity-0"
        )}
      >
        {getSortIcon()}
      </span>
    </Button>
  );
}
