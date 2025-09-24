"use client";

import { useState, useEffect } from "react";
import { Loader2, Forward, Building2, User, Calendar, FileText, ArrowRight, X } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";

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
import { Separator } from "@/components/ui/separator";
import { ForwardSubjectDialog } from "./forward-subject-dialog";

interface ViewForwardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subject: any | null;
  sectionId: string | null;
  onSuccess?: () => void;
}

export function ViewForwardDialog({
  open,
  onOpenChange,
  subject,
  sectionId,
  onSuccess,
}: ViewForwardDialogProps) {
  const queryClient = useQueryClient();
  const [forwardDetails, setForwardDetails] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showReForwardDialog, setShowReForwardDialog] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    if (open && subject && sectionId) {
      loadForwardDetails();
    }
  }, [open, subject, sectionId]);

  const loadForwardDetails = async () => {
    if (!subject || !sectionId) return;

    setIsLoading(true);
    try {
      const response = await api.get(`/forwarded-subjects/details?subjectId=${subject.id}&sectionId=${sectionId}`);
      const data = response.data?.data;
      setForwardDetails(data);
    } catch (error) {
      console.error("Failed to load forward details:", error);
      toast.error("Failed to load forwarding details");
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING":
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case "SCHEDULED":
        return <Badge variant="secondary" className="bg-green-100 text-green-800">Scheduled</Badge>;
      case "REJECTED":
        return <Badge variant="destructive">Rejected</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const handleReForward = () => {
    setShowReForwardDialog(true);
  };

  const handleReForwardSuccess = () => {
    setShowReForwardDialog(false);
    onOpenChange(false);
    onSuccess?.();
  };

  const handleCancelForward = async () => {
    if (!forwardDetails?.id) {
      toast.error("No forward details available");
      return;
    }

    setIsCancelling(true);
    try {
      await api.delete(`/forwarded-subjects/${forwardDetails.id}`);
      toast.success("Forwarded subject cancelled successfully");

      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ["forwarded-subjects"] });
      queryClient.invalidateQueries({ queryKey: ["program-admin-schedules"] });

      onOpenChange(false);
      onSuccess?.();
    } catch (error: any) {
      console.error("Failed to cancel forward:", error);
      toast.error(error.response?.data?.message || "Failed to cancel forwarded subject");
    } finally {
      setIsCancelling(false);
    }
  };

  if (!subject) return null;

  return (
    <>
      <Dialog open={open && !showReForwardDialog} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              <div className="flex items-center gap-2">
                <Forward className="h-5 w-5 text-blue-600" />
                Subject Forwarding Details
              </div>
            </DialogTitle>
            <DialogDescription>
              View the current forwarding status and details for this subject.
            </DialogDescription>
          </DialogHeader>

          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : forwardDetails ? (
            <div className="space-y-4">
              {/* Subject Information */}
              <div className="bg-muted/50 p-4 rounded-lg space-y-2">
                <div className="font-semibold text-lg">
                  {subject.code} - {subject.name}
                </div>
                <div className="text-sm text-muted-foreground">
                  Units: {subject.units} | Lec: {subject.lec} | Lab: {subject.lab} | Prep: {subject.prep}
                </div>
              </div>

              <Separator />

              {/* Forwarding Details */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">Forwarding Information</h3>
                  {getStatusBadge(forwardDetails.status)}
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {/* From Section */}
                  <div className="flex items-start gap-3">
                    <div className="mt-1">
                      <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                        <Building2 className="h-4 w-4 text-blue-600" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="text-sm text-muted-foreground">From</div>
                      <div className="font-medium">{forwardDetails.sourceInstituteName}</div>
                      <div className="text-sm text-muted-foreground">
                        Section: {forwardDetails.sourceSectionName}
                      </div>
                    </div>
                  </div>

                  {/* Arrow */}
                  <div className="flex justify-center">
                    <ArrowRight className="h-5 w-5 text-muted-foreground" />
                  </div>

                  {/* To Institute and Admin */}
                  <div className="flex items-start gap-3">
                    <div className="mt-1">
                      <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
                        <Building2 className="h-4 w-4 text-green-600" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="text-sm text-muted-foreground">To</div>
                      <div className="font-medium">{forwardDetails.targetInstituteName}</div>
                      {forwardDetails.targetSectionName && (
                        <div className="text-sm text-muted-foreground">
                          Section: {forwardDetails.targetSectionName}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Assigned To */}
                  <div className="flex items-start gap-3">
                    <div className="mt-1">
                      <div className="h-8 w-8 rounded-full bg-purple-100 flex items-center justify-center">
                        <User className="h-4 w-4 text-purple-600" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="text-sm text-muted-foreground">Assigned To</div>
                      <div className="font-medium">{forwardDetails.assignedToName}</div>
                      <div className="text-sm text-muted-foreground">Program Administrator</div>
                    </div>
                  </div>

                  {/* Forwarded By */}
                  <div className="flex items-start gap-3">
                    <div className="mt-1">
                      <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center">
                        <User className="h-4 w-4 text-gray-600" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="text-sm text-muted-foreground">Forwarded By</div>
                      <div className="font-medium">{forwardDetails.forwardedByName}</div>
                      <div className="text-sm text-muted-foreground">
                        <Calendar className="inline h-3 w-3 mr-1" />
                        {format(new Date(forwardDetails.createdAt), "MMM d, yyyy 'at' h:mm a")}
                      </div>
                    </div>
                  </div>

                  {/* Notes if present */}
                  {forwardDetails.notes && (
                    <div className="flex items-start gap-3">
                      <div className="mt-1">
                        <div className="h-8 w-8 rounded-full bg-amber-100 flex items-center justify-center">
                          <FileText className="h-4 w-4 text-amber-600" />
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="text-sm text-muted-foreground">Notes</div>
                        <div className="text-sm mt-1">{forwardDetails.notes}</div>
                      </div>
                    </div>
                  )}

                  {/* Rejection reason if rejected */}
                  {forwardDetails.status === "REJECTED" && forwardDetails.rejectionReason && (
                    <div className="flex items-start gap-3">
                      <div className="mt-1">
                        <div className="h-8 w-8 rounded-full bg-red-100 flex items-center justify-center">
                          <FileText className="h-4 w-4 text-red-600" />
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="text-sm text-muted-foreground">Rejection Reason</div>
                        <div className="text-sm mt-1 text-red-600">{forwardDetails.rejectionReason}</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No forwarding details found
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Close
            </Button>
            {forwardDetails && forwardDetails.status === "PENDING" && (
              <Button
                variant="destructive"
                onClick={handleCancelForward}
                disabled={isCancelling}
              >
                {isCancelling ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <X className="mr-2 h-4 w-4" />
                )}
                {isCancelling ? "Cancelling..." : "Cancel Forward"}
              </Button>
            )}
            {forwardDetails && forwardDetails.status !== "SCHEDULED" && (
              <Button onClick={handleReForward}>
                <Forward className="mr-2 h-4 w-4" />
                Re-forward Subject
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Re-forward Dialog */}
      {showReForwardDialog && subject && (
        <ForwardSubjectDialog
          open={showReForwardDialog}
          onOpenChange={setShowReForwardDialog}
          subject={{
            ...subject,
            currentInstituteId: forwardDetails?.targetInstitute?.id,
            sectionId: sectionId,
            sectionName: forwardDetails?.sourceSectionName
          }}
          onSuccess={handleReForwardSuccess}
        />
      )}
    </>
  );
}