"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  useAllForwardedSubjects,
} from "./hooks/use-forwarded-subjects";
import { Skeleton } from "@/components/ui/skeleton";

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
  const [activeTab, setActiveTab] = useState("inbox");
  const [inboxPage, setInboxPage] = useState(0);
  const [sentPage, setSentPage] = useState(0);
  const [completedPage, setCompletedPage] = useState(0);
  const [loadingAssignId, setLoadingAssignId] = useState<string | null>(null);
  const [loadingViewId, setLoadingViewId] = useState<string | null>(null);

  const { data: inboxData, isLoading: inboxLoading } =
    useForwardedSubjectsInbox(inboxPage, 10);
  const { data: sentData, isLoading: sentLoading } = useForwardedSubjectsSent(
    sentPage,
    10
  );
  const { data: allData, isLoading: allLoading } = useAllForwardedSubjects(
    completedPage,
    10
  );

  const getDataForTab = () => {
    switch (activeTab) {
      case "inbox":
        return {
          data: inboxData,
          isLoading: inboxLoading,
          page: inboxPage,
          setPage: setInboxPage,
        };
      case "sent":
        return {
          data: sentData,
          isLoading: sentLoading,
          page: sentPage,
          setPage: setSentPage,
        };
      default:
        return {
          data: inboxData,
          isLoading: inboxLoading,
          page: inboxPage,
          setPage: setInboxPage,
        };
    }
  };

  const { data: currentData, isLoading, page, setPage } = getDataForTab();
  const forwards = currentData?.content || [];
  const totalPages = currentData?.totalPages || 0;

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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING":
        return <Badge variant="default">Pending</Badge>;
      case "SCHEDULED":
        return (
          <Badge variant="secondary" className="bg-green-100 text-green-800">
            Scheduled
          </Badge>
        );
      case "REJECTED":
        return <Badge variant="destructive">Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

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

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="inbox" className="flex items-center gap-2">
            <Inbox className="h-4 w-4" />
            Inbox
            {inboxData?.totalElements ? (
              <Badge variant="secondary" className="ml-1 h-5 px-1.5">
                {inboxData.totalElements}
              </Badge>
            ) : null}
          </TabsTrigger>
          <TabsTrigger value="sent" className="flex items-center gap-2">
            <Send className="h-4 w-4" />
            Sent
            {sentData?.totalElements ? (
              <Badge variant="secondary" className="ml-1 h-5 px-1.5">
                {sentData.totalElements}
              </Badge>
            ) : null}
          </TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab}>
          <Card>
            <CardHeader>
              <CardTitle>
                {activeTab === "inbox" ? "Subject Inbox" : "Sent Subjects"}
              </CardTitle>
              <CardDescription>
                {activeTab === "inbox"
                  ? "Review and schedule forwarded subjects for your sections"
                  : "Subjects you have forwarded to other institutes"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : forwards.length === 0 ? (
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
                        {activeTab === "inbox" && <TableHead>From</TableHead>}
                        {activeTab === "sent" && <TableHead>To</TableHead>}
                        <TableHead>Date</TableHead>
                        <TableHead className="text-right">
                          {activeTab === "inbox"
                            ? "Actions/Status"
                            : "Recipient Status"}
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {forwards.map((forward: ForwardedSubject) => (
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
                          {activeTab === "inbox" && (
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
                          )}
                          {activeTab === "sent" && (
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
                          )}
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
                            {activeTab === "inbox" ? (
                              // Inbox: Show actions for pending, status for others
                              forward.status === "PENDING" ? (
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
                              )
                            ) : (
                              // Sent: Show what recipient has done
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
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}

              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                    disabled={page === 0}
                  >
                    Previous
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    Page {page + 1} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setPage((p) => Math.min(totalPages - 1, p + 1))
                    }
                    disabled={page === totalPages - 1}
                  >
                    Next
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Completed/Scheduled Forwards Section */}
      {allData?.content?.filter(
        (f: ForwardedSubject) => f.status === "SCHEDULED"
      ).length > 0 && (
        <Card className="mt-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
                <CardTitle>Completed Assignments</CardTitle>
              </div>
              <Badge
                variant="secondary"
                className="bg-green-100 text-green-800"
              >
                {
                  allData.content.filter(
                    (f: ForwardedSubject) => f.status === "SCHEDULED"
                  ).length
                }{" "}
                Scheduled
              </Badge>
            </div>
            <CardDescription>
              Review previously assigned forwarded subjects
            </CardDescription>
          </CardHeader>
          <CardContent>
            {allLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Subject</TableHead>
                      <TableHead>Section</TableHead>
                      <TableHead>Institute</TableHead>
                      <TableHead>Forwarded By</TableHead>
                      <TableHead>Date Forwarded</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allData?.content
                      ?.filter(
                        (forward: ForwardedSubject) =>
                          forward.status === "SCHEDULED"
                      )
                      .map((forward: ForwardedSubject) => (
                        <TableRow key={forward.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <BookOpen className="h-4 w-4 text-muted-foreground" />
                              <div>
                                <div className="font-medium">
                                  {forward.subjectCode} - {forward.subjectName}
                                </div>
                                <div className="text-sm text-muted-foreground">
                                  {forward.units} units • Lec: {forward.lec} •
                                  Lab: {forward.lab}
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
                            <div className="flex items-center text-sm">
                              <Building2 className="mr-1 h-3 w-3" />
                              {forward.sourceInstituteName}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center text-sm">
                              <User className="mr-1 h-3 w-3" />
                              {forward.forwardedByName || forward.assignedToName}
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
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleViewClick(forward)}
                              disabled={loadingViewId === forward.id}
                            >
                              {loadingViewId === forward.id ? (
                                <>
                                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                  Loading...
                                </>
                              ) : (
                                <>
                                  <Eye className="mr-2 h-4 w-4" />
                                  View Schedule
                                </>
                              )}
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </div>
            )}

            {allData?.totalPages > 1 && (
              <div className="flex items-center justify-between mt-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCompletedPage((p) => Math.max(0, p - 1))}
                  disabled={completedPage === 0}
                >
                  Previous
                </Button>
                <span className="text-sm text-muted-foreground">
                  Page {completedPage + 1} of {allData.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setCompletedPage((p) =>
                      Math.min(allData.totalPages - 1, p + 1)
                    )
                  }
                  disabled={completedPage === allData.totalPages - 1}
                >
                  Next
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
