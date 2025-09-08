"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Edit, MoreHorizontal, Trash2, Check, Star } from "lucide-react";
import { StatusSwitch } from "@/components/mappers/status-switch";
import type { EffectivityYear } from "../types";

interface EffectivityYearTableProps {
  data: EffectivityYear[];
  loading?: boolean;
  onEdit: (year: EffectivityYear) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string) => void;
  onSetCurrent: (id: string) => void;
}

export function EffectivityYearTable({
  data,
  loading = false,
  onEdit,
  onDelete,
  onToggleStatus,
  onSetCurrent,
}: EffectivityYearTableProps) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [yearToDelete, setYearToDelete] = useState<EffectivityYear | null>(null);

  const handleDeleteClick = (year: EffectivityYear) => {
    setYearToDelete(year);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (yearToDelete) {
      onDelete(yearToDelete.id);
      setDeleteDialogOpen(false);
      setYearToDelete(null);
    }
  };

  if (loading) {
    return <div className="text-center py-4">Loading...</div>;
  }

  if (!data || data.length === 0) {
    return <div className="text-center py-4 text-muted-foreground">No academic years found</div>;
  }

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Year Range</TableHead>
            <TableHead>Description</TableHead>
            <TableHead>Current</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Created</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((year) => (
            <TableRow key={year.id}>
              <TableCell className="font-medium">{year.yearRange}</TableCell>
              <TableCell>{year.description || "-"}</TableCell>
              <TableCell>
                {year.isCurrent ? (
                  <Badge variant="default" className="gap-1">
                    <Star className="h-3 w-3" />
                    Current
                  </Badge>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onSetCurrent(year.id)}
                    disabled={year.status !== "ACTIVE"}
                  >
                    Set as Current
                  </Button>
                )}
              </TableCell>
              <TableCell>
                <StatusSwitch
                  checked={year.status === "ACTIVE"}
                  onToggle={() => onToggleStatus(year.id)}
                  id={`status-${year.id}`}
                  entityName={year.yearRange}
                />
              </TableCell>
              <TableCell>
                {new Date(year.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                      <span className="sr-only">Open menu</span>
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => onEdit(year)}>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-destructive"
                      onClick={() => handleDeleteClick(year)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the
              academic year "{yearToDelete?.yearRange}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}