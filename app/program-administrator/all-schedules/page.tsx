"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Calendar,
  Eye,
  Trash2,
  Edit,
  ToggleLeft,
  ToggleRight,
  Clock,
  MapPin,
  Users,
  BookOpen,
  ArrowRight,
  ExternalLink,
  MoreVertical,
  Copy,
  Info,
  Loader2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDebounce } from "@/hooks/use-debounce";
import { PaginationParams } from "@/lib/types/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import {
  useAllSchedulesPaginated,
  useDeleteAllSchedule,
  useToggleAllScheduleStatus,
  useScheduleMetadata,
} from "./hooks/use-all-schedules";
import api from "@/lib/api";
import { toast } from "sonner";
import { ScheduleDetailsDialog } from "@/app/dashboard/schedule/components/schedule-details-dialog";
import { DeleteScheduleDialog } from "./components/delete-schedule-dialog";
import { DataTablePagination } from "@/components/ui/data-table/data-table-pagination";
import type { ScheduleData } from "@/app/dashboard/schedule/data/schema";

export default function AllSchedulesPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedSchedule, setSelectedSchedule] = useState<ScheduleData | null>(
    null
  );
  const [deleteId, setDeleteId] = useState<string | null>(null); // Kept for when delete is re-enabled
  const [viewId, setViewId] = useState<string | null>(null);
  const [loadingForwardId, setLoadingForwardId] = useState<string | null>(null);

  // Invalidate queries EVERY time landing on this page
  useEffect(() => {
    // Invalidate all schedule-related queries to get fresh data
    queryClient.invalidateQueries({ queryKey: ["all-schedules"] });
    queryClient.invalidateQueries({ queryKey: ["paginated", "all-schedules"] });
    queryClient.invalidateQueries({ queryKey: ["program-admin-schedules"] });
    queryClient.invalidateQueries({ queryKey: ["paginated", "program-admin-schedules"] });
  }); // No dependency array - runs on every render/visit

  const [paginationParams, setPaginationParams] = useState<PaginationParams>({
    page: 0,
    size: 10,
    sortBy: "createdAt",
    sortDirection: "DESC",
  });

  // Filter state
  const [filters, setFilters] = useState<Record<string, string>>({
    curriculum: "all",
    academicYear: "all",
    semester: "all",
    section: "all",
  });

  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  const queryParams = useMemo(
    () => ({
      ...paginationParams,
      filters: {
        ...(debouncedSearchQuery && { search: debouncedSearchQuery }),
        ...(filters.curriculum !== "all" && {
          curriculumId: filters.curriculum,
        }),
        ...(filters.academicYear !== "all" && {
          academicYear: filters.academicYear,
        }),
        ...(filters.semester !== "all" && { semester: filters.semester }),
        ...(filters.section !== "all" && { sectionId: filters.section }),
      },
    }),
    [paginationParams, debouncedSearchQuery, filters]
  );

  const { data: paginatedData, isLoading } =
    useAllSchedulesPaginated(queryParams);
  const { data: metadata, isLoading: metadataLoading } = useScheduleMetadata();
  const deleteSchedule = useDeleteAllSchedule();
  const toggleStatus = useToggleAllScheduleStatus();

  const handlePageChange = useCallback((page: number) => {
    setPaginationParams((prev) => ({ ...prev, page }));
  }, []);

  const handlePageSizeChange = useCallback((size: number) => {
    setPaginationParams((prev) => ({ ...prev, size, page: 0 }));
  }, []);

  const handleSearchChange = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  const handleFilterChange = useCallback((key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPaginationParams((prev) => ({ ...prev, page: 0 })); // Reset to first page when filtering
  }, []);

  const handleClearFilters = useCallback(() => {
    setFilters({
      curriculum: "all",
      academicYear: "all",
      semester: "all",
      section: "all",
    });
    setSearchQuery("");
    setPaginationParams((prev) => ({ ...prev, page: 0 }));
  }, []);

  // Reset to first page when debounced search actually changes
  useEffect(() => {
    if (debouncedSearchQuery !== undefined) {
      setPaginationParams((prev) => ({ ...prev, page: 0 }));
    }
  }, [debouncedSearchQuery]);

  // Memoize pagination object to prevent infinite re-renders
  const paginationProps = useMemo(
    () => ({
      currentPage: paginationParams.page,
      totalPages: paginatedData?.totalPages || 0,
      totalElements: paginatedData?.totalElements || 0,
      pageSize: paginationParams.size,
      onPageChange: handlePageChange,
      onPageSizeChange: handlePageSizeChange,
    }),
    [
      paginationParams.page,
      paginationParams.size,
      paginatedData?.totalPages,
      paginatedData?.totalElements,
      handlePageChange,
      handlePageSizeChange,
    ]
  );

  const handleDelete = useCallback(async () => {
    if (deleteId) {
      await deleteSchedule.mutateAsync(deleteId);
      setDeleteId(null);
    }
  }, [deleteId, deleteSchedule]);

  const handleToggleStatus = useCallback(
    async (id: string) => {
      await toggleStatus.mutateAsync(id);
    },
    [toggleStatus]
  );

  const handleViewInSchedules = useCallback(
    (schedule: any) => {
      // Debug log to see what data we have
      console.log("Schedule data:", {
        id: schedule.id,
        curriculumId: schedule.curriculumId,
        sectionId: schedule.sectionId,
        yearLevel: schedule.yearLevel,
        academicYear: schedule.academicYear,
        semester: schedule.semester,
      });

      // Build query params from the schedule data
      const params = new URLSearchParams();

      if (schedule.curriculumId) {
        params.set("curriculum", schedule.curriculumId);
      }
      if (schedule.academicYear) {
        params.set("academicYear", schedule.academicYear);
      }
      if (schedule.semester) {
        params.set("semester", schedule.semester);
      }
      if (schedule.yearLevel) {
        params.set("yearLevel", schedule.yearLevel);
      }
      if (schedule.sectionId) {
        params.set("section", schedule.sectionId);
      }

      console.log("Navigation URL params:", params.toString());

      // Navigate to the schedules page with the query params
      router.push(`/program-administrator/schedules?${params.toString()}`);
    },
    [router]
  );

  const handleCopyId = useCallback((id: string) => {
    navigator.clipboard.writeText(id);
    // You can add a toast notification here if desired
  }, []);

  const getStatusBadge = (status: string) => {
    const variants: Record<
      string,
      "default" | "secondary" | "destructive" | "outline"
    > = {
      ACTIVE: "default",
      INACTIVE: "secondary",
      DRAFT: "outline",
      PUBLISHED: "default",
      CREATED: "secondary",
      CONFIRMED: "default",
      CANCELLED: "destructive",
      FORWARDED: "default", // Will use custom className for purple
    };
    const displayStatus = status?.replace(/_/g, " ");

    // Special handling for FORWARDED status with purple badge
    if (status === "FORWARDED") {
      return (
        <Badge className="bg-purple-600 text-white hover:bg-purple-700">
          {displayStatus}
        </Badge>
      );
    }

    return (
      <Badge variant={variants[status] || "outline"}>{displayStatus}</Badge>
    );
  };

  const getSemesterBadge = (semester: string) => {
    const colors: Record<string, string> = {
      FIRST: "bg-blue-100 text-blue-800",
      FIRST_SEMESTER: "bg-blue-100 text-blue-800",
      SECOND: "bg-green-100 text-green-800",
      SECOND_SEMESTER: "bg-green-100 text-green-800",
      SUMMER: "bg-yellow-100 text-yellow-800",
      SUMMER_TERM: "bg-yellow-100 text-yellow-800",
    };
    const displaySemester = semester
      ?.replace(/_SEMESTER|_TERM/g, "")
      .replace(/_/g, " ");
    return <Badge className={colors[semester] || ""}>{displaySemester}</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">All Subjects - My Created Schedules</h1>
          <p className="text-muted-foreground mt-1">
            View all subjects with schedules you have personally created across all semesters and programs
          </p>
          <p className="text-sm text-amber-600 mt-2">
            <span className="font-medium">⚠️ Important:</span> This page only shows subjects where you created the schedules.
            Subjects scheduled by other program administrators are not visible here.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Schedule History
              </CardTitle>
              <div className="flex items-center gap-2">
                <Input
                  placeholder="Search by subject..."
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="max-w-xs"
                />
                {(filters.curriculum !== "all" ||
                  filters.academicYear !== "all" ||
                  filters.semester !== "all" ||
                  filters.section !== "all" ||
                  searchQuery) && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleClearFilters}
                  >
                    Clear Filters
                  </Button>
                )}
              </div>
            </div>

            {/* Filter Row */}
            <div className="flex flex-wrap gap-2">
              <Select
                value={filters.curriculum}
                onValueChange={(value) =>
                  handleFilterChange("curriculum", value)
                }
              >
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="All Curriculums" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Curriculums</SelectItem>
                  {metadata?.curriculums?.map((curriculum) => (
                    <SelectItem key={curriculum.id} value={curriculum.id}>
                      {curriculum.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={filters.academicYear}
                onValueChange={(value) =>
                  handleFilterChange("academicYear", value)
                }
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Academic Year" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Years</SelectItem>
                  {metadata?.academicYears?.map((year) => (
                    <SelectItem key={year} value={year}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={filters.semester}
                onValueChange={(value) => handleFilterChange("semester", value)}
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Semester" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Semesters</SelectItem>
                  {metadata?.semesters?.map((semester) => (
                    <SelectItem key={semester} value={semester}>
                      {semester.replace(/_/g, " ")}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={filters.section}
                onValueChange={(value) => handleFilterChange("section", value)}
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Section" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sections</SelectItem>
                  {metadata?.sections?.map((section) => (
                    <SelectItem key={section.id} value={section.id}>
                      {section.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Subject / Section</TableHead>
                  <TableHead>Schedule</TableHead>
                  <TableHead>Faculty</TableHead>
                  <TableHead>Room</TableHead>
                  <TableHead>Units</TableHead>
                  <TableHead>Program / Academic Info</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>View</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={9}>
                        <Skeleton className="h-16 w-full" />
                      </TableCell>
                    </TableRow>
                  ))
                ) : paginatedData?.content?.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8">
                      <p className="text-muted-foreground">
                        No schedules found
                      </p>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedData?.content?.map((schedule: any) => (
                    <TableRow key={schedule.id}>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-medium flex items-start gap-1">
                            <BookOpen className="h-3 w-3 mt-0.5 text-muted-foreground" />
                            <span>{schedule.subjectName || "-"}</span>
                          </div>
                          <div className="text-sm text-muted-foreground flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {schedule.code} • {schedule.sectionName}
                            {schedule.yearLevel &&
                              `• ${schedule.yearLevel
                                .replace(/_/g, " ")
                                .replace(/YEAR/g, "Year")}`}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="font-medium flex items-center gap-1">
                            <Calendar className="h-3 w-3 text-muted-foreground" />
                            {schedule.day
                              ? schedule.day.charAt(0) +
                                schedule.day.slice(1).toLowerCase()
                              : "-"}
                          </div>
                          <div className="text-sm text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {schedule.timeFrom && schedule.timeTo
                              ? `${schedule.timeFrom.slice(
                                  0,
                                  5
                                )} - ${schedule.timeTo.slice(0, 5)}`
                              : "-"}
                          </div>
                          {schedule.modality && (
                            <Badge variant="outline" className="text-xs">
                              {schedule.modality === "FACE_TO_FACE"
                                ? "F2F"
                                : schedule.modality === "ONLINE"
                                ? "Online"
                                : schedule.modality === "HYBRID"
                                ? "Hybrid"
                                : schedule.modality}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {schedule.facultyName || (
                            <Badge variant="outline">TBA</Badge>
                          )}
                          {schedule.isOverload && (
                            <Badge
                              variant="destructive"
                              className="ml-1 text-xs"
                            >
                              OL
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-muted-foreground" />
                          {schedule.roomName || (
                            <Badge variant="outline">TBA</Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="text-sm font-medium">
                            {schedule.units || 0}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {schedule.lec > 0 && `Lec: ${schedule.lec}`}
                            {schedule.lab > 0 && ` Lab: ${schedule.lab}`}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="text-sm font-medium">
                            {schedule.curriculumName || "-"}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {schedule.academicYear}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(schedule.scheduleStatus)}
                      </TableCell>
                      <TableCell>
                        {schedule.scheduleStatus !== "FORWARDED" ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewInSchedules(schedule)}
                            className="flex items-center gap-1"
                          >
                            <ExternalLink className="h-3 w-3" />
                            <span className="text-xs">Schedules</span>
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={loadingForwardId === schedule.id}
                            onClick={async () => {
                              console.log("View Forward clicked, schedule ID:", schedule.id);
                              setLoadingForwardId(schedule.id);

                              try {
                                // Fetch the ForwardedSubject ID from the API
                                const response = await api.get(`/program-administrator/schedules/${schedule.id}/forwarded-subject`);
                                const forwardedSubjectId = response.data?.data?.forwardedSubjectId;

                                console.log("ForwardedSubject ID from API:", forwardedSubjectId);

                                if (forwardedSubjectId) {
                                  const url = `/program-administrator/forwarded-subjects/assign/${forwardedSubjectId}`;
                                  console.log("Navigating to:", url);
                                  router.push(url);
                                } else {
                                  toast.error("This forwarded schedule is not linked to a forwarded subject request.");
                                  setLoadingForwardId(null);
                                }
                              } catch (error) {
                                console.error("Error fetching forwarded subject:", error);
                                toast.error("Failed to fetch forwarded subject details");
                                setLoadingForwardId(null);
                              }
                            }}
                            className="flex items-center gap-1"
                            title="View forwarded subject assignment"
                          >
                            {loadingForwardId === schedule.id ? (
                              <>
                                <Loader2 className="h-3 w-3 animate-spin" />
                                <span className="text-xs">Loading...</span>
                              </>
                            ) : (
                              <>
                                <Info className="h-3 w-3" />
                                <span className="text-xs">View Forward</span>
                              </>
                            )}
                          </Button>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => handleCopyId(schedule.id)}
                            >
                              <Copy className="mr-2 h-4 w-4" />
                              Copy ID
                            </DropdownMenuItem>
                            {/* Delete functionality temporarily hidden
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => setDeleteId(schedule.id)}
                              className="text-destructive"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                            */}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {paginatedData && (
            <div className="mt-4">
              <DataTablePagination
                table={null as any} // Not using TanStack table, just for server-side pagination
                currentPage={paginationProps.currentPage}
                totalPages={paginationProps.totalPages}
                totalElements={paginationProps.totalElements}
                pageSize={paginationProps.pageSize}
                onPageChange={paginationProps.onPageChange}
                onPageSizeChange={paginationProps.onPageSizeChange}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {viewId && (
        <ScheduleDetailsDialog
          scheduleId={viewId}
          open={!!viewId}
          onOpenChange={(open) => !open && setViewId(null)}
        />
      )}

      {/* Delete dialog temporarily hidden
      {deleteId && (
        <DeleteScheduleDialog
          open={!!deleteId}
          onOpenChange={(open) => !open && setDeleteId(null)}
          onConfirm={handleDelete}
          schedule={
            paginatedData?.content?.find((s) => s.id === deleteId) || null
          }
          isLoading={deleteSchedule.isPending}
        />
      )}
      */}
    </div>
  );
}
