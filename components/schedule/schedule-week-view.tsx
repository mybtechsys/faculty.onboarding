"use client";

import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";

interface Schedule {
  id: string;
  day: string;
  timeSlot?: string;
  timeFrom?: string;
  timeTo?: string;
  startTime?: string;
  endTime?: string;
  courseCode?: string;
  courseName?: string;
  room?: string;
  section?: string;
  studentGroup?: string;
  deliveryMode?: string;
}

interface ScheduleWeekViewProps {
  schedules: Schedule[];
  viewType?: "faculty" | "room" | "section";
  entityId?: string;
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const TIME_SLOTS = [
  '7:00 AM', '8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
  '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM', '6:00 PM',
  '7:00 PM', '8:00 PM'
];

export function ScheduleWeekView({ schedules, viewType = "faculty" }: ScheduleWeekViewProps) {
  // Group schedules by day and time
  const scheduleGrid = useMemo(() => {
    const grid: Record<string, Record<string, Schedule[]>> = {};
    
    DAYS.forEach(day => {
      grid[day] = {};
      TIME_SLOTS.forEach(time => {
        grid[day][time] = [];
      });
    });

    schedules.forEach((schedule) => {
      const day = schedule.day;
      const timeSlot = schedule.timeSlot || schedule.timeFrom || schedule.startTime || '';
      
      // Normalize time format to match TIME_SLOTS
      const normalizedTime = normalizeTimeFormat(timeSlot);
      
      if (grid[day] && grid[day][normalizedTime]) {
        grid[day][normalizedTime].push(schedule);
      }
    });

    return grid;
  }, [schedules]);

  // Helper function to normalize time format
  function normalizeTimeFormat(time: string): string {
    if (!time) return '';
    
    // Try to match with existing TIME_SLOTS
    const matchedSlot = TIME_SLOTS.find(slot => 
      slot.toLowerCase() === time.toLowerCase() ||
      slot.replace(/\s/g, '') === time.replace(/\s/g, '')
    );
    
    if (matchedSlot) return matchedSlot;
    
    // Try to parse and format the time
    const timeMatch = time.match(/(\d{1,2}):?(\d{2})?\s*(AM|PM|am|pm)?/);
    if (timeMatch) {
      let hour = parseInt(timeMatch[1]);
      const period = timeMatch[3]?.toUpperCase() || (hour >= 12 ? 'PM' : 'AM');
      
      if (hour === 0) hour = 12;
      if (period === 'PM' && hour < 12) hour += 12;
      if (period === 'AM' && hour === 12) hour = 0;
      
      const displayHour = hour === 0 ? 12 : (hour > 12 ? hour - 12 : hour);
      const displayPeriod = hour >= 12 ? 'PM' : 'AM';
      
      return `${displayHour}:00 ${displayPeriod}`;
    }
    
    return time;
  }

  // Get color based on delivery mode or other criteria
  function getScheduleColor(schedule: Schedule): string {
    const mode = schedule.deliveryMode?.toLowerCase();
    if (mode?.includes('online')) return 'bg-blue-100 border-blue-300 text-blue-900';
    if (mode?.includes('hybrid')) return 'bg-purple-100 border-purple-300 text-purple-900';
    return 'bg-green-100 border-green-300 text-green-900';
  }

  return (
    <div className="w-full overflow-x-auto">
      <div className="min-w-[800px]">
        {/* Header */}
        <div className="grid grid-cols-8 gap-1 mb-2">
          <div className="p-2 text-sm font-medium text-muted-foreground">Time</div>
          {DAYS.map(day => (
            <div key={day} className="p-2 text-sm font-medium text-center">
              {day}
            </div>
          ))}
        </div>

        {/* Time slots */}
        {TIME_SLOTS.map(timeSlot => {
          const hasSchedule = DAYS.some(day => scheduleGrid[day][timeSlot]?.length > 0);
          
          return (
            <div key={timeSlot} className={cn("grid grid-cols-8 gap-1", !hasSchedule && "hover:bg-muted/30")}>
              <div className="p-2 text-sm text-muted-foreground border-r">
                {timeSlot}
              </div>
              
              {DAYS.map(day => {
                const daySchedules = scheduleGrid[day][timeSlot] || [];
                
                return (
                  <div key={`${day}-${timeSlot}`} className="min-h-[60px] p-1">
                    {daySchedules.map((schedule, idx) => (
                      <Card
                        key={schedule.id || idx}
                        className={cn(
                          "p-2 mb-1 cursor-pointer transition-all hover:shadow-md",
                          getScheduleColor(schedule)
                        )}
                      >
                        <div className="space-y-1">
                          <p className="font-medium text-xs">
                            {schedule.courseCode || schedule.courseName}
                          </p>
                          {schedule.section && (
                            <p className="text-xs opacity-90">
                              Section: {schedule.section}
                            </p>
                          )}
                          {schedule.room && (
                            <p className="text-xs opacity-90">
                              Room: {schedule.room}
                            </p>
                          )}
                          {schedule.studentGroup && (
                            <p className="text-xs opacity-90">
                              {schedule.studentGroup}
                            </p>
                          )}
                        </div>
                      </Card>
                    ))}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}