"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { ColumnDef } from "@tanstack/react-table";
import {
  MoreVertical,
  BookOpen,
  Users,
  Calendar,
  Clock,
  MapPin,
  Copy,
  ExternalLink,
  Info,
  Loader2,
} from "lucide-react";
import type { ScheduleData } from "@/app/dashboard/schedule/data/schema";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { ServerPaginatedDataTable } from "@/components/ui/data-table/server-paginated-data-table";
import api from "@/lib/api";
import { toast } from "sonner";

interface AllSchedulesTableProps {
  schedules: any[];
  isLoading?: boolean;
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalElements: number;
    pageSize: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
  };
  onSortChange?: (sortBy: string, sortDirection: "ASC" | "DESC") => void;
  filters?: Record<string, string[]>;
  onFilterChange?: (filters: Record<string, string[]>) => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  isSearching?: boolean;
  metadata?: {
    academicYears: string[];
    sections: { id: string; name: string }[];
    rooms: { id: string; name: string }[];
  };
}

export function AllSchedulesTable({
  schedules,
  isLoading = false,
  pagination,
  onSortChange,
  filters = {},
  onFilterChange,
  searchQuery,
  onSearchChange,
  isSearching = false,
  metadata,
}: AllSchedulesTableProps) {
  const router = useRouter();
  const [loadingForwardId, setLoadingForwardId] = useState<string | null>(null);

  const handleCopyId = (id: string) => {
    navigator.clipboard.writeText(id);
    toast.success("ID copied to clipboard");
  };

  const handleViewInSchedules = (schedule: any) => {
    const params = new URLSearchParams();
    if (schedule.curriculumId) params.set("curriculum", schedule.curriculumId);
    if (schedule.academicYear) params.set("academicYear", schedule.academicYear);
    if (schedule.semester) params.set("semester", schedule.semester);
    if (schedule.yearLevel) params.set("yearLevel", schedule.yearLevel);
    if (schedule.sectionId) params.set("section", schedule.sectionId);
    router.push(`/program-administrator/schedules?${params.toString()}`);
  };

  const handleViewForward = async (scheduleId: string) => {
    setLoadingForwardId(scheduleId);
    try {
      const response = await api.get(`/program-administrator/schedules/${scheduleId}/forwarded-subject`);
      const forwardedSubjectId = response.data?.data?.forwardedSubjectId;

      if (forwardedSubjectId) {
        router.push(`/program-administrator/forwarded-subjects/assign/${forwardedSubjectId}`);
      } else {
        toast.error("This forwarded schedule is not linked to a forwarded subject request.");
        setLoadingForwardId(null);
      }
    } catch (error) {
      console.error("Error fetching forwarded subject:", error);
      toast.error("Failed to fetch forwarded subject details");
      setLoadingForwardId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      ACTIVE: "default",
      INACTIVE: "secondary",
      DRAFT: "outline",
      PUBLISHED: "default",
      CREATED: "secondary",
      CONFIRMED: "default",
      CANCELLED: "destructive",
      FORWARDED: "default",
    };
    const displayStatus = status?.replace(/_/g, " ");

    if (status === "FORWARDED") {
      return <Badge className="bg-purple-600 text-white hover:bg-purple-700">{displayStatus}</Badge>;
    }

    return <Badge variant={variants[status] || "outline"}>{displayStatus}</Badge>;
  };

  // Academic Year options
  const academicYearOptions = useMemo(() => {
    return (metadata?.academicYears || []).map((year) => ({
      value: year,
      label: year,
    }));
  }, [metadata]);

  // Section options
  const sectionOptions = useMemo(() => {
    return (metadata?.sections || []).map((section) => ({
      value: section.id,
      label: section.name,
      icon: Users,
    }));
  }, [metadata]);

  // Room options
  const roomOptions = useMemo(() => {
    return (metadata?.rooms || []).map((room) => ({
      value: room.id,
      label: room.name,
      icon: MapPin,
    }));
  }, [metadata]);

  const columns: ColumnDef<any>[] = useMemo(
    () => [
      {
        id: "subjectDetails",
        header: "Subject Details",
        cell: ({ row }) => {
          const schedule = row.original;
          return (
            <div className="space-y-2 min-w-[300px]">
              {/* Subject Name and Code */}
              <div>
                <div className="font-medium flex items-start gap-1">
                  <BookOpen className="h-3 w-3 mt-0.5 text-muted-foreground" />
                  <span>{schedule.subjectName || "-"}</span>
                </div>
                <div className="text-sm text-muted-foreground pl-4">
                  {schedule.code}
                </div>
              </div>

              {/* Schedule Info */}
              <div className="flex items-center gap-2 text-xs text-muted-foreground pl-4">
                <div className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {schedule.day ? schedule.day.charAt(0) + schedule.day.slice(1).toLowerCase() : "-"}
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {schedule.timeFrom && schedule.timeTo
                    ? `${schedule.timeFrom.slice(0, 5)} - ${schedule.timeTo.slice(0, 5)}`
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

              {/* Faculty */}
              <div className="text-sm pl-4 flex items-center gap-1">
                <span className="text-muted-foreground">Faculty:</span>
                {schedule.facultyName || <Badge variant="outline">TBA</Badge>}
                {schedule.isOverload && (
                  <Badge variant="destructive" className="ml-1 text-xs">
                    OL
                  </Badge>
                )}
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "sectionName",
        header: "Section",
        cell: ({ row }) => {
          const schedule = row.original;
          return (
            <div className="space-y-1">
              <div className="font-medium flex items-center gap-1">
                <Users className="h-3 w-3 text-muted-foreground" />
                <span>{schedule.sectionName || "-"}</span>
              </div>
              {schedule.yearLevel && (
                <Badge variant="secondary" className="text-xs">
                  {schedule.yearLevel.replace(/_/g, " ").replace(/YEAR/g, "Year")}
                </Badge>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "roomName",
        header: "Room",
        cell: ({ row }) => {
          const schedule = row.original;
          return (
            <div className="text-sm flex items-center gap-1">
              <MapPin className="h-3 w-3 text-muted-foreground" />
              {schedule.roomName || <Badge variant="outline">TBA</Badge>}
            </div>
          );
        },
      },
      {
        id: "programInfo",
        header: "Program / Academic Info",
        cell: ({ row }) => {
          const schedule = row.original;
          return (
            <div className="space-y-1">
              <div className="text-sm font-medium">
                {schedule.curriculumName || "-"}
              </div>
              <div className="text-xs text-muted-foreground">
                {schedule.academicYear}
              </div>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="secondary" className="text-xs">
                  {schedule.units || 0} Units
                </Badge>
                {schedule.lec > 0 && (
                  <span className="text-xs text-muted-foreground">
                    Lec: {schedule.lec}
                  </span>
                )}
                {schedule.lab > 0 && (
                  <span className="text-xs text-muted-foreground">
                    Lab: {schedule.lab}
                  </span>
                )}
              </div>
            </div>
          );
        },
      },
      {
        id: "status",
        header: "Status",
        cell: ({ row }) => {
          const schedule = row.original;
          return getStatusBadge(schedule.scheduleStatus);
        },
      },
      {
        id: "actions",
        enableHiding: false,
        cell: ({ row }) => {
          const schedule = row.original;
          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {schedule.scheduleStatus !== "FORWARDED" ? (
                  <DropdownMenuItem onClick={() => handleViewInSchedules(schedule)}>
                    <ExternalLink className="mr-2 h-4 w-4" />
                    View in Schedules
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem
                    disabled={loadingForwardId === schedule.id}
                    onClick={() => handleViewForward(schedule.id)}
                  >
                    {loadingForwardId === schedule.id ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        View Forward (Loading...)
                      </>
                    ) : (
                      <>
                        <Info className="mr-2 h-4 w-4" />
                        View Forward
                      </>
                    )}
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => handleCopyId(schedule.id)}>
                  <Copy className="mr-2 h-4 w-4" />
                  Copy ID
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
      },
    ],
    [loadingForwardId, router]
  );

  return (
    <ServerPaginatedDataTable
      columns={columns}
      data={{
        content: schedules,
        totalElements: pagination?.totalElements || 0,
        totalPages: pagination?.totalPages || 0,
        number: pagination?.currentPage || 0,
        size: pagination?.pageSize || 10,
      }}
      loading={isLoading}
      onPageChange={pagination?.onPageChange}
      onPageSizeChange={pagination?.onPageSizeChange}
      onSortChange={onSortChange}
      searchKey="subjectName"
      filterableColumns={[
        {
          id: "academicYear",
          title: "Academic Year",
          options: academicYearOptions,
          selectedValues: filters.academicYear || [],
        },
        {
          id: "section",
          title: "Section",
          icon: Users,
          options: sectionOptions,
          selectedValues: filters.section || [],
        },
        {
          id: "room",
          title: "Room",
          icon: MapPin,
          options: roomOptions,
          selectedValues: filters.room || [],
        },
      ]}
      filters={filters}
      onFilterChange={onFilterChange}
      searchQuery={searchQuery}
      onSearchChange={onSearchChange}
      isSearching={isSearching}
    />
  );
}
