"use client";

import { useState, useMemo, useCallback, useRef, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, TableIcon, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Combobox, type ComboboxOption } from "@/components/ui/combobox";
import { Label } from "@/components/ui/label";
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
  useToggleProgramAdminScheduleStatus 
} from "./hooks/use-program-admin-schedules";
import { ScheduleTable } from "@/app/dashboard/schedule/components/schedule-table";
import { ScheduleTableGrid } from "@/app/dashboard/schedule/components/schedule-table-grid";
import { DeleteScheduleDialog } from "@/app/dashboard/schedule/components/delete-schedule-dialog";
import { ScheduleDetailsDialog } from "@/app/dashboard/schedule/components/schedule-details-dialog";
import { ProgramAdminAddScheduleDialog } from "./components/program-admin-add-schedule-dialog";
import { ProgramAdminEditScheduleDialog } from "./components/program-admin-edit-schedule-dialog";
import { ProgramAdminDuplicateDialog } from "./components/program-admin-duplicate-dialog";
import type { ScheduleData } from "@/app/dashboard/schedule/data/schema";


export default function ProgramAdministratorSchedulesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDuplicateDialogOpen, setIsDuplicateDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<ScheduleData | null>(null);
  const [scheduleToDelete, setScheduleToDelete] = useState<ScheduleData | null>(null);
  const [viewMode, setViewMode] = useState<"table" | "grid">("grid");
  const [quickAddData, setQuickAddData] = useState<{
    day?: string;
    timeFrom?: string;
    timeTo?: string;
  }>({});
  const scheduleGridRef = useRef<HTMLDivElement>(null);

  // Initialize filter states from URL params
  const [selectedCurriculum, setSelectedCurriculum] = useState<string>(
    searchParams.get("curriculum") || "all"
  );
  const [selectedAcademicYear, setSelectedAcademicYear] = useState<string>(
    searchParams.get("academicYear") || ""
  );
  const [selectedSemester, setSelectedSemester] = useState<string>(
    searchParams.get("semester") || "FIRST_SEMESTER"
  );

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();

    if (selectedCurriculum !== "all") {
      params.set("curriculum", selectedCurriculum);
    }
    params.set("academicYear", selectedAcademicYear);
    params.set("semester", selectedSemester);

    const newUrl = `${window.location.pathname}?${params.toString()}`;
    router.push(newUrl, { scroll: false });

    // Reset page to 0 when filters change
    setPaginationParams(prev => ({ ...prev, page: 0 }));
  }, [selectedCurriculum, selectedAcademicYear, selectedSemester, router]);

  // Fetch curriculums
  const { data: curriculumList = [], isLoading: isLoadingCurriculum } = useProgramAdminCurriculums(true);

  // Fetch effectivity years
  const { data: effectivityYears = [], isLoading: isLoadingYears } = useActiveEffectivityYears();

  // Set default academic year to current year when effectivity years are loaded
  useEffect(() => {
    if (!selectedAcademicYear && effectivityYears.length > 0) {
      const currentYear = effectivityYears.find(year => year.isCurrent);
      if (currentYear) {
        setSelectedAcademicYear(currentYear.yearRange);
      } else {
        // Fallback to first year if no current year is set
        setSelectedAcademicYear(effectivityYears[0].yearRange);
      }
    }
  }, [effectivityYears, selectedAcademicYear]);

  // Process curriculum options
  const curriculumOptions = useMemo(() => {
    if (!curriculumList || !Array.isArray(curriculumList)) {
      return [];
    }

    return curriculumList.map((curriculum) => {
      const programName = curriculum.programName || curriculum.program?.name || curriculum.name;
      const effectivity = curriculum.effectivity;

      return {
        value: curriculum.id,
        label: `${programName} - ${effectivity}`,
      };
    }).filter(Boolean).sort((a, b) => a.label.localeCompare(b.label));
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
      { value: `${currentYear - 1}-${currentYear}`, label: `${currentYear - 1}-${currentYear}` },
      { value: `${currentYear}-${currentYear + 1}`, label: `${currentYear}-${currentYear + 1}` },
      { value: `${currentYear + 1}-${currentYear + 2}`, label: `${currentYear + 1}-${currentYear + 2}` },
    ];
  }, [effectivityYears]);

  // Pagination state
  const [paginationParams, setPaginationParams] = useState<PaginationParams>({
    page: 0,
    size: 10,
    sortBy: "createdAt",
    sortDirection: "DESC",
  });

  const [filters, setFilters] = useState<Record<string, string[]>>({});
  const [searchQuery, setSearchQuery] = useState<string>("");
  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  // Query params - backend automatically filters by current user
  const queryParams = useMemo(
    () => {
      const params = {
        ...paginationParams,
        filters: {
          ...filters,
          ...(debouncedSearchQuery && { search: debouncedSearchQuery }),
          ...(selectedCurriculum !== "all" && { curriculumId: selectedCurriculum }),
          ...(selectedAcademicYear && { academicYear: selectedAcademicYear }),
          ...(selectedSemester && { semester: selectedSemester }),
        },
      };

      // Debug logging
      console.log("Schedule Filter Params:", {
        curriculum: selectedCurriculum !== "all" ? selectedCurriculum : "All",
        academicYear: selectedAcademicYear,
        semester: selectedSemester,
        fullParams: params
      });

      return params;
    },
    [paginationParams, filters, debouncedSearchQuery, selectedCurriculum, selectedAcademicYear, selectedSemester]
  );

  // React Query hooks - using program-administrator specific endpoints
  const { data: paginatedData, isLoading } = useProgramAdminSchedulesPaginated(queryParams);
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

  const handleSortChange = useCallback((sortBy: string, sortDirection: "ASC" | "DESC") => {
    setPaginationParams((prev) => ({ ...prev, sortBy, sortDirection }));
  }, []);

  const handleFilterChange = useCallback((newFilters: Record<string, string[]>) => {
    setFilters(newFilters);
    setPaginationParams((prev) => ({ ...prev, page: 0 }));
  }, []);

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
    setPaginationParams((prev) => ({ ...prev, page: 0 }));
  }, []);

  const handleAddSchedule = async (schedule: any) => {
    try {
      await createScheduleMutation.mutateAsync(schedule);
      setIsAddDialogOpen(false);
      toast.success("Schedule created successfully");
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
    if (typeof scheduleOrId === 'string') {
      const schedule = paginatedData?.content?.find((s: ScheduleData) => s.id === scheduleOrId);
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
      toast.success('Schedule deleted successfully!');
      setIsDeleteDialogOpen(false);
      setScheduleToDelete(null);
      setIsViewDialogOpen(false);
      setIsEditDialogOpen(false);
      setSelectedSchedule(null);
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete schedule');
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
      toast.error(error?.response?.data?.data?.error ||
                  error?.response?.data?.error ||
                  error?.message ||
                  "Failed to duplicate schedule");
      throw error; // Re-throw for dialog to handle
    }
  };

  const handleCellClick = (day: string, timeFrom: string, timeTo: string) => {
    console.log('Drag and Drop Data:', { day, timeFrom, timeTo });
    setQuickAddData({ day, timeFrom, timeTo });
    setIsAddDialogOpen(true);
  };

  const schedules = paginatedData?.content || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Schedules</h1>
          <p className="text-muted-foreground">
            View and manage schedules you have created
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => setIsAddDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Schedule
          </Button>
        </div>
      </div>

      {/* Filter Section */}
      <Card>
        <CardHeader>
          <CardTitle>Filter Schedules</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="curriculum">Curriculum</Label>
              <Select
                value={selectedCurriculum}
                onValueChange={setSelectedCurriculum}
                disabled={isLoadingCurriculum}
              >
                <SelectTrigger id="curriculum">
                  <SelectValue placeholder={
                    isLoadingCurriculum
                      ? "Loading curricula..."
                      : "Select curriculum"
                  } />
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
                placeholder={isLoadingYears ? "Loading..." : "Select academic year"}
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
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>
              {paginatedData?.totalElements || 0}{" "}
              {paginatedData?.totalElements === 1 ? "Schedule" : "Schedules"} Found
            </CardTitle>
            <Tabs
              value={viewMode}
              onValueChange={(v) => setViewMode(v as "table" | "grid")}
            >
              <TabsList>
                <TabsTrigger value="grid" className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4" />
                  Calendar View
                </TabsTrigger>
                <TabsTrigger value="table" className="flex items-center gap-2">
                  <TableIcon className="h-4 w-4" />
                  Table View
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardHeader>
        <CardContent>
          {schedules.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">
                No schedules found.
              </p>
              <Button onClick={() => setIsAddDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Create First Schedule
              </Button>
            </div>
          ) : (
            <>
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
          ...(selectedCurriculum !== "all" && { curriculumId: selectedCurriculum }),
          academicYear: selectedAcademicYear,
          semester: selectedSemester,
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
          onEdit={handleEdit}
          onDelete={handleDelete}
          onDuplicate={handleDuplicateSchedule}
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
    </div>
  );
}