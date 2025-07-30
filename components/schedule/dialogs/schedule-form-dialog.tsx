"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { toast } from "sonner";
import { handleScheduleError, getRoomIdByCode } from "@/lib/utils/schedule-error-handler";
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useScheduleContext } from "../schedule-context";
import type { Schedule } from "@/lib/types";

const scheduleSchema = z.object({
  courseId: z.string().min(1, "Course is required"),
  day: z.string().min(1, "Day is required"),
  timeFrom: z.string().min(1, "Start time is required"),
  timeTo: z.string().min(1, "End time is required"),
  facultyId: z.string().min(1, "Faculty is required"),
  roomId: z.string().optional(),
  sectionId: z.string().optional(),
  modality: z.enum(["FACE_TO_FACE", "ONLINE", "HYBRID", "MODULAR", "BLENDED_FLEXIBLE"]),
  units: z.number().min(1).max(10).optional(),
  academicYear: z.string().optional(),
  semester: z.string().optional(),
  curriculumId: z.string().optional(),
});

type ScheduleFormData = z.infer<typeof scheduleSchema>;

interface ScheduleFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  schedule?: Schedule;
}

// Hooks to fetch dropdown data
function useCourses() {
  return useQuery({
    queryKey: ['/api/courses'],
    queryFn: async () => {
      const response = await axios.get('/api/courses');
      return response.data.data || [];
    },
  });
}

function useFaculty() {
  return useQuery({
    queryKey: ['/api/faculty'],
    queryFn: async () => {
      const response = await axios.get('/api/faculty');
      return response.data.data || [];
    },
  });
}

function useRooms() {
  return useQuery({
    queryKey: ['/api/rooms'],
    queryFn: async () => {
      const response = await axios.get('/api/rooms');
      return response.data.data || [];
    },
  });
}

function useSections() {
  return useQuery({
    queryKey: ['/api/sections'],
    queryFn: async () => {
      const response = await axios.get('/api/sections');
      return response.data.data || [];
    },
  });
}

export function ScheduleFormDialog({
  open,
  onOpenChange,
  schedule,
}: ScheduleFormDialogProps) {
  const { config } = useScheduleContext();
  const queryClient = useQueryClient();
  const isEdit = !!schedule;

  // Fetch dropdown data
  const { data: courses = [] } = useCourses();
  const { data: faculty = [] } = useFaculty();
  const { data: rooms = [] } = useRooms();
  const { data: sections = [] } = useSections();

  const form = useForm<ScheduleFormData>({
    resolver: zodResolver(scheduleSchema),
    defaultValues: {
      courseId: "",
      day: "",
      timeFrom: "",
      timeTo: "",
      facultyId: config.data.defaultValues?.facultyId || "",
      roomId: config.data.defaultValues?.roomId,
      sectionId: config.data.defaultValues?.sectionId,
      modality: "FACE_TO_FACE",
      units: 3,
      academicYear: config.data.defaultValues?.academicYear || "",
      semester: config.data.defaultValues?.semester || "",
      curriculumId: config.data.defaultValues?.curriculumId,
    },
  });

  useEffect(() => {
    if (schedule) {
      form.reset({
        courseId: schedule.courseId,
        day: schedule.day,
        timeFrom: schedule.timeFrom,
        timeTo: schedule.timeTo,
        facultyId: schedule.facultyId,
        roomId: schedule.roomId,
        sectionId: schedule.sectionId,
        modality: schedule.modality as any,
        units: schedule.units || 3,
        academicYear: schedule.academicYear || "",
        semester: schedule.semester || "",
        curriculumId: schedule.curriculumId,
      });
    }
  }, [schedule, form]);

  // Create/Update mutations
  const createMutation = useMutation({
    mutationFn: async (data: ScheduleFormData) => {
      const response = await axios.post('/api/schedule', {
        ...data,
        assignedTo: 'FACULTY', // Required field
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/schedule'] });
      queryClient.invalidateQueries({ queryKey: ['/api/schedules/view'] });
      toast.success('Schedule created successfully');
      onOpenChange(false);
      form.reset();
    },
    onError: async (error: any) => {
      // Use custom error handler for schedule conflicts
      handleScheduleError(error, {
        onRoomClick: async (roomCode) => {
          // Try to get room ID from room code
          const roomId = await getRoomIdByCode(roomCode);
          if (roomId) {
            window.open(`/dashboard/rooms/${roomId}`, '_blank');
          } else {
            // If we can't find the room ID, just open the rooms page with search
            window.open(`/dashboard/rooms?search=${roomCode}`, '_blank');
          }
        }
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: ScheduleFormData) => {
      const response = await axios.put(`/api/schedule/${schedule?.id}`, {
        ...data,
        assignedTo: 'FACULTY', // Required field
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/schedule'] });
      queryClient.invalidateQueries({ queryKey: ['/api/schedules/view'] });
      toast.success('Schedule updated successfully');
      onOpenChange(false);
    },
    onError: async (error: any) => {
      // Use custom error handler for schedule conflicts
      handleScheduleError(error, {
        onRoomClick: async (roomCode) => {
          // Try to get room ID from room code
          const roomId = await getRoomIdByCode(roomCode);
          if (roomId) {
            window.open(`/dashboard/rooms/${roomId}`, '_blank');
          } else {
            // If we can't find the room ID, just open the rooms page with search
            window.open(`/dashboard/rooms?search=${roomCode}`, '_blank');
          }
        }
      });
    },
  });

  const onSubmit = async (data: ScheduleFormData) => {
    if (isEdit) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  // Check which fields should be shown based on context
  const showFacultyField = !config.data.hiddenFields?.includes('facultyId');
  const showRoomField = !config.data.hiddenFields?.includes('roomId');
  const showSectionField = !config.data.hiddenFields?.includes('sectionId');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Schedule" : "Add New Schedule"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update the schedule details below."
              : "Fill in the details to create a new schedule."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {/* Course Field */}
              <FormField
                control={form.control}
                name="courseId"
                render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>Course</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a course" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {courses.map((course: any) => (
                          <SelectItem key={course.id} value={course.id}>
                            {course.code} - {course.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Day Field */}
              <FormField
                control={form.control}
                name="day"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Day</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a day" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="MONDAY">Monday</SelectItem>
                        <SelectItem value="TUESDAY">Tuesday</SelectItem>
                        <SelectItem value="WEDNESDAY">Wednesday</SelectItem>
                        <SelectItem value="THURSDAY">Thursday</SelectItem>
                        <SelectItem value="FRIDAY">Friday</SelectItem>
                        <SelectItem value="SATURDAY">Saturday</SelectItem>
                        <SelectItem value="SUNDAY">Sunday</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Modality Field */}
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
                        <SelectItem value="FACE_TO_FACE">Face to Face</SelectItem>
                        <SelectItem value="ONLINE">Online</SelectItem>
                        <SelectItem value="HYBRID">Hybrid</SelectItem>
                        <SelectItem value="MODULAR">Modular</SelectItem>
                        <SelectItem value="BLENDED_FLEXIBLE">Blended Flexible</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Time Fields */}
              <FormField
                control={form.control}
                name="timeFrom"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start Time</FormLabel>
                    <FormControl>
                      <Input type="time" {...field} />
                    </FormControl>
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
                    <FormControl>
                      <Input type="time" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Conditional Fields */}
              {showFacultyField && (
                <FormField
                  control={form.control}
                  name="facultyId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Faculty</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                        disabled={config.data.readOnlyFields?.includes('facultyId')}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select faculty" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {faculty.map((fac: any) => (
                            <SelectItem key={fac.id} value={fac.id}>
                              {fac.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {showRoomField && (
                <FormField
                  control={form.control}
                  name="roomId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Room</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                        disabled={config.data.readOnlyFields?.includes('roomId')}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select room" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {rooms.map((room: any) => (
                            <SelectItem key={room.id} value={room.id}>
                              {room.roomNumber} - {room.building}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {showSectionField && (
                <FormField
                  control={form.control}
                  name="sectionId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Section</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                        disabled={config.data.readOnlyFields?.includes('sectionId')}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select section" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {sections.map((section: any) => (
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
              )}
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting
                  ? "Saving..."
                  : isEdit
                  ? "Update Schedule"
                  : "Create Schedule"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}