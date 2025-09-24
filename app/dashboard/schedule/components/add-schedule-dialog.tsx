"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useEffect, useState, useRef, useCallback } from "react";
import {
  Loader2,
  CheckCircle,
  AlertCircle,
  Calendar,
  Clock,
  AlertTriangle,
  Plus,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { OverloadConfirmationDialog } from "./overload-confirmation-dialog";
import api from "@/lib/api";
import type {
  CreateScheduleRequest,
  CurriculumOption,
  CourseOption,
  FacultyOption,
  RoomOption,
  SectionOption,
} from "../data/schema";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, User, BookOpen } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { YearLevelLabels, FacultyTypeLabels, SemesterLabels } from "@/lib/constants/enums";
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
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  SearchableSelect,
  SearchableSelectOption,
} from "@/components/ui/searchable-select";
import { Autocomplete, AutocompleteOption } from "@/components/ui/autocomplete";
import { Separator } from "@/components/ui/separator";
import {
  modalityOptions,
  semesterOptions,
  dayOfWeekOptions,
  setTypeOptions,
  scheduleStatusOptions,
} from "@/components/mappers/enum-mappers";
import {
  useCurriculumOptions,
  useSubjectOptions,
  useFacultyOptions,
  useRoomOptions,
  useSectionOptions,
  useInstituteOptions,
} from "../hooks/use-dropdown-options";
import { useAcademicYears } from "../hooks/use-academic-years";
import {
  TIME_SLOTS,
  parseTimeSlot,
  convertTo12Hour,
} from "@/lib/constants/time-slots";

const formSchema = z
  .object({
    curriculumId: z.string().min(1, "Curriculum is required"),
    academicYear: z.string().min(1, "Academic year is required"),
    semester: z.string().min(1, "Semester is required"),
    yearLevel: z.string().min(1, "Year level is required"),
    subjectId: z.string().min(1, "Subject is required"),
    facultyId: z.string().min(1, "Faculty is required"),
    sectionId: z.string().min(1, "Section is required"),
    day: z.string().min(1, "Day is required"),
    timeSlotFrom: z.string().min(1, "Time slot from is required"),
    timeSlotTo: z.string().min(1, "Time slot to is required"),
    modality: z.string().min(1, "Modality is required"),
    setType: z.string().min(1, "Set type is required"),
    roomId: z.string().min(1, "Room is required"),
    scheduleStatus: z.string().min(1, "Status is required"),
    units: z.coerce.number().optional(),
    lec: z.coerce.number().optional(),
    lab: z.coerce.number().optional(),
    prep: z.coerce.number().optional(),
  })
  .refine(
    (data) => {
      // Ensure end slot is after start slot
      if (data.timeSlotFrom && data.timeSlotTo) {
        const fromIndex = TIME_SLOTS.indexOf(data.timeSlotFrom);
        const toIndex = TIME_SLOTS.indexOf(data.timeSlotTo);
        return toIndex > fromIndex;
      }
      return true;
    },
    {
      message: "Time slot to must be after time slot from",
      path: ["timeSlotTo"],
    }
  );

type FormValues = z.infer<typeof formSchema>;

interface AddScheduleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdd?: (schedule: CreateScheduleRequest) => Promise<void> | void;
  isLoading?: boolean;
  defaultValues?: {
    curriculumId?: string;
    academicYear?: string;
    semester?: string;
    sectionId?: string;
    facultyId?: string;
    day?: string;
    timeFrom?: string;
    timeTo?: string;
    roomId?: string;
  };
}

export function AddScheduleDialog({
  open,
  onOpenChange,
  onAdd,
  isLoading = false,
  defaultValues,
}: AddScheduleDialogProps) {
  const [selectedCurriculumId, setSelectedCurriculumId] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    type: "success" | "error" | null;
    message: string;
  }>({ type: null, message: "" });
  const [showNoSectionsDialog, setShowNoSectionsDialog] = useState(false);
  const [hasShownNoSectionsDialog, setHasShownNoSectionsDialog] = useState(false);
  const [showOverloadDialog, setShowOverloadDialog] = useState(false);
  const [pendingScheduleData, setPendingScheduleData] = useState<CreateScheduleRequest | null>(null);
  const [overloadInfo, setOverloadInfo] = useState<{
    facultyName: string;
    currentLoad: number;
    maxLoad: number;
    additionalUnits: number;
  } | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
  // Removed courseSubjects state - now using subjects from useSubjectOptions hook
  const [availableRooms, setAvailableRooms] = useState<any[]>([]);
  const [roomsCheckingAvailability, setRoomsCheckingAvailability] = useState(false);
  const router = useRouter();

  // Initialize the form first
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    mode: "onChange", // Enable real-time validation
    defaultValues: {
      curriculumId: defaultValues?.curriculumId || "",
      academicYear: defaultValues?.academicYear || "",
      semester: defaultValues?.semester || "",
      yearLevel: "", // Year level for subject filtering
      subjectId: "", // Subject filtered by curriculum, semester, and year level
      facultyId: defaultValues?.facultyId || "",
      sectionId: defaultValues?.sectionId || "",
      day: defaultValues?.day || "MONDAY",
      timeSlotFrom: defaultValues?.timeFrom || "08:00 - 08:30 AM",
      timeSlotTo: defaultValues?.timeTo || "08:30 - 09:00 AM",
      modality: "FACE_TO_FACE",
      setType: "NA",
      roomId: defaultValues?.roomId || "",
      scheduleStatus: "CREATED",
      units: undefined,
      lec: undefined,
      lab: undefined,
      prep: undefined,
    },
  });

  // Data hooks
  const { data: curriculums = [], isLoading: curriculumsLoading } =
    useCurriculumOptions();
  // Subjects are loaded based on curriculum, semester, and year level
  const { data: subjects = [], isLoading: subjectsLoading } = useSubjectOptions(
    selectedCurriculumId || undefined,
    form.watch("semester") || undefined,
    form.watch("yearLevel") || undefined
  );
  const { data: faculty = [], isLoading: facultyLoading } = useFacultyOptions();
  const { data: rooms = [], isLoading: roomsLoading } = useRoomOptions(
    selectedCurriculumId ? curriculums.find(c => c.value === selectedCurriculumId)?.instituteId : undefined
  );
  const { data: sections = [], isLoading: sectionsLoading } = useSectionOptions(
    form.watch("academicYear") || undefined,
    form.watch("semester") || undefined,
    form.watch("curriculumId") || undefined
  );
  const { data: academicYears = [] } = useAcademicYears();

  // Watch subjectId to update units automatically
  const watchedSubjectId = form.watch("subjectId");

  // Update units automatically when subject changes
  useEffect(() => {
    if (watchedSubjectId && subjects.length > 0) {
      const selectedSubject = subjects.find(s => s.value === watchedSubjectId);
      if (selectedSubject) {
        form.setValue("units", selectedSubject.units || 0);
        form.setValue("lec", selectedSubject.lec || 0);
        form.setValue("lab", selectedSubject.lab || 0);
        form.setValue("prep", selectedSubject.prep || 0);
      }
    }
  }, [watchedSubjectId, subjects, form]);

  // Use refs to track checking state and last check params to prevent duplicate calls
  const isCheckingRoomsRef = useRef(false);
  const lastCheckParamsRef = useRef<string>("");
  const checkTimeoutRef = useRef<NodeJS.Timeout>();
  
  // Watch all form values needed for room availability check
  const watchedValuesForRoomCheck = {
    curriculumId: form.watch("curriculumId"),
    academicYear: form.watch("academicYear"),
    semester: form.watch("semester"),
    day: form.watch("day"),
    timeFromSlot: form.watch("timeSlotFrom"),
    timeToSlot: form.watch("timeSlotTo")
  };
  
  // Function to check room availability on demand with debouncing
  const checkRoomAvailability = useCallback(() => {
    // Clear any pending timeout
    if (checkTimeoutRef.current) {
      clearTimeout(checkTimeoutRef.current);
    }
    
    // Debounce the check
    checkTimeoutRef.current = setTimeout(() => {
      const curriculumId = watchedValuesForRoomCheck.curriculumId;
      const academicYear = watchedValuesForRoomCheck.academicYear;
      const semester = watchedValuesForRoomCheck.semester;
      const day = watchedValuesForRoomCheck.day;
      const timeFromSlot = watchedValuesForRoomCheck.timeFromSlot;
      const timeToSlot = watchedValuesForRoomCheck.timeToSlot;
      
      // Create a unique key for the current parameters
      const currentParams = JSON.stringify({
        curriculumId,
        academicYear,
        semester,
        day,
        timeFromSlot,
        timeToSlot
      });
      
      // Skip if we're already checking with the same params
      if (isCheckingRoomsRef.current || lastCheckParamsRef.current === currentParams) {
        return;
      }
      
      // Skip if required fields are not filled
      if (!curriculumId || !academicYear || !semester || !day || !timeFromSlot || !timeToSlot) {
        return;
      }
      
      // Mark as checking and save params
      isCheckingRoomsRef.current = true;
      lastCheckParamsRef.current = currentParams;
      setRoomsCheckingAvailability(true);
      
      // Extract just the time part (e.g., "08:00" from "08:00 - 08:30 AM" or "08:00 AM")
      const extractTime = (timeStr: string, isEndTime: boolean = false) => {
        // If it contains a dash and we want the end time, take the second part
        if (timeStr.includes(' - ')) {
          const parts = timeStr.split(' - ');
          timeStr = isEndTime ? parts[1] : parts[0];
        }
        // Clean the time string
        timeStr = timeStr.trim();
        
        // Remove AM/PM and convert to 24h format if needed
        const match = timeStr.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
        if (match) {
          let hours = parseInt(match[1]);
          const minutes = match[2];
          const period = match[3];
          
          if (period === 'PM' && hours !== 12) {
            hours += 12;
          } else if (period === 'AM' && hours === 12) {
            hours = 0;
          }
          
          return `${hours.toString().padStart(2, '0')}:${minutes}`;
        }
        return timeStr; // Return as-is if no match
      };
      
      const timeFrom = extractTime(timeFromSlot, false);
      const timeTo = extractTime(timeToSlot, true);
      
      // Pass the already-filtered rooms (from useRoomOptions with institute filter)
      const filteredRooms = rooms.map(r => ({
        id: r.value,
        roomNumber: r.label,
        roomName: r.label,
        capacity: r.capacity,
        location: r.location
      }));
      
      // Check room availability
      api.post("/schedule/check-room-availability", {
        curriculumId,
        academicYear,
        semester,
        day,
        timeFrom,
        timeTo,
        rooms: filteredRooms  // Pass the already-filtered rooms
      })
      .then((response) => {
        const roomsData = response.data?.data || [];
        const message = response.data?.message;
        
        // Show message if all rooms are occupied
        if (message && roomsData.length > 0 && !roomsData.some((r: any) => r.isAvailable)) {
          toast.warning(message);
        }
        
        setAvailableRooms(roomsData);
        isCheckingRoomsRef.current = false;
      })
      .catch((error) => {
        console.error("Failed to check room availability:", error);
        setAvailableRooms([]);
        isCheckingRoomsRef.current = false;
      })
      .finally(() => {
        setRoomsCheckingAvailability(false);
      });
    }, 300); // 300ms debounce
  }, [
    watchedValuesForRoomCheck.curriculumId,
    watchedValuesForRoomCheck.academicYear,
    watchedValuesForRoomCheck.semester,
    watchedValuesForRoomCheck.day,
    watchedValuesForRoomCheck.timeFromSlot,
    watchedValuesForRoomCheck.timeToSlot,
    rooms
  ]);

  // Watch form values for summary display (optimized)
  const formValues = form.watch();
  
  // Watch curriculum and semester changes with controlled dependencies
  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (name === "curriculumId" && value.curriculumId) {
        setSelectedCurriculumId(value.curriculumId);
        // Use setTimeout to avoid synchronous updates
        setTimeout(() => {
          form.setValue("subjectId", ""); // Reset subject when curriculum changes
          form.setValue("roomId", ""); // Reset room when curriculum changes (institute filter changes)
        }, 0);
      }
      if (name === "semester" || name === "yearLevel") {
        setTimeout(() => {
          form.setValue("subjectId", ""); // Reset subject when semester or year level changes
        }, 0);
      }
    });
    return () => subscription.unsubscribe();
  }, []); // Empty dependency array since we're using the subscription pattern

  // Separate useEffect for subject selection to avoid circular dependency
  useEffect(() => {
    if (watchedSubjectId && subjects.length > 0) {
      const selectedSubject = subjects.find((s) => s.value === watchedSubjectId);
      if (selectedSubject) {
        // Use setTimeout to avoid triggering during the same render cycle
        setTimeout(() => {
          if (selectedSubject.units !== undefined)
            form.setValue("units", selectedSubject.units);
          if (selectedSubject.lec !== undefined)
            form.setValue("lec", selectedSubject.lec);
          if (selectedSubject.lab !== undefined)
            form.setValue("lab", selectedSubject.lab);
          if (selectedSubject.prep !== undefined)
            form.setValue("prep", selectedSubject.prep);
        }, 0);
      }
    }
  }, [watchedSubjectId, subjects, form]);

  // Reset form when dialog closes
  useEffect(() => {
    if (!open) {
      form.reset();
      setSelectedCurriculumId("");
      setSubmitStatus({ type: null, message: "" });
      setIsSubmitting(false);
      setHasShownNoSectionsDialog(false);
      setShowNoSectionsDialog(false);
      setCurrentStep(1); // Reset to step 1
      setShowOverloadDialog(false);
      setOverloadInfo(null);
      setPendingScheduleData(null);
    } else if (defaultValues?.curriculumId) {
      // Set the selected curriculum ID when dialog opens with default values
      setSelectedCurriculumId(defaultValues.curriculumId);
    }
  }, [open, form, defaultValues]);

  // Check for faculty overload when faculty or subject changes
  useEffect(() => {
    const facultyId = form.watch("facultyId");
    const subjectId = form.watch("subjectId");

    if (facultyId && subjectId && faculty.length > 0 && subjects.length > 0) {
      // Find the selected faculty from the list
      const selectedFaculty = faculty.find(f => f.value === facultyId);
      const selectedSubject = subjects.find(s => s.value === subjectId);

      if (selectedFaculty && selectedSubject) {
        const currentLoad = selectedFaculty.currentLoadUnits || 0;
        const maxLoad = selectedFaculty.maxRegularUnits || 24;
        const subjectUnits = selectedSubject.units || 0;
        const newTotal = currentLoad + subjectUnits;

        // Check if this would cause overload
        if (newTotal > maxLoad) {
          console.log(`Faculty overload detected: ${selectedFaculty.label} - Current: ${currentLoad}, Adding: ${subjectUnits}, Max: ${maxLoad}`);
          setOverloadInfo({
            facultyName: selectedFaculty.label?.split(" (")[0] || "Selected Faculty",
            currentLoad: currentLoad,
            maxLoad: maxLoad,
            additionalUnits: subjectUnits
          });
        } else {
          // Clear overload info if no longer overloaded
          setOverloadInfo(null);
        }
      }
    } else {
      // Clear overload info if faculty or subject is not selected
      setOverloadInfo(null);
    }
  }, [form.watch("facultyId"), form.watch("subjectId"), faculty, subjects]);

  // Update form when prefilled data changes (from calendar click)
  useEffect(() => {
    if (open && defaultValues?.timeFrom) {
      // Set the day
      if (defaultValues.day) {
        form.setValue("day", defaultValues.day.toUpperCase());
      }

      // Find the matching TIME_SLOTS entry for timeFrom
      const fromSlot =
        TIME_SLOTS.find((slot) => {
          const { timeFrom } = parseTimeSlot(slot);
          return timeFrom === defaultValues.timeFrom;
        }) || "08:00 - 08:30 AM";

      // If timeTo is provided, find its matching slot; otherwise use fromSlot
      let toSlot = fromSlot; // Default to same as fromSlot
      if (defaultValues.timeTo) {
        const foundToSlot = TIME_SLOTS.find((slot) => {
          const { timeFrom } = parseTimeSlot(slot);
          return timeFrom === defaultValues.timeTo;
        });
        if (foundToSlot) {
          toSlot = foundToSlot;
        }
      }

      form.setValue("timeSlotFrom", fromSlot);
      form.setValue("timeSlotTo", toSlot);
    }
  }, [open, defaultValues, form]);

  const canGoNext = () => {
    if (currentStep === 1) {
      return formValues.curriculumId && 
             formValues.academicYear && 
             formValues.semester &&
             formValues.sectionId;
    } else if (currentStep === 2) {
      return formValues.yearLevel &&
             formValues.subjectId;
    }
    return true;
  };

  const canSubmit = () => {
    // Check if all required fields across all steps are filled
    const step1Valid = formValues.curriculumId &&
                      formValues.academicYear &&
                      formValues.semester &&
                      formValues.sectionId;
    const step2Valid = formValues.yearLevel &&
                      formValues.subjectId;
    const step3Valid = formValues.facultyId &&
                      formValues.day &&
                      formValues.timeSlotFrom &&
                      formValues.timeSlotTo;
    return step1Valid && step2Valid && step3Valid;
  };

  const handleNext = () => {
    if (canGoNext() && currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Handle form submission
  async function onSubmit(values: FormValues) {
    setSubmitStatus({ type: null, message: "" });
    setIsSubmitting(true);

    // Check if this would cause overload and we haven't confirmed yet
    if (overloadInfo && !pendingScheduleData) {
      // Store the pending data and show the overload dialog
      setPendingScheduleData(values);
      setShowOverloadDialog(true);
      setIsSubmitting(false);
      return; // Don't submit yet
    }

    try {
      // Parse the time slots to get the actual times
      const { timeFrom: startTime } = parseTimeSlot(values.timeSlotFrom);
      const { timeTo: endTime } = parseTimeSlot(values.timeSlotTo);

      // Clean up optional fields - convert empty strings to undefined
      const cleanedValues = {
        ...values,
        timeFrom: startTime,
        timeTo: endTime,
        facultyId: values.facultyId === "" ? undefined : values.facultyId,
        sectionId: values.sectionId === "" ? undefined : values.sectionId,
        roomId: values.roomId === "" ? undefined : values.roomId,
      };

      // Find the names for display
      const selectedFaculty = faculty.find(
        (f) => f.value === cleanedValues.facultyId
      );
      const selectedRoom = rooms.find((r) => r.value === cleanedValues.roomId);

      const selectedSubject = subjects.find((s) => s.value === cleanedValues.subjectId);

      // Extract only the fields we need to send
      const { 
        units, lec, lab, prep, // Exclude these - backend gets from subject
        facultyName, roomName, courseName, assignedTo, // Exclude these - backend gets from entities
        ...requiredFields 
      } = cleanedValues;

      const scheduleData: CreateScheduleRequest = {
        curriculumId: cleanedValues.curriculumId,
        academicYear: cleanedValues.academicYear,
        semester: cleanedValues.semester?.toString().toUpperCase(),
        yearLevel: cleanedValues.yearLevel,
        subjectId: cleanedValues.subjectId,
        facultyId: cleanedValues.facultyId,
        sectionId: cleanedValues.sectionId,
        roomId: cleanedValues.roomId,
        // Ensure enum fields are properly formatted
        day: cleanedValues.day?.toString().toUpperCase(),
        modality: cleanedValues.modality?.toString().toUpperCase(),
        setType: cleanedValues.setType?.toString().toUpperCase(),
        scheduleStatus: cleanedValues.scheduleStatus?.toString().toUpperCase(),
        // Time fields - backend expects LocalTime format (HH:mm)
        timeFrom: cleanedValues.timeFrom, // Already in HH:mm format from parseTimeSlot
        timeTo: cleanedValues.timeTo,     // Already in HH:mm format from parseTimeSlot
        // Time slot display fields (for display purposes only)
        timeSlotFrom: cleanedValues.timeFrom
          ? convertTo12Hour(cleanedValues.timeFrom)
          : undefined,
        timeSlotTo: cleanedValues.timeTo
          ? convertTo12Hour(cleanedValues.timeTo)
          : undefined,
        // Required field for backend validation
        assignedTo: cleanedValues.facultyId || '', // Backend expects assignedTo field
        confirmOverload: !!pendingScheduleData, // Include overload confirmation flag if this was confirmed
      };

      // Call the parent's onAdd function
      if (onAdd) {
        await onAdd(scheduleData);
      }
      setSubmitStatus({
        type: "success",
        message: "Schedule created successfully!",
      });

      // Close dialog after a short delay to show success message
      setTimeout(() => {
        onOpenChange(false);
      }, 1500);
    } catch (error: any) {
      console.error("Failed to add schedule:", error);
      
      // Extract error message from different possible error structures
      let errorMessage = "Failed to create schedule";
      
      // Check for API response error messages
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data?.data?.message) {
        errorMessage = error.response.data.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setSubmitStatus({
        type: "error",
        message: errorMessage,
      });
      
      // Don't close the dialog on error - keep it open so user can fix the issue
      // Form data is preserved so user doesn't lose their inputs
    } finally {
      setIsSubmitting(false);
    }
  }

  // Handle overload confirmation
  const handleOverloadConfirm = async () => {
    setShowOverloadDialog(false);

    if (pendingScheduleData) {
      // Re-submit the form with the pending data
      await onSubmit(pendingScheduleData);
      setPendingScheduleData(null);
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[1000px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Schedule - Step {currentStep} of 3</DialogTitle>
            <DialogDescription>
              {currentStep === 1 && "Select academic information"}
              {currentStep === 2 && "Choose course and subject"}
              {currentStep === 3 && "Configure schedule details"}
            </DialogDescription>
          </DialogHeader>
          
          {/* Main Content - Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Panel - Summary */}
            <div className="lg:col-span-1">
              <div className="bg-muted/30 rounded-lg p-4 space-y-4">
                <h4 className="font-medium text-sm text-muted-foreground">Schedule Summary</h4>
                
                {/* Academic Info */}
                {formValues.curriculumId && (
                  <div className="space-y-2">
                    <h5 className="text-xs font-medium text-muted-foreground">Academic Info</h5>
                    <div className="space-y-0.5">
                      <div className="flex justify-between items-start gap-2">
                        <span className="text-sm font-medium shrink-0">Program:</span>
                        <span className="text-sm text-muted-foreground text-right break-words">
                          {curriculums.find(c => c.value === formValues.curriculumId)?.label || ""}
                        </span>
                      </div>
                      {formValues.academicYear && (
                        <div className="flex justify-between items-center gap-2">
                          <span className="text-sm font-medium shrink-0">Year:</span>
                          <span className="text-sm text-right">{formValues.academicYear}</span>
                        </div>
                      )}
                      {formValues.semester && (
                        <div className="flex justify-between items-center gap-2">
                          <span className="text-sm font-medium shrink-0">Semester:</span>
                          <span className="text-sm text-right">
                            {semesterOptions.find(s => s.value === formValues.semester)?.label}
                          </span>
                        </div>
                      )}
                      {formValues.sectionId && (
                        <div className="flex justify-between items-center gap-2">
                          <span className="text-sm font-medium shrink-0">Section:</span>
                          <span className="text-sm text-right">
                            {sections.find(s => s.value === formValues.sectionId)?.label}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Subject (Primary) & Course (Optional) */}
                {formValues.subjectId && (
                  <div className="space-y-2">
                    <h5 className="text-xs font-medium text-muted-foreground">Subject Information</h5>
                    <div className="space-y-0.5">
                      <div className="flex justify-between items-start gap-2">
                        <span className="text-sm font-medium shrink-0">Subject:</span>
                        <span className="text-sm text-muted-foreground text-right break-words">
                          {subjects.find(s => s.value === formValues.subjectId)?.label || ""}
                        </span>
                      </div>
                      {(() => {
                        const selectedSubject = subjects.find(s => s.value === formValues.subjectId);
                        return selectedSubject?.units && (
                          <div className="flex justify-end">
                            <Badge variant="outline" className="text-xs">
                              {selectedSubject.units} units
                            </Badge>
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                )}

                {/* Schedule Details */}
                {(formValues.facultyId || formValues.day || formValues.timeSlotFrom) && (
                  <div className="space-y-2">
                    <h5 className="text-xs font-medium text-muted-foreground">Schedule Details</h5>
                    <div className="space-y-0.5">
                      {formValues.facultyId && (
                        <div className="flex justify-between items-start gap-2">
                          <span className="text-sm font-medium shrink-0">Faculty:</span>
                          <span className="text-sm text-muted-foreground text-right break-words">
                            {faculty.find(f => f.value === formValues.facultyId)?.label?.split(" (")[0] || ""}
                          </span>
                        </div>
                      )}
                      {formValues.roomId && (
                        <div className="flex justify-between items-center gap-2">
                          <span className="text-sm font-medium shrink-0">Room:</span>
                          <span className="text-sm text-right">
                            {availableRooms.length > 0 
                              ? availableRooms.find(r => r.id === formValues.roomId)?.roomNumber ||
                                availableRooms.find(r => r.id === formValues.roomId)?.roomName
                              : rooms.find(r => r.value === formValues.roomId)?.label
                            }
                          </span>
                        </div>
                      )}
                      {formValues.day && (
                        <div className="flex justify-between items-center gap-2">
                          <span className="text-sm font-medium shrink-0">Day:</span>
                          <span className="text-sm text-right">
                            {dayOfWeekOptions.find(d => d.value === formValues.day)?.label}
                          </span>
                        </div>
                      )}
                      {formValues.timeSlotFrom && formValues.timeSlotTo && (
                        <div className="flex justify-between items-center gap-2">
                          <span className="text-sm font-medium shrink-0">Time:</span>
                          <div className="text-sm text-muted-foreground text-right flex items-center gap-1 justify-end">
                            <Clock className="h-3 w-3 shrink-0" />
                            <span className="break-words">
                              {formValues.timeSlotFrom.split(" - ")[0]} - {formValues.timeSlotTo.split(" - ")[1] || formValues.timeSlotTo.split(" - ")[0]}
                            </span>
                          </div>
                        </div>
                      )}
                      {formValues.modality && (
                        <div className="flex justify-between items-center gap-2">
                          <span className="text-sm font-medium shrink-0">Mode:</span>
                          <span className="text-sm text-right">
                            {modalityOptions.find(m => m.value === formValues.modality)?.label}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Completion Status */}
                {canSubmit() && (
                  <div className="pt-2 border-t">
                    <div className="flex items-center gap-2 text-green-600">
                      <CheckCircle className="h-4 w-4" />
                      <span className="text-xs font-medium">Ready to submit</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Panel - Form */}
            <div className="lg:col-span-2">
              {/* Step Indicators */}
              <div className="flex items-center justify-center space-x-2 mb-6">
                <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
                  currentStep >= 1 ? 'bg-primary text-primary-foreground' : 'bg-gray-200 text-gray-600'
                }`}>
                  1
                </div>
                <div className={`h-0.5 w-16 ${
                  currentStep >= 2 ? 'bg-primary' : 'bg-gray-200'
                }`} />
                <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
                  currentStep >= 2 ? 'bg-primary text-primary-foreground' : 'bg-gray-200 text-gray-600'
                }`}>
                  2
                </div>
                <div className={`h-0.5 w-16 ${
                  currentStep >= 3 ? 'bg-primary' : 'bg-gray-200'
                }`} />
                <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
                  currentStep >= 3 ? 'bg-primary text-primary-foreground' : 'bg-gray-200 text-gray-600'
                }`}>
                  3
                </div>
              </div>
              
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  {/* Status Alert */}
            {submitStatus.type && (
              <div
                className={`flex items-center gap-2 p-4 rounded-md ${
                  submitStatus.type === "success"
                    ? "bg-green-50 text-green-800 border border-green-200"
                    : "bg-red-50 text-red-800 border border-red-200"
                }`}
              >
                {submitStatus.type === "success" ? (
                  <CheckCircle className="h-5 w-5" />
                ) : (
                  <AlertCircle className="h-5 w-5" />
                )}
                <span className="font-medium">{submitStatus.message}</span>
              </div>
            )}

            {/* Step 1: Academic Information */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <h3 className="text-sm font-medium">Academic Information</h3>

                {/* Curriculum - First Row */}
                <FormField
                  control={form.control}
                  name="curriculumId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Curriculum *</FormLabel>
                      <FormControl>
                        <SearchableSelect
                          options={curriculums.map((c) => ({
                            value: c.value,
                            label: c.label,
                            description: c.effectivity,
                            badge: c.programShortName,
                          }))}
                          value={field.value}
                          onValueChange={field.onChange}
                          placeholder={
                            curriculumsLoading
                              ? "Loading..."
                              : "Select curriculum"
                          }
                          disabled={curriculumsLoading}
                        />
                      </FormControl>
                      <FormDescription>
                        Optional: Filter courses by program
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Academic Year and Semester - Second Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="academicYear"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Academic Year *</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="e.g. 2024-2025" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {academicYears.map((year) => (
                              <SelectItem key={year} value={year}>
                                {year}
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
                    name="semester"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Semester *</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="e.g. First Semester" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {semesterOptions.map((option) => (
                              <SelectItem
                                key={option.value}
                                value={option.value}
                              >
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

                {/* Section Selection */}
                <FormField
                  control={form.control}
                  name="sectionId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Section *</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                        disabled={sectionsLoading || !form.watch("academicYear") || !form.watch("semester") || !form.watch("curriculumId")}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue
                              placeholder={
                                !form.watch("academicYear") || !form.watch("semester") || !form.watch("curriculumId")
                                  ? "Select curriculum, academic year, and semester first"
                                  : sectionsLoading
                                  ? "Loading sections..."
                                  : sections && sections.length === 0
                                  ? "No sections available"
                                  : "Select a section"
                              }
                            />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {sections && sections.length > 0 && (
                            sections.map((section) => (
                              <SelectItem
                                key={section.value}
                                value={section.value}
                              >
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">
                                    {section.label}
                                  </span>
                                  {section.yearLevel && (
                                    <Badge variant="outline" className="text-xs">
                                      {YearLevelLabels[section.yearLevel] || section.yearLevel}
                                    </Badge>
                                  )}
                                </div>
                              </SelectItem>
                            ))
                          )}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            {/* Step 2: Subject Selection */}
            {currentStep === 2 && (
              <div className="space-y-4">
                <h3 className="text-sm font-medium">Subject Selection</h3>

                {/* Subject Selection - Primary */}
                <FormField
                  control={form.control}
                  name="subjectId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Subject *</FormLabel>
                      <FormControl>
                        <SearchableSelect
                          options={subjects.map((s) => ({
                            value: s.value,
                            label: s.label,
                            description: `${s.units} units - ${s.code}`,
                          }))}
                          value={field.value}
                          onValueChange={field.onChange}
                          placeholder={
                            subjectsLoading
                              ? "Loading subjects..."
                              : subjects.length === 0
                              ? "Select curriculum, semester, and year level first..."
                              : "Select subject..."
                          }
                          disabled={subjectsLoading || !selectedCurriculumId || !form.watch("semester") || !form.watch("yearLevel") || subjects.length === 0}
                        />
                      </FormControl>
                      <FormDescription>
                        {selectedCurriculumId && form.watch("semester") && form.watch("yearLevel") && subjects.length > 0
                          ? `${subjects.length} subject${subjects.length > 1 ? 's' : ''} available for selected filters`
                          : "Select curriculum, semester, and year level to see available subjects"}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Year Level Selection */}
                <FormField
                  control={form.control}
                  name="yearLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Year Level</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select year level" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {Object.entries(YearLevelLabels).map(([value, label]) => (
                            <SelectItem key={value} value={value}>
                              {label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        Select the year level to filter subjects
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            {/* Step 3: Schedule Details */}
            {currentStep === 3 && (
              <div className="space-y-4">
                {/* Time Slot Preview - Show when prefilled from calendar */}
                {defaultValues?.timeFrom && defaultValues?.timeTo && (
                  <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg mb-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{form.watch("day")}</span>
                    </div>
                    <Separator orientation="vertical" className="h-4" />
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">
                        {form.watch("timeSlotFrom")} -{" "}
                        {form.watch("timeSlotTo")}
                      </span>
                    </div>
                  </div>
                )}
                
                <h3 className="text-sm font-medium">Schedule Details</h3>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="facultyId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Faculty *</FormLabel>
                        <FormControl>
                          <SearchableSelect
                            options={faculty.map((f) => ({
                              value: f.value,
                              label: f.label,
                              badge: f.accountType ? (FacultyTypeLabels[f.accountType] || f.accountType) : undefined,
                            }))}
                            value={field.value}
                            onValueChange={field.onChange}
                            placeholder={
                              facultyLoading
                                ? "Loading faculty..."
                                : "Select faculty member..."
                            }
                            disabled={facultyLoading || !!defaultValues?.facultyId}
                          />
                        </FormControl>
                        <FormMessage />
                        {/* Overload Warning Badge */}
                        {overloadInfo && field.value && (
                          <div className="mt-2 flex items-center gap-2">
                            <AlertTriangle className="h-4 w-4 text-amber-500" />
                            <Badge variant="outline" className="text-amber-600 border-amber-300 bg-amber-50">
                              This schedule will be tagged as OVERLOAD
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              ({overloadInfo.currentLoad} + {overloadInfo.additionalUnits} = {overloadInfo.currentLoad + overloadInfo.additionalUnits} units)
                            </span>
                          </div>
                        )}
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="roomId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Room
                          {roomsCheckingAvailability && (
                            <Loader2 className="ml-2 h-3 w-3 animate-spin inline" />
                          )}
                        </FormLabel>
                        <FormControl>
                          <SearchableSelect
                            options={availableRooms.length > 0 
                              ? availableRooms.map((r) => ({
                                  value: r.id,
                                  label: r.roomNumber || r.roomName,
                                  description: r.isAvailable 
                                    ? `Capacity: ${r.capacity || 'N/A'}` 
                                    : `⚠️ Occupied by ${r.conflict?.sectionName} - ${r.conflict?.facultyName}`,
                                  disabled: !r.isAvailable,
                                  badge: !r.isAvailable ? "Occupied" : undefined,
                                }))
                              : rooms.map((r) => ({
                                  value: r.value,
                                  label: r.label,
                                  description: r.capacity ? `Capacity: ${r.capacity}` : undefined,
                                }))}
                            value={field.value}
                            onValueChange={field.onChange}
                            placeholder={
                              roomsLoading
                                ? "Loading rooms..."
                                : roomsCheckingAvailability
                                ? "Checking availability..."
                                : "Select room (optional)"
                            }
                            disabled={
                              roomsLoading ||
                              roomsCheckingAvailability ||
                              !!defaultValues?.roomId
                            }
                            onOpen={checkRoomAvailability}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="day"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Day *</FormLabel>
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

                  <FormField
                    control={form.control}
                    name="setType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Set *</FormLabel>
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

                  <FormField
                    control={form.control}
                    name="modality"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Modality *</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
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
                </div>

                {/* Time Selection */}
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="timeSlotFrom"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Time From *</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                          disabled={!!defaultValues?.timeFrom}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select start time" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="max-h-[200px] overflow-auto">
                            {TIME_SLOTS.map((slot) => (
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

                  <FormField
                    control={form.control}
                    name="timeSlotTo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Time To *</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                          disabled={!!defaultValues?.timeTo}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select end time" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="max-h-[200px] overflow-auto">
                            {TIME_SLOTS.map((slot) => (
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
                </div>
              </div>
            )}
                </form>
              </Form>
            </div>
          </div>
        
          <DialogFooter className="flex justify-between">
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            {currentStep > 1 && (
              <Button
                type="button"
                variant="outline"
                onClick={handlePrevious}
              >
                Previous
              </Button>
            )}
          </div>
          
          <div className="flex gap-2">
            {currentStep < 3 ? (
              <Button
                type="button"
                onClick={handleNext}
                disabled={!canGoNext()}
              >
                Next
              </Button>
            ) : (
              <Button
                type="button"
                onClick={form.handleSubmit(onSubmit)}
                disabled={isSubmitting || !canSubmit()}
              >
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isSubmitting ? "Adding Schedule..." : "Add Schedule"}
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    {/* No Sections Dialog */}
      <Dialog open={showNoSectionsDialog} onOpenChange={setShowNoSectionsDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
              No Sections Found
            </DialogTitle>
            <DialogDescription className="pt-2">
              No sections are available for the selected criteria. A section is required to create a schedule.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="rounded-lg bg-muted p-4">
              <p className="text-sm text-muted-foreground mb-2">Selected criteria:</p>
              <ul className="text-sm space-y-1">
                <li><strong>Academic Year:</strong> {form.watch("academicYear") || "Not selected"}</li>
                <li><strong>Semester:</strong> {semesterOptions.find(s => s.value === form.watch("semester"))?.label || "Not selected"}</li>
                <li><strong>Curriculum:</strong> {curriculums.find(c => c.value === form.watch("curriculumId"))?.label || "Not selected"}</li>
              </ul>
            </div>
            
            <p className="text-sm text-muted-foreground">
              Please contact your administrator to create sections for this curriculum and academic period, or select different criteria.
            </p>
          </div>

          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setShowNoSectionsDialog(false)}
            >
              OK
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Overload Confirmation Dialog */}
      <OverloadConfirmationDialog
        open={showOverloadDialog}
        onOpenChange={setShowOverloadDialog}
        onConfirm={handleOverloadConfirm}
        facultyName={overloadInfo?.facultyName}
        currentLoad={overloadInfo?.currentLoad}
        maxLoad={overloadInfo?.maxLoad}
        additionalUnits={overloadInfo?.additionalUnits}
      />
    </>
  );
}