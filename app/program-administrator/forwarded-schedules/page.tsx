"use client";

import { useState, useCallback } from "react";
import { Forward, Calendar, Clock, User, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
  useForwardedSchedulesInbox,
  useRejectForward,
} from "./hooks/use-forwarded-schedules";
import { ScheduleForwardedDialog } from "./components/schedule-forwarded-dialog";
import { Skeleton } from "@/components/ui/skeleton";

interface ForwardedSchedule {
  id: string;
  originalScheduleId: string;
  sourceInstituteId: string;
  sourceInstituteName: string;
  forwardedById: string;
  forwardedByName: string;
  subjectCode: string;
  subjectName: string;
  units: number;
  lec: number;
  lab: number;
  prep: number;
  modality: string;
  semester: string;
  yearLevel: string;
  status: "PENDING" | "SCHEDULED" | "REJECTED";
  forwardedAt: string;
  notes?: string;
  rejectionReason?: string;
  createdScheduleId?: string;
}

export default function ForwardedSchedulesPage() {
  const [page, setPage] = useState(0);
  const [selectedForward, setSelectedForward] = useState<ForwardedSchedule | null>(null);
  const [isScheduleDialogOpen, setIsScheduleDialogOpen] = useState(false);

  const { data: forwardsData, isLoading } = useForwardedSchedulesInbox(page, 10);
  const rejectMutation = useRejectForward();

  const forwards = forwardsData?.content || [];
  const totalPages = forwardsData?.totalPages || 0;

  const handleScheduleClick = useCallback((forward: ForwardedSchedule) => {
    setSelectedForward(forward);
    setIsScheduleDialogOpen(true);
  }, []);

  const handleReject = useCallback(async (forwardId: string, reason?: string) => {
    await rejectMutation.mutateAsync({ forwardId, reason });
  }, [rejectMutation]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING":
        return <Badge variant="default">Pending</Badge>;
      case "SCHEDULED":
        return <Badge variant="secondary" className="bg-green-100 text-green-800">Scheduled</Badge>;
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
          <h1 className="text-3xl font-bold tracking-tight">Forwarded Schedules</h1>
          <p className="text-muted-foreground">
            Schedules forwarded to you from other institutes
          </p>
        </div>
        <Badge variant="outline" className="text-lg px-4 py-2">
          <Forward className="mr-2 h-4 w-4" />
          {forwards.filter(f => f.status === "PENDING").length} Pending
        </Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Schedule Inbox</CardTitle>
          <CardDescription>
            Review and schedule forwarded subjects from other institutes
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
              <p className="text-muted-foreground">No forwarded schedules</p>
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Subject</TableHead>
                    <TableHead>Details</TableHead>
                    <TableHead>From</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {forwards.map((forward: ForwardedSchedule) => (
                    <TableRow key={forward.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">
                            {forward.subjectCode} - {forward.subjectName}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {forward.units} units • Lec: {forward.lec} • Lab: {forward.lab} • Prep: {forward.prep}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 text-sm">
                          <Badge variant="outline">
                            {getYearLevelDisplay(forward.yearLevel)}
                          </Badge>
                          <Badge variant="outline">
                            {getSemesterDisplay(forward.semester)}
                          </Badge>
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
                          {format(new Date(forward.forwardedAt), "MMM dd, yyyy")}
                        </div>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(forward.status)}
                      </TableCell>
                      <TableCell className="text-right">
                        {forward.status === "PENDING" && (
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleReject(forward.id)}
                              disabled={rejectMutation.isPending}
                            >
                              Reject
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => handleScheduleClick(forward)}
                            >
                              <Calendar className="mr-1 h-3 w-3" />
                              Schedule
                            </Button>
                          </div>
                        )}
                        {forward.status === "SCHEDULED" && (
                          <span className="text-sm text-green-600">✓ Scheduled</span>
                        )}
                        {forward.status === "REJECTED" && (
                          <span className="text-sm text-muted-foreground">Rejected</span>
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
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={page === totalPages - 1}
              >
                Next
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {selectedForward && (
        <ScheduleForwardedDialog
          forward={selectedForward}
          open={isScheduleDialogOpen}
          onOpenChange={(open) => {
            setIsScheduleDialogOpen(open);
            if (!open) setSelectedForward(null);
          }}
        />
      )}
    </div>
  );
}