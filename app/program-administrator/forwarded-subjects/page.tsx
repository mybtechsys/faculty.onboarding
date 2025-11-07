"use client";

import { useState, useCallback, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useDebounce } from "@/hooks/use-debounce";
import {
  Forward,
  Clock,
  User,
  Building2,
  BookOpen,
  Send,
  Inbox,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import {
  useForwardedSubjectsInbox,
  useForwardedSubjectsSent,
  useCompletedForwardedSubjects,
  useUniqueSections,
} from "./hooks/use-forwarded-subjects";
import { Skeleton } from "@/components/ui/skeleton";
import { ServerPaginatedDataTable } from "@/components/ui/data-table/server-paginated-data-table";
import { completedColumns } from "./components/completed-columns";
import { PaginationParams } from "@/lib/types/pagination";
import { useActiveEffectivityYears } from "@/app/dashboard/settings/effectivity-years/hooks/use-effectivity-years";

interface ForwardedSubject {
  id: string;
  subject: {
    id: string;
    code: string;
    name: string;
  };
  subjectCode: string;
  subjectName: string;
  units: number;
  lec: number;
  lab: number;
  prep: number;
  yearLevel: string;
  semester: string;
  academicYear: string;
  sourceInstitute: {
    id: string;
    name: string;
  };
  sourceInstituteName: string;
  sourceSection: {
    id: string;
    name: string;
  };
  sourceSectionName: string;
  forwardedBy: {
    id: string;
    firstName: string;
    lastName: string;
  };
  forwardedByName: string;
  targetInstitute: {
    id: string;
    name: string;
  };
  targetInstituteName: string;
  targetSection: {
    id: string;
    name: string;
  };
  targetSectionName: string;
  assignedTo: {
    id: string;
    firstName: string;
    lastName: string;
  };
  assignedToName: string;
  status: "PENDING" | "SCHEDULED" | "REJECTED";
  notes?: string;
  rejectionReason?: string;
  createdSchedule?: {
    id: string;
  };
  createdAt: string;
}

export default function ForwardedSubjectsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<string>("inbox");
  const [inboxPage, setInboxPage] = useState(0);
  const [sentPage, setSentPage] = useState(0);
  const [loadingAssignId, setLoadingAssignId] = useState<string | null>(null);
  const [loadingViewId, setLoadingViewId] = useState<string | null>(null);

  // Completed assignments pagination state - separate page and size
  const [completedPage, setCompletedPage] = useState(0);
  const [completedSize, setCompletedSize] = useState(10);

  // Filter and search state for completed/scheduled forwards
  const [completedSearchQuery, setCompletedSearchQuery] = useState<string>("");
  const [selectedSection, setSelectedSection] = useState<string>("");
  const [sectionComboboxOpen, setSectionComboboxOpen] = useState(false);
  const [selectedAcademicYear, setSelectedAcademicYear] = useState<string>("");

  // Fetch effectivity years for academic year filter
  const { data: effectivityYears = [], isLoading: yearsLoading } = useActiveEffectivityYears();

  // Auto-select current academic year
  useEffect(() => {
    if (!selectedAcademicYear && effectivityYears.length > 0) {
      const currentYear = effectivityYears.find((year) => year.isCurrent);
      if (currentYear) {
        setSelectedAcademicYear(currentYear.yearRange);
      }
    }
  }, [effectivityYears, selectedAcademicYear]);

  // Debounce the search query to avoid excessive API calls
  const debouncedCompletedSearch = useDebounce(completedSearchQuery, 500);

  // Reset page to 0 when debounced search changes
  useEffect(() => {
    setCompletedPage(0);
  }, [debouncedCompletedSearch]);

  // Reset page to 0 when section changes
  useEffect(() => {
    setCompletedPage(0);
  }, [selectedSection]);

  // Reset page to 0 when academic year changes
  useEffect(() => {
    setCompletedPage(0);
  }, [selectedAcademicYear]);

  // Memoize the complete query parameters with primitive values only
  const completedQueryParams = useMemo(() => ({
    page: completedPage,
    size: completedSize,
    search: debouncedCompletedSearch || undefined,
    section: selectedSection || undefined,
    academicYear: selectedAcademicYear || undefined,
  }), [completedPage, completedSize, debouncedCompletedSearch, selectedSection, selectedAcademicYear]);

  // Fetch completed data - ONLY SCHEDULED ITEMS
  const { data: completedData, isLoading: completedLoading, isFetching: completedFetching } = useCompletedForwardedSubjects(completedQueryParams);

  const { data: inboxData, isLoading: inboxLoading } =
    useForwardedSubjectsInbox(inboxPage, 10, selectedAcademicYear);
  const { data: sentData, isLoading: sentLoading } = useForwardedSubjectsSent(
    sentPage,
    10,
    selectedAcademicYear
  );

  // Fetch unique sections independently (not from filtered data)
  const { data: uniqueSectionsData, isLoading: sectionsLoading } = useUniqueSections();

  // Transform unique sections data for faceted filter
  const uniqueSections = useMemo(() => {
    if (!uniqueSectionsData || !Array.isArray(uniqueSectionsData)) {
      return [];
    }
    return uniqueSectionsData.map((section: string) => ({
      label: section,
      value: section,
    }));
  }, [uniqueSectionsData]);

  // Pagination handlers for completed assignments
  const handleCompletedPageChange = useCallback((page: number) => {
    setCompletedPage(page);
  }, []);

  const handleCompletedPageSizeChange = useCallback((size: number) => {
    setCompletedSize(size);
    setCompletedPage(0);
  }, []);

  const handleCompletedSearchChange = useCallback((query: string) => {
    setCompletedSearchQuery(query);
  }, []);

  const handleSectionChange = useCallback((value: string) => {
    const newSection = value === "__all__" ? "" : value;
    setSelectedSection(newSection);
  }, []);

  const handleClearSectionFilter = useCallback(() => {
    setSelectedSection("");
    setSectionComboboxOpen(false);
  }, []);



  const handleAssignClick = useCallback(
    (forward: ForwardedSubject) => {
      // Set loading state for this specific forward
      setLoadingAssignId(forward.id);
      // Navigate to assign page with forward ID
      router.push(
        `/program-administrator/forwarded-subjects/assign/${forward.id}`
      );
    },
    [router]
  );

  const handleViewClick = useCallback(
    (forward: ForwardedSubject) => {
      // Set loading state for this specific forward
      setLoadingViewId(forward.id);
      // Navigate to assign page with forward ID in view mode
      router.push(
        `/program-administrator/forwarded-subjects/assign/${forward.id}`
      );
    },
    [router]
  );


  const getYearLevelDisplay = (yearLevel: string) => {
    const levels: Record<string, string> = {
      FIRST_YEAR: "1st Year",
      SECOND_YEAR: "2nd Year",
      THIRD_YEAR: "3rd Year",
      FOURTH_YEAR: "4th Year",
      FIFTH_YEAR: "5th Year",
      GRADE_11: "Grade 11",
      GRADE_12: "Grade 12",
    };
    return levels[yearLevel] || yearLevel;
  };

  const getSemesterDisplay = (semester: string) => {
    const semesters: Record<string, string> = {
      FIRST_SEMESTER: "1st Sem",
      SECOND_SEMESTER: "2nd Sem",
      SUMMER: "Summer",
    };
    return semesters[semester] || semester;
  };




  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Forwarded Subjects
          </h1>
          <p className="text-muted-foreground">
            Subjects forwarded to your sections from other institutes
          </p>
        </div>
        <div className="flex items-center gap-4">
          {inboxData?.content?.filter(
            (f: ForwardedSubject) => f.status === "PENDING"
          ).length > 0 && (
            <Badge variant="outline" className="text-lg px-4 py-2">
              <Forward className="mr-2 h-4 w-4" />
              {
                inboxData.content.filter(
                  (f: ForwardedSubject) => f.status === "PENDING"
                ).length
              }{" "}
              Pending
            </Badge>
          )}

          {/* Academic Year Filter */}
          <Select
            value={selectedAcademicYear}
            onValueChange={setSelectedAcademicYear}
            disabled={yearsLoading || effectivityYears.length === 0}
          >
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Select academic year..." />
            </SelectTrigger>
            <SelectContent>
              {effectivityYears.map((year) => (
                <SelectItem key={year.id} value={year.yearRange}>
                  {year.yearRange}
                  {year.isCurrent && " (Current)"}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-4">
        <div className="inline-flex h-10 items-center justify-center rounded-md bg-muted p-1 text-muted-foreground w-full gap-1">
          <button
            type="button"
            className={`flex-1 rounded-sm px-3 py-1.5 text-sm font-medium transition-all flex items-center justify-center gap-2 ${
              activeTab === "inbox"
                ? "bg-white text-black shadow-sm dark:bg-zinc-900 dark:text-white"
                : "bg-transparent hover:bg-white/50 hover:text-black dark:hover:bg-zinc-900/50 dark:hover:text-white"
            }`}
            onClick={() => setActiveTab("inbox")}
          >
            <Inbox className="h-4 w-4" />
            Inbox
            {inboxData?.content?.filter((f: ForwardedSubject) => f.status === "PENDING").length > 0 ? (
              <Badge variant="secondary" className="ml-1 h-5 px-1.5">
                {inboxData.content.filter((f: ForwardedSubject) => f.status === "PENDING").length}
              </Badge>
            ) : null}
          </button>
          <button
            type="button"
            className={`flex-1 rounded-sm px-3 py-1.5 text-sm font-medium transition-all flex items-center justify-center gap-2 ${
              activeTab === "sent"
                ? "bg-white text-black shadow-sm dark:bg-zinc-900 dark:text-white"
                : "bg-transparent hover:bg-white/50 hover:text-black dark:hover:bg-zinc-900/50 dark:hover:text-white"
            }`}
            onClick={() => setActiveTab("sent")}
          >
            <Send className="h-4 w-4" />
            Sent
            {sentData?.content?.filter((f: ForwardedSubject) => f.status === "PENDING").length > 0 ? (
              <Badge variant="secondary" className="ml-1 h-5 px-1.5">
                {sentData.content.filter((f: ForwardedSubject) => f.status === "PENDING").length}
              </Badge>
            ) : null}
          </button>
        </div>

        {activeTab === "inbox" && (
          <Card>
            <CardHeader>
              <CardTitle>Subject Inbox</CardTitle>
              <CardDescription>
                Review and schedule forwarded subjects for your sections
              </CardDescription>
            </CardHeader>
            <CardContent>
              {inboxLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : (inboxData?.content || []).filter((f: ForwardedSubject) => f.status === "PENDING").length === 0 ? (
                <div className="text-center py-12">
                  <Forward className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No pending forwarded subjects</p>
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Subject</TableHead>
                        <TableHead>Section</TableHead>
                        <TableHead>From</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead className="text-right">Actions/Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(inboxData?.content || [])
                        .filter((f: ForwardedSubject) => f.status === "PENDING")
                        .map((forward: ForwardedSubject) => (
                        <TableRow key={forward.id}>
                          <TableCell>
                            <div>
                              <div className="flex items-center gap-2">
                                <BookOpen className="h-4 w-4 text-muted-foreground" />
                                <div>
                                  <div className="font-medium">
                                    {forward.subjectCode} -{" "}
                                    {forward.subjectName}
                                  </div>
                                  <div className="text-sm text-muted-foreground">
                                    {forward.units} units • Lec: {forward.lec} •
                                    Lab: {forward.lab} • Prep: {forward.prep}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <div className="font-medium">
                                {forward.sourceSectionName}
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className="text-xs">
                                  {getYearLevelDisplay(forward.yearLevel)}
                                </Badge>
                                <Badge variant="outline" className="text-xs">
                                  {getSemesterDisplay(forward.semester)}
                                </Badge>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                              <div className="space-y-1">
                                <div className="flex items-center text-sm">
                                  <Building2 className="mr-1 h-3 w-3" />
                                  {forward.sourceInstituteName}
                                </div>
                                <div className="flex items-center text-xs text-muted-foreground">
                                  <User className="mr-1 h-3 w-3" />
                                  {forward.forwardedByName}
                                </div>
                              </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center text-sm text-muted-foreground">
                              <Clock className="mr-1 h-3 w-3" />
                              {format(
                                new Date(forward.createdAt),
                                "MMM dd, yyyy"
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end">
                              <Button
                                size="sm"
                                onClick={() => handleAssignClick(forward)}
                                disabled={loadingAssignId === forward.id}
                              >
                                {loadingAssignId === forward.id ? (
                                  <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Loading...
                                  </>
                                ) : (
                                  "Assign"
                                )}
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}

              {(inboxData?.totalPages || 0) > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setInboxPage((p) => Math.max(0, p - 1))}
                    disabled={inboxPage === 0}
                  >
                    Previous
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    Page {inboxPage + 1} of {inboxData?.totalPages || 0}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setInboxPage((p) => Math.min((inboxData?.totalPages || 1) - 1, p + 1))
                    }
                    disabled={inboxPage === (inboxData?.totalPages || 1) - 1}
                  >
                    Next
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {activeTab === "sent" && (
          <Card>
            <CardHeader>
              <CardTitle>Sent Subjects</CardTitle>
              <CardDescription>
                Subjects you have forwarded to other institutes
              </CardDescription>
            </CardHeader>
            <CardContent>
              {sentLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : (sentData?.content || []).filter((f: ForwardedSubject) => f.status === "PENDING").length === 0 ? (
                <div className="text-center py-12">
                  <Forward className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No pending forwarded subjects</p>
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Subject</TableHead>
                        <TableHead>Section</TableHead>
                        <TableHead>To</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead className="text-right">Recipient Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(sentData?.content || [])
                        .filter((f: ForwardedSubject) => f.status === "PENDING")
                        .map((forward: ForwardedSubject) => (
                        <TableRow key={forward.id}>
                          <TableCell>
                            <div>
                              <div className="flex items-center gap-2">
                                <BookOpen className="h-4 w-4 text-muted-foreground" />
                                <div>
                                  <div className="font-medium">
                                    {forward.subjectCode} - {forward.subjectName}
                                  </div>
                                  <div className="text-sm text-muted-foreground">
                                    {forward.units} units • Lec: {forward.lec} •
                                    Lab: {forward.lab} • Prep: {forward.prep}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <div className="font-medium">
                                {forward.sourceSectionName}
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className="text-xs">
                                  {getYearLevelDisplay(forward.yearLevel)}
                                </Badge>
                                <Badge variant="outline" className="text-xs">
                                  {getSemesterDisplay(forward.semester)}
                                </Badge>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <div className="flex items-center text-sm font-medium">
                                <Building2 className="mr-1 h-3 w-3" />
                                {forward.targetInstituteName}
                              </div>
                              {forward.targetSectionName && (
                                <div className="text-xs text-muted-foreground">
                                  To: {forward.targetSectionName}
                                </div>
                              )}
                              <div className="flex items-center text-xs text-muted-foreground">
                                <User className="mr-1 h-3 w-3" />
                                {forward.assignedToName}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center text-sm text-muted-foreground">
                              <Clock className="mr-1 h-3 w-3" />
                              {format(new Date(forward.createdAt), "MMM dd, yyyy")}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex flex-col items-end gap-1">
                              <Badge variant="secondary">
                                Awaiting Response
                              </Badge>
                              <p className="text-xs text-muted-foreground mt-1">
                                Not yet reviewed
                              </p>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}

              {(sentData?.totalPages || 0) > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSentPage((p) => Math.max(0, p - 1))}
                    disabled={sentPage === 0}
                  >
                    Previous
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    Page {sentPage + 1} of {sentData?.totalPages || 0}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setSentPage((p) => Math.min((sentData?.totalPages || 1) - 1, p + 1))
                    }
                    disabled={sentPage === (sentData?.totalPages || 1) - 1}
                  >
                    Next
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Completed/Scheduled Forwards Section */}
      {!completedLoading && !sectionsLoading && completedData && (
        <div className="space-y-6 mt-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
                <h2 className="text-2xl font-bold tracking-tight">
                  Forwarded Schedules
                </h2>
                <Badge
                  variant="secondary"
                  className="bg-blue-100 text-blue-800 ml-2"
                >
                  {completedData?.totalElements || 0} Forwarded
                </Badge>
              </div>
              <p className="text-muted-foreground">
                Review scheduled subjects that were forwarded from other institutes
              </p>
            </div>
          </div>

          {/* Section Filter */}
          <div className="flex items-center gap-2">
            <Popover open={sectionComboboxOpen} onOpenChange={setSectionComboboxOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={sectionComboboxOpen}
                  className="w-[300px] justify-between"
                  disabled={sectionsLoading}
                >
                  {selectedSection
                    ? uniqueSections.find((section) => section.value === selectedSection)?.label
                    : "Filter by section..."}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[300px] p-0">
                <Command>
                  <CommandInput placeholder="Search sections..." />
                  <CommandEmpty>No section found.</CommandEmpty>
                  <CommandGroup className="max-h-[300px] overflow-auto">
                    <CommandItem
                      value="__all__"
                      onSelect={() => {
                        handleSectionChange("__all__");
                        setSectionComboboxOpen(false);
                      }}
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          !selectedSection ? "opacity-100" : "opacity-0"
                        )}
                      />
                      All Sections
                    </CommandItem>
                    {uniqueSections.map((section) => (
                      <CommandItem
                        key={section.value}
                        value={section.value}
                        onSelect={(currentValue) => {
                          handleSectionChange(currentValue);
                          setSectionComboboxOpen(false);
                        }}
                      >
                        <Check
                          className={cn(
                            "mr-2 h-4 w-4",
                            selectedSection === section.value ? "opacity-100" : "opacity-0"
                          )}
                        />
                        {section.label}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </Command>
              </PopoverContent>
            </Popover>
            {selectedSection && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearSectionFilter}
              >
                Clear Section
              </Button>
            )}
          </div>

          <ServerPaginatedDataTable
            columns={completedColumns}
            data={completedData}
            loading={completedFetching}
            currentPage={completedPage}
            onPageChange={handleCompletedPageChange}
            onPageSizeChange={handleCompletedPageSizeChange}
            searchQuery={completedSearchQuery}
            onSearchChange={handleCompletedSearchChange}
            isSearching={completedFetching}
          />
        </div>
      )}
    </div>
  );
}
