"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Calendar, Clock, User, BookOpen, AlertCircle } from "lucide-react";
import api from "@/lib/api";
import { toast } from "sonner";
import { useSectionSchedules, useUpdateForwardStatus } from "../hooks/use-forwarded-subjects";
import { useCreateSchedule } from "@/app/dashboard/schedule/hooks/use-schedules";
import { useFaculty } from "@/app/dashboard/faculty/hooks/use-faculty";
import { useRooms } from "@/app/dashboard/rooms/hooks/use-rooms";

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
  sourceSection: {
    id: string;
    name: string;
  };
  sourceSectionName: string;
  targetInstitute: {
    id: string;
    name: string;
  };
  targetInstituteName: string;
  yearLevel: string;
  semester: string;
  academicYear: string;
}

interface ScheduleForwardedSubjectDialogProps {
  forward: ForwardedSubject;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const DAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
const TIME_SLOTS = [
  "07:00", "07:30", "08:00", "08:30", "09:00", "09:30",
  "10:00", "10:30", "11:00", "11:30", "12:00", "12:30",
  "13:00", "13:30", "14:00", "14:30", "15:00", "15:30",
  "16:00", "16:30", "17:00", "17:30", "18:00", "18:30",
  "19:00", "19:30", "20:00"
];

export function ScheduleForwardedSubjectDialog({
  forward,
  open,
  onOpenChange,
}: ScheduleForwardedSubjectDialogProps) {
  const [selectedSection, setSelectedSection] = useState<string>("");
  const [selectedDay, setSelectedDay] = useState<string>("");
  const [startTime, setStartTime] = useState<string>("");
  const [endTime, setEndTime] = useState<string>("");
  const [selectedFaculty, setSelectedFaculty] = useState<string>("");
  const [selectedRoom, setSelectedRoom] = useState<string>("");
  const [modality, setModality] = useState<string>("FACE_TO_FACE");
  const [notes, setNotes] = useState<string>("");
  const [sections, setSections] = useState<any[]>([]);
  const [isLoadingSections, setIsLoadingSections] = useState(false);

  const { data: sectionSchedules = [] } = useSectionSchedules(selectedSection);
  const { data: facultyData } = useFaculty();
  const { data: roomsData } = useRooms();
  const updateStatusMutation = useUpdateForwardStatus();
  const createScheduleMutation = useCreateSchedule();

  const faculty = facultyData?.content || [];
  const rooms = roomsData?.content || [];

  // Load sections for the current institute matching year level and semester
  useEffect(() => {
    if (open && forward) {
      loadSections();
    }
  }, [open, forward]);

  const loadSections = async () => {
    setIsLoadingSections(true);
    try {
      // Load sections for the target institute that match the subject's year level and semester
      const params = new URLSearchParams({
        yearLevel: forward.yearLevel || "",
        semester: forward.semester || "",
        academicYear: forward.academicYear || "",
      });

      const response = await api.get(`/sections?${params}`);
      const data = response.data?.data || response.data;
      const sectionList = Array.isArray(data.content) ? data.content :
                         Array.isArray(data) ? data : [];
      setSections(sectionList);
    } catch (error) {
      console.error("Failed to load sections:", error);
      toast.error("Failed to load sections");
    } finally {
      setIsLoadingSections(false);
    }
  };

  // Build schedule grid data
  const scheduleGrid = DAYS.reduce((acc, day) => {
    acc[day] = {};
    TIME_SLOTS.forEach(time => {
      const schedule = sectionSchedules.find((s: any) =>
        s.dayOfWeek === day &&
        s.startTime <= time &&
        s.endTime > time
      );
      acc[day][time] = schedule;
    });
    return acc;
  }, {} as Record<string, Record<string, any>>);

  // Check for time conflicts
  const hasConflict = (day: string, start: string, end: string) => {
    return sectionSchedules.some((schedule: any) =>
      schedule.dayOfWeek === day &&
      ((schedule.startTime >= start && schedule.startTime < end) ||
       (schedule.endTime > start && schedule.endTime <= end) ||
       (schedule.startTime <= start && schedule.endTime >= end))
    );
  };

  const handleSchedule = async () => {
    if (!selectedSection || !selectedDay || !startTime || !endTime || !selectedFaculty || !selectedRoom) {
      toast.error("Please fill in all required fields");
      return;
    }

    // Validate minimum 1-hour duration
    const startIdx = TIME_SLOTS.indexOf(startTime);
    const endIdx = TIME_SLOTS.indexOf(endTime);

    if (endIdx <= startIdx) {
      toast.error("End time must be after start time");
      return;
    }

    // Each slot is 30 minutes, so minimum 2 slots for 1 hour
    if (endIdx - startIdx < 2) {
      toast.error("Schedule duration must be at least 1 hour");
      return;
    }

    if (hasConflict(selectedDay, startTime, endTime)) {
      toast.error("Time slot conflicts with existing schedule");
      return;
    }

    try {
      // Create the schedule
      await createScheduleMutation.mutateAsync({
        subjectId: forward.subject.id,
        sectionId: selectedSection,
        facultyId: selectedFaculty,
        roomId: selectedRoom,
        dayOfWeek: selectedDay,
        startTime,
        endTime,
        modality,
        notes,
      });

      // Update forward status to SCHEDULED
      await updateStatusMutation.mutateAsync({
        forwardId: forward.id,
        status: 'SCHEDULED'
      });

      onOpenChange(false);
    } catch (error) {
      console.error("Failed to schedule:", error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Schedule Forwarded Subject</DialogTitle>
          <DialogDescription>
            Plot the schedule for the forwarded subject while viewing existing section schedules
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4">
          {/* Subject Information */}
          <Card className="p-4">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-muted-foreground" />
                  <span className="font-semibold">
                    {forward.subjectCode} - {forward.subjectName}
                  </span>
                </div>
                <div className="text-sm text-muted-foreground">
                  {forward.units} units • Lec: {forward.lec} • Lab: {forward.lab} • Prep: {forward.prep}
                </div>
                <div className="text-sm text-muted-foreground">
                  From Section: {forward.sourceSectionName} ({forward.targetInstituteName})
                </div>
              </div>
              <div className="flex gap-2">
                <Badge variant="outline">{forward.yearLevel.replace(/_/g, ' ')}</Badge>
                <Badge variant="outline">{forward.semester.replace(/_/g, ' ')}</Badge>
              </div>
            </div>
          </Card>

          {/* Schedule Grid */}
          <div>
            <Label className="mb-2">Current Section Schedule</Label>
            <Card className="p-4">
              <ScrollArea className="h-[200px] w-full">
                <div className="min-w-[800px]">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr>
                        <th className="text-left p-2 text-xs font-medium border">Time</th>
                        {DAYS.map(day => (
                          <th key={day} className="text-center p-2 text-xs font-medium border">
                            {day.slice(0, 3)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {TIME_SLOTS.map((time, idx) => (
                        <tr key={time}>
                          <td className="p-1 text-xs border font-medium">
                            {time}
                          </td>
                          {DAYS.map(day => {
                            const schedule = scheduleGrid[day][time];
                            const isSelected = selectedDay === day &&
                              startTime <= time && endTime > time;
                            const hasSchedule = !!schedule;
                            const isConflict = isSelected && hasSchedule;

                            return (
                              <td
                                key={`${day}-${time}`}
                                className={`p-1 border text-xs ${
                                  isConflict
                                    ? 'bg-red-100 text-red-700'
                                    : isSelected
                                    ? 'bg-blue-100 text-blue-700'
                                    : hasSchedule
                                    ? 'bg-gray-100'
                                    : 'hover:bg-gray-50 cursor-pointer'
                                }`}
                                onClick={() => {
                                  if (!hasSchedule && !isSelected) {
                                    setSelectedDay(day);
                                    setStartTime(time);
                                  }
                                }}
                              >
                                {schedule && (
                                  <div className="text-[10px] truncate">
                                    {schedule.subjectCode}
                                  </div>
                                )}
                                {isSelected && !hasSchedule && (
                                  <div className="text-[10px] font-semibold">
                                    NEW
                                  </div>
                                )}
                                {isConflict && (
                                  <AlertCircle className="h-3 w-3 mx-auto" />
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </ScrollArea>
              <div className="mt-2 flex items-center gap-4 text-xs">
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-gray-100 border"></div>
                  <span>Occupied</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-blue-100 border"></div>
                  <span>Selected</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-red-100 border"></div>
                  <span>Conflict</span>
                </div>
              </div>
            </Card>
          </div>

          {/* Section Selection */}
          <div>
            <Label htmlFor="section">Select Section to Schedule *</Label>
            <Select value={selectedSection} onValueChange={setSelectedSection}>
              <SelectTrigger>
                <SelectValue placeholder={isLoadingSections ? "Loading sections..." : "Select a section"} />
              </SelectTrigger>
              <SelectContent>
                {sections.map((section: any) => (
                  <SelectItem key={section.id} value={section.id}>
                    {section.name} - {section.yearLevel} ({section.semester})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {sections.length === 0 && !isLoadingSections && (
              <p className="text-xs text-amber-600 mt-1">
                No sections found matching the subject's year level and semester.
                Please create appropriate sections first.
              </p>
            )}
          </div>

          {/* Schedule Details Form */}
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div>
              <Label htmlFor="day">Day of Week *</Label>
              <Select value={selectedDay} onValueChange={setSelectedDay}>
                <SelectTrigger>
                  <SelectValue placeholder="Select day" />
                </SelectTrigger>
                <SelectContent>
                  {DAYS.map(day => (
                    <SelectItem key={day} value={day}>{day}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="time">Time Slot *</Label>
              <div className="flex gap-2">
                <Select value={startTime} onValueChange={setStartTime}>
                  <SelectTrigger>
                    <SelectValue placeholder="Start" />
                  </SelectTrigger>
                  <SelectContent>
                    {TIME_SLOTS.map(time => (
                      <SelectItem key={time} value={time}>{time}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={endTime} onValueChange={setEndTime}>
                  <SelectTrigger>
                    <SelectValue placeholder="End" />
                  </SelectTrigger>
                  <SelectContent>
                    {TIME_SLOTS.filter(time => time > startTime).map(time => (
                      <SelectItem key={time} value={time}>{time}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="faculty">Faculty *</Label>
              <Select value={selectedFaculty} onValueChange={setSelectedFaculty}>
                <SelectTrigger>
                  <SelectValue placeholder="Select faculty" />
                </SelectTrigger>
                <SelectContent>
                  {faculty.map((f: any) => (
                    <SelectItem key={f.id} value={f.id}>
                      {f.firstName} {f.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="room">Room *</Label>
              <Select value={selectedRoom} onValueChange={setSelectedRoom}>
                <SelectTrigger>
                  <SelectValue placeholder="Select room" />
                </SelectTrigger>
                <SelectContent>
                  {rooms.map((r: any) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.roomNumber} - {r.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="modality">Modality</Label>
              <Select value={modality} onValueChange={setModality}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="FACE_TO_FACE">Face to Face</SelectItem>
                  <SelectItem value="ONLINE">Online</SelectItem>
                  <SelectItem value="HYBRID">Hybrid</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="col-span-2">
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Additional notes about this schedule..."
                rows={2}
              />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSchedule}
            disabled={
              !selectedSection ||
              !selectedDay ||
              !startTime ||
              !endTime ||
              !selectedFaculty ||
              !selectedRoom ||
              updateStatusMutation.isPending ||
              createScheduleMutation.isPending ||
              (selectedSection && hasConflict(selectedDay, startTime, endTime))
            }
          >
            <Calendar className="mr-2 h-4 w-4" />
            Create Schedule
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}