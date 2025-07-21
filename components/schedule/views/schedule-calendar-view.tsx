"use client";

import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { useScheduleContext } from "../schedule-context";
import type { Schedule } from "@/lib/types";
import type { ScheduleViewItemDto } from "../types";

interface ScheduleCalendarViewProps {
  schedules: Schedule[] | ScheduleViewItemDto[];
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const TIME_SLOTS = [
  '7:00 AM', '8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
  '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM', '6:00 PM',
  '7:00 PM', '8:00 PM'
];

export function ScheduleCalendarView({ schedules }: ScheduleCalendarViewProps) {
  const { config } = useScheduleContext();

  // Group schedules by day and time
  const scheduleGrid = useMemo(() => {
    const grid: Record<string, Record<string, any[]>> = {};
    
    DAYS.forEach(day => {
      grid[day] = {};
      TIME_SLOTS.forEach(time => {
        grid[day][time] = [];
      });
    });

    schedules.forEach((schedule: any) => {
      const day = schedule.day;
      const timeSlot = schedule.timeSlot || `${schedule.timeFrom || schedule.startTime}`;
      
      if (grid[day] && grid[day][timeSlot]) {
        grid[day][timeSlot].push(schedule);
      }
    });

    return grid;
  }, [schedules]);

  const getScheduleClassName = (schedule: any) => {
    const classes = [
      'p-2 text-xs rounded-md border cursor-pointer transition-colors',
      'hover:shadow-md'
    ];

    // Highlight based on context
    if (config.ui.calendarConfig?.highlightEntity) {
      if (config.type === 'faculty' && schedule.facultyId === config.entityId) {
        classes.push('bg-blue-50 border-blue-300 dark:bg-blue-900/20');
      } else if (config.type === 'room' && schedule.roomId === config.entityId) {
        classes.push('bg-green-50 border-green-300 dark:bg-green-900/20');
      } else if (config.type === 'section' && schedule.sectionId === config.entityId) {
        classes.push('bg-purple-50 border-purple-300 dark:bg-purple-900/20');
      } else {
        classes.push('bg-gray-50 dark:bg-gray-800');
      }
    } else {
      // Color by modality
      switch (schedule.modality || schedule.deliveryMode) {
        case 'FACE_TO_FACE':
        case 'F2F':
          classes.push('bg-blue-50 border-blue-300 dark:bg-blue-900/20');
          break;
        case 'ONLINE':
          classes.push('bg-green-50 border-green-300 dark:bg-green-900/20');
          break;
        case 'HYBRID':
          classes.push('bg-orange-50 border-orange-300 dark:bg-orange-900/20');
          break;
        case 'MODULAR':
          classes.push('bg-purple-50 border-purple-300 dark:bg-purple-900/20');
          break;
        case 'BLENDED_FLEXIBLE':
          classes.push('bg-yellow-50 border-yellow-300 dark:bg-yellow-900/20');
          break;
        default:
          classes.push('bg-gray-50 dark:bg-gray-800');
      }
    }

    return cn(...classes);
  };

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[1200px]">
        {/* Header */}
        <div className="grid grid-cols-8 gap-2 mb-2">
          <div className="text-sm font-medium text-muted-foreground">Time</div>
          {DAYS.map(day => (
            <div key={day} className="text-sm font-medium text-center">
              {day}
            </div>
          ))}
        </div>

        {/* Time slots */}
        {TIME_SLOTS.map(time => (
          <div key={time} className="grid grid-cols-8 gap-2 mb-2">
            <div className="text-sm text-muted-foreground">{time}</div>
            {DAYS.map(day => (
              <div
                key={`${day}-${time}`}
                className="min-h-[80px] p-1 border rounded-md bg-gray-50/50 dark:bg-gray-900/20"
              >
                {scheduleGrid[day][time].map((schedule: any, idx: number) => (
                  <div
                    key={schedule.id || idx}
                    className={getScheduleClassName(schedule)}
                  >
                    <div className="font-medium">
                      {schedule.courseCode || schedule.courseName}
                    </div>
                    {config.type !== 'room' && schedule.room && (
                      <div className="text-muted-foreground">Room: {schedule.room}</div>
                    )}
                    {config.type !== 'faculty' && schedule.faculty && (
                      <div className="text-muted-foreground">{schedule.faculty}</div>
                    )}
                    {config.type !== 'section' && schedule.section && (
                      <div className="text-muted-foreground">Sec: {schedule.section}</div>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}