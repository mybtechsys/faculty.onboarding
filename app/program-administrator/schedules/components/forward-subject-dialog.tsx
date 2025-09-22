"use client";

import { useState, useEffect } from "react";
import { Loader2, Forward, BookOpen, Users } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";
import { useAuthStore } from "@/lib/store/auth-store";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";

interface ForwardSubjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subject: any | null;
  onSuccess?: () => void;
}

export function ForwardSubjectDialog({
  open,
  onOpenChange,
  subject,
  onSuccess,
}: ForwardSubjectDialogProps) {
  const { user } = useAuthStore();
  const [targetInstitute, setTargetInstitute] = useState<string>("");
  const [targetProgramAdmin, setTargetProgramAdmin] = useState<string>("");
  const [notes, setNotes] = useState<string>("");

  const [institutes, setInstitutes] = useState<any[]>([]);
  const [programAdmins, setProgramAdmins] = useState<any[]>([]);

  const [isLoadingInstitutes, setIsLoadingInstitutes] = useState(false);
  const [isLoadingProgramAdmins, setIsLoadingProgramAdmins] = useState(false);
  const [isForwarding, setIsForwarding] = useState(false);

  // Load institutes when dialog opens
  useEffect(() => {
    if (open) {
      loadInstitutes();
    } else {
      // Reset form when dialog closes
      setTargetInstitute("");
      setTargetProgramAdmin("");
      setNotes("");
      setProgramAdmins([]);
    }
  }, [open]);


  // Load program admins when institute is selected
  useEffect(() => {
    if (targetInstitute) {
      loadProgramAdmins();
    } else {
      setProgramAdmins([]);
      setTargetProgramAdmin("");
    }
  }, [targetInstitute]);

  const loadInstitutes = async () => {
    setIsLoadingInstitutes(true);
    try {
      const response = await api.get("/institutes");
      const data = response.data?.data || response.data;
      const instituteList = Array.isArray(data.content) ? data.content :
                           Array.isArray(data) ? data : [];

      // Filter out the current institute if provided
      const filteredInstitutes = subject?.currentInstituteId
        ? instituteList.filter((inst: any) => inst.id !== subject.currentInstituteId)
        : instituteList;

      setInstitutes(filteredInstitutes);
    } catch (error) {
      console.error("Failed to load institutes:", error);
      toast.error("Failed to load institutes");
    } finally {
      setIsLoadingInstitutes(false);
    }
  };


  const loadProgramAdmins = async () => {
    setIsLoadingProgramAdmins(true);
    try {
      const response = await api.get(`/users/program-admins/${targetInstitute}`);
      const data = response.data?.data || response.data;
      const adminList = Array.isArray(data) ? data : [];

      // Filter out the current user from the program admin list
      // Compare faculty IDs - the current user's facultyId with admin's facultyId
      const filteredAdmins = adminList.filter((admin: any) => {
        // Primary comparison: faculty ID to faculty ID
        const isCurrentUserByFacultyId = user?.facultyId && admin.facultyId === user.facultyId;
        // Backup comparisons
        const isCurrentUserByEmail = user?.email && admin.email === user.email;
        const isCurrentUserByUsername = user?.username && admin.username === user.username;

        const shouldFilter = isCurrentUserByFacultyId || isCurrentUserByEmail || isCurrentUserByUsername;

        return !shouldFilter;
      });

      setProgramAdmins(filteredAdmins);
    } catch (error) {
      console.error("Failed to load program admins:", error);
      toast.error("Failed to load program admins");
    } finally {
      setIsLoadingProgramAdmins(false);
    }
  };

  const handleForward = async () => {
    if (!targetInstitute || !targetProgramAdmin) {
      toast.error("Please select institute and program administrator");
      return;
    }

    setIsForwarding(true);
    try {
      await api.post("/forwarded-subjects", {
        subjectId: subject.id,
        sourceSectionId: subject.sectionId,
        targetInstituteId: targetInstitute,
        targetSectionId: null, // Will be assigned by receiving program admin
        assignedToId: targetProgramAdmin,
        notes,
      });

      toast.success("Subject forwarding updated successfully");
      onSuccess?.();
      onOpenChange(false);
    } catch (error: any) {
      console.error("Failed to forward subject:", error);
      const errorMessage = error?.response?.data?.message || "Failed to forward subject";
      toast.error(errorMessage);
    } finally {
      setIsForwarding(false);
    }
  };

  if (!subject) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            <div className="flex items-center gap-2">
              <Forward className="h-5 w-5" />
              Forward Subject to Another Institute
            </div>
          </DialogTitle>
          <DialogDescription>
            Forward this subject to another institute. The receiving program administrator
            will be able to schedule it for their sections with their own faculty, room, and time.
          </DialogDescription>
        </DialogHeader>

        {/* Subject Information */}
        <div className="bg-muted/50 p-4 rounded-lg space-y-3">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-muted-foreground" />
            <span className="font-semibold text-lg">
              {subject?.code} - {subject?.name}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2 text-sm">
            <div>
              <span className="text-muted-foreground">Units:</span>
              <span className="ml-1 font-medium">{subject?.units || 0}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Lec:</span>
              <span className="ml-1 font-medium">{subject?.lec || 0}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Lab:</span>
              <span className="ml-1 font-medium">{subject?.lab || 0}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Prep:</span>
              <span className="ml-1 font-medium">{subject?.prep || 0}</span>
            </div>
          </div>

          <Separator />

          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">
              <span className="text-muted-foreground">From Section:</span>
              <span className="ml-1 font-medium">{subject?.sectionName}</span>
            </span>
          </div>
        </div>

        {/* Target Selection */}
        <div className="space-y-4">
          {/* Target Institute */}
          <div className="space-y-2">
            <Label htmlFor="target-institute">Target Institute</Label>
            <Select
              value={targetInstitute}
              onValueChange={setTargetInstitute}
              disabled={isLoadingInstitutes}
            >
              <SelectTrigger id="target-institute">
                <SelectValue placeholder={
                  isLoadingInstitutes ? "Loading institutes..." : "Select target institute"
                } />
              </SelectTrigger>
              <SelectContent>
                {institutes.map((inst: any) => (
                  <SelectItem key={inst.id} value={inst.id}>
                    {inst.name} ({inst.shortName})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>


          {/* Program Administrator */}
          {targetInstitute && (
            <div className="space-y-2">
              <Label htmlFor="target-admin">Program Administrator</Label>
              <Select
                value={targetProgramAdmin}
                onValueChange={setTargetProgramAdmin}
                disabled={isLoadingProgramAdmins}
              >
                <SelectTrigger id="target-admin">
                  <SelectValue placeholder={
                    isLoadingProgramAdmins ? "Loading administrators..." :
                    programAdmins.length === 0 ? "No program administrators found" :
                    "Select program administrator"
                  } />
                </SelectTrigger>
                <SelectContent>
                  {programAdmins.map((admin: any) => (
                    <SelectItem key={admin.facultyId} value={admin.facultyId}>
                      {admin.firstName} {admin.lastName}
                      {admin.email && ` (${admin.email})`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Notes */}
          {targetProgramAdmin && (
            <div className="space-y-2">
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Textarea
                id="notes"
                placeholder="Add any notes or instructions for the receiving program administrator..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
              />
            </div>
          )}

          {/* Info Alert */}
          {targetProgramAdmin && (
            <Alert>
              <Forward className="h-4 w-4" />
              <AlertDescription>
                The selected program administrator will receive this subject in their
                forwarded subjects inbox and can schedule it for their sections
                with their own faculty, room, and time slots.
              </AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isForwarding}
          >
            Cancel
          </Button>
          <Button
            onClick={handleForward}
            disabled={!targetInstitute || !targetProgramAdmin || isForwarding}
          >
            {isForwarding && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            <Forward className="mr-2 h-4 w-4" />
            Forward Subject
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}