"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Calendar, AlertCircle } from "lucide-react";
import { useScheduleViewer, type ScheduleViewerFilters } from "../hooks/use-schedule-viewer";
import { ScheduleViewerFilters as FilterComponent, type ScheduleViewerFilter } from "./schedule-viewer-filters";
import { ScheduleTimeGrid } from "./schedule-time-grid";
import { EditScheduleDialog } from "./edit-schedule-dialog";
import { useDeleteSchedule, useUpdateSchedule } from "../hooks/use-schedules";
import { toast } from "sonner";
import type { ScheduleData, UpdateScheduleRequest } from "../data/schema";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export function ScheduleViewer() {
  const [filter, setFilter] = useState<ScheduleViewerFilter | null>(null);
  const [selectedSchedule, setSelectedSchedule] = useState<ScheduleData | null>(null);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  // Build query filters based on selected filter
  const queryFilters: ScheduleViewerFilters = filter
    ? {
        facultyId: filter.type === 'faculty' ? filter.id : undefined,
        roomId: filter.type === 'room' ? filter.id : undefined,
        sectionId: filter.type === 'section' ? filter.id : undefined,
        semester: filter.semester,
        academicYear: filter.academicYear,
      }
    : {};

  const { data: schedules = [], isLoading, error } = useScheduleViewer(queryFilters);
  const deleteScheduleMutation = useDeleteSchedule();
  const updateScheduleMutation = useUpdateSchedule();

  // Handle schedule click
  const handleScheduleClick = (schedule: ScheduleData) => {
    setSelectedSchedule(schedule);
  };

  // Handle edit
  const handleEdit = () => {
    if (selectedSchedule) {
      setShowEditDialog(true);
      setSelectedSchedule(null);
    }
  };

  // Handle update
  const handleUpdate = async (updatedSchedule: UpdateScheduleRequest) => {
    if (!selectedSchedule) return;

    try {
      await updateScheduleMutation.mutateAsync({
        id: selectedSchedule.id,
        data: updatedSchedule,
      });
      toast.success("Schedule updated successfully");
      setShowEditDialog(false);
    } catch (error: any) {
      toast.error(error.message || "Failed to update schedule");
    }
  };

  // Handle delete
  const handleDelete = () => {
    if (selectedSchedule) {
      setShowDeleteDialog(true);
    }
  };

  // Confirm delete
  const confirmDelete = async () => {
    if (!selectedSchedule) return;

    try {
      await deleteScheduleMutation.mutateAsync(selectedSchedule.id);
      toast.success("Schedule deleted successfully");
      setShowDeleteDialog(false);
      setSelectedSchedule(null);
    } catch (error: any) {
      toast.error(error.message || "Failed to delete schedule");
    }
  };

  // Get display title based on filter
  const getDisplayTitle = () => {
    if (!filter) {
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const today = days[new Date().getDay()];
      return `Today's Schedules (${today})`;
    }
    
    const prefix = filter.type === 'faculty' 
      ? 'Faculty Schedule' 
      : filter.type === 'room' 
      ? 'Room Schedule' 
      : 'Section Schedule';
    
    const suffix = [];
    if (filter.semester) suffix.push(filter.semester.replace(/_/g, ' '));
    if (filter.academicYear) suffix.push(filter.academicYear);
    
    return suffix.length > 0 ? `${prefix} - ${suffix.join(', ')}` : prefix;
  };

  return (
    <div className="space-y-6">
      {/* Filter Component */}
      <FilterComponent 
        onFilterChange={setFilter}
        defaultFilter={filter || undefined}
      />

      {/* Schedule Display */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              {getDisplayTitle()}
            </CardTitle>
            {schedules.length > 0 && (
              <span className="text-sm text-muted-foreground">
                {schedules.length} schedule{schedules.length !== 1 ? 's' : ''} found
              </span>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : error ? (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Failed to load schedules. Please try again.
              </AlertDescription>
            </Alert>
          ) : schedules.length === 0 ? (
            <Alert>
              <AlertDescription>
                {!filter 
                  ? "No schedules found for today." 
                  : "No schedules found for the selected criteria."}
              </AlertDescription>
            </Alert>
          ) : (
            <ScheduleTimeGrid 
              schedules={schedules}
              onScheduleClick={handleScheduleClick}
            />
          )}
        </CardContent>
      </Card>

      {/* Schedule Details Dialog */}
      {selectedSchedule && (
        <Dialog open={!!selectedSchedule} onOpenChange={() => setSelectedSchedule(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Schedule Details</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">Course:</span>
                  <p className="text-muted-foreground">{selectedSchedule.courseName}</p>
                </div>
                <div>
                  <span className="font-medium">Code:</span>
                  <p className="text-muted-foreground">{selectedSchedule.code}</p>
                </div>
                <div>
                  <span className="font-medium">Faculty:</span>
                  <p className="text-muted-foreground">{selectedSchedule.facultyName || 'N/A'}</p>
                </div>
                <div>
                  <span className="font-medium">Room:</span>
                  <p className="text-muted-foreground">{selectedSchedule.roomName || 'N/A'}</p>
                </div>
                <div>
                  <span className="font-medium">Day:</span>
                  <p className="text-muted-foreground">
                    {selectedSchedule.day} {selectedSchedule.setType !== 'NA' && `(${selectedSchedule.setType})`}
                  </p>
                </div>
                <div>
                  <span className="font-medium">Time:</span>
                  <p className="text-muted-foreground">
                    {selectedSchedule.timeFrom} - {selectedSchedule.timeTo}
                  </p>
                </div>
                <div>
                  <span className="font-medium">Modality:</span>
                  <p className="text-muted-foreground">{selectedSchedule.modality.replace(/_/g, ' ')}</p>
                </div>
                <div>
                  <span className="font-medium">Status:</span>
                  <p className="text-muted-foreground">{selectedSchedule.scheduleStatus}</p>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedSchedule(null)}>
                Close
              </Button>
              <Button variant="outline" onClick={handleEdit}>
                Edit
              </Button>
              <Button variant="destructive" onClick={handleDelete}>
                Delete
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Edit Dialog */}
      {showEditDialog && selectedSchedule && (
        <EditScheduleDialog
          open={showEditDialog}
          onOpenChange={setShowEditDialog}
          schedule={selectedSchedule}
          onUpdate={handleUpdate}
          isLoading={updateScheduleMutation.isPending}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Schedule</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this schedule? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={confirmDelete}
              disabled={deleteScheduleMutation.isPending}
            >
              {deleteScheduleMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Delete'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}