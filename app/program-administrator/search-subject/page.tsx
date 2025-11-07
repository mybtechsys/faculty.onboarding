"use client";

import { useState, useMemo, useEffect } from "react";
import { Search, Calendar, Clock, MapPin, User, Book, Loader2, GraduationCap, Building2, ChevronDown, Filter } from "lucide-react";
import { ColumnDef } from "@tanstack/react-table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { DataTable } from "@/components/ui/data-table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSubjectSearchWithSchedules } from "./hooks/use-subject-search";
import type { Subject, Schedule } from "@/lib/types/entities";
import { YearLevelLabels, SemesterLabels, DayOfWeekLabels } from "@/lib/constants/enums";
import { useActiveEffectivityYears } from "@/app/dashboard/settings/effectivity-years/hooks/use-effectivity-years";

type SearchType = "both" | "code" | "name";

export default function SearchSubjectPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [searchType, setSearchType] = useState<SearchType>("code");
  const [currentSearchTerm, setCurrentSearchTerm] = useState("");
  const [currentSearchType, setCurrentSearchType] = useState<SearchType>("code");
  const [yearLevelFilter, setYearLevelFilter] = useState<string>("all");
  const [semesterFilter, setSemesterFilter] = useState<string>("all");
  const [scheduleFilter, setScheduleFilter] = useState<string>("all");
  const [expandedSchedules, setExpandedSchedules] = useState<Set<string>>(new Set());

  // All Schedules section state
  const [schedulesSearchTerm, setSchedulesSearchTerm] = useState("");
  const [schedulesPage, setSchedulesPage] = useState(0);
  const [scheduleDayFilter, setScheduleDayFilter] = useState<string>("all");
  const [scheduleAcademicYearFilter, setScheduleAcademicYearFilter] = useState<string>("all");
  const SCHEDULES_PER_PAGE = 5;

  // Fetch effectivity years for academic year filter
  const { data: effectivityYears = [], isLoading: yearsLoading } = useActiveEffectivityYears();

  // Auto-select current academic year
  useEffect(() => {
    if (scheduleAcademicYearFilter === "all" && effectivityYears.length > 0) {
      const currentYear = effectivityYears.find((year) => year.isCurrent);
      if (currentYear) {
        setScheduleAcademicYearFilter(currentYear.yearRange);
      }
    }
  }, [effectivityYears, scheduleAcademicYearFilter]);

  const {
    data,
    isLoading,
    error,
    refetch
  } = useSubjectSearchWithSchedules(currentSearchTerm, currentSearchType, !!currentSearchTerm);

  const subjects = data?.subjects || [];
  const schedulesBySubject = data?.schedulesBySubject || {};
  // For backward compatibility
  const subject = data?.subject || null;
  const schedules = data?.schedules || [];

  // Filter subjects based on year level, semester, and schedule status
  const filteredSubjects = useMemo(() => {
    let filtered = [...subjects];

    if (yearLevelFilter !== "all") {
      filtered = filtered.filter(s => s.yearLevel === yearLevelFilter);
    }

    if (semesterFilter !== "all") {
      filtered = filtered.filter(s => s.semester === semesterFilter);
    }

    if (scheduleFilter !== "all") {
      filtered = filtered.filter(s => {
        const hasSchedules = (schedulesBySubject[s.id] || []).length > 0;
        if (scheduleFilter === "with") {
          return hasSchedules;
        } else if (scheduleFilter === "without") {
          return !hasSchedules;
        }
        return true;
      });
    }

    return filtered;
  }, [subjects, yearLevelFilter, semesterFilter, scheduleFilter, schedulesBySubject]);

  // Filter and paginate all schedules
  const { filteredSchedules, paginatedSchedules, totalPages } = useMemo(() => {
    // Flatten all schedules from all subjects
    const allSchedules = Object.entries(schedulesBySubject).flatMap(([subjectId, schedules]) => {
      const subjectInfo = subjects.find(s => s.id === subjectId);
      return schedules.map((schedule: Schedule) => ({
        ...schedule,
        subjectInfo
      }));
    });

    // Apply filters
    let filtered = [...allSchedules];

    // Search filter
    if (schedulesSearchTerm.trim()) {
      const searchLower = schedulesSearchTerm.toLowerCase();
      filtered = filtered.filter(schedule =>
        schedule.subjectName?.toLowerCase().includes(searchLower) ||
        schedule.subjectInfo?.name?.toLowerCase().includes(searchLower) ||
        schedule.code?.toLowerCase().includes(searchLower) ||
        schedule.subjectInfo?.code?.toLowerCase().includes(searchLower) ||
        schedule.facultyName?.toLowerCase().includes(searchLower) ||
        schedule.roomName?.toLowerCase().includes(searchLower)
      );
    }

    // Day filter
    if (scheduleDayFilter !== "all") {
      filtered = filtered.filter(schedule => schedule.day === scheduleDayFilter);
    }

    // Academic Year filter
    if (scheduleAcademicYearFilter !== "all") {
      filtered = filtered.filter(schedule => schedule.academicYear === scheduleAcademicYearFilter);
    }

    // Pagination
    const totalPages = Math.ceil(filtered.length / SCHEDULES_PER_PAGE);
    const start = schedulesPage * SCHEDULES_PER_PAGE;
    const paginated = filtered.slice(start, start + SCHEDULES_PER_PAGE);

    return {
      filteredSchedules: filtered,
      paginatedSchedules: paginated,
      totalPages
    };
  }, [schedulesBySubject, subjects, schedulesSearchTerm, scheduleDayFilter, scheduleAcademicYearFilter, schedulesPage]);

  const handleSearch = () => {
    const trimmedTerm = searchTerm.trim();
    if (trimmedTerm) {
      if (trimmedTerm === currentSearchTerm && searchType === currentSearchType) {
        // If searching for same term with same type, refetch
        refetch();
      } else {
        // If new term or type, update the search
        setCurrentSearchTerm(trimmedTerm);
        setCurrentSearchType(searchType);
      }
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const toggleScheduleExpansion = (subjectId: string) => {
    setExpandedSchedules(prev => {
      const newSet = new Set(prev);
      if (newSet.has(subjectId)) {
        newSet.delete(subjectId);
      } else {
        newSet.add(subjectId);
      }
      return newSet;
    });
  };

  const formatTime = (time: string) => {
    if (!time) return "";
    if (time.includes("AM") || time.includes("PM")) return time;
    const [hours, minutes] = time.split(":");
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? "PM" : "AM";
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status?.toUpperCase()) {
      case "ACTIVE":
      case "APPROVED":
        return "default";
      case "PENDING":
        return "secondary";
      case "INACTIVE":
      case "DRAFT":
        return "outline";
      default:
        return "secondary";
    }
  };

  // Define columns for DataTable
  const columns: ColumnDef<Subject>[] = useMemo(() => [
    {
      accessorKey: "code",
      header: "Code",
      cell: ({ row }) => (
        <div className="font-mono font-medium">{row.original.code}</div>
      ),
    },
    {
      accessorKey: "name",
      header: "Subject Name",
      cell: ({ row }) => (
        <div>
          <div className="font-medium">{row.original.name}</div>
          {row.original.curriculumName && (
            <div className="text-xs text-muted-foreground mt-1">
              {row.original.curriculumName}
            </div>
          )}
        </div>
      ),
    },
    {
      accessorKey: "units",
      header: () => <div className="text-center">Units</div>,
      cell: ({ row }) => (
        <div className="text-center">{row.original.units || 0}</div>
      ),
    },
    {
      accessorKey: "lec",
      header: () => <div className="text-center">Lecture</div>,
      cell: ({ row }) => (
        <div className="text-center">{row.original.lec || 0} hrs</div>
      ),
    },
    {
      accessorKey: "lab",
      header: () => <div className="text-center">Lab</div>,
      cell: ({ row }) => (
        <div className="text-center">{row.original.lab || 0} hrs</div>
      ),
    },
    {
      accessorKey: "prep",
      header: () => <div className="text-center">Prep</div>,
      cell: ({ row }) => (
        <div className="text-center">{row.original.prep || 0} hrs</div>
      ),
    },
    {
      id: "yearSemester",
      header: "Year/Semester",
      cell: ({ row }) => (
        <div className="text-sm">
          {row.original.yearLevel && (
            <div>{row.original.yearLevel.replace(/_/g, " ")}</div>
          )}
          {row.original.semester && (
            <div className="text-muted-foreground">
              {row.original.semester.replace(/_/g, " ")}
            </div>
          )}
        </div>
      ),
    },
    {
      accessorKey: "status",
      header: () => <div className="text-center">Status</div>,
      cell: ({ row }) => (
        <div className="text-center">
          <Badge variant={getStatusBadgeVariant(row.original.status)}>
            {row.original.status}
          </Badge>
        </div>
      ),
    },
    {
      id: "schedules",
      header: "Schedules",
      cell: ({ row }) => {
        const subjectSchedules = schedulesBySubject[row.original.id] || [];
        const isExpanded = expandedSchedules.has(row.original.id);

        if (subjectSchedules.length === 0) {
          return <span className="text-sm text-muted-foreground">No schedules</span>;
        }

        const displayLimit = isExpanded ? subjectSchedules.length : 2;

        return (
          <div className="space-y-1">
            <div className="text-sm font-medium">
              {subjectSchedules.length} schedule{subjectSchedules.length > 1 ? 's' : ''}
            </div>
            {subjectSchedules.slice(0, displayLimit).map((sched: Schedule) => (
              <div key={sched.id} className="text-xs text-muted-foreground">
                {sched.day} {formatTime(sched.timeFrom)}-{formatTime(sched.timeTo)}
                {sched.facultyName && ` • ${sched.facultyName}`}
              </div>
            ))}
            {subjectSchedules.length > 2 && (
              <Button
                variant="link"
                size="sm"
                className="h-auto p-0 text-xs text-primary hover:underline"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleScheduleExpansion(row.original.id);
                }}
              >
                {isExpanded
                  ? "Show less"
                  : `+${subjectSchedules.length - 2} more`
                }
              </Button>
            )}
          </div>
        );
      },
    },
  ], [schedulesBySubject, expandedSchedules, toggleScheduleExpansion]);

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Search Header */}
      <Card>
        <CardHeader>
          <CardTitle>Search Subject & Schedules</CardTitle>
          <CardDescription>
            Search for subjects by code or name to find details and all associated schedules
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <Select value={searchType} onValueChange={(value) => setSearchType(value as SearchType)}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Search by..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="code">Code Only</SelectItem>
                <SelectItem value="name">Name Only</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder={
                  searchType === "code"
                    ? "Enter subject code (e.g., CS101, ELS, GENMATH)"
                    : searchType === "name"
                    ? "Enter subject name (e.g., Earth and Life Science, Mathematics)"
                    : "Enter code or name (e.g., CS101, 'Programming')"
                }
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={handleKeyPress}
                className="pl-10"
              />
            </div>
            <Button
              onClick={handleSearch}
              disabled={!searchTerm.trim() || isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Searching...
                </>
              ) : (
                <>
                  <Search className="mr-2 h-4 w-4" />
                  Search
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Error Alert */}
      {error && (
        <Alert variant="destructive">
          <AlertDescription>
            Error: {(error as Error).message}
          </AlertDescription>
        </Alert>
      )}

      {/* No Results */}
      {currentSearchTerm && !isLoading && subjects.length === 0 && (
        <Alert>
          <AlertDescription>
            No subjects found matching "{currentSearchTerm}". Try searching by code (e.g., CS101) or name (e.g., Programming).
          </AlertDescription>
        </Alert>
      )}

      {/* Search Results Table - shown when there are any results */}
      {subjects.length > 0 && !isLoading && (
        <Card>
          <CardHeader>
            <div className="space-y-4">
              <div>
                <CardTitle>
                  {subjects.length === 1
                    ? `Found 1 Subject matching: ${currentSearchTerm}`
                    : `Found ${subjects.length} Subjects matching: ${currentSearchTerm}`
                  }
                </CardTitle>
                <CardDescription>
                  {filteredSubjects.length !== subjects.length
                    ? `Showing ${filteredSubjects.length} of ${subjects.length} subjects after filtering`
                    : subjects.length === 1
                    ? 'Click on the subject for detailed view'
                    : 'Multiple subjects match your search term'
                  }
                </CardDescription>
              </div>

              {/* Filter Controls */}
              <div className="flex gap-4 items-center">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Filters:</span>
                </div>

                <Select value={yearLevelFilter} onValueChange={setYearLevelFilter}>
                  <SelectTrigger className="w-[160px]">
                    <SelectValue placeholder="Year Level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Year Levels</SelectItem>
                    <Separator className="my-1" />
                    {Object.entries(YearLevelLabels).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={semesterFilter} onValueChange={setSemesterFilter}>
                  <SelectTrigger className="w-[160px]">
                    <SelectValue placeholder="Semester" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Semesters</SelectItem>
                    <Separator className="my-1" />
                    {Object.entries(SemesterLabels).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={scheduleFilter} onValueChange={setScheduleFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Schedule Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Subjects</SelectItem>
                    <Separator className="my-1" />
                    <SelectItem value="with">With Schedules</SelectItem>
                    <SelectItem value="without">Without Schedules</SelectItem>
                  </SelectContent>
                </Select>

                {(yearLevelFilter !== "all" || semesterFilter !== "all" || scheduleFilter !== "all") && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setYearLevelFilter("all");
                      setSemesterFilter("all");
                      setScheduleFilter("all");
                    }}
                  >
                    Clear Filters
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <DataTable
              columns={columns}
              data={filteredSubjects}
              searchKey="name"
              loading={isLoading}
            />
          </CardContent>
        </Card>
      )}


      {/* Schedules for all found subjects */}
      {subjects.length > 0 && (
        <Card>
          <CardHeader>
            <div className="space-y-4">
              <div>
                <CardTitle>All Schedules</CardTitle>
                <CardDescription>
                  {filteredSchedules.length > 0
                    ? `Showing ${Math.min((schedulesPage * SCHEDULES_PER_PAGE) + 1, filteredSchedules.length)}-${Math.min((schedulesPage + 1) * SCHEDULES_PER_PAGE, filteredSchedules.length)} of ${filteredSchedules.length} schedule${filteredSchedules.length > 1 ? "s" : ""}`
                    : "No schedules found matching filters"
                  }
                </CardDescription>
              </div>

              {/* Schedule Filters and Search */}
              <div className="space-y-4">
                {/* Search Bar */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                  <Input
                    placeholder="Search schedules by subject, faculty, room..."
                    value={schedulesSearchTerm}
                    onChange={(e) => {
                      setSchedulesSearchTerm(e.target.value);
                      setSchedulesPage(0); // Reset to first page on search
                    }}
                    className="pl-10"
                  />
                </div>

                {/* Filter Controls */}
                <div className="flex gap-4 items-center flex-wrap">
                  <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Filters:</span>
                  </div>

                  <Select value={scheduleDayFilter} onValueChange={(value) => {
                    setScheduleDayFilter(value);
                    setSchedulesPage(0);
                  }}>
                    <SelectTrigger className="w-[140px]">
                      <SelectValue placeholder="Day" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Days</SelectItem>
                      <Separator className="my-1" />
                      {Object.entries(DayOfWeekLabels).map(([key, label]) => (
                        <SelectItem key={key} value={key}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select
                    value={scheduleAcademicYearFilter}
                    onValueChange={(value) => {
                      setScheduleAcademicYearFilter(value);
                      setSchedulesPage(0);
                    }}
                    disabled={yearsLoading || effectivityYears.length === 0}
                  >
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Academic Year" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Academic Years</SelectItem>
                      <Separator className="my-1" />
                      {effectivityYears.map((year) => (
                        <SelectItem key={year.id} value={year.yearRange}>
                          {year.yearRange}
                          {year.isCurrent && " (Current)"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {(schedulesSearchTerm || scheduleDayFilter !== "all" || scheduleAcademicYearFilter !== "all") && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSchedulesSearchTerm("");
                        setScheduleDayFilter("all");
                        setScheduleAcademicYearFilter("all");
                        setSchedulesPage(0);
                      }}
                    >
                      Clear Filters
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </CardHeader>
          {paginatedSchedules.length > 0 ? (
            <CardContent>
              <div className="space-y-4">
                {paginatedSchedules.map((schedule: any) => (
                    <div
                      key={schedule.id}
                      className="border rounded-lg p-4 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-2">
                          <Book className="h-4 w-4 text-muted-foreground" />
                          <span className="font-semibold">
                            {schedule.subjectName || schedule.subjectInfo?.name}
                          </span>
                          {(schedule.code || schedule.subjectInfo?.code) && (
                            <Badge variant="outline" className="ml-2">
                              {schedule.code || schedule.subjectInfo?.code}
                            </Badge>
                          )}
                        </div>
                        <Badge variant={getStatusBadgeVariant(schedule.scheduleStatus)}>
                          {schedule.scheduleStatus}
                        </Badge>
                      </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                      {schedule.facultyName && (
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <span>{schedule.facultyName}</span>
                        </div>
                      )}

                      {schedule.roomName && (
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <span>{schedule.roomName}</span>
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>{schedule.day}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>
                          {formatTime(schedule.timeFrom)} - {formatTime(schedule.timeTo)}
                        </span>
                      </div>

                      {schedule.semester && (
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground">Semester:</span>
                          <span>{schedule.semester.replace(/_/g, " ")}</span>
                        </div>
                      )}

                      {schedule.academicYear && (
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground">Academic Year:</span>
                          <span>{schedule.academicYear}</span>
                        </div>
                      )}

                      {schedule.modality && (
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground">Modality:</span>
                          <span>{schedule.modality}</span>
                        </div>
                      )}

                      {schedule.studentGroup && (
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground">Group:</span>
                          <span>{schedule.studentGroup}</span>
                        </div>
                      )}

                      {schedule.sectionName && (
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground">Section:</span>
                          <span>{schedule.sectionName}</span>
                        </div>
                      )}

                      {(schedule as any).curriculumName && (
                        <div className="flex items-center gap-2">
                          <GraduationCap className="h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">Curriculum:</span>
                          <span>{(schedule as any).curriculumName}</span>
                        </div>
                      )}

                      {(schedule as any).programName && (
                        <div className="flex items-center gap-2">
                          <Book className="h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">Program:</span>
                          <span>{(schedule as any).programName}</span>
                        </div>
                      )}

                      {(schedule as any).instituteName && (
                        <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4 text-muted-foreground" />
                          <span className="text-muted-foreground">Institute:</span>
                          <span>{(schedule as any).instituteName}</span>
                        </div>
                      )}
                    </div>

                    {schedule.isOverload && (
                      <div className="mt-3">
                        <Badge variant="destructive" className="text-xs">
                          OVERLOAD
                        </Badge>
                        {schedule.overloadWarning && (
                          <p className="text-xs text-destructive mt-1">
                            {schedule.overloadWarning}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4 pt-4 border-t">
                  <div className="text-sm text-muted-foreground">
                    Page {schedulesPage + 1} of {totalPages}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSchedulesPage(Math.max(0, schedulesPage - 1))}
                      disabled={schedulesPage === 0}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSchedulesPage(Math.min(totalPages - 1, schedulesPage + 1))}
                      disabled={schedulesPage === totalPages - 1}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          ) : (
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium">No schedules found</p>
                <p className="text-sm mt-2">This subject doesn't have any schedules yet.</p>
              </div>
            </CardContent>
          )}
        </Card>
      )}
    </div>
  );
}