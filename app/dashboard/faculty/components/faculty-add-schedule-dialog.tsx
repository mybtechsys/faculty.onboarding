"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, User, CheckCircle, AlertCircle } from "lucide-react";
import { toast } from "sonner";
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
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Autocomplete, AutocompleteOption } from "@/components/ui/autocomplete";
import {
  SearchableSelect,
  SearchableSelectOption,
} from "@/components/ui/searchable-select";
import { 
  useCourseOptions,
  useRoomOptions,
  useSectionOptions,
  useCurriculumOptions,
  useInstituteOptions,
} from "@/app/dashboard/schedule/hooks/use-dropdown-options";
import type { CreateScheduleRequest } from "@/app/dashboard/schedule/data/schema";
import { TIME_SLOTS, parseTimeSlot, convertTo12Hour } from "@/lib/constants/time-slots";
import {
  modalityOptions,
  dayOfWeekOptions,
  setTypeOptions,
  scheduleStatusOptions,
} from "@/components/mappers/enum-mappers";

const formSchema = z.object({
  curriculumId: z.string().min(1, "Curriculum is required"),
  courseId: z.string().min(1, "Course is required"),
  sectionId: z.string().optional(),
  roomId: z.string().optional(),
  day: z.string().min(1, "Day is required"),
  timeSlotFrom: z.string().min(1, "Time slot from is required"),
  timeSlotTo: z.string().min(1, "Time slot to is required"),
  modality: z.string().min(1, "Modality is required"),
  setType: z.string().min(1, "Set type is required"),
  scheduleStatus: z.string().min(1, "Status is required"),
  assignedTo: z.string().min(1, "Assigned to is required"),
  units: z.coerce.number().optional(),
  lec: z.coerce.number().optional(),
  lab: z.coerce.number().optional(),
  prep: z.coerce.number().optional(),
}).refine((data) => {
  // Ensure end slot is after start slot
  if (data.timeSlotFrom && data.timeSlotTo) {
    const fromIndex = TIME_SLOTS.indexOf(data.timeSlotFrom);
    const toIndex = TIME_SLOTS.indexOf(data.timeSlotTo);
    return toIndex > fromIndex;
  }
  return true;
}, {
  message: "Time slot to must be after time slot from",
  path: ["timeSlotTo"],
});

interface FacultyAddScheduleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd: (schedule: CreateScheduleRequest) => Promise<void>;
  facultyId: string;
  facultyName: string;
  academicYear: string;
  semester: string;
}

export function FacultyAddScheduleDialog({
  open,
  onOpenChange,
  onAdd,
  facultyId,
  facultyName,
  academicYear,
  semester,
}: FacultyAddScheduleDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedCurriculumId, setSelectedCurriculumId] = useState<string>("");
  const [submitStatus, setSubmitStatus] = useState<{
    type: 'success' | 'error' | null;
    message: string;
  }>({ type: null, message: '' });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    mode: "onChange",
    defaultValues: {
      curriculumId: "",
      courseId: "",
      sectionId: "",
      roomId: "",
      day: "MONDAY",
      timeSlotFrom: "08:00 - 08:30 AM",
      timeSlotTo: "08:30 - 09:00 AM",
      modality: "FACE_TO_FACE",
      setType: "NA",
      scheduleStatus: "CREATED",
      assignedTo: "",
      units: undefined,
      lec: undefined,
      lab: undefined,
      prep: undefined,
    },
  });

  // Fetch data for dropdowns
  const { data: curriculums = [], isLoading: curriculumsLoading } = useCurriculumOptions();
  const { data: courses = [], isLoading: coursesLoading } = useCourseOptions(selectedCurriculumId, semester);
  const { data: sections = [], isLoading: sectionsLoading } = useSectionOptions(academicYear, semester, selectedCurriculumId);
  const { data: rooms = [], isLoading: roomsLoading } = useRoomOptions();
  const { data: institutes = [], isLoading: institutesLoading } = useInstituteOptions();

  // Watch curriculum and semester changes
  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (name === "curriculumId" && value.curriculumId) {
        setSelectedCurriculumId(value.curriculumId);
        form.setValue("courseId", ""); // Reset course when curriculum changes
      }
      if (name === "courseId" && value.courseId) {
        // Auto-populate course units when course is selected
        const selectedCourse = courses.find(c => c.value === value.courseId);
        if (selectedCourse) {
          if (selectedCourse.units !== undefined) form.setValue("units", selectedCourse.units);
        }
      }
    });
    return () => subscription.unsubscribe();
  }, [form, courses]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      form.reset();
      setSelectedCurriculumId("");
      setSubmitStatus({ type: null, message: '' });
      setIsSubmitting(false);
    }
  }, [open, form]);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setSubmitStatus({ type: null, message: '' });
    setIsSubmitting(true);
    
    try {
      // Parse the time slots to get the actual times
      const { timeFrom: startTime } = parseTimeSlot(values.timeSlotFrom);
      const { timeTo: endTime } = parseTimeSlot(values.timeSlotTo);
      
      // Clean up optional fields - convert empty strings to undefined
      const cleanedValues = {
        ...values,
        timeFrom: startTime,
        timeTo: endTime,
        facultyId: facultyId,
        facultyName: facultyName,
        academicYear: academicYear,
        semester: semester,
        sectionId: values.sectionId === "" ? undefined : values.sectionId,
        roomId: values.roomId === "" ? undefined : values.roomId,
      };
      
      // Find the names for display
      const selectedRoom = rooms.find(r => r.value === cleanedValues.roomId);
      const selectedCourse = courses.find(c => c.value === cleanedValues.courseId);

      const scheduleData: CreateScheduleRequest = {
        ...cleanedValues,
        // Ensure enum fields are properly formatted
        day: cleanedValues.day?.toString().toUpperCase(),
        modality: cleanedValues.modality?.toString().toUpperCase(),
        semester: cleanedValues.semester?.toString().toUpperCase(),
        setType: cleanedValues.setType?.toString().toUpperCase(),
        scheduleStatus: cleanedValues.scheduleStatus?.toString().toUpperCase(),
        // Entity names
        roomName: selectedRoom?.label || "",
        courseName: selectedCourse?.label || "",
        // Course details with fallbacks
        units: selectedCourse?.units || cleanedValues.units || 0,
        lec: cleanedValues.lec || 0,
        lab: cleanedValues.lab || 0,
        prep: cleanedValues.prep || 0,
        // Time slot display fields
        timeSlotFrom: cleanedValues.timeFrom ? convertTo12Hour(cleanedValues.timeFrom) : undefined,
        timeSlotTo: cleanedValues.timeTo ? convertTo12Hour(cleanedValues.timeTo) : undefined,
      };
      
      await onAdd(scheduleData);
      setSubmitStatus({ 
        type: 'success', 
        message: 'Schedule created successfully!' 
      });
      
      // Close dialog after a short delay to show success message
      setTimeout(() => {
        onOpenChange(false);
      }, 1500);
      
    } catch (error: any) {
      console.error("Form submission error:", error);
      const errorMessage = error.message || "Failed to create schedule";
      
      setSubmitStatus({ 
        type: 'error', 
        message: errorMessage 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Convert options for autocomplete
  const curriculumOptions: AutocompleteOption[] = curriculums.map((c) => ({
    value: c.value,
    label: c.label,
    description: c.effectivity,
    badge: c.programName,
  }));

  const courseOptions: SearchableSelectOption[] = courses.map((c) => ({
    value: c.value,
    label: c.label,
    description: c.code,
    badge: c.units ? `${c.units} units` : undefined,
  }));

  const roomOptions: SearchableSelectOption[] = rooms.map((r) => ({
    value: r.value,
    label: r.label,
    description: r.capacity ? `Capacity: ${r.capacity}` : undefined,
    badge: r.institutePrimaryShortName || undefined,
  }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Faculty Schedule</DialogTitle>
          <DialogDescription className="space-y-2">
            <div className="flex items-center gap-2 mt-2">
              <User className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">{facultyName}</span>
            </div>
            <div className="flex gap-2">
              <Badge variant="outline" className="text-xs">
                {academicYear}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {semester.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())}
              </Badge>
            </div>
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Status Alert */}
            {submitStatus.type && (
              <div className={`flex items-center gap-2 p-4 rounded-md ${
                submitStatus.type === 'success' 
                  ? 'bg-green-50 text-green-800 border border-green-200' 
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}>
                {submitStatus.type === 'success' ? (
                  <CheckCircle className="h-5 w-5" />
                ) : (
                  <AlertCircle className="h-5 w-5" />
                )}
                <span className="font-medium">{submitStatus.message}</span>
              </div>
            )}
            
            {/* Curriculum Selection */}
            <FormField
              control={form.control}
              name="curriculumId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Curriculum</FormLabel>
                  <FormControl>
                    <Autocomplete
                      options={curriculumOptions}
                      value={field.value}
                      onValueChange={field.onChange}
                      placeholder="Select curriculum..."
                      emptyText="No curriculum found"
                      searchPlaceholder="Search curriculum..."
                      disabled={curriculumsLoading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {/* Course Selection */}
            <FormField
              control={form.control}
              name="courseId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Course</FormLabel>
                  <FormControl>
                    <SearchableSelect
                      options={courseOptions}
                      value={field.value}
                      onValueChange={field.onChange}
                      placeholder={coursesLoading ? "Loading courses..." : "Select course..."}
                      disabled={coursesLoading || !selectedCurriculumId}
                    />
                  </FormControl>
                  <FormDescription>
                    Select curriculum first to load courses
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <Separator />
            
            {/* Schedule Details */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium">Schedule Details</h3>
              
              <div className="grid grid-cols-2 gap-4">
                {/* Section Selection */}
                <FormField
                  control={form.control}
                  name="sectionId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Section</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                        disabled={sectionsLoading || !selectedCurriculumId}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue 
                              placeholder={
                                sectionsLoading 
                                  ? "Loading sections..." 
                                  : sections && sections.length === 0
                                  ? "No sections available"
                                  : "Select a section"
                              } 
                            />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {sections && sections.length > 0 ? (
                            sections.map((section) => (
                              <SelectItem key={section.value} value={section.value}>
                                {section.label}
                              </SelectItem>
                            ))
                          ) : (
                            <SelectItem key="no-sections" value="no-sections" disabled>
                              {sectionsLoading ? "Loading..." : "No sections found"}
                            </SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                {/* Day Selection */}
                <FormField
                  control={form.control}
                  name="day"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Day</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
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
              </div>
            
              <div className="grid grid-cols-3 gap-4">
                {/* Time Slot From */}
                <FormField
                  control={form.control}
                  name="timeSlotFrom"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Time Slot From</FormLabel>
                      <Select
                        onValueChange={(value) => {
                          field.onChange(value);
                          // Auto-adjust timeSlotTo if needed
                          const fromIndex = TIME_SLOTS.indexOf(value);
                          const toValue = form.getValues("timeSlotTo");
                          const toIndex = TIME_SLOTS.indexOf(toValue);
                          if (toIndex <= fromIndex && fromIndex < TIME_SLOTS.length - 1) {
                            form.setValue("timeSlotTo", TIME_SLOTS[fromIndex + 1]);
                          }
                        }}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select start time" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {TIME_SLOTS.slice(0, -1).map((slot) => (
                            <SelectItem key={slot} value={slot}>
                              {slot}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Time Slot To */}
                <FormField
                  control={form.control}
                  name="timeSlotTo"
                  render={({ field }) => {
                    const timeSlotFrom = form.watch("timeSlotFrom");
                    const fromIndex = TIME_SLOTS.indexOf(timeSlotFrom);
                    const availableSlots = fromIndex >= 0 ? TIME_SLOTS.slice(fromIndex + 1) : TIME_SLOTS;
                    
                    return (
                      <FormItem>
                        <FormLabel>Time Slot To</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                          disabled={!timeSlotFrom}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={timeSlotFrom ? "Select end time" : "Select start time first"} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {availableSlots.map((slot) => (
                              <SelectItem key={slot} value={slot}>
                                {slot}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />

                {/* Room Selection */}
                <FormField
                  control={form.control}
                  name="roomId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Room</FormLabel>
                      <FormControl>
                        <SearchableSelect
                          options={roomOptions}
                          value={field.value}
                          onValueChange={field.onChange}
                          placeholder="Select room..."
                          disabled={roomsLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                {/* Modality Selection */}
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
                      <FormLabel>Set</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select set" />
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
              
              {/* Institute Assignment */}
              <FormField
                control={form.control}
                name="assignedTo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Assigned To</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select institute" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {institutesLoading ? (
                          <SelectItem value="loading" disabled>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin inline" />
                            Loading institutes...
                          </SelectItem>
                        ) : institutes.length > 0 ? (
                          institutes.map((institute) => (
                            <SelectItem key={institute.value} value={institute.shortName || institute.value}>
                              {institute.label}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="no-institutes" disabled>
                            No institutes available
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {/* Schedule Status */}
              <FormField
                control={form.control}
                name="scheduleStatus"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {scheduleStatusOptions.map((option) => (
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
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={isSubmitting || !form.formState.isValid}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Add Schedule"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}