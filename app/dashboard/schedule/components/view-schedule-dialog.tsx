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
  Monitor,
  Hash,
  Edit,
  Copy,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ScheduleItem {
  id: string;
  day: string;
  timeSlot: string;
  startTime: string;
  endTime: string;
  courseCode: string;
  courseName: string;
  faculty: string;
  room: string | null;
  section: string;
  studentGroup: string | null;
  deliveryMode: string;
  enrolledStudents: number | null;
  capacity: number | null;
}

interface ScheduleViewData {
  entityId: string;
  entityName: string;
  entityType: string;
  semester: string;
  schedules: ScheduleItem[];
  metadata: {
    totalClasses: number;
    totalHours: number;
    primaryLocation: string;
    department: string | null;
  };
}

interface ViewScheduleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data?: ScheduleViewData | null;
  schedule?: ScheduleItem | null; // For backward compatibility
  onEdit?: (schedule: ScheduleItem) => void;
  onDelete?: (schedule: ScheduleItem) => void;
  onDuplicate?: (schedule: ScheduleItem) => void;
}

export function ViewScheduleDialog({
  open,
  onOpenChange,
  data,
  schedule,
  onEdit,
  onDelete,
  onDuplicate,
}: ViewScheduleDialogProps) {
  // Handle backward compatibility - convert old schedule format to new data format
  const scheduleData =
    data ||
    (schedule
      ? {
          entityId: schedule.id || "",
          entityName:
            schedule.roomName ||
            schedule.facultyName ||
            schedule.sectionName ||
            "Schedule",
          entityType: schedule.roomId
            ? "ROOM"
            : schedule.facultyId
            ? "FACULTY"
            : "SECTION",
          semester: schedule.semester || "Current",
          schedules: [
            {
              id: schedule.id,
              day: schedule.day,
              timeSlot: `${schedule.timeSlotFrom || ""} - ${
                schedule.timeSlotTo || ""
              }`,
              startTime: schedule.timeFrom || "",
              endTime: schedule.timeTo || "",
              courseCode: schedule.code || "",
              courseName: schedule.courseName || "",
              faculty: schedule.facultyName || "",
              room: schedule.roomName || null,
              section: schedule.sectionName || "",
              studentGroup: null,
              deliveryMode:
                schedule.modality === "FACE_TO_FACE"
                  ? "Face to Face"
                  : schedule.modality === "ONLINE"
                  ? "Online"
                  : schedule.modality === "HYBRID"
                  ? "Hybrid"
                  : "Face to Face",
              enrolledStudents: null,
              capacity: null,
            },
          ],
          metadata: {
            totalClasses: 1,
            totalHours: 1,
            primaryLocation: schedule.roomName || "",
            department: null,
          },
        }
      : null);

  if (!scheduleData) return null;

  // For single schedule display, use the first schedule
  const displaySchedule = scheduleData.schedules[0];

  const getDeliveryModeIcon = (mode: string) => {
    switch (mode?.toLowerCase()) {
      case "face to face":
        return <Users className="h-4 w-4" />;
      case "online":
        return <Monitor className="h-4 w-4" />;
      case "hybrid":
        return <Building className="h-4 w-4" />;
      default:
        return <Users className="h-4 w-4" />;
    }
  };

  const getDayFullName = (day: string) => {
    const days: Record<string, string> = {
      MONDAY: "Monday",
      TUESDAY: "Tuesday",
      WEDNESDAY: "Wednesday",
      THURSDAY: "Thursday",
      FRIDAY: "Friday",
      SATURDAY: "Saturday",
      SUNDAY: "Sunday",
    };
    return days[day] || day;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <DialogTitle className="text-xl font-semibold">
                Schedule Details
              </DialogTitle>
              <DialogDescription className="mt-1">
                Viewing schedule information for {scheduleData.entityName}
              </DialogDescription>
            </div>
            {/* Action buttons at the top */}
            <div className="flex gap-2 ml-4">
              {onEdit && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    onEdit(schedule || displaySchedule);
                    onOpenChange(false);
                  }}
                  className="gap-1.5"
                >
                  <Edit className="h-3.5 w-3.5" />
                  Edit
                </Button>
              )}
              {onDuplicate && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    // Prefer the original schedule object over displaySchedule
                    // as it contains all the necessary fields for duplication
                    onDuplicate(schedule || displaySchedule);
                    onOpenChange(false);
                  }}
                  className="gap-1.5"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Duplicate
                </Button>
              )}
              {onDelete && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    onDelete(schedule || displaySchedule);
                    // Don't close the dialog here - let the delete confirmation handle it
                  }}
                  className="gap-1.5 text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </Button>
              )}
            </div>
          </div>
        </DialogHeader>

        <Separator className="my-4" />

        <div className="space-y-6">
          {/* Entity Information */}
          <div className="rounded-lg border p-4 space-y-3">
            <h3 className="font-semibold text-sm uppercase text-muted-foreground">
              Entity Information
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Entity Name</p>
                <p className="font-medium">{scheduleData.entityName}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Entity Type</p>
                <Badge variant="outline" className="mt-1">
                  {scheduleData.entityType}
                </Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Semester</p>
                <p className="font-medium">{scheduleData.semester}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Classes</p>
                <p className="font-medium">
                  {scheduleData.metadata.totalClasses}
                </p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Schedule Information */}
          <div className="rounded-lg border p-4 space-y-3">
            <h3 className="font-semibold text-sm uppercase text-muted-foreground">
              Schedule Information
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <p className="text-sm text-muted-foreground">Course</p>
                <p className="font-medium">
                  {displaySchedule.courseCode} - {displaySchedule.courseName}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-sm text-muted-foreground mb-2">Day</p>
                <div className="flex gap-1">
                  {[
                    "MONDAY",
                    "TUESDAY",
                    "WEDNESDAY",
                    "THURSDAY",
                    "FRIDAY",
                    "SATURDAY",
                    "SUNDAY",
                  ].map(day => (
                    <div
                      key={day}
                      className={cn(
                        "flex-1 rounded-md border p-2 text-center text-xs font-medium transition-colors",
                        displaySchedule.day === day
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-muted/30 text-muted-foreground"
                      )}
                    >
                      {day.slice(0, 3)}
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Time Slot</p>
                <div className="flex items-center gap-2 mt-1">
                  <Badge
                    variant="secondary"
                    className="flex items-center gap-2"
                  >
                    <Clock className="h-3 w-3" />
                    {displaySchedule.startTime} - {displaySchedule.endTime}
                  </Badge>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Delivery Mode</p>
                <div className="flex items-center gap-2 mt-1">
                  {getDeliveryModeIcon(displaySchedule.deliveryMode)}
                  <Badge variant="secondary">
                    {displaySchedule.deliveryMode}
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Assignment Details */}
          <div className="rounded-lg border p-4 space-y-3">
            <h3 className="font-semibold text-sm uppercase text-muted-foreground">
              Assignment Details
            </h3>
            <div className="grid grid-cols-2 gap-4">
              {displaySchedule.faculty && (
                <div>
                  <p className="text-sm text-muted-foreground">Faculty</p>
                  <p className="font-medium flex items-center gap-2">
                    <User className="h-4 w-4" />
                    {displaySchedule.faculty || "Not Assigned"}
                  </p>
                </div>
              )}
              {displaySchedule.room && (
                <div>
                  <p className="text-sm text-muted-foreground">Room</p>
                  <p className="font-medium flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    {displaySchedule.room || "Not Assigned"}
                  </p>
                </div>
              )}
              {displaySchedule.section && (
                <div>
                  <p className="text-sm text-muted-foreground">Section</p>
                  <p className="font-medium flex items-center gap-2">
                    <GraduationCap className="h-4 w-4" />
                    {displaySchedule.section}
                  </p>
                </div>
              )}
              {displaySchedule.capacity !== null && (
                <div>
                  <p className="text-sm text-muted-foreground">Capacity</p>
                  <p className="font-medium flex items-center gap-2">
                    <Hash className="h-4 w-4" />
                    {displaySchedule.enrolledStudents || 0} /{" "}
                    {displaySchedule.capacity || 0}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Metadata */}
          {(scheduleData.metadata.totalHours > 0 ||
            scheduleData.metadata.primaryLocation) && (
            <>
              <Separator />
              <div className="rounded-lg border p-4 space-y-3">
                <h3 className="font-semibold text-sm uppercase text-muted-foreground">
                  Summary
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Hours</p>
                    <p className="font-medium">
                      {scheduleData.metadata.totalHours} hours
                    </p>
                  </div>
                  {scheduleData.metadata.primaryLocation && (
                    <div>
                      <p className="text-sm text-muted-foreground">
                        Primary Location
                      </p>
                      <p className="font-medium">
                        {scheduleData.metadata.primaryLocation}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
