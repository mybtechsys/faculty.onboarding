"use client";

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
import { useDeleteDesignation } from "../hooks/use-designations";
import type { Designation } from "../data/schema";

interface DeleteDesignationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  designation: Designation | null;
}

export function DeleteDesignationDialog({
  open,
  onOpenChange,
  designation,
}: DeleteDesignationDialogProps) {
  const deleteDesignation = useDeleteDesignation();

  const handleDelete = async () => {
    if (!designation) return;
    
    try {
      await deleteDesignation.mutateAsync(designation.id);
      onOpenChange(false);
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete the designation{" "}
            <strong>"{designation?.label}"</strong> from the system.
            {designation && (
              <div className="mt-2 text-sm text-muted-foreground">
                Make sure no faculty members are currently assigned to this designation.
              </div>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={deleteDesignation.isPending}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {deleteDesignation.isPending ? "Deleting..." : "Delete"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}