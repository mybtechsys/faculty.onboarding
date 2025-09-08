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
import type {
  SubjectData,
  UpdateSubjectRequest,
  SubjectFormData,
} from "../data/schema";
import type { CurriculumData } from "@/lib/types/api";
import { useCurriculumList } from "@/app/dashboard/sections/hooks/use-curriculum-list";

interface EditSubjectDialogProps {
  subject: SubjectData | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate: (data: UpdateSubjectRequest) => void;
  isLoading?: boolean;
}

export function EditSubjectDialog({
  subject,
  open,
  onOpenChange,
  onUpdate,
  isLoading = false,
}: EditSubjectDialogProps) {
  const { data: curriculums = [] } = useCurriculumList();
  
  const handleSubmit = (data: SubjectFormData) => {
    if (!subject) return;
    const updateRequest: UpdateSubjectRequest = {
      id: subject.id,
      ...data,
    };
    onUpdate(updateRequest);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Edit Subject</DialogTitle>
          <DialogDescription>
            Update the subject details below.
          </DialogDescription>
        </DialogHeader>

        {subject && <SubjectForm subject={subject} onSubmit={handleSubmit} curriculums={curriculums} />}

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
              const form = document.querySelector("form");
              form?.requestSubmit();
            }}
          >
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isLoading ? "Updating..." : "Update Subject"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
