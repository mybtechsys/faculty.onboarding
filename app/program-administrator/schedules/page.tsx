"use client";

import { useState, useMemo, useCallback, useRef, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  TableIcon,
  CalendarDays,
  BookOpen,
  Edit,
  Forward,
  Trash2,
  X,
  Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Combobox, type ComboboxOption } from "@/components/ui/combobox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "sonner";
import { useDebounce } from "@/hooks/use-debounce";
import { semesterOptions } from "@/components/mappers/enum-mappers";
import { useProgramAdminCurriculums } from "../hooks/use-program-admin-options";
import { useActiveEffectivityYears } from "@/app/dashboard/settings/effectivity-years/hooks/use-effectivity-years";
import { PaginationParams } from "@/lib/types/pagination";
import {
  useProgramAdminSchedulesPaginated,
  useCreateProgramAdminSchedule,
  useUpdateProgramAdminSchedule,
  useDeleteProgramAdminSchedule,
  useToggleProgramAdminScheduleStatus,
} from "./hooks/use-program-admin-schedules";
import { ScheduleTable } from "@/app/dashboard/schedule/components/schedule-table";
import { ScheduleTableGrid } from "@/app/dashboard/schedule/components/schedule-table-grid";
import { DeleteScheduleDialog } from "@/app/dashboard/schedule/components/delete-schedule-dialog";
import { ScheduleDetailsDialog } from "@/app/dashboard/schedule/components/schedule-details-dialog";
import { ProgramAdminAddScheduleDialog } from "./components/program-admin-add-schedule-dialog";
import { ProgramAdminEditScheduleDialog } from "./components/program-admin-edit-schedule-dialog";
import { ProgramAdminDuplicateDialog } from "./components/program-admin-duplicate-dialog";
import { ForwardSubjectDialog } from "./components/forward-subject-dialog";
import { ViewForwardDialog } from "./components/view-forward-dialog";
import type { ScheduleData } from "@/app/dashboard/schedule/data/schema";
import { useProgramAdminSubjects } from "./hooks/use-program-admin-subjects";
import { Badge } from "@/components/ui/badge";
import api from "@/lib/api";
import { ExportMenu } from "@/app/dashboard/schedule/components/export-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export default function ProgramAdministratorSchedulesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isForwardDialogOpen, setIsForwardDialogOpen] = useState(false);
  const [isViewForwardDialogOpen, setIsViewForwardDialogOpen] = useState(false);
  const [selectedSubjectForForward, setSelectedSubjectForForward] =
    useState<any>(null);
  const [forwardedSubjects, setForwardedSubjects] = useState<Map<string, any>>(
    new Map()
  );
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDuplicateDialogOpen, setIsDuplicateDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<ScheduleData | null>(
    null
  );
  const [scheduleToDelete, setScheduleToDelete] = useState<ScheduleData | null>(
    null
  );
  const [viewMode, setViewMode] = useState<"table" | "grid">("grid");
  const [quickAddData, setQuickAddData] = useState<{
    day?: string;
    timeFrom?: string;
    timeTo?: string;
    subjectId?: string;
    subjectCode?: string;
    subjectName?: string;
    units?: number;
    lec?: number;
    lab?: number;
    prep?: number;
    yearLevel?: string;
  }>({});
  const scheduleGridRef = useRef<HTMLDivElement>(null);

  // Initialize filter states from URL params
  const [selectedCurriculum, setSelectedCurriculum] = useState<string>(
    searchParams.get("curriculum") || "all"
  );
  const [selectedAcademicYear, setSelectedAcademicYear] = useState<string>(
    searchParams.get("academicYear") || ""
  );
  // Determine default semester based on current month
  const getDefaultSemester = () => {
    const currentMonth = new Date().getMonth() + 1; // 1-12
    // Typically: Aug-Dec (8-12) = First Sem, Jan-July (1-7) = Second Sem
    // Adjust based on your academic calendar
    return currentMonth >= 8 ? "FIRST_SEMESTER" : "SECOND_SEMESTER";
  };

  const [selectedSemester, setSelectedSemester] = useState<string>(
    searchParams.get("semester") || getDefaultSemester()
  );
  const [selectedYearLevel, setSelectedYearLevel] = useState<string>(
    searchParams.get("yearLevel") || ""
  );
  const [availableSections, setAvailableSections] = useState<any[]>([]);
  const [isCheckingSections, setIsCheckingSections] = useState<boolean>(false);
  const [selectedSection, setSelectedSection] = useState<string>(
    searchParams.get("section") || ""
  );

  // Update URL when filters change with debounce
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      const params = new URLSearchParams();

      if (selectedCurriculum !== "all") {
        params.set("curriculum", selectedCurriculum);
      }
      params.set("academicYear", selectedAcademicYear);
      params.set("semester", selectedSemester);
      if (selectedYearLevel) {
        params.set("yearLevel", selectedYearLevel);
      }
      if (selectedSection) {
        params.set("section", selectedSection);
      }

      const newUrl = `${window.location.pathname}?${params.toString()}`;
      router.push(newUrl, { scroll: false });

      // Reset page to 0 when filters change
      setPaginationParams((prev) => ({ ...prev, page: 0 }));
    }, 300); // Debounce for 300ms

    return () => clearTimeout(timeoutId);
  }, [
    selectedCurriculum,
    selectedAcademicYear,
    selectedSemester,
    selectedYearLevel,
    selectedSection,
    router,
  ]);

  // Fetch curriculums
  const { data: curriculumList = [], isLoading: isLoadingCurriculum } =
    useProgramAdminCurriculums(true);

  // Fetch effectivity years
  const { data: effectivityYears = [], isLoading: isLoadingYears } =
    useActiveEffectivityYears();

  // Set default academic year to current year when effectivity years are loaded
  useEffect(() => {
    if (!selectedAcademicYear && effectivityYears.length > 0) {
      const currentYear = effectivityYears.find((year) => year.isCurrent);
      if (currentYear) {
        setSelectedAcademicYear(currentYear.yearRange);
      } else {
        // Fallback to first year if no current year is set
        setSelectedAcademicYear(effectivityYears[0].yearRange);
      }
    }
  }, [effectivityYears, selectedAcademicYear]);

  // Check for available sections when filters change with debounce
  useEffect(() => {
    // Skip if filters are not complete
    if (
      !selectedCurriculum ||
      selectedCurriculum === "all" ||
      !selectedAcademicYear ||
      !selectedSemester ||
      !selectedYearLevel
    ) {
      setAvailableSections([]);
      // Only clear section if no URL parameter exists
      if (!searchParams.get("section")) {
        setSelectedSection("");
      }
      return;
    }

    const timeoutId = setTimeout(() => {
      const checkSections = async () => {
        setIsCheckingSections(true);
        try {
          const params = new URLSearchParams();
          params.append("curriculumId", selectedCurriculum);
          params.append("status", "ACTIVE");
          params.append("size", "100");
          params.append("academicYear", selectedAcademicYear);
          params.append("semester", selectedSemester);
          params.append("yearLevel", selectedYearLevel);

          const response = await api.get(
            `/program-administrator/sections?${params.toString()}`
          );
          const data = response.data?.data || response.data;
          const sections = Array.isArray(data.content) ? data.content : data;
          setAvailableSections(sections);

          // Preserve section from URL if it exists in available sections
          const urlSection = searchParams.get("section");
          if (urlSection && sections.some((s) => s.id === urlSection)) {
            // Keep the URL section if it's valid
            setSelectedSection(urlSection);
          } else if (
            selectedSection &&
            !sections.some((s) => s.id === selectedSection)
          ) {
            // Clear selected section only if it's not in available sections
            setSelectedSection("");
          }
        } catch (error) {
          console.error("Failed to check sections:", error);
          setAvailableSections([]);
          // Only clear if current selection is invalid
          if (selectedSection) {
            setSelectedSection("");
          }
        } finally {
          setIsCheckingSections(false);
        }
      };

      checkSections();
    }, 500); // Wait 500ms before checking sections

    return () => clearTimeout(timeoutId);
  }, [
    selectedCurriculum,
    selectedAcademicYear,
    selectedSemester,
    selectedYearLevel,
  ]);

  // Process curriculum options
  const curriculumOptions = useMemo(() => {
    if (!curriculumList || !Array.isArray(curriculumList)) {
      return [];
    }

    return curriculumList
      .map((curriculum) => {
        const programName =
          curriculum.programName || curriculum.program?.name || curriculum.name;
        const effectivity = curriculum.effectivity;

        return {
          value: curriculum.id,
          label: `${programName} - ${effectivity}`,
        };
      })
      .filter(Boolean)
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [curriculumList]);

  // Prepare academic year options for Combobox
  const academicYearOptions: ComboboxOption[] = useMemo(() => {
    // If we have effectivity years from API, use them
    if (effectivityYears && effectivityYears.length > 0) {
      return effectivityYears.map((year) => ({
        value: year.yearRange,
        label: year.yearRange,
        description: year.description,
        isCurrent: year.isCurrent,
      }));
    }

    // Fallback to generated options if API is not available
    const currentYear = new Date().getFullYear();
    return [
      {
        value: `${currentYear - 1}-${currentYear}`,
        label: `${currentYear - 1}-${currentYear}`,
      },
      {
        value: `${currentYear}-${currentYear + 1}`,
        label: `${currentYear}-${currentYear + 1}`,
      },
      {
        value: `${currentYear + 1}-${currentYear + 2}`,
        label: `${currentYear + 1}-${currentYear + 2}`,
      },
    ];
  }, [effectivityYears]);

  // Pagination state
  const [paginationParams, setPaginationParams] = useState<PaginationParams>({
    page: 0,
    size: 100,
    sortBy: "createdAt",
    sortDirection: "DESC",
  });

  const [filters, setFilters] = useState<Record<string, string[]>>({});
  const [searchQuery, setSearchQuery] = useState<string>("");
  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  // Query params - backend automatically filters by current user
  const queryParams = useMemo(() => {
    const params = {
      ...paginationParams,
      filters: {
        ...filters,
        ...(debouncedSearchQuery && { search: debouncedSearchQuery }),
        ...(selectedCurriculum !== "all" && {
          curriculumId: selectedCurriculum,
        }),
        ...(selectedAcademicYear && { academicYear: selectedAcademicYear }),
        ...(selectedSemester && { semester: selectedSemester }),
        ...(selectedYearLevel && { yearLevel: selectedYearLevel }),
        ...(selectedSection && { sectionId: selectedSection }), // Add section filter
      },
    };

    return params;
  }, [
    paginationParams,
    filters,
    debouncedSearchQuery,
    selectedCurriculum,
    selectedAcademicYear,
    selectedSemester,
    selectedYearLevel,
    selectedSection,
  ]);

  // React Query hooks - using program-administrator specific endpoints
  const {
    data: paginatedData,
    isLoading,
    refetch,
  } = useProgramAdminSchedulesPaginated(queryParams);
  const createScheduleMutation = useCreateProgramAdminSchedule();
  const updateScheduleMutation = useUpdateProgramAdminSchedule();
  const deleteScheduleMutation = useDeleteProgramAdminSchedule();
  const toggleStatusMutation = useToggleProgramAdminScheduleStatus();

  // Handlers
  const handlePageChange = useCallback((page: number) => {
    setPaginationParams((prev) => ({ ...prev, page }));
  }, []);

  const handlePageSizeChange = useCallback((size: number) => {
    setPaginationParams((prev) => ({ ...prev, page: 0, size }));
  }, []);

  const handleSortChange = useCallback(
    (sortBy: string, sortDirection: "ASC" | "DESC") => {
      setPaginationParams((prev) => ({ ...prev, sortBy, sortDirection }));
    },
    []
  );

  const handleFilterChange = useCallback(
    (newFilters: Record<string, string[]>) => {
      setFilters(newFilters);
      setPaginationParams((prev) => ({ ...prev, page: 0 }));
    },
    []
  );

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
    setPaginationParams((prev) => ({ ...prev, page: 0 }));
  }, []);

  const handleAddSchedule = async (schedule: any) => {
    try {
      const result = await createScheduleMutation.mutateAsync(schedule);
      setIsAddDialogOpen(false);
      toast.success("Schedule created successfully");

      // Invalidate all relevant queries to refresh the data
      await queryClient.invalidateQueries({ queryKey: ["program-admin-schedules"] });
      await queryClient.invalidateQueries({ queryKey: ["paginated", "program-admin-schedules"] });
      await queryClient.invalidateQueries({ queryKey: ["program-admin-subjects"] });
      await queryClient.invalidateQueries({ queryKey: ["forwarded-subjects"] });
      // CRITICAL: Invalidate faculty data to refresh load units after adding schedule
      await queryClient.invalidateQueries({ queryKey: ["program-admin-faculty"] });

      // Force refetch to ensure immediate UI update
      // await refetch();
    } catch (error: any) {
      // Re-throw the error so the dialog can catch and display it
      throw error;
    }
  };

  const handleEditSchedule = async (updatedSchedule: ScheduleData) => {
    try {
      await updateScheduleMutation.mutateAsync({
        id: updatedSchedule.id,
        data: updatedSchedule,
      });
      setIsEditDialogOpen(false);
      setSelectedSchedule(null);
      toast.success("Schedule updated successfully");

      // Invalidate all relevant queries to refresh the data
      await queryClient.invalidateQueries({
        queryKey: ["program-admin-schedules"],
      });
      await queryClient.invalidateQueries({
        queryKey: ["paginated", "program-admin-schedules"],
      });
      await queryClient.invalidateQueries({
        queryKey: ["program-admin-subjects"],
      });
      await queryClient.invalidateQueries({ queryKey: ["forwarded-subjects"] });

      // Force refetch to ensure immediate UI update
      await refetch();
    } catch (error: any) {
      toast.error(error.message || "Failed to update schedule");
    }
  };

  const handleToggleStatus = (id: string) => {
    toggleStatusMutation.mutate(id);
  };

  const handleEdit = (schedule: ScheduleData) => {
    setSelectedSchedule(schedule);
    setIsEditDialogOpen(true);
  };

  const handleDelete = (scheduleOrId: ScheduleData | string) => {
    if (typeof scheduleOrId === "string") {
      const schedule = paginatedData?.content?.find(
        (s: ScheduleData) => s.id === scheduleOrId
      );
      if (schedule) {
        setScheduleToDelete(schedule);
        setIsDeleteDialogOpen(true);
      }
    } else {
      setScheduleToDelete(scheduleOrId);
      setIsDeleteDialogOpen(true);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!scheduleToDelete) return;

    try {
      await deleteScheduleMutation.mutateAsync(scheduleToDelete.id);
      toast.success("Schedule deleted successfully!");
      setIsDeleteDialogOpen(false);
      setScheduleToDelete(null);
      setIsViewDialogOpen(false);
      setIsEditDialogOpen(false);
      setSelectedSchedule(null);
    } catch (error: any) {
      toast.error(error.message || "Failed to delete schedule");
    }
  };

  const handleScheduleClick = (schedule: ScheduleData) => {
    setSelectedSchedule(schedule);
    setIsViewDialogOpen(true);
  };

  const handleViewSchedule = (schedule: ScheduleData) => {
    setSelectedSchedule(schedule);
    setIsViewDialogOpen(true);
  };

  const handleDuplicateSchedule = (schedule: ScheduleData) => {
    setSelectedSchedule(schedule);
    setIsDuplicateDialogOpen(true);
  };

  const handleDuplicateConfirm = async (newSchedule: any) => {
    try {
      await createScheduleMutation.mutateAsync(newSchedule);
      toast.success("Schedule duplicated successfully");
      setIsDuplicateDialogOpen(false);
      setSelectedSchedule(null);
    } catch (error: any) {
      toast.error(
        error?.response?.data?.data?.error ||
          error?.response?.data?.error ||
          error?.message ||
          "Failed to duplicate schedule"
      );
      throw error; // Re-throw for dialog to handle
    }
  };

  const handleCellClick = (day: string, timeFrom: string, timeTo: string) => {
    // Get the selected section info
    const section = availableSections.find((s) => s.id === selectedSection);

    // Get list of unscheduled subjects (exclude both scheduled and forwarded subjects)
    const unscheduledSubjects = subjects.filter(
      (subject: any) =>
        !scheduledSubjects.has(subject.id) && !forwardedSubjects.has(subject.id)
    );

    // Pre-populate with time slot data and unscheduled subjects list
    setQuickAddData({
      day,
      timeFrom,
      timeTo,
      curriculumId: selectedCurriculum,
      academicYear: selectedAcademicYear,
      semester: selectedSemester,
      yearLevel: selectedYearLevel, // Add year level
      sectionId: selectedSection,
      sectionName: section?.name || "",
      // Pass unscheduled subjects for selection
      availableSubjects: unscheduledSubjects,
    });
    setIsAddDialogOpen(true);
  };

  const handleForwardSubject = (subject: any, isForwarded: boolean) => {
    const currentSection = availableSections.find(
      (s) => s.id === selectedSection
    );
    setSelectedSubjectForForward({
      ...subject,
      sectionId: selectedSection,
      sectionName: currentSection?.name,
      currentInstituteId:
        currentSection?.instituteId || currentSection?.institute?.id,
    });

    if (isForwarded) {
      // Show view dialog for already forwarded subjects
      setIsViewForwardDialogOpen(true);
    } else {
      // Show forward dialog for new forwards
      setIsForwardDialogOpen(true);
    }
  };

  const handleCancelForward = async (
    forwardId: string,
    subjectCode: string
  ) => {
    try {
      await api.delete(`/forwarded-subjects/${forwardId}`);
      toast.success(`Cancelled forward for ${subjectCode}`);

      // Refresh the forwarded subjects list
      if (selectedSection) {
        checkForwardedSubjects(selectedSection);
      }
    } catch (error: any) {
      console.error("Failed to cancel forward:", error);
      toast.error(
        error.response?.data?.message || "Failed to cancel forwarded subject"
      );
    }
  };

  const checkForwardedSubjects = async (sectionId: string) => {
    try {
      const response = await api.get(
        `/forwarded-subjects/check?sectionId=${sectionId}`
      );
      const forwardedData = response.data?.data || [];
      const forwardedMap = new Map(
        forwardedData.map((f: any) => [f.subjectId, f])
      );
      setForwardedSubjects(forwardedMap);
    } catch (error) {
      console.error("Failed to check forwarded subjects:", error);
    }
  };

  // Check forwarded subjects when section changes
  useEffect(() => {
    if (selectedSection) {
      checkForwardedSubjects(selectedSection);
    } else {
      setForwardedSubjects(new Map());
    }
  }, [selectedSection]);

  const handleAddScheduleFromSubject = (
    subject: any,
    isEdit: boolean = false
  ) => {
    // Find the selected section to get its name
    const section = availableSections.find((s) => s.id === selectedSection);

    if (isEdit && selectedSection) {
      // Find the existing schedule for this subject and section
      const existingSchedule = schedules.find((schedule: ScheduleData) => {
        // Check both nested and flat structure
        const scheduleSubjectId = schedule.subject?.id || schedule.subjectId;
        const scheduleSectionId = schedule.section?.id || schedule.sectionId;

        return (
          scheduleSubjectId === subject.id &&
          scheduleSectionId === selectedSection
        );
      });

      if (existingSchedule) {
        // Open edit dialog with existing schedule
        setSelectedSchedule(existingSchedule);
        setIsEditDialogOpen(true);
        return;
      }
    }

    // Pre-populate the quick add data with subject information (for new schedules)
    const quickData = {
      subjectId: subject.id,
      subjectCode: subject.code,
      subjectName: subject.name,
      units: subject.units,
      lec: subject.lec,
      lab: subject.lab,
      prep: subject.prep,
      yearLevel: subject.yearLevel,
      semester: selectedSemester, // Add semester from selected filter
      curriculumId: subject.curriculumId || selectedCurriculum, // Include curriculum ID from subject or selected
      sectionId: selectedSection, // Include the selected section ID
      sectionName: section?.name || "", // Include the section name for display
    };

    setQuickAddData(quickData);
    setIsAddDialogOpen(true);
  };

  const schedules = paginatedData?.content || [];

  // Track which subjects have schedules - using useMemo to avoid infinite loops
  const scheduledSubjects = useMemo(() => {
    if (!selectedSection || schedules.length === 0) {
      return new Set<string>();
    }

    const scheduledIds = new Set<string>();
    schedules.forEach((schedule) => {
      // Check both nested and flat structure for section
      const scheduleSectionId = schedule.section?.id || schedule.sectionId;

      // Only add if this schedule is for the selected section
      if (scheduleSectionId === selectedSection) {
        const subjectId = schedule.subject?.id || schedule.subjectId;
        if (subjectId) {
          scheduledIds.add(subjectId);
        }
      }
    });

    return scheduledIds;
  }, [schedules, selectedSection]);

  // Track which scheduled subjects are forwarded schedules
  const forwardedScheduledSubjects = useMemo(() => {
    if (!selectedSection || schedules.length === 0) {
      return new Set<string>();
    }

    const forwardedScheduledIds = new Set<string>();

    // Check each schedule to see if it's a forwarded schedule
    schedules.forEach((schedule) => {
      // Check both nested and flat structure for section
      const scheduleSectionId = schedule.section?.id || schedule.sectionId;
      const subjectId = schedule.subject?.id || schedule.subjectId;

      if (scheduleSectionId === selectedSection && subjectId) {
        // Check if this subject has a SCHEDULED forwarded subject entry
        const forwardedSubject = forwardedSubjects.get(subjectId);

        // A schedule is considered forwarded if:
        // 1. There's a forwarded subject with SCHEDULED status for this subject
        // 2. OR it has FORWARDED status in scheduleStatus
        const isForwardedSchedule =
          (forwardedSubject && forwardedSubject.status === "SCHEDULED") ||
          schedule.scheduleStatus === "FORWARDED";

        if (isForwardedSchedule) {
          forwardedScheduledIds.add(subjectId);
        }
      }
    });

    return forwardedScheduledIds;
  }, [schedules, selectedSection, forwardedSubjects]);

  // Check if all filters are selected
  const allFiltersSelected =
    selectedCurriculum !== "all" &&
    selectedAcademicYear &&
    selectedSemester &&
    selectedYearLevel;

  // Fetch subjects based on filters
  const { data: subjects = [], isLoading: isLoadingSubjects } =
    useProgramAdminSubjects({
      curriculumId:
        selectedCurriculum !== "all" ? selectedCurriculum : undefined,
      yearLevel: selectedYearLevel || undefined,
      semester: selectedSemester,
    });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Schedules</h1>
          <p className="text-muted-foreground">
            View and manage schedules you have created
          </p>
        </div>
      </div>

      {/* Filter Section */}
      <Card>
        <CardHeader>
          <CardTitle>Filter Schedules</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="curriculum">Curriculum</Label>
              <Select
                value={selectedCurriculum}
                onValueChange={setSelectedCurriculum}
                disabled={isLoadingCurriculum}
              >
                <SelectTrigger id="curriculum">
                  <SelectValue
                    placeholder={
                      isLoadingCurriculum
                        ? "Loading curricula..."
                        : "Select curriculum"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Curricula</SelectItem>
                  {curriculumOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="academicYear">Academic Year</Label>
              <Combobox
                options={academicYearOptions}
                value={selectedAcademicYear}
                onValueChange={setSelectedAcademicYear}
                placeholder={
                  isLoadingYears ? "Loading..." : "Select academic year"
                }
                searchPlaceholder="Search years..."
                emptyText="No academic year found"
                className="w-full"
                disabled={isLoadingYears}
                renderOption={(option) => (
                  <div className="flex items-center justify-between w-full">
                    <span>{option.label}</span>
                    {option.isCurrent && (
                      <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                        Current
                      </span>
                    )}
                  </div>
                )}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="semester">Semester</Label>
              <Select
                value={selectedSemester}
                onValueChange={setSelectedSemester}
              >
                <SelectTrigger id="semester">
                  <SelectValue placeholder="Select semester" />
                </SelectTrigger>
                <SelectContent>
                  {semesterOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="yearLevel">Year Level</Label>
              <Select
                value={selectedYearLevel}
                onValueChange={setSelectedYearLevel}
              >
                <SelectTrigger id="yearLevel">
                  <SelectValue placeholder="Select year level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="FIRST_YEAR">First Year</SelectItem>
                  <SelectItem value="SECOND_YEAR">Second Year</SelectItem>
                  <SelectItem value="THIRD_YEAR">Third Year</SelectItem>
                  <SelectItem value="FOURTH_YEAR">Fourth Year</SelectItem>
                  <SelectItem value="FIFTH_YEAR">Fifth Year</SelectItem>
                  <SelectItem value="GRADE_11">Grade 11</SelectItem>
                  <SelectItem value="GRADE_12">Grade 12</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Section Selection Card - Show after filters are selected */}
      {selectedCurriculum !== "all" &&
        selectedAcademicYear &&
        selectedSemester &&
        selectedYearLevel && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  <CardTitle>Section Selection</CardTitle>
                </div>
                {selectedSection && (
                  <Badge variant="secondary" className="text-sm">
                    Selected:{" "}
                    {
                      availableSections.find((s) => s.id === selectedSection)
                        ?.name
                    }
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {availableSections.length === 0 &&
                !isCheckingSections &&
                selectedCurriculum &&
                selectedCurriculum !== "all" &&
                selectedYearLevel && (
                  <div className="mb-4 p-4 rounded-lg border border-destructive/50 bg-destructive/10">
                    <p className="text-sm text-destructive font-medium">
                      ⚠️ No sections available for the selected filters
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      You need to create sections for this combination of
                      curriculum, academic year, semester, and year level before
                      you can add schedules.
                    </p>
                  </div>
                )}
              {availableSections.length > 0 && !isCheckingSections && (
                <div className="mb-4 p-4 rounded-lg border-2 border-green-500/30 bg-green-50/50 dark:bg-green-900/10">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-green-500 text-white">
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      </div>
                      <p className="text-sm font-medium text-green-700 dark:text-green-400">
                        {availableSections.length}{" "}
                        {availableSections.length === 1
                          ? "Section"
                          : "Sections"}{" "}
                        Found - Select one to add schedules:
                      </p>
                    </div>
                    <RadioGroup
                      value={selectedSection}
                      onValueChange={setSelectedSection}
                    >
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-2">
                        {availableSections.map((section) => (
                          <div key={section.id}>
                            <input
                              type="radio"
                              id={section.id}
                              name="section"
                              value={section.id}
                              checked={selectedSection === section.id}
                              onChange={(e) =>
                                setSelectedSection(e.target.value)
                              }
                              className="peer sr-only"
                            />
                            <Label
                              htmlFor={section.id}
                              className="flex items-center justify-center rounded-md border-2 border-muted bg-white px-3 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground peer-checked:border-primary peer-checked:bg-primary/10 peer-checked:text-primary cursor-pointer transition-all"
                            >
                              {section.name}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </RadioGroup>
                    {!selectedSection && (
                      <p className="text-xs text-muted-foreground">
                        Please select a section to continue.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

      {/* Subjects Table - Show when filters are selected */}
      {selectedCurriculum !== "all" &&
        selectedAcademicYear &&
        selectedSemester &&
        selectedYearLevel && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  <CardTitle>Available Subjects</CardTitle>
                </div>
                {selectedSection ? (
                  <Badge variant="secondary">
                    Section:{" "}
                    {
                      availableSections.find((s) => s.id === selectedSection)
                        ?.name
                    }
                  </Badge>
                ) : availableSections.length === 0 ? (
                  <Badge variant="destructive">No sections available</Badge>
                ) : (
                  <Badge variant="outline">Select a section above</Badge>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {/* Warning when no sections are available */}
              {availableSections.length === 0 && !isCheckingSections && (
                <div className="mb-4 p-4 rounded-lg border-2 border-amber-500/50 bg-amber-50/50 dark:bg-amber-900/10">
                  <div className="flex items-start gap-2">
                    <span className="text-amber-600 dark:text-amber-500 mt-0.5">
                      ⚠️
                    </span>
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-amber-700 dark:text-amber-400">
                        No sections available - Schedules cannot be added yet
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Showing subjects for reference only. You need to create
                        sections for {selectedYearLevel?.replace(/_/g, " ")},{" "}
                        {selectedSemester?.replace(/_/g, " ")} before you can
                        add schedules.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {isLoadingSubjects ? (
                <div className="text-center py-8 text-muted-foreground">
                  Loading subjects...
                </div>
              ) : subjects.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No subjects found for the selected filters.
                </div>
              ) : (
                <>
                  {/* Display filtered Year Level and Semester */}
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-3 text-sm">
                      <span className="text-muted-foreground">
                        Showing subjects for:
                      </span>
                      <Badge variant="outline" className="font-medium">
                        {selectedYearLevel?.replace(/_/g, " ")}
                      </Badge>
                      <Badge variant="secondary" className="font-medium">
                        {selectedSemester?.replace(/_/g, " ")}
                      </Badge>
                    </div>

                    {/* Progress indicator */}
                    {selectedSection && (
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">
                          Schedule Progress:
                        </span>
                        <Badge
                          variant={
                            scheduledSubjects.size === subjects.length
                              ? "default"
                              : "outline"
                          }
                          className="font-medium"
                        >
                          {scheduledSubjects.size} / {subjects.length} subjects
                          scheduled
                        </Badge>
                        {scheduledSubjects.size === subjects.length ? (
                          <Badge variant="default" className="bg-green-600">
                            ✓ Complete
                          </Badge>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            (All subjects must be scheduled)
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Warning when not all subjects are scheduled */}
                  {selectedSection &&
                    scheduledSubjects.size > 0 &&
                    scheduledSubjects.size < subjects.length && (
                      <div className="mb-4 p-4 rounded-lg border border-amber-500/50 bg-amber-50 dark:bg-amber-900/10">
                        <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
                          ⚠️ Incomplete Schedule Setup
                        </p>
                        <p className="text-xs text-amber-700 dark:text-amber-300 mt-1">
                          You must schedule all {subjects.length} subjects
                          before the section schedule can be finalized.
                          {subjects.length - scheduledSubjects.size} subject(s)
                          still need to be scheduled.
                        </p>
                      </div>
                    )}

                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-[50px]"></TableHead>
                          <TableHead>Code</TableHead>
                          <TableHead>Subject Name</TableHead>
                          <TableHead className="text-center">Units</TableHead>
                          <TableHead className="text-center">Lec</TableHead>
                          <TableHead className="text-center">Lab</TableHead>
                          <TableHead className="text-center">Prep</TableHead>
                          <TableHead className="text-right">Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {subjects.map((subject: any) => {
                          const hasSchedule = scheduledSubjects.has(subject.id);
                          const forwardedSubject = forwardedSubjects.get(
                            subject.id
                          );
                          // A subject is forwarded if it's in the forwardedSubjects map OR if it's a forwarded schedule
                          const isForwarded = !!forwardedSubject || (hasSchedule && forwardedScheduledSubjects.has(subject.id));
                          return (
                            <TableRow
                              key={subject.id}
                              className={
                                hasSchedule
                                  ? "bg-green-50 dark:bg-green-900/10"
                                  : isForwarded
                                  ? "bg-blue-50 dark:bg-blue-900/10"
                                  : ""
                              }
                            >
                              <TableCell className="text-center">
                                {hasSchedule ? (
                                  forwardedScheduledSubjects.has(subject.id) ? (
                                    <Badge
                                      variant="default"
                                      className="px-1.5 py-0.5 bg-purple-600 text-white mx-auto"
                                      title="Forwarded Schedule"
                                    >
                                      FWD
                                    </Badge>
                                  ) : (
                                    <Badge
                                      variant="default"
                                      className="h-5 w-5 p-0 flex items-center justify-center bg-green-600 mx-auto"
                                      title="Scheduled"
                                    >
                                      ✓
                                    </Badge>
                                  )
                                ) : isForwarded ? (
                                  <Badge
                                    variant="secondary"
                                    className="h-5 w-5 p-0 flex items-center justify-center bg-blue-600 mx-auto"
                                    title="Forwarded"
                                  >
                                    <Forward className="h-3 w-3" />
                                  </Badge>
                                ) : (
                                  <div className="h-5 w-5" />
                                )}
                              </TableCell>
                              <TableCell className="font-mono">
                                {subject.code}
                              </TableCell>
                              <TableCell>{subject.name}</TableCell>
                              <TableCell className="text-center font-medium">
                                {subject.units || 0}
                              </TableCell>
                              <TableCell className="text-center">
                                {subject.lec || 0}
                              </TableCell>
                              <TableCell className="text-center">
                                {subject.lab || 0}
                              </TableCell>
                              <TableCell className="text-center">
                                {subject.prep || 0}
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex items-center justify-end gap-2">
                                  {/* For forwarded subjects (both scheduled and unscheduled) */}
                                  {selectedSection &&
                                    isForwarded && (
                                      <>
                                        <Button
                                          size="sm"
                                          variant="outline"
                                          onClick={() =>
                                            handleForwardSubject(subject, true)
                                          }
                                          disabled={
                                            !selectedSection ||
                                            isCheckingSections
                                          }
                                          title={`View forwarding details for ${subject.code}`}
                                        >
                                          <Forward className="h-4 w-4 mr-1" />
                                          View
                                        </Button>
                                        {/* Only show Cancel if it's still pending */}
                                        {forwardedSubject?.status ===
                                          "PENDING" && (
                                          <Button
                                            size="sm"
                                            variant="destructive"
                                            onClick={() =>
                                              handleCancelForward(
                                                forwardedSubject.id,
                                                subject.code
                                              )
                                            }
                                            disabled={
                                              !selectedSection ||
                                              isCheckingSections
                                            }
                                            title={`Cancel forwarded subject ${subject.code}`}
                                          >
                                            <X className="h-4 w-4 mr-1" />
                                            Cancel
                                          </Button>
                                        )}
                                      </>
                                    )}
                                  {selectedSection &&
                                    !hasSchedule &&
                                    !isForwarded && (
                                      <Button
                                        size="sm"
                                        variant="secondary"
                                        onClick={() =>
                                          handleForwardSubject(subject, false)
                                        }
                                        disabled={
                                          !selectedSection || isCheckingSections
                                        }
                                        title={`Forward ${subject.code} to another institute`}
                                      >
                                        <Forward className="h-4 w-4 mr-1" />
                                        Forward
                                      </Button>
                                    )}
                                  {/* Replace Edit/Add buttons with Info Popover for program administrators */}
                                  {!isForwarded &&
                                    !(
                                      hasSchedule &&
                                      forwardedScheduledSubjects.has(subject.id)
                                    ) && (
                                      <Button
                                        size="sm"
                                        onClick={() =>
                                          handleAddScheduleFromSubject(
                                            subject,
                                            hasSchedule
                                          )
                                        }
                                        disabled={
                                          availableSections.length === 0 ||
                                          isCheckingSections ||
                                          !selectedSection
                                        }
                                        variant={
                                          hasSchedule ? "secondary" : "default"
                                        }
                                        title={
                                          availableSections.length === 0
                                            ? "No sections available for the selected filters. Please create sections first."
                                            : !selectedSection
                                            ? "Please select a section above before adding a schedule."
                                            : isCheckingSections
                                            ? "Checking sections availability..."
                                            : hasSchedule
                                            ? `Edit schedule for ${
                                                subject.code
                                              } in ${
                                                availableSections.find(
                                                  (s) =>
                                                    s.id === selectedSection
                                                )?.name || "selected section"
                                              }`
                                            : `Add schedule to ${
                                                availableSections.find(
                                                  (s) =>
                                                    s.id === selectedSection
                                                )?.name || "selected section"
                                              }`
                                        }
                                      >
                                        {hasSchedule ? (
                                          <Edit className="h-4 w-4 mr-1" />
                                        ) : (
                                          <Plus className="h-4 w-4 mr-1" />
                                        )}
                                        {availableSections.length === 0
                                          ? "No Sections"
                                          : !selectedSection
                                          ? "Select Section"
                                          : hasSchedule
                                          ? "Edit"
                                          : "Add"}
                                      </Button>
                                    )}
                                  {/* Don't show Delete button for forwarded scheduled subjects */}
                                  {hasSchedule &&
                                    selectedSection &&
                                    !forwardedScheduledSubjects.has(
                                      subject.id
                                    ) && (
                                      <Button
                                        size="sm"
                                        variant="destructive"
                                        onClick={() => {
                                          // Find the existing schedule for this subject and section
                                          const schedule = schedules.find(
                                            (s: ScheduleData) => {
                                              // Check both nested and flat structure
                                              const scheduleSubjectId =
                                                s.subject?.id || s.subjectId;
                                              const scheduleSectionId =
                                                s.section?.id || s.sectionId;

                                              return (
                                                scheduleSubjectId ===
                                                  subject.id &&
                                                scheduleSectionId ===
                                                  selectedSection
                                              );
                                            }
                                          );

                                          if (schedule) {
                                            handleDelete(schedule);
                                          } else {
                                            toast.error("Schedule not found");
                                          }
                                        }}
                                        disabled={
                                          !selectedSection || isCheckingSections
                                        }
                                        title={`Delete schedule for ${subject.code}`}
                                      >
                                        <Trash2 className="h-4 w-4" />
                                      </Button>
                                    )}
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        )}

      {/* Only show schedules when section is selected */}
      {!allFiltersSelected || !selectedSection ? (
        !selectedSection && allFiltersSelected ? (
          <Card>
            <CardContent className="py-12">
              <div className="text-center">
                <CalendarDays className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">
                  Select a Section to View Schedules
                </h3>
                <p className="text-muted-foreground">
                  Please select a section above to view and manage its
                  schedules.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="py-12">
              <div className="text-center">
                <CalendarDays className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">
                  Select All Filters to View Schedules
                </h3>
                <p className="text-muted-foreground">
                  Please select a curriculum, academic year, semester, and year
                  level to view and manage schedules.
                </p>
              </div>
            </CardContent>
          </Card>
        )
      ) : (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>
                {paginatedData?.totalElements || 0}{" "}
                {paginatedData?.totalElements === 1 ? "Schedule" : "Schedules"}{" "}
                Found
              </CardTitle>
              <div className="flex items-center gap-2">
                {schedules.length > 0 && selectedSection && (
                  <ExportMenu
                    schedules={schedules}
                    entityName={
                      availableSections.find((s) => s.id === selectedSection)
                        ?.name || "Section"
                    }
                    semester={selectedSemester}
                    gridRef={scheduleGridRef}
                    entityType="SECTION"
                    entityData={availableSections.find(
                      (s) => s.id === selectedSection
                    )}
                    academicYear={selectedAcademicYear}
                    curriculumDetails={{
                      programName:
                        curriculumList.find((c) => c.id === selectedCurriculum)
                          ?.programName ||
                        curriculumList.find((c) => c.id === selectedCurriculum)
                          ?.program?.name,
                      instituteName: curriculumList.find(
                        (c) => c.id === selectedCurriculum
                      )?.program?.institute?.name,
                    }}
                    scheduleViewMetadata={{
                      createdById: schedules[0]?.createdById,
                      createdByName: schedules[0]?.createdByName,
                      createdByType:
                        schedules[0]?.createdByType || "PROGRAM_ADMIN",
                    }}
                  />
                )}
                <Tabs
                  value={viewMode}
                  onValueChange={(v) => setViewMode(v as "table" | "grid")}
                >
                  <TabsList>
                    <TabsTrigger
                      value="grid"
                      className="flex items-center gap-2"
                    >
                      <CalendarDays className="h-4 w-4" />
                      Calendar View
                    </TabsTrigger>
                    <TabsTrigger
                      value="table"
                      className="flex items-center gap-2"
                    >
                      <TableIcon className="h-4 w-4" />
                      Table View
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="text-sm text-muted-foreground">
                    Loading schedules...
                  </p>
                </div>
              </div>
            ) : schedules.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">
                  No schedules found for this section.
                </p>
              </div>
            ) : (
              <>
                {viewMode === "grid" && schedules.length > 0 && (
                  <div className="mb-4 p-3 rounded-lg bg-blue-50/50 dark:bg-blue-900/10 border border-blue-200/50 dark:border-blue-800/50">
                    <div className="flex items-start gap-2">
                      <span className="text-blue-600 dark:text-blue-400 text-sm">
                        💡
                      </span>
                      <div className="space-y-1 text-xs text-blue-700 dark:text-blue-300">
                        <p className="font-medium">
                          Quick tips for managing schedules:
                        </p>
                        <ul className="ml-4 space-y-0.5 text-blue-600 dark:text-blue-400">
                          <li>
                            • <strong>Drag & Drop:</strong> Click and drag any
                            schedule to move it to a different time slot
                          </li>
                          <li>
                            • <strong>Click empty cell:</strong> Click on any
                            empty time slot to quickly add a new schedule
                          </li>
                          <li>
                            • <strong>Click schedule:</strong> Click on an
                            existing schedule to view details or edit
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
                {viewMode === "grid" ? (
                  <div ref={scheduleGridRef}>
                    <ScheduleTableGrid
                      schedules={schedules}
                      onScheduleClick={handleScheduleClick}
                      onCellClick={handleCellClick}
                      isAddMode={true}
                      onEditSchedule={handleEdit}
                      onDeleteSchedule={handleDelete}
                      onViewSchedule={handleViewSchedule}
                      onDuplicateSchedule={handleDuplicateSchedule}
                    />
                  </div>
                ) : (
                  <ScheduleTable
                    schedules={schedules}
                    isLoading={isLoading}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onDuplicate={handleDuplicateSchedule}
                    pagination={{
                      currentPage: paginatedData?.number || 0,
                      totalPages: paginatedData?.totalPages || 0,
                      totalElements: paginatedData?.totalElements || 0,
                      pageSize: paginatedData?.size || 10,
                      onPageChange: handlePageChange,
                      onPageSizeChange: handlePageSizeChange,
                    }}
                  />
                )}
              </>
            )}
          </CardContent>
        </Card>
      )}

      <ProgramAdminAddScheduleDialog
        open={isAddDialogOpen}
        onOpenChange={(open) => {
          setIsAddDialogOpen(open);
          if (!open) setQuickAddData({}); // Clear quick add data when closing
        }}
        onAdd={handleAddSchedule}
        isLoading={createScheduleMutation.isPending}
        defaultValues={{
          ...quickAddData,
          curriculumId:
            quickAddData.curriculumId ||
            (selectedCurriculum !== "all" ? selectedCurriculum : ""),
          academicYear: selectedAcademicYear,
          semester: quickAddData.semester || selectedSemester,
        }}
      />

      {selectedSchedule && isEditDialogOpen && (
        <ProgramAdminEditScheduleDialog
          open={isEditDialogOpen}
          onOpenChange={(open) => {
            setIsEditDialogOpen(open);
            if (!open) setSelectedSchedule(null);
          }}
          schedule={selectedSchedule}
          onSave={handleEditSchedule}
          isLoading={updateScheduleMutation.isPending}
        />
      )}

      {isViewDialogOpen && selectedSchedule && (
        <ScheduleDetailsDialog
          open={isViewDialogOpen}
          onOpenChange={(open) => {
            setIsViewDialogOpen(open);
            if (!open) setSelectedSchedule(null);
          }}
          schedule={selectedSchedule}
          // Only pass edit/delete/duplicate handlers if schedule is NOT forwarded
          onEdit={
            selectedSchedule.scheduleStatus !== "FORWARDED"
              ? handleEdit
              : undefined
          }
          onDelete={
            selectedSchedule.scheduleStatus !== "FORWARDED"
              ? handleDelete
              : undefined
          }
          onDuplicate={
            selectedSchedule.scheduleStatus !== "FORWARDED"
              ? handleDuplicateSchedule
              : undefined
          }
        />
      )}

      <ProgramAdminDuplicateDialog
        open={isDuplicateDialogOpen}
        onOpenChange={setIsDuplicateDialogOpen}
        schedule={selectedSchedule}
        onConfirm={handleDuplicateConfirm}
        isLoading={createScheduleMutation.isPending}
      />

      <DeleteScheduleDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        schedule={scheduleToDelete}
        onConfirm={handleDeleteConfirm}
        isLoading={deleteScheduleMutation.isPending}
      />

      {/* Forward Subject Dialog */}
      <ForwardSubjectDialog
        open={isForwardDialogOpen}
        onOpenChange={setIsForwardDialogOpen}
        subject={selectedSubjectForForward}
        onSuccess={() => {
          toast.success("Subject forwarded successfully");
          if (selectedSection) {
            checkForwardedSubjects(selectedSection);
          }
        }}
      />

      {/* View Forward Dialog */}
      <ViewForwardDialog
        open={isViewForwardDialogOpen}
        onOpenChange={setIsViewForwardDialogOpen}
        subject={selectedSubjectForForward}
        sectionId={selectedSection}
        onSuccess={() => {
          if (selectedSection) {
            checkForwardedSubjects(selectedSection);
          }
        }}
      />
    </div>
  );
}
