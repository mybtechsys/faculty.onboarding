"use client";

import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SubjectForm } from "./subject-form";
import type { CreateSubjectRequest } from "../data/schema";

interface AddSubjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (subject: CreateSubjectRequest) => void;
  isLoading?: boolean;
}

export function AddSubjectDialog({
  open,
  onOpenChange,
  onAdd,
  isLoading = false,
}: AddSubjectDialogProps) {
  
  function handleSubmit(data: CreateSubjectRequest) {
    onAdd(data);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Add New Subject</DialogTitle>
          <DialogDescription>
            Enter the details for the new subject.
          </DialogDescription>
        </DialogHeader>
        
        <SubjectForm onSubmit={handleSubmit} />
        
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isLoading}
            onClick={() => {
              const form = document.querySelector('form');
              form?.requestSubmit();
            }}
          >
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isLoading ? "Creating..." : "Create Subject"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}