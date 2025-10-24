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
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface ScheduleItem {
  id: string;
  day: string;
  timeSlot: string;
  startTime: string;
  endTime: string;
  courseCode: string;
  courseName: string;
  subjectId?: string;
  subjectName?: string;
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

interface ScheduleDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  data?: ScheduleViewData | null;
  schedule?: any | null; // Accept any schedule type for backward compatibility
  onEdit?: (schedule: any) => void;
  onDelete?: (schedule: any) => void;
  onDuplicate?: (schedule: any) => void;
  readOnly?: boolean; // Hide clickable links for faculty users
}

// Convert military time to 12-hour format with AM/PM
const formatTimeToSlot = (militaryTime: string): string => {
  if (!militaryTime) return "";
  const [hours, minutes] = militaryTime.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";
  const displayHours = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
  return `${displayHours}:${minutes.toString().padStart(2, "0")} ${period}`;
};

export function ScheduleDetailsDialog({
  open,
  onOpenChange,
  data,
  schedule,
  onEdit,
  onDelete,
  onDuplicate,
  readOnly = false,
}: ScheduleDetailsDialogProps) {
  const pathname = usePathname();

  // Check if we're on program-admin pages - only enable links on program-admin routes
  const isOnProgramAdminRoute = pathname?.startsWith('/program-admin');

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
              subjectId: schedule.subjectId || undefined,
              subjectName: schedule.subjectName || undefined,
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
          <DialogTitle className="text-xl font-semibold">
            Schedule Details
          </DialogTitle>
          <DialogDescription className="mt-1">
            Viewing schedule information for {scheduleData.entityName}
          </DialogDescription>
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
              {displaySchedule.subjectName ? (
                <div className="col-span-2">
                  <p className="text-sm text-muted-foreground">Subject</p>
                  <p className="font-medium">
                    {displaySchedule.subjectName}
                  </p>
                  {displaySchedule.courseName && (
                    <p className="text-sm text-muted-foreground mt-1">
                      Course: {displaySchedule.courseCode} - {displaySchedule.courseName}
                    </p>
                  )}
                </div>
              ) : (
                <div className="col-span-2">
                  <p className="text-sm text-muted-foreground">Course</p>
                  <p className="font-medium">
                    {displaySchedule.courseCode} - {displaySchedule.courseName}
                  </p>
                </div>
              )}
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
                    {formatTimeToSlot(displaySchedule.startTime)} - {formatTimeToSlot(displaySchedule.endTime)}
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
                  {!readOnly && isOnProgramAdminRoute && schedule?.facultyId ? (
                    <Link
                      href={`/program-administrator/faculty/${schedule.facultyId}`}
                      className="font-medium flex items-center gap-2 text-blue-600 hover:text-blue-800 hover:underline transition-colors"
                      target="_blank"
                    >
                      <User className="h-4 w-4" />
                      {displaySchedule.faculty}
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  ) : (
                    <p className="font-medium flex items-center gap-2">
                      <User className="h-4 w-4" />
                      {displaySchedule.faculty || "Not Assigned"}
                    </p>
                  )}
                </div>
              )}
              {displaySchedule.room && (
                <div>
                  <p className="text-sm text-muted-foreground">Room</p>
                  {!readOnly && isOnProgramAdminRoute && schedule?.roomId ? (
                    <Link
                      href={`/program-administrator/rooms/${schedule.roomId}`}
                      className="font-medium flex items-center gap-2 text-blue-600 hover:text-blue-800 hover:underline transition-colors"
                      target="_blank"
                    >
                      <MapPin className="h-4 w-4" />
                      {displaySchedule.room}
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  ) : (
                    <p className="font-medium flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      {displaySchedule.room || "Not Assigned"}
                    </p>
                  )}
                </div>
              )}
              {displaySchedule.section && (
                <div>
                  <p className="text-sm text-muted-foreground">Section</p>
                  {!readOnly && isOnProgramAdminRoute && schedule?.sectionId ? (
                    <Link
                      href={`/program-administrator/sections?search=${encodeURIComponent(displaySchedule.section)}`}
                      className="font-medium flex items-center gap-2 text-blue-600 hover:text-blue-800 hover:underline transition-colors"
                      target="_blank"
                    >
                      <GraduationCap className="h-4 w-4" />
                      {displaySchedule.section}
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  ) : (
                    <p className="font-medium flex items-center gap-2">
                      <GraduationCap className="h-4 w-4" />
                      {displaySchedule.section}
                    </p>
                  )}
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

        </div>

        <DialogFooter className="flex-row justify-between">
          <div className="flex gap-2">
            {onDelete && (
              <Button
                variant="destructive"
                size="sm"
                onClick={() => {
                  // Pass the original schedule object for proper deletion
                  onDelete(schedule || displaySchedule);
                  // Don't close the dialog here - let the delete confirmation handle it
                }}
                className="gap-1.5"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </Button>
            )}
          </div>
          <div className="flex gap-2">
            {onDuplicate && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  // Always pass the original schedule object as it contains all the 
                  // necessary fields for duplication (IDs, full property names, etc.)
                  // If no original schedule, we need to reconstruct the proper format
                  if (schedule) {
                    onDuplicate(schedule);
                  } else if (displaySchedule) {
                    // Reconstruct the schedule object with proper field names for duplication
                    const reconstructedSchedule = {
                      id: displaySchedule.id,
                      day: displaySchedule.day,
                      timeFrom: displaySchedule.startTime,
                      timeTo: displaySchedule.endTime,
                      timeSlotFrom: displaySchedule.timeSlot.split(' - ')[0],
                      timeSlotTo: displaySchedule.timeSlot.split(' - ')[1],
                      code: displaySchedule.courseCode,
                      courseName: displaySchedule.courseName,
                      courseId: displaySchedule.courseId || scheduleData.entityId,
                      subjectId: displaySchedule.subjectId,
                      subjectName: displaySchedule.subjectName,
                      facultyName: displaySchedule.faculty,
                      facultyId: scheduleData.entityType === 'FACULTY' ? scheduleData.entityId : undefined,
                      roomName: displaySchedule.room,
                      roomId: scheduleData.entityType === 'ROOM' ? scheduleData.entityId : undefined,
                      sectionName: displaySchedule.section,
                      sectionId: scheduleData.entityType === 'SECTION' ? scheduleData.entityId : undefined,
                      modality: displaySchedule.deliveryMode === 'Face to Face' ? 'FACE_TO_FACE' :
                                displaySchedule.deliveryMode === 'Online' ? 'ONLINE' :
                                displaySchedule.deliveryMode === 'Hybrid' ? 'HYBRID' : 'FACE_TO_FACE',
                      semester: scheduleData.semester,
                      // Add any other required fields from the original schedule structure
                    };
                    onDuplicate(reconstructedSchedule);
                  }
                  // Don't close this dialog - let the parent handle closing when duplicate dialog opens
                }}
                className="gap-1.5"
              >
                <Copy className="h-3.5 w-3.5" />
                Duplicate
              </Button>
            )}
            {onEdit && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  // Pass the original schedule object for proper editing
                  onEdit(schedule || displaySchedule);
                  // Don't close this dialog - let the parent handle closing when edit dialog opens
                }}
                className="gap-1.5"
              >
                <Edit className="h-3.5 w-3.5" />
                Edit
              </Button>
            )}
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Close
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
