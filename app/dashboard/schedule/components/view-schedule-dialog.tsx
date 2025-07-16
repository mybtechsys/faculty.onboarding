"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { 
  Calendar, 
  Clock, 
  MapPin, 
  User, 
  BookOpen, 
  GraduationCap,
  Building,
  Users,
  Settings,
  FileText,
  Edit,
  Copy,
  Trash2
} from "lucide-react";
import type { ScheduleData } from "../data/schema";
import { 
  mapScheduleStatus, 
  mapModality, 
  mapSetType, 
  mapDayOfWeek 
} from "@/components/mappers/enum-mappers";
import { TIME_SLOTS, parseTimeSlot } from "@/lib/constants/time-slots";

interface ViewScheduleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  schedule: ScheduleData | null;
  onEdit?: (schedule: ScheduleData) => void;
  onDelete?: (schedule: ScheduleData) => void;
  onDuplicate?: (schedule: ScheduleData) => void;
}

export function ViewScheduleDialog({
  open,
  onOpenChange,
  schedule,
  onEdit,
  onDelete,
  onDuplicate,
}: ViewScheduleDialogProps) {
  if (!schedule) return null;

  const formatTime = (time: string) => {
    if (!time) return '';
    return time.substring(0, 5);
  };

  const getTimeSlotFromRawTime = (timeFrom: string, timeTo: string) => {
    // Normalize times (remove seconds)
    const normalizedFrom = timeFrom.substring(0, 5);
    const normalizedTo = timeTo.substring(0, 5);
    
    // Find the time slot that matches the start time
    const fromSlot = TIME_SLOTS.find(slot => {
      const { timeFrom: slotFrom } = parseTimeSlot(slot);
      return slotFrom === normalizedFrom;
    });
    
    // Find the time slot that matches the end time
    const toSlot = TIME_SLOTS.find(slot => {
      const { timeTo: slotTo } = parseTimeSlot(slot);
      return slotTo === normalizedTo;
    });
    
    return {
      fromSlot: fromSlot || `${normalizedFrom} - ${normalizedFrom}`,
      toSlot: toSlot || `${normalizedTo} - ${normalizedTo}`
    };
  };

  const getStatusColor = (status: string) => {
    switch (status?.toUpperCase()) {
      case 'CREATED':
        return 'bg-green-100 text-green-800';
      case 'FORWARDED':
        return 'bg-blue-100 text-blue-800';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800';
      case 'DISSOLVED':
        return 'bg-gray-100 text-gray-800';
      case 'FINAL':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getModalityColor = (modality: string) => {
    switch (modality?.toUpperCase()) {
      case 'FACE_TO_FACE':
        return 'bg-blue-100 text-blue-800';
      case 'ONLINE':
        return 'bg-green-100 text-green-800';
      case 'HYBRID':
        return 'bg-purple-100 text-purple-800';
      case 'BLENDED_FLEXIBLE':
        return 'bg-orange-100 text-orange-800';
      case 'MODULAR':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            {schedule.courseName || schedule.code}
          </DialogTitle>
          <DialogDescription>
            Schedule details and information
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Schedule Status */}
          <div className="flex items-center justify-between">
            <Badge className={getStatusColor(schedule.scheduleStatus)}>
              {mapScheduleStatus(schedule.scheduleStatus)}
            </Badge>
            <Badge variant="outline" className={getModalityColor(schedule.modality)}>
              {mapModality(schedule.modality)}
            </Badge>
          </div>

          {/* Course Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              Course Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Course Name</label>
                <p className="text-sm font-medium">{schedule.courseName || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Course Code</label>
                <p className="text-sm font-medium">{schedule.code || 'N/A'}</p>
              </div>
              {schedule.units && schedule.units > 0 && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Units</label>
                  <p className="text-sm font-medium">{schedule.units} {schedule.units === 1 ? 'unit' : 'units'}</p>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Schedule Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Schedule Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Day</label>
                <p className="text-sm font-medium flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  {mapDayOfWeek(schedule.day)}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Time Slots</label>
                <p className="text-sm font-medium flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  {schedule.timeSlotFrom && schedule.timeSlotTo 
                    ? `From: ${schedule.timeSlotFrom} To: ${schedule.timeSlotTo}`
                    : (() => {
                        const { fromSlot, toSlot } = getTimeSlotFromRawTime(schedule.timeFrom, schedule.timeTo);
                        return `From: ${fromSlot} To: ${toSlot}`;
                      })()
                  }
                </p>
              </div>
              {schedule.setType && schedule.setType !== 'NA' && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Set Type</label>
                  <p className="text-sm font-medium flex items-center gap-2">
                    <Settings className="h-4 w-4" />
                    {mapSetType(schedule.setType)}
                  </p>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* People & Location */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Users className="h-4 w-4" />
              People & Location
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Faculty</label>
                <p className="text-sm font-medium flex items-center gap-2">
                  <User className="h-4 w-4" />
                  {schedule.facultyName || 'Not assigned'}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Room</label>
                <p className="text-sm font-medium flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  {schedule.roomName || 'Not assigned'}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Section</label>
                <p className="text-sm font-medium flex items-center gap-2">
                  <GraduationCap className="h-4 w-4" />
                  {schedule.sectionName || 'Not assigned'}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Assigned To</label>
                <p className="text-sm font-medium flex items-center gap-2">
                  <Building className="h-4 w-4" />
                  {schedule.assignedTo || 'Not assigned'}
                </p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Academic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Academic Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Academic Year</label>
                <p className="text-sm font-medium">{schedule.academicYear || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Semester</label>
                <p className="text-sm font-medium">{schedule.semester || 'N/A'}</p>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="flex justify-between">
          <div className="flex gap-2">
            {onEdit && (
              <Button
                variant="outline"
                onClick={() => {
                  onEdit(schedule);
                  onOpenChange(false);
                }}
              >
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </Button>
            )}
            {onDuplicate && (
              <Button
                variant="outline"
                onClick={() => {
                  onDuplicate(schedule);
                  onOpenChange(false);
                }}
              >
                <Copy className="mr-2 h-4 w-4" />
                Duplicate
              </Button>
            )}
            {onDelete && (
              <Button
                variant="destructive"
                onClick={() => {
                  onDelete(schedule);
                  onOpenChange(false);
                }}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </Button>
            )}
          </div>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}