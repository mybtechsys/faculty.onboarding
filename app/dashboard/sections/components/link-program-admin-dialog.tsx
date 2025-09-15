"use client";

import { useState, useEffect } from "react";
import { Loader2, UserPlus, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import {
  useAvailableProgramAdmins,
  useLinkedProgramAdmins,
  useLinkProgramAdmins,
} from "../hooks/use-program-admin-linking";
import type { SectionData } from "../data/schema";

interface LinkProgramAdminDialogProps {
  section: SectionData | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface Faculty {
  id: string;
  name: string;
  email: string;
  designation: string;
  type: string;
  institutePrimary?: {
    id: string;
    name: string;
  };
  hasUserAccount?: boolean;
}

export function LinkProgramAdminDialog({
  section,
  open,
  onOpenChange,
}: LinkProgramAdminDialogProps) {
  const [selectedAdmin, setSelectedAdmin] = useState<string>("");

  const { data: availableFaculty = [], isLoading: loadingAvailable } = useAvailableProgramAdmins(section?.id);
  const { data: linkedAdmins = [], isLoading: loadingLinked } = useLinkedProgramAdmins(section?.id);
  const linkAdminsMutation = useLinkProgramAdmins();

  useEffect(() => {
    // Reset selection when dialog opens with new data
    if (open && linkedAdmins && linkedAdmins.length > 0) {
      // If there's already a linked admin, select the first one
      setSelectedAdmin(linkedAdmins[0].id);
    } else {
      setSelectedAdmin("");
    }
  }, [open, linkedAdmins]);

  const handleSave = async () => {
    if (!section || !selectedAdmin) return;

    try {
      await linkAdminsMutation.mutateAsync({
        sectionId: section.id,
        adminIds: [selectedAdmin], // Send as array with single item
      });
      onOpenChange(false);
    } catch (error) {
      console.error("Failed to link program administrator:", error);
    }
  };

  const isLoading = loadingAvailable || loadingLinked;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5" />
            Select Program Administrator for {section?.name}
          </DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin" />
          </div>
        ) : (
          <ScrollArea className="max-h-[400px] pr-4">
            {availableFaculty.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No faculty with Program Administrator designation available
              </div>
            ) : (
              <RadioGroup value={selectedAdmin} onValueChange={setSelectedAdmin}>
                <div className="space-y-4">
                  {availableFaculty.map((faculty: Faculty) => (
                    <div
                      key={faculty.id}
                      className="flex items-start space-x-3 rounded-lg border p-4 hover:bg-muted/50 transition-colors cursor-pointer"
                      onClick={() => setSelectedAdmin(faculty.id)}
                    >
                      <RadioGroupItem value={faculty.id} id={faculty.id} />
                      <div className="flex-1 space-y-1">
                        <label
                          htmlFor={faculty.id}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                        >
                          <div className="flex items-center gap-2">
                            <span>
                              {faculty.name}
                            </span>
                            <Badge variant="outline" className="text-xs">
                              {faculty.designation}
                            </Badge>
                            {faculty.hasUserAccount && (
                              <Badge variant="secondary" className="text-xs">
                                Has Account
                              </Badge>
                            )}
                          </div>
                        </label>
                        <p className="text-sm text-muted-foreground">
                          {faculty.email}
                        </p>
                        {faculty.institutePrimary && (
                          <p className="text-xs text-muted-foreground">
                            Institute: {faculty.institutePrimary.name}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </RadioGroup>
            )}
          </ScrollArea>
        )}

        <DialogFooter>
          <div className="flex items-center justify-between w-full">
            <div className="text-sm text-muted-foreground">
              {selectedAdmin ? '1 faculty member selected' : 'No faculty member selected'}
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleSave}
                disabled={linkAdminsMutation.isPending || !selectedAdmin}
              >
                {linkAdminsMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save"
                )}
              </Button>
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}