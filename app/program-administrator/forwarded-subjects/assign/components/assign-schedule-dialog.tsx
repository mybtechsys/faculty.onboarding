"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import React, { useEffect, useState, useMemo } from "react";
import { Loader2, AlertTriangle } from "lucide-react";
import { FacultyTypeLabels } from "@/lib/constants/enums";
import {
  useProgramAdminCurriculums,
  useProgramAdminFaculty,
  useProgramAdminRooms,
} from "../../../hooks/use-program-admin-options";
import { toast } from "sonner";
import api from "@/lib/api";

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

// Define the form schema
const formSchema = z.object({
  roomId: z.string().min(1, "Room is required"),
  facultyId: z.string().min(1, "Faculty is required"),
  modality: z.string().min(1, "Modality is required"),
  setType: z.string().min(1, "Set type is required"),
});

type FormValues = z.infer<typeof formSchema>;

interface AssignScheduleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (data: FormValues) => void;
  isLoading?: boolean;
  forwardedSubject: any;
  selectedTimeSlot: {
    day: string;
    timeFrom: string;
    timeTo: string;
  } | null;
}

export function AssignScheduleDialog({
  open,
  onOpenChange,
  onConfirm,
  isLoading = false,
  forwardedSubject,
  selectedTimeSlot,
}: AssignScheduleDialogProps) {
  // Fetch options when dialog opens
  const { data: curriculumList = [], isLoading: isLoadingCurriculums } =
    useProgramAdminCurriculums(open);
  const { data: facultyList = [], isLoading: isLoadingFaculty } =
    useProgramAdminFaculty(open);
  const { data: roomList = [], isLoading: isLoadingRooms } =
    useProgramAdminRooms(open);

  // Overload management state
  const [overloadInfo, setOverloadInfo] = useState<{
    facultyName: string;
    currentLoad: number;
    maxLoad: number;
    additionalUnits: number;
  } | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      roomId: "",
      facultyId: forwardedSubject?.assignedToId || "",
      modality: "FACE_TO_FACE",
      setType: "NA",
    },
  });

  // Get curriculum from forwarded subject's source section
  const sourceCurriculumId = forwardedSubject?.sourceCurriculumId || forwardedSubject?.curriculumId || "";

  // Process faculty options with full details - filtered by curriculum institute
  const facultyOptions = useMemo(() => {
    if (!facultyList) {
      console.log("Faculty list is empty or not loaded");
      return [];
    }
    // Handle both array and object with data property
    const facultyArray = Array.isArray(facultyList) ? facultyList : (facultyList.data || []);
    console.log("Total faculty loaded:", facultyArray.length);

    // Get the source curriculum's institute ID from forwarded subject
    const selectedCurriculumData = curriculumList.find(
      (c: any) => c.id === sourceCurriculumId
    );

    const curriculumInstituteId = forwardedSubject?.sourceInstituteId ||
                                  selectedCurriculumData?.program?.instituteId ||
                                  selectedCurriculumData?.program?.institute?.id ||
                                  selectedCurriculumData?.instituteId;

    console.log("Forwarded subject data:", {
      sourceInstituteId: forwardedSubject?.sourceInstituteId,
      sourceCurriculumId: sourceCurriculumId,
      curriculumInstituteId: curriculumInstituteId,
      selectedCurriculumData: selectedCurriculumData
    });

    // Filter faculty by institute if we have a curriculum selected
    const filteredFaculty = curriculumInstituteId
      ? facultyArray.filter((faculty: any) => {
          const matches = faculty.instituteId === curriculumInstituteId;
          if (!matches && facultyArray.length < 10) {
            console.log(`Faculty ${faculty.name} institute ${faculty.instituteId} doesn't match ${curriculumInstituteId}`);
          }
          return matches;
        })
      : facultyArray; // If no institute filter needed, show all

    console.log("Filtered faculty count:", filteredFaculty.length);
    if (filteredFaculty.length === 0 && facultyArray.length > 0) {
      console.warn("No faculty match the institute filter. Showing all faculty.");
      // If filtering results in no faculty, show all faculty as fallback
      const allFaculty = facultyArray;
      return allFaculty.map((faculty: any) => ({
        value: faculty.id || faculty.value,
        label: faculty.name || faculty.label,
        name: faculty.name,
        accountType: faculty.accountType || faculty.type,
        currentLoad: faculty.currentLoadUnits || 0,
        maxLoad: faculty.maxRegularUnits || 0,
        isOverloaded: faculty.isOverloaded || false,
        overloadUnits: faculty.overloadUnits || 0,
      }));
    }

    return filteredFaculty.map((faculty: any) => ({
      value: faculty.id || faculty.value,
      label: faculty.name || faculty.label,
      name: faculty.name,
      accountType: faculty.accountType || faculty.type,
      currentLoad: faculty.currentLoadUnits || 0,
      maxLoad: faculty.maxRegularUnits || 0,
      isOverloaded: faculty.isOverloaded || false,
      overloadUnits: faculty.overloadUnits || 0,
    }));
  }, [facultyList, curriculumList, sourceCurriculumId, forwardedSubject]);

  // Process room options with full details - filtered by curriculum institute
  const roomOptions = useMemo(() => {
    if (!roomList || !Array.isArray(roomList)) {
      return [];
    }

    // Get the source curriculum's institute ID from forwarded subject
    const selectedCurriculumData = curriculumList.find(
      (c: any) => c.id === sourceCurriculumId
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
      // D
      // etermine room type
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
  }, [roomList, curriculumList, sourceCurriculumId, forwardedSubject]);

  // Set default faculty when forward data is available
  useEffect(() => {
    if (forwardedSubject) {
      if (forwardedSubject.assignedToId) {
        form.setValue("facultyId", forwardedSubject.assignedToId);
      }
    }
  }, [forwardedSubject, form]);

  // Check for faculty overload when faculty changes
  useEffect(() => {
    const facultyId = form.watch("facultyId");
    // Get subject units from forwarded subject
    const subjectUnits = forwardedSubject?.units || forwardedSubject?.subject?.units || 3;

    if (facultyId && subjectUnits) {
      // Find the selected faculty from the facultyOptions list
      const selectedFaculty = facultyOptions.find((f) => f.value === facultyId);

      if (selectedFaculty) {
        const currentLoad = selectedFaculty.currentLoad || 0;
        const maxLoad = selectedFaculty.maxLoad || 24;
        const newTotal = currentLoad + subjectUnits;

        // Check if this would cause overload
        if (newTotal > maxLoad) {
          setOverloadInfo({
            facultyName: selectedFaculty.label,
            currentLoad: currentLoad,
            maxLoad: maxLoad,
            additionalUnits: subjectUnits,
          });
        } else {
          setOverloadInfo(null);
        }
      }
    } else {
      setOverloadInfo(null);
    }
  }, [form.watch("facultyId"), facultyOptions, forwardedSubject]);

  async function onSubmit(values: FormValues) {
    onConfirm(values);
  }

  const isLoadingData = isLoadingCurriculums || isLoadingFaculty || isLoadingRooms;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Assign Forwarded Subject to Schedule</DialogTitle>
          <DialogDescription>
            Complete the schedule details for this forwarded subject
          </DialogDescription>
        </DialogHeader>

        {/* Overload Warning Alert */}
        {overloadInfo && (
          <Alert variant="destructive" className="border-amber-200 bg-amber-50">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <AlertDescription className="text-amber-800">
              <strong>⚠️ FACULTY OVERLOAD WARNING</strong>
              <br />
              {overloadInfo.facultyName} currently has {overloadInfo.currentLoad} units (max: {overloadInfo.maxLoad} units).
              <br />
              Adding this {overloadInfo.additionalUnits}-unit schedule will result in{" "}
              <strong>{overloadInfo.currentLoad + overloadInfo.additionalUnits} total units</strong>,
              which exceeds the maximum by{" "}
              <strong>{overloadInfo.currentLoad + overloadInfo.additionalUnits - overloadInfo.maxLoad} units</strong>.
              <br />
              <em>This schedule will be automatically tagged as an overload schedule.</em>
            </AlertDescription>
          </Alert>
        )}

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

          {/* Time Slot Info */}
          {selectedTimeSlot && (
            <div className="bg-blue-50 p-3 rounded-lg">
              <div className="flex items-center justify-between">
                <Label className="text-sm text-muted-foreground">Selected Time</Label>
                <span className="text-sm font-medium">
                  {selectedTimeSlot.day}, {selectedTimeSlot.timeFrom} - {selectedTimeSlot.timeTo}
                </span>
              </div>
            </div>
          )}
        </div>

        <Separator />

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Note: Curriculum is automatically determined from the forwarded subject's source section */}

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
                  <FormMessage />
                  {/* Overload Warning Badge */}
                  {overloadInfo && field.value && (
                    <div className="mt-2 flex items-center gap-2">
                      <Badge
                        variant="outline"
                        className="text-amber-500 border-red-300 bg-amber-50"
                      >
                        <AlertTriangle className="h-4 w-4 text-amber-500 mr-2" />
                        OVERLOAD WARNING
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        ({overloadInfo.currentLoad} + {overloadInfo.additionalUnits} = {overloadInfo.currentLoad + overloadInfo.additionalUnits} units)
                      </span>
                    </div>
                  )}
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
                      value={field.value || ""}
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

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading || isLoadingData}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Assigning...
                  </>
                ) : (
                  "Assign Schedule"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}