"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { format24to12Hour } from "@/lib/utils/time-format";
import { SchedulePopover, ScheduleDetails } from "./schedule-popover";

export interface ScheduleItem {
  id: string;
  day:
    | "Monday"
    | "Tuesday"
    | "Wednesday"
    | "Thursday"
    | "Friday"
    | "Saturday"
    | "Sunday";
  startTime: string;
  endTime: string;
  title: string;
  subtitle?: string;
  location?: string;
  color?: string;
  // Additional fields for popover
  courseName?: string;
  faculty?: string;
  enrolledStudents?: number;
  capacity?: number;
  deliveryMode?: string;
}

interface WeeklyScheduleGridProps {
  schedules: ScheduleItem[];
  startHour?: number;
  endHour?: number;
  hourHeight?: number;
  showWeekend?: boolean;
  onEdit?: (schedule: ScheduleDetails) => void;
  onDelete?: (scheduleId: string) => void;
}

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function formatTime(hour: number): string {
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
  return `${displayHour}:00 ${period}`;
}

export function WeeklyScheduleGrid({
  schedules,
  startHour = 7,
  endHour = 20,
  hourHeight = 80,
  showWeekend = false,
  onEdit,
  onDelete,
}: WeeklyScheduleGridProps) {
  const days = showWeekend ? DAYS : WEEKDAYS;
  const hours = Array.from(
    { length: endHour - startHour },
    (_, i) => startHour + i
  );

  // Get current time and day
  const [currentTime, setCurrentTime] = React.useState(new Date());

  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // Update every minute

    return () => clearInterval(timer);
  }, []);

  const currentDay = DAYS[currentTime.getDay() - 1]; // getDay() returns 0 for Sunday
  const currentHour = currentTime.getHours();
  const currentMinute = currentTime.getMinutes();
  const currentTimeInMinutes = currentHour * 60 + currentMinute;
  const dayStartMinutes = startHour * 60;
  const dayEndMinutes = endHour * 60;

  const getCurrentTimePosition = () => {
    if (
      currentTimeInMinutes < dayStartMinutes ||
      currentTimeInMinutes > dayEndMinutes
    ) {
      return null;
    }
    return ((currentTimeInMinutes - dayStartMinutes) / 60) * hourHeight;
  };

  const currentTimePosition = getCurrentTimePosition();
  const isCurrentDayVisible = days.includes(currentDay);

  const getSchedulePosition = (schedule: ScheduleItem) => {
    const startMinutes = timeToMinutes(schedule.startTime);
    const endMinutes = timeToMinutes(schedule.endTime);
    const dayStartMinutes = startHour * 60;
    const dayEndMinutes = endHour * 60;

    const top = ((startMinutes - dayStartMinutes) / 60) * hourHeight;
    const height = ((endMinutes - startMinutes) / 60) * hourHeight;

    return { top, height };
  };

  const getSchedulesForDay = (day: string) => {
    return schedules.filter((schedule) => schedule.day === day);
  };

  const gridCols = showWeekend ? "grid-cols-7" : "grid-cols-6";

  return (
    <div className="relative overflow-auto bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="min-w-[1200px]">
        <div className="sticky top-0 z-10 bg-gray-50 border-b border-gray-200">
          <div className="grid grid-cols-[120px_1fr]">
            <div className="bg-gray-100"></div>
            <div className={cn("grid", gridCols)}>
              {days.map((day) => (
                <div
                  key={day}
                  className={cn(
                    "relative border-r border-gray-200 last:border-r-0 px-4 py-4 text-center",
                    isCurrentDayVisible && currentDay === day && "bg-red-50"
                  )}
                >
                  <div
                    className={cn(
                      "font-semibold text-sm",
                      isCurrentDayVisible && currentDay === day
                        ? "text-red-600"
                        : "text-gray-900"
                    )}
                  >
                    {day}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="relative bg-white">
          <div className="grid grid-cols-[120px_1fr]">
            <div className="bg-gray-50">
              {hours.map((hour, index) => (
                <div
                  key={hour}
                  className="relative text-right pr-4 text-sm text-gray-600"
                  style={{ height: `${hourHeight}px` }}
                >
                  <span className="absolute right-4 -top-2 font-medium">
                    {formatTime(hour)}
                  </span>
                </div>
              ))}
            </div>

            <div className={cn("grid relative", gridCols)}>
              {days.map((day, dayIndex) => (
                <div
                  key={day}
                  className={cn(
                    "relative border-r border-gray-200 last:border-r-0",
                    isCurrentDayVisible && currentDay === day && "bg-red-50/20"
                  )}
                >
                  {hours.map((hour, hourIndex) => (
                    <div
                      key={`${day}-${hour}`}
                      className={cn(
                        "border-b border-gray-200",
                        hour === 12 ? "border-b-2" : "",
                        hourIndex % 2 === 0 ? "bg-gray-50/30" : "bg-transparent"
                      )}
                      style={{ height: `${hourHeight}px` }}
                    >
                      {/* Half-hour line */}
                      <div className="absolute inset-x-0 top-1/2 border-t border-gray-100 border-dashed" />
                    </div>
                  ))}

                  {/* Current time indicator */}
                  {isCurrentDayVisible &&
                    currentDay === day &&
                    currentTimePosition !== null && (
                      <div
                        className="absolute left-0 right-0 z-[6] pointer-events-none"
                        style={{ top: `${currentTimePosition}px` }}
                      >
                        <div className="relative">
                          <div className="absolute -left-2 -top-2 w-4 h-4 bg-red-500 rounded-full" />
                          <div className="h-[2px] bg-red-500 shadow-sm" />
                          <div className="absolute -right-2 top-1/2 transform -translate-y-1/2 bg-red-500 text-white text-xs px-2 py-0.5 rounded">
                            {format24to12Hour(
                              `${currentHour}:${currentMinute
                                .toString()
                                .padStart(2, "0")}`
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                  {getSchedulesForDay(day).map((schedule) => {
                    const { top, height } = getSchedulePosition(schedule);
                    const scheduleDetails: ScheduleDetails = {
                      id: schedule.id,
                      courseCode: schedule.title,
                      courseName:
                        schedule.courseName || schedule.subtitle || "",
                      section: schedule.subtitle,
                      room: schedule.location,
                      faculty: schedule.faculty,
                      startTime: schedule.startTime,
                      endTime: schedule.endTime,
                      day: schedule.day,
                      color: schedule.color,
                      enrolledStudents: schedule.enrolledStudents,
                      capacity: schedule.capacity,
                      deliveryMode: schedule.deliveryMode,
                    };

                    return (
                      <SchedulePopover
                        key={schedule.id}
                        schedule={scheduleDetails}
                        onEdit={onEdit}
                        onDelete={onDelete}
                      >
                        <div
                          className={cn(
                            "absolute mx-1 rounded-lg overflow-hidden",
                            "shadow-sm hover:shadow-lg transition-all duration-200 hover:z-[5] cursor-pointer",
                            "border-l-4",
                            schedule.color ||
                              "bg-blue-50 border-blue-500 text-blue-900"
                          )}
                          style={{
                            top: `${top + 2}px`,
                            left: "4px",
                            right: "4px",
                            height: `${height - 4}px`,
                            minHeight: "60px",
                          }}
                        >
                          <div className="flex flex-col h-full p-3">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1 min-w-0">
                                <div className="font-semibold text-sm truncate">
                                  {schedule.title}
                                </div>
                                {schedule.subtitle && (
                                  <div className="text-xs opacity-75 truncate mt-0.5">
                                    {schedule.subtitle}
                                  </div>
                                )}
                              </div>
                              <div className="text-[10px] opacity-60 whitespace-nowrap">
                                {format24to12Hour(schedule.startTime)}
                              </div>
                            </div>
                            {schedule.location && (
                              <div className="flex items-center gap-1 mt-auto">
                                <svg
                                  className="w-3 h-3 opacity-60"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                                  />
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                                  />
                                </svg>
                                <span className="text-xs opacity-75 truncate">
                                  {schedule.location}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </SchedulePopover>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
