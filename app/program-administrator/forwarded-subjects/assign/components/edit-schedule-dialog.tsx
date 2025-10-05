"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import React, { useEffect, useState, useMemo } from "react";
import { Loader2, AlertTriangle, Clock, MapPin, User, Trash2, Copy } from "lucide-react";
import { FacultyTypeLabels } from "@/lib/constants/enums";
import {
  useProgramAdminCurriculums,
  useProgramAdminFaculty,
  useProgramAdminRooms,
} from "../../../hooks/use-program-admin-options";
import { toast } from "sonner";
import api from "@/lib/api";
import { format, parse } from "date-fns";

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
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Autocomplete } from "@/components/ui/autocomplete";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  modalityOptions,
  setTypeOptions,
} from "@/components/mappers/enum-mappers";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

// Define the form schema
const formSchema = z.object({
  day: z.string().min(1, "Day is required"),
  timeFrom: z.string().min(1, "Start time is required"),
  timeTo: z.string().min(1, "End time is required"),
  roomId: z.string().min(1, "Room is required"),
  facultyId: z.string().min(1, "Faculty is required"),
  modality: z.string().min(1, "Modality is required"),
  setType: z.string().min(1, "Set type is required"),
})
.refine(
  (data) => {
    const timeFromMinutes = data.timeFrom ?
      parseInt(data.timeFrom.split(':')[0]) * 60 + parseInt(data.timeFrom.split(':')[1]) : 0;
    const timeToMinutes = data.timeTo ?
      parseInt(data.timeTo.split(':')[0]) * 60 + parseInt(data.timeTo.split(':')[1]) : 0;
    return timeToMinutes > timeFromMinutes;
  },
  {
    message: "End time must be after start time",
    path: ["timeTo"],
  }
)
.refine(
  (data) => {
    const timeFromMinutes = data.timeFrom ?
      parseInt(data.timeFrom.split(':')[0]) * 60 + parseInt(data.timeFrom.split(':')[1]) : 0;
    const timeToMinutes = data.timeTo ?
      parseInt(data.timeTo.split(':')[0]) * 60 + parseInt(data.timeTo.split(':')[1]) : 0;
    const durationMinutes = timeToMinutes - timeFromMinutes;
    return durationMinutes >= 60; // Minimum 1 hour (60 minutes)
  },
  {
    message: "Schedule duration must be at least 1 hour",
    path: ["timeTo"],
  }
);

type FormValues = z.infer<typeof formSchema>;

interface EditScheduleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (data: FormValues) => void;
  onDelete?: () => void;
  onDuplicate?: () => void;
  isLoading?: boolean;
  isDeleting?: boolean;
  schedule: any;
  forwardedSubject: any;
}

const dayOptions = [
  { value: "MONDAY", label: "Monday" },
  { value: "TUESDAY", label: "Tuesday" },
  { value: "WEDNESDAY", label: "Wednesday" },
  { value: "THURSDAY", label: "Thursday" },
  { value: "FRIDAY", label: "Friday" },
  { value: "SATURDAY", label: "Saturday" },
  { value: "SUNDAY", label: "Sunday" },
];

// Generate time options from 6:00 AM to 9:00 PM in 30-minute intervals
const generateTimeOptions = () => {
  const options = [];
  for (let hour = 6; hour <= 21; hour++) {
    for (let minute = 0; minute < 60; minute += 30) {
      const time = `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`;
      const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
      const period = hour >= 12 ? "PM" : "AM";
      const displayTime = `${displayHour}:${minute.toString().padStart(2, "0")} ${period}`;
      options.push({ value: time, label: displayTime });
    }
  }
  return options;
};

const timeOptions = generateTimeOptions();

export function EditScheduleDialog({
  open,
  onOpenChange,
  onConfirm,
  onDelete,
  onDuplicate,
  isLoading = false,
  isDeleting = false,
  schedule,
  forwardedSubject,
}: EditScheduleDialogProps) {
  const [fetchAllCurriculums, setFetchAllCurriculums] = useState(false);

  // Fetch options when dialog opens
  const { data: curriculumList = [], isLoading: isLoadingCurriculums } =
    useProgramAdminCurriculums(open);
  const { data: facultyList = [], isLoading: isLoadingFaculty } =
    useProgramAdminFaculty(open);
  const { data: roomList = [], isLoading: isLoadingRooms } =
    useProgramAdminRooms(open);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      day: "MONDAY",
      timeFrom: "",
      timeTo: "",
      roomId: "",
      facultyId: "",
      modality: "FACE_TO_FACE",
      setType: "NA",
    },
  });

  // Format time helper
  const formatTime = (time: string) => {
    if (!time) return "";
    // If time is already in HH:mm format, return as is
    if (/^\d{2}:\d{2}$/.test(time)) return time;
    // If time includes seconds, remove them
    if (/^\d{2}:\d{2}:\d{2}$/.test(time)) return time.substring(0, 5);
    return time;
  };

  // Get curriculum from schedule data
  const scheduleCurriculumId = schedule?.curriculumId || forwardedSubject?.sourceCurriculumId || forwardedSubject?.curriculumId || "";

  // Process faculty options with full details - filtered by curriculum institute
  const facultyOptions = useMemo(() => {
    if (!facultyList) {
      return [];
    }
    // Handle both array and object with data property
    const facultyArray = Array.isArray(facultyList) ? facultyList : (facultyList.data || []);

    // Get the curriculum's institute ID from schedule/forwarded subject
    const selectedCurriculumData = curriculumList.find(
      (c: any) => c.id === scheduleCurriculumId
    );

    const curriculumInstituteId = forwardedSubject?.sourceInstituteId ||
                                  selectedCurriculumData?.program?.instituteId ||
                                  selectedCurriculumData?.program?.institute?.id ||
                                  selectedCurriculumData?.instituteId;

    // Filter faculty by institute if we have a curriculum selected
    const filteredFaculty = curriculumInstituteId
      ? facultyArray.filter((faculty: any) => faculty.instituteId === curriculumInstituteId)
      : facultyArray; // If no institute filter needed, show all

    // If the current schedule's faculty is not in the filtered list, add it
    if (schedule?.facultyId && !filteredFaculty.find((f: any) => f.id === schedule.facultyId)) {
      const currentFaculty = facultyArray.find((f: any) => f.id === schedule.facultyId);
      if (currentFaculty) {
        filteredFaculty.push(currentFaculty);
      }
    }

    return filteredFaculty.map((faculty: any) => ({
      value: faculty.id || faculty.value,
      label: faculty.name || faculty.label,
      accountType: faculty.accountType,
      currentLoad: faculty.currentLoadUnits || 0,
      maxLoad: faculty.maxRegularUnits || 0,
      isOverloaded: faculty.isOverloaded || false,
      overloadUnits: faculty.overloadUnits || 0,
    }));
  }, [facultyList, curriculumList, scheduleCurriculumId, forwardedSubject, schedule]);

  // Process room options with full details - filtered by curriculum institute
  const roomOptions = useMemo(() => {
    if (!roomList || !Array.isArray(roomList)) {
      return [];
    }

    // Get the curriculum's institute ID from schedule/forwarded subject
    const selectedCurriculumData = curriculumList.find(
      (c: any) => c.id === scheduleCurriculumId
    );

    const curriculumInstituteId = forwardedSubject?.sourceInstituteId ||
                                  selectedCurriculumData?.program?.instituteId ||
                                  selectedCurriculumData?.program?.institute?.id ||
                                  selectedCurriculumData?.instituteId;

    // Filter rooms by institute if available and we have a curriculum selected
    const filteredRooms = curriculumInstituteId && roomList[0]?.instituteId
      ? roomList.filter((room: any) => {
          return room.instituteId === curriculumInstituteId;
        })
      : roomList; // If no institute filter possible, show all

    return filteredRooms.map((room: any) => {
      // Determine room type
      const roomType = room.isLaboratory
        ? "Laboratory"
        : room.isLecture
        ? "Lecture"
        : "Room";
      // Use location if building is null
      const locationInfo = room.building || room.location || "No Location";

      return {
        value: room.id,
        label: `${room.roomNumber} - ${locationInfo} (${roomType})`,
        roomNumber: room.roomNumber,
        building: room.building,
        location: room.location,
        capacity: room.capacity,
        isLaboratory: room.isLaboratory,
        isLecture: room.isLecture,
        roomType: roomType,
        locationInfo: locationInfo,
      };
    });
  }, [roomList, curriculumList, scheduleCurriculumId, forwardedSubject]);

  // Simple effect to set form values when schedule data is available
  useEffect(() => {
    if (!schedule || !open) return;

    // Set each field individually using setValue
    if (schedule.day) form.setValue("day", schedule.day);
    if (schedule.timeFrom) form.setValue("timeFrom", formatTime(schedule.timeFrom));
    if (schedule.timeTo) form.setValue("timeTo", formatTime(schedule.timeTo));
    if (schedule.roomId) form.setValue("roomId", schedule.roomId);
    if (schedule.facultyId) form.setValue("facultyId", schedule.facultyId);
    if (schedule.modality) form.setValue("modality", schedule.modality);
    if (schedule.setType) form.setValue("setType", schedule.setType);
  }, [schedule, open, form]);

  async function onSubmit(values: FormValues) {
    onConfirm(values);
  }

  const isLoadingData = isLoadingCurriculums || isLoadingFaculty || isLoadingRooms;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Forwarded Subject Schedule</DialogTitle>
          <DialogDescription>
            Update the schedule details for this forwarded subject
          </DialogDescription>
        </DialogHeader>

        {/* Subject Info */}
        <div className="space-y-3 pb-4">
          <div className="bg-muted/50 p-3 rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-sm text-muted-foreground">Subject</Label>
              <span className="text-sm font-medium">
                {forwardedSubject?.subjectCode} - {forwardedSubject?.subjectName}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <Label className="text-sm text-muted-foreground">Units</Label>
              <span className="text-sm">
                {forwardedSubject?.units} units (Lec: {forwardedSubject?.lec}, Lab: {forwardedSubject?.lab})
              </span>
            </div>
            <div className="flex items-center justify-between">
              <Label className="text-sm text-muted-foreground">Section</Label>
              <span className="text-sm">{forwardedSubject?.sourceSectionName}</span>
            </div>
          </div>

          {/* Current Schedule Info */}
          {schedule && (
            <div className="bg-blue-50 p-3 rounded-lg">
              <div className="flex items-center justify-between">
                <Label className="text-sm text-muted-foreground">Current Schedule</Label>
                <span className="text-sm font-medium">
                  {schedule.day}, {schedule.timeFrom} - {schedule.timeTo}
                </span>
              </div>
            </div>
          )}
        </div>

        <Separator />

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Note: Curriculum is automatically determined from the schedule data */}

            {/* Day and Time Selection */}
            <div className="grid grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="day"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Day</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select day" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {dayOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="timeFrom"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start Time</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select time" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {timeOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="timeTo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>End Time</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select time" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {timeOptions.filter((option) => {
                          const startTime = form.watch("timeFrom");
                          if (!startTime) return true;
                          return option.value > startTime;
                        }).map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Faculty Selection */}
            <FormField
              control={form.control}
              name="facultyId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Faculty {facultyOptions.length > 0 && `(${facultyOptions.length})`}
                  </FormLabel>
                  <FormControl>
                    <Autocomplete
                      options={facultyOptions}
                      value={field.value}
                      onValueChange={field.onChange}
                      placeholder={
                        isLoadingFaculty
                          ? "Loading faculty..."
                          : facultyOptions.length > 0
                            ? `Select from ${facultyOptions.length} faculty member${facultyOptions.length === 1 ? '' : 's'}...`
                            : "No faculty members available"
                      }
                      searchPlaceholder="Search faculty by name..."
                      emptyText="No faculty members found."
                      disabled={isLoadingFaculty}
                      loading={isLoadingFaculty}
                      renderOption={(option) => (
                        <div className="flex items-center justify-between w-full">
                          <div className="flex flex-col">
                            <span className="font-medium">
                              {option.label}
                            </span>
                            {option.accountType && (
                              <span className="text-sm text-muted-foreground">
                                {FacultyTypeLabels[option.accountType] || option.accountType}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-col items-end">
                            <Badge
                              variant={
                                option.isOverloaded
                                  ? "destructive"
                                  : "secondary"
                              }
                              className="text-xs"
                            >
                              {option.currentLoad}/{option.maxLoad} units
                            </Badge>
                            {option.isOverloaded && (
                              <span className="text-xs text-destructive mt-1">
                                +{option.overloadUnits} overload
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    />
                  </FormControl>
                  <FormDescription>
                    Current: {schedule?.facultyName}
                  </FormDescription>
                  <FormMessage />
                  {/* View Faculty Schedules Link */}
                  {field.value && (
                    <div className="mt-1">
                      <a
                        href={`/program-administrator/faculty/${field.value}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-primary hover:underline inline-flex items-center gap-1"
                      >
                        View faculty schedules
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                          <polyline points="15 3 21 3 21 9" />
                          <line x1="10" y1="14" x2="21" y2="3" />
                        </svg>
                      </a>
                    </div>
                  )}
                </FormItem>
              )}
            />

            {/* Room Selection */}
            <FormField
              control={form.control}
              name="roomId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Room {roomOptions.length > 0 && `(${roomOptions.length})`}
                  </FormLabel>
                  <FormControl>
                    <Autocomplete
                      options={roomOptions}
                      value={field.value}
                      onValueChange={field.onChange}
                      placeholder={
                        isLoadingRooms
                          ? "Loading rooms..."
                          : "Select room..."
                      }
                      searchPlaceholder="Search room by number or location..."
                      emptyText="No rooms found."
                      disabled={isLoadingRooms}
                      loading={isLoadingRooms}
                      renderOption={(option) => (
                        <div className="flex items-center justify-between w-full">
                          <div className="flex flex-col">
                            <span className="font-medium">
                              {option.roomNumber}
                            </span>
                            <span className="text-sm text-muted-foreground">
                              {option.locationInfo}
                            </span>
                          </div>
                          <div className="flex flex-col items-end">
                            <Badge variant="secondary" className="text-xs">
                              {option.roomType}
                            </Badge>
                            {option.capacity && (
                              <span className="text-xs text-muted-foreground mt-1">
                                Capacity: {option.capacity}
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    />
                  </FormControl>
                  <FormDescription>
                    Current: {schedule?.roomName || "Not set"}
                  </FormDescription>
                  <FormMessage />
                  {/* View Room Schedules Link */}
                  {field.value && (
                    <div className="mt-1">
                      <a
                        href={`/program-administrator/rooms/${field.value}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-primary hover:underline inline-flex items-center gap-1"
                      >
                        View room schedules
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                          <polyline points="15 3 21 3 21 9" />
                          <line x1="10" y1="14" x2="21" y2="3" />
                        </svg>
                      </a>
                    </div>
                  )}
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              {/* Modality */}
              <FormField
                control={form.control}
                name="modality"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Modality</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select modality" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {modalityOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Set Type */}
              <FormField
                control={form.control}
                name="setType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Set Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select set type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {setTypeOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter className="flex justify-between">
              <div className="flex-1 flex gap-2">
                {onDelete && (
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={onDelete}
                    disabled={isLoading || isDeleting}
                  >
                    {isDeleting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Deleting...
                      </>
                    ) : (
                      <>
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete Schedule
                      </>
                    )}
                  </Button>
                )}
                {onDuplicate && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onDuplicate}
                    disabled={isLoading || isDeleting}
                  >
                    <Copy className="mr-2 h-4 w-4" />
                    Duplicate
                  </Button>
                )}
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                  disabled={isLoading || isDeleting}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isLoading || isDeleting || isLoadingData}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    "Update Schedule"
                  )}
                </Button>
              </div>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}