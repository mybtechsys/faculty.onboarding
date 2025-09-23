"use client";

import { useEffect, useState, useRef } from "react";
import { Calendar, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScheduleTableGrid } from "@/app/dashboard/schedule/components/schedule-table-grid";
import { ExportMenu } from "@/app/dashboard/schedule/components/export-menu";
import { useProgramAdminSchedules } from "../../schedules/hooks/use-program-admin-schedules";
import type { ScheduleData } from "@/app/dashboard/schedule/data/schema";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface RoomScheduleViewDialogProps {
  room: any;
  isOpen: boolean;
  onClose: () => void;
  semester?: string;
  academicYear?: string;
}

export function RoomScheduleViewDialog({
  room,
  isOpen,
  onClose,
  semester = "FIRST",
  academicYear = "2024-2025",
}: RoomScheduleViewDialogProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [schedules, setSchedules] = useState<ScheduleData[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch schedules for this room
  useEffect(() => {
    if (isOpen && room) {
      fetchRoomSchedules();
    }
  }, [isOpen, room, semester, academicYear]);

  const fetchRoomSchedules = async () => {
    if (!room?.id) return;

    setIsLoading(true);
    try {
      // Fetch schedules filtered by room
      const response = await fetch(`/api/program-administrator/schedules?roomId=${room.id}&semester=${semester}&academicYear=${academicYear}`);
      const data = await response.json();

      if (data.success && data.data?.content) {
        setSchedules(data.data.content);
      } else {
        setSchedules([]);
      }
    } catch (error) {
      console.error("Error fetching room schedules:", error);
      setSchedules([]);
    } finally {
      setIsLoading(false);
    }
  };

  const roomDetails = {
    name: room?.roomNumber || "Room",
    location: room?.location,
    capacity: room?.capacity,
    isLecture: room?.isLecture,
    isLaboratory: room?.isLaboratory,
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader className="flex-shrink-0 pb-4 border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              <DialogTitle className="text-xl">Room Schedule - {roomDetails.name}</DialogTitle>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-6 w-6 rounded-full"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
            <span>Location: {roomDetails.location || "N/A"}</span>
            <span>Capacity: {roomDetails.capacity || 0}</span>
            {roomDetails.isLecture && (
              <Badge variant="secondary" className="text-xs">Lecture</Badge>
            )}
            {roomDetails.isLaboratory && (
              <Badge variant="secondary" className="text-xs">Laboratory</Badge>
            )}
            <Badge variant="outline" className="text-xs">
              {semester} Semester {academicYear}
            </Badge>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-auto p-4">
          <div className="mb-4 flex justify-end">
            <ExportMenu
              schedules={schedules}
              entityName={roomDetails.name}
              semester={semester}
              gridRef={gridRef}
              entityType="ROOM"
              entityData={room}
              academicYear={academicYear}
            />
          </div>

          <div ref={gridRef} className="bg-white rounded-lg border">
            {isLoading ? (
              <div className="p-8 space-y-4">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-64 w-full" />
              </div>
            ) : schedules.length > 0 ? (
              <ScheduleTableGrid
                schedules={schedules}
                viewOnlyMode={true}
                onScheduleClick={(schedule) => {
                  console.log("Schedule clicked:", schedule);
                }}
              />
            ) : (
              <div className="p-12 text-center text-muted-foreground">
                <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium">No schedules found</p>
                <p className="text-sm mt-2">
                  This room has no schedules for {semester} Semester {academicYear}
                </p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}