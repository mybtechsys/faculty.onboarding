"use client";

import { useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Edit, Trash2, ToggleLeft, ToggleRight, Lock } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToggleDesignationStatus } from "../hooks/use-designations";
import { DeleteDesignationDialog } from "./delete-designation-dialog";
import type { Designation } from "../data/schema";

// Actions cell component to manage delete dialog state
function ActionsCell({ row, table }: { row: any; table: any }) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<Designation | null>(null);
  
  const designation = row.original;

  const handleDelete = () => {
    setItemToDelete(designation);
    setDeleteDialogOpen(true);
  };

  const handleEdit = () => {
    // @ts-ignore - table meta has onEdit function
    table.options.meta?.onEdit(designation);
  };

  return (
    <>
      <div className="flex space-x-2">
        {designation.isSystem ? (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-2 cursor-help">
                  <Lock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">System Protected</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>This designation is used by system functions and cannot be modified or deleted</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ) : (
          <>
            <Button variant="outline" size="sm" onClick={handleEdit}>
              <Edit className="mr-2 h-4 w-4" />
              Edit
            </Button>
            <Button variant="outline" size="sm" onClick={handleDelete} className="text-red-600 hover:text-red-700">
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </Button>
          </>
        )}
      </div>
      
      <DeleteDesignationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        designation={itemToDelete}
      />
    </>
  );
}

export const designationColumns: ColumnDef<Designation>[] = [
  {
    accessorKey: "label",
    header: "Label",
    cell: ({ row }) => {
      const designation = row.original;
      return (
        <div className="flex items-center space-x-2">
          <div className="font-medium">{row.getValue("label")}</div>
          {designation.isSystem && (
            <Lock className="h-3 w-3 text-muted-foreground" />
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "value",
    header: "Value",
    cell: ({ row }) => {
      return (
        <code className="bg-muted px-2 py-1 rounded text-sm">
          {row.getValue("value")}
        </code>
      );
    },
  },
  {
    accessorKey: "createdAt",
    header: "Created",
    cell: ({ row }) => {
      const date = new Date(row.getValue("createdAt"));
      return date.toLocaleDateString();
    },
  },
  {
    accessorKey: "updatedAt",
    header: "Updated",
    cell: ({ row }) => {
      const date = new Date(row.getValue("updatedAt"));
      return date.toLocaleDateString();
    },
  },
  {
    id: "actions",
    cell: ({ row, table }) => <ActionsCell row={row} table={table} />,
  },
];