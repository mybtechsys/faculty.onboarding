"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useState, useEffect, useMemo } from "react";
import { Loader2, BookOpen, Clock } from "lucide-react";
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
  useProgramAdminCurriculums,
  useProgramAdminFaculty,
  useProgramAdminRooms,
} from "../../hooks/use-program-admin-options";
import { useCreateFromForwarded } from "../hooks/use-forwarded-schedules";
import { dayOfWeekOptions, modalityOptions } from "@/components/mappers/enum-mappers";
import { TIME_SLOTS, parseTimeSlot } from "@/lib/constants/time-slots";

const formSchema = z.object({
  curriculumId: z.string().min(1, "Curriculum is required"),
  sectionId: z.string().min(1, "Section is required"),
  facultyId: z.string().min(1, "Faculty is required"),
  roomId: z.string().min(1, "Room is required"),
  academicYear: z.string().min(1, "Academic year is required"),
  dayOfWeek: z.string().min(1, "Day is required"),
  timeIn: z.string().min(1, "Start time is required"),
  timeOut: z.string().min(1, "End time is required"),
  modality: z.string().optional(),
  setType: z.string().optional(),
}).refine(
  (data) => {
    const startIdx = TIME_SLOTS.indexOf(data.timeIn);
    const endIdx = TIME_SLOTS.indexOf(data.timeOut);
    return startIdx < endIdx;
  },
  {
    message: "End time must be after start time",
    path: ["timeOut"],
  }
);

type FormValues = z.infer<typeof formSchema>;

interface ScheduleForwardedDialogProps {
  forward: any;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ScheduleForwardedDialog({
  forward,
  open,
  onOpenChange,
}: ScheduleForwardedDialogProps) {
  const [sections, setSections] = useState<any[]>([]);
  const [isLoadingSections, setIsLoadingSections] = useState(false);
  const [selectedCurriculum, setSelectedCurriculum] = useState("");

  const createMutation = useCreateFromForwarded();

  const { data: curriculumList = [], isLoading: isLoadingCurriculum } =
    useProgramAdminCurriculums(open);
  const { data: facultyList = [], isLoading: isLoadingFaculty } =
    useProgramAdminFaculty(open);
  const { data: roomList = [], isLoading: isLoadingRooms } =
    useProgramAdminRooms(open);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      curriculumId: "",
      sectionId: "",
      facultyId: "",
      roomId: "",
      academicYear: forward?.academicYear || "2025-2026",
      dayOfWeek: "MONDAY",
      timeIn: "07:00 AM",
      timeOut: "08:30 AM",
      modality: forward?.modality || "FACE_TO_FACE",
      setType: "SET_A",
    },
  });

  // Process options for dropdowns
  const curriculumOptions = useMemo(() => {
    if (!curriculumList || !Array.isArray(curriculumList)) return [];

    return curriculumList.map((curriculum) => ({
      value: curriculum.id,
      label: `${curriculum.programName || curriculum.name} - ${curriculum.effectivity}`,
    }));
  }, [curriculumList]);

  const facultyOptions = useMemo(() => {
    if (!facultyList) return [];
    const facultyArray = Array.isArray(facultyList) ? facultyList : (facultyList.data || []);
    return facultyArray.map((faculty: any) => ({
      value: faculty.id,
      label: faculty.name,
      currentLoad: faculty.currentLoadUnits,
      maxLoad: faculty.maxRegularUnits,
    }));
  }, [facultyList]);

  const roomOptions = useMemo(() => {
    if (!roomList || !Array.isArray(roomList)) return [];

    return roomList.map((room) => ({
      value: room.id,
      label: `${room.roomNumber} - ${room.building || room.location} (${room.capacity} capacity)`,
      roomNumber: room.roomNumber,
      capacity: room.capacity,
      isLaboratory: room.isLaboratory,
      isLecture: room.isLecture,
    }));
  }, [roomList]);

  // Load sections when curriculum is selected
  useEffect(() => {
    const loadSections = async () => {
      if (!selectedCurriculum || !forward) return;

      setIsLoadingSections(true);
      try {
        const params = new URLSearchParams({
          curriculumId: selectedCurriculum,
          academicYear: form.watch("academicYear"),
          semester: forward.semester,
          yearLevel: forward.yearLevel,
          status: "ACTIVE",
        });

        const response = await api.get(`/program-administrator/sections?${params}`);
        const data = response.data?.data || response.data;
        setSections(Array.isArray(data.content) ? data.content : []);
      } catch (error) {
        console.error("Failed to load sections:", error);
        toast.error("Failed to load sections");
        setSections([]);
      } finally {
        setIsLoadingSections(false);
      }
    };

    loadSections();
  }, [selectedCurriculum, form.watch("academicYear"), forward]);

  // Update curriculum selection
  useEffect(() => {
    const curriculumId = form.watch("curriculumId");
    if (curriculumId) {
      setSelectedCurriculum(curriculumId);
    }
  }, [form.watch("curriculumId")]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      form.reset();
      setSections([]);
      setSelectedCurriculum("");
    }
  }, [open, form]);

  const onSubmit = async (values: FormValues) => {
    try {
      // Parse time slots
      const parsedTimeIn = parseTimeSlot(values.timeIn);
      const parsedTimeOut = parseTimeSlot(values.timeOut);

      const data = {
        ...values,
        timeFrom: parsedTimeIn.timeFrom,
        timeTo: parsedTimeOut.timeTo,
        dayOfWeek: values.dayOfWeek,
      };

      await createMutation.mutateAsync({
        forwardId: forward.id,
        data,
      });

      onOpenChange(false);
    } catch (error: any) {
      console.error("Failed to create schedule:", error);
      toast.error(error?.response?.data?.message || "Failed to create schedule");
    }
  };

  const calculateDuration = (timeIn: string, timeOut: string) => {
    const startIdx = TIME_SLOTS.indexOf(timeIn);
    const endIdx = TIME_SLOTS.indexOf(timeOut);
    if (startIdx >= 0 && endIdx > startIdx) {
      return (endIdx - startIdx) * 0.5;
    }
    return 0;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Schedule Forwarded Subject</DialogTitle>
          <DialogDescription>
            Assign time, faculty, and room for the forwarded subject
          </DialogDescription>
        </DialogHeader>

        {/* Subject Information */}
        <div className="bg-muted/50 p-4 rounded-lg space-y-2">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            <span className="font-semibold">
              {forward?.subjectCode} - {forward?.subjectName}
            </span>
          </div>
          <div className="flex gap-4 text-sm text-muted-foreground">
            <span>Units: {forward?.units}</span>
            <span>Lec: {forward?.lec}</span>
            <span>Lab: {forward?.lab}</span>
            <span>Prep: {forward?.prep}</span>
          </div>
          <div className="flex gap-4 text-sm text-muted-foreground">
            <span>Academic Year: {forward?.academicYear || "2025-2026"}</span>
            <span>Semester: {forward?.semester}</span>
            <span>Year Level: {forward?.yearLevel}</span>
          </div>
          {forward?.notes && (
            <>
              <Separator className="my-2" />
              <div className="text-sm">
                <span className="font-medium">Notes from sender:</span>
                <p className="mt-1 text-muted-foreground">{forward.notes}</p>
              </div>
            </>
          )}
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Curriculum and Section */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="curriculumId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Curriculum</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select curriculum" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {curriculumOptions.map((option) => (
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
                name="sectionId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Section</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      disabled={!selectedCurriculum || isLoadingSections}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={
                            isLoadingSections ? "Loading..." :
                            sections.length === 0 ? "No sections available" :
                            "Select section"
                          } />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {sections.map((section) => (
                          <SelectItem key={section.id} value={section.id}>
                            {section.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Faculty and Room */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="facultyId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Faculty</FormLabel>
                    <FormControl>
                      <Autocomplete
                        options={facultyOptions}
                        value={field.value}
                        onValueChange={field.onChange}
                        placeholder={isLoadingFaculty ? "Loading..." : "Select faculty"}
                        searchPlaceholder="Search faculty..."
                        emptyText="No faculty found"
                        disabled={isLoadingFaculty}
                        renderOption={(option) => (
                          <div className="flex items-center justify-between w-full">
                            <span>{option.label}</span>
                            <Badge variant="secondary" className="text-xs">
                              {option.currentLoad}/{option.maxLoad} units
                            </Badge>
                          </div>
                        )}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="roomId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Room</FormLabel>
                    <FormControl>
                      <Autocomplete
                        options={roomOptions}
                        value={field.value}
                        onValueChange={field.onChange}
                        placeholder={isLoadingRooms ? "Loading..." : "Select room"}
                        searchPlaceholder="Search rooms..."
                        emptyText="No room found"
                        disabled={isLoadingRooms}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Day and Time */}
            <div className="grid grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="dayOfWeek"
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
                        {dayOfWeekOptions.map((option) => (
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
                name="timeIn"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start Time</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Start time" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {TIME_SLOTS.map((time) => (
                          <SelectItem key={time} value={time}>
                            {time}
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
                name="timeOut"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>End Time</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="End time" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {TIME_SLOTS.map((time) => (
                          <SelectItem key={time} value={time}>
                            {time}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                    {calculateDuration(form.watch("timeIn"), form.watch("timeOut")) > 0 && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                        <Clock className="h-3 w-3" />
                        {calculateDuration(form.watch("timeIn"), form.watch("timeOut"))} hours
                      </div>
                    )}
                  </FormItem>
                )}
              />
            </div>

            <Alert>
              <AlertDescription>
                Creating this schedule will mark the forwarded request as completed and add it to your section's schedule.
              </AlertDescription>
            </Alert>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={createMutation.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create Schedule
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}