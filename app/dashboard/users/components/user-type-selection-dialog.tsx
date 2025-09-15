"use client";

import { UserPlus, GraduationCap } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface UserTypeSelectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectFaculty: () => void;
  onSelectUser: () => void;
}

export function UserTypeSelectionDialog({
  open,
  onOpenChange,
  onSelectFaculty,
  onSelectUser,
}: UserTypeSelectionDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create New Account</DialogTitle>
          <DialogDescription>
            Choose the type of account you want to create
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <Button
            variant="outline"
            className="h-auto p-4 flex flex-col items-center justify-center space-y-2 hover:bg-primary/5 hover:border-primary"
            onClick={onSelectFaculty}
          >
            <GraduationCap className="h-8 w-8 text-primary" />
            <div className="text-center">
              <div className="font-semibold">Create Faculty</div>
              <div className="text-xs text-muted-foreground mt-1">
                Create a faculty member account with teaching privileges
              </div>
            </div>
          </Button>

          <Button
            variant="outline"
            className="h-auto p-4 flex flex-col items-center justify-center space-y-2 hover:bg-primary/5 hover:border-primary"
            onClick={onSelectUser}
          >
            <UserPlus className="h-8 w-8 text-primary" />
            <div className="text-center">
              <div className="font-semibold">Create User</div>
              <div className="text-xs text-muted-foreground mt-1">
                Create a regular user account (Admin, Staff, etc.)
              </div>
            </div>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}