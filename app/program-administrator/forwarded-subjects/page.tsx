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
  Eye,
  Search,
  X,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
} from "./hooks/use-forwarded-subjects";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ServerPaginatedDataTable } from "@/components/ui/data-table/server-paginated-data-table";
import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/ui/data-table/data-table";
import { completedColumns } from "./components/completed-columns";
import { useCompletedForwardedSubjects } from "./hooks/use-forwarded-subjects";
import { PaginationParams } from "@/lib/types/pagination";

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

  // Debug activeTab changes
  useEffect(() => {
    console.log("Active tab changed to:", activeTab);
  }, [activeTab]);
  const [inboxPage, setInboxPage] = useState(0);
  const [sentPage, setSentPage] = useState(0);
  const [loadingAssignId, setLoadingAssignId] = useState<string | null>(null);
  const [loadingViewId, setLoadingViewId] = useState<string | null>(null);

  // Completed assignments pagination state
  const [completedPaginationParams, setCompletedPaginationParams] = useState<PaginationParams>({
    page: 0,
    size: 10,
    sortBy: "createdAt",
    sortDirection: "DESC",
  });

  // Search state for completed/scheduled forwards
  const [completedSearch, setCompletedSearch] = useState("");

  // Debounce the search query to avoid excessive API calls
  const debouncedCompletedSearch = useDebounce(completedSearch, 500);

  // Reset page to 0 when debounced search changes
  useEffect(() => {
    if (debouncedCompletedSearch !== undefined) {
      setCompletedPaginationParams((prev) => ({ ...prev, page: 0 }));
    }
  }, [debouncedCompletedSearch]);

  // Fetch completed data - ONLY SCHEDULED ITEMS
  const { data: completedData, isLoading: completedLoading } = useCompletedForwardedSubjects(
    completedPaginationParams.page,
    completedPaginationParams.size,
    { search: debouncedCompletedSearch }
  );


  const { data: inboxData, isLoading: inboxLoading } =
    useForwardedSubjectsInbox(inboxPage, 10);
  const { data: sentData, isLoading: sentLoading } = useForwardedSubjectsSent(
    sentPage,
    10
  );

  // Get unique values for filters
  const uniqueSections = useMemo(() => {
    const sections = new Set(completedData?.content?.map((f: any) => f.targetSectionName).filter(Boolean));
    return Array.from(sections).sort();
  }, [completedData]);

  const uniqueInstitutes = useMemo(() => {
    const institutes = new Set(completedData?.content?.map((f: any) => f.targetInstituteName).filter(Boolean));
    return Array.from(institutes).sort();
  }, [completedData]);

  const uniqueForwardedBy = useMemo(() => {
    const forwarders = new Set(completedData?.content?.map((f: any) => f.forwardedByName).filter(Boolean));
    return Array.from(forwarders).sort();
  }, [completedData]);

  // Pagination handlers for completed assignments
  const handleCompletedPageChange = useCallback((page: number) => {
    setCompletedPaginationParams((prev) => ({ ...prev, page }));
  }, []);

  const handleCompletedPageSizeChange = useCallback((size: number) => {
    setCompletedPaginationParams((prev) => ({ ...prev, size, page: 0 }));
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
        <div className="flex items-center gap-2">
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
        </div>
      </div>

      <div className="space-y-4">
        <div className="inline-flex h-10 items-center justify-center rounded-md bg-muted p-1 text-muted-foreground w-full gap-1" key={`tab-buttons-${activeTab}`}>
          <button
            type="button"
            className={`flex-1 rounded-sm px-3 py-1.5 text-sm font-medium transition-all flex items-center justify-center gap-2 ${
              activeTab === "inbox"
                ? "bg-white text-black shadow-sm dark:bg-zinc-900 dark:text-white"
                : "bg-transparent hover:bg-white/50 hover:text-black dark:hover:bg-zinc-900/50 dark:hover:text-white"
            }`}
            onClick={() => {
              console.log("Inbox button clicked");
              setActiveTab("inbox");
            }}
          >
            <Inbox className="h-4 w-4" />
            Inbox
            {inboxData?.totalElements ? (
              <Badge variant="secondary" className="ml-1 h-5 px-1.5">
                {inboxData.totalElements}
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
            onClick={() => {
              console.log("Sent button clicked");
              setActiveTab("sent");
            }}
          >
            <Send className="h-4 w-4" />
            Sent
            {sentData?.totalElements ? (
              <Badge variant="secondary" className="ml-1 h-5 px-1.5">
                {sentData.totalElements}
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
              ) : (inboxData?.content || []).length === 0 ? (
                <div className="text-center py-12">
                  <Forward className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No forwarded subjects</p>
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
                      {(inboxData?.content || []).map((forward: ForwardedSubject) => (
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
                            {forward.status === "PENDING" ? (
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
                              ) : (
                                <div className="flex justify-end">
                                  {forward.status === "SCHEDULED" && (
                                    <Badge
                                      variant="secondary"
                                      className="bg-green-100 text-green-800"
                                    >
                                      ✓ Scheduled
                                    </Badge>
                                  )}
                                  {forward.status === "REJECTED" && (
                                    <Badge variant="destructive">
                                      Rejected
                                    </Badge>
                                  )}
                                </div>
                              )}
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
              ) : (sentData?.content || []).length === 0 ? (
                <div className="text-center py-12">
                  <Forward className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No forwarded subjects</p>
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
                      {(sentData?.content || []).map((forward: ForwardedSubject) => (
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
                              {forward.status === "PENDING" && (
                                <div>
                                  <Badge variant="secondary">
                                    Awaiting Response
                                  </Badge>
                                  <p className="text-xs text-muted-foreground mt-1">
                                    Not yet reviewed
                                  </p>
                                </div>
                              )}
                              {forward.status === "SCHEDULED" && (
                                <div>
                                  <Badge
                                    variant="secondary"
                                    className="bg-green-100 text-green-800"
                                  >
                                    ✓ Accepted & Scheduled
                                  </Badge>
                                  {forward.targetSectionName && (
                                    <p className="text-xs text-muted-foreground mt-1">
                                      To: {forward.targetSectionName}
                                    </p>
                                  )}
                                </div>
                              )}
                              {forward.status === "REJECTED" && (
                                <div>
                                  <Badge variant="destructive">
                                    Rejected
                                  </Badge>
                                  {forward.rejectionReason && (
                                    <p className="text-xs text-muted-foreground mt-1">
                                      {forward.rejectionReason}
                                    </p>
                                  )}
                                </div>
                              )}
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
      {completedData && completedData.content && completedData.content.length > 0 && (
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

          <div className="space-y-4">
            {/* Server-side search input */}
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by subject code..."
                value={completedSearch}
                onChange={(e) => setCompletedSearch(e.target.value)}
                className="h-9 pl-8 pr-8"
              />
              {completedSearch && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-9 w-9"
                  onClick={() => setCompletedSearch("")}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>

            <DataTable
              columns={completedColumns}
              data={completedData?.content || []}
              hideSearch={true}
              isLoading={completedLoading}
              pagination={{
                currentPage: completedPaginationParams.page,
                totalPages: completedData?.totalPages || 0,
                totalElements: completedData?.totalElements || 0,
                pageSize: completedPaginationParams.size,
                onPageChange: handleCompletedPageChange,
                onPageSizeChange: handleCompletedPageSizeChange,
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
