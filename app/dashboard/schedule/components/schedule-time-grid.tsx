"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { 
  groupSchedulesByDay, 
  getTimeSlots, 
  isScheduleInTimeSlot, 
  formatScheduleDisplay,
  getScheduleDuration,
  getScheduleColor
} from "../hooks/use-schedule-viewer";
import type { ScheduleData } from "../data/schema";

interface ScheduleTimeGridProps {
  schedules: ScheduleData[];
  onScheduleClick?: (schedule: ScheduleData) => void;
}

export function ScheduleTimeGrid({ schedules, onScheduleClick }: ScheduleTimeGridProps) {
  const [hoveredSchedule, setHoveredSchedule] = useState<string | null>(null);
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const timeSlots = getTimeSlots();
  const schedulesByDay = groupSchedulesByDay(schedules);

  // Function to get schedules for a specific day and time slot
  const getSchedulesForSlot = (day: string, timeSlotValue: string) => {
    const daySchedules = schedulesByDay[day.toUpperCase()] || [];
    return daySchedules.filter(schedule => {
      const startTime = parseTime(schedule.timeFrom);
      const slotTime = parseTime(timeSlotValue);
      
      // Check if this is the starting slot for the schedule
      return startTime === slotTime;
    });
  };

  // Helper to parse time string to minutes
  const parseTime = (timeStr: string): number => {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
  };

  // Function to check if a cell should be skipped (covered by a multi-slot schedule)
  const shouldSkipCell = (day: string, timeSlotValue: string): boolean => {
    const daySchedules = schedulesByDay[day.toUpperCase()] || [];
    const slotTime = parseTime(timeSlotValue);
    
    return daySchedules.some(schedule => {
      const startTime = parseTime(schedule.timeFrom);
      const endTime = parseTime(schedule.timeTo);
      
      // Skip if this slot is covered by a schedule but not the starting slot
      return slotTime > startTime && slotTime < endTime;
    });
  };

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[1200px]">
        {/* Header */}
        <div className="grid grid-cols-8 gap-0 border-b">
          <div className="p-3 font-semibold text-sm bg-muted">Time</div>
          {days.map((day) => (
            <div key={day} className="p-3 font-semibold text-sm bg-muted text-center">
              {day}
            </div>
          ))}
        </div>

        {/* Time slots */}
        {timeSlots.map((timeSlot) => (
          <div key={timeSlot.value} className="grid grid-cols-8 gap-0 border-b">
            <div className="p-3 text-sm font-medium bg-muted/50">
              {timeSlot.label}
            </div>
            {days.map((day) => {
              const schedulesInSlot = getSchedulesForSlot(day, timeSlot.value);
              const skipCell = shouldSkipCell(day, timeSlot.value);

              if (skipCell) {
                return null; // Skip rendering cells covered by multi-slot schedules
              }

              return (
                <div
                  key={`${day}-${timeSlot.value}`}
                  className="relative border-r min-h-[60px] p-1"
                >
                  {schedulesInSlot.map((schedule) => {
                    const duration = getScheduleDuration(schedule);
                    const colorClass = getScheduleColor(schedule);
                    
                    return (
                      <div
                        key={schedule.id}
                        className={cn(
                          "absolute inset-x-1 top-1 p-2 rounded-md border cursor-pointer transition-all",
                          "hover:shadow-md hover:z-10",
                          colorClass,
                          hoveredSchedule === schedule.id && "ring-2 ring-primary"
                        )}
                        style={{
                          height: `${duration * 60 - 8}px`, // 60px per slot minus padding
                          zIndex: hoveredSchedule === schedule.id ? 20 : 10
                        }}
                        onMouseEnter={() => setHoveredSchedule(schedule.id)}
                        onMouseLeave={() => setHoveredSchedule(null)}
                        onClick={() => onScheduleClick?.(schedule)}
                      >
                        <div className="text-xs font-medium line-clamp-1">
                          {schedule.courseName || schedule.code}
                        </div>
                        <div className="text-xs opacity-75 line-clamp-1 mt-0.5">
                          {schedule.roomName}
                        </div>
                        <div className="text-xs opacity-75 line-clamp-1">
                          {schedule.facultyName}
                        </div>
                        {duration > 1 && (
                          <div className="text-xs opacity-60 mt-1">
                            {schedule.timeFrom} - {schedule.timeTo}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="mt-4 p-4 bg-muted/30 rounded-lg">
        <h4 className="text-sm font-semibold mb-2">Legend</h4>
        <div className="flex flex-wrap gap-3 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-blue-100 border border-blue-300 rounded"></div>
            <span>Face to Face</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-100 border border-green-300 rounded"></div>
            <span>Online</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-purple-100 border border-purple-300 rounded"></div>
            <span>Hybrid</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-orange-100 border border-orange-300 rounded"></div>
            <span>Blended Flexible</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-yellow-100 border border-yellow-300 rounded"></div>
            <span>Modular</span>
          </div>
        </div>
      </div>
    </div>
  );
}