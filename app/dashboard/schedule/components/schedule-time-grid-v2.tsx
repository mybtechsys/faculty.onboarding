"use client";

import { useEffect, useState, useRef } from "react";
import { cn } from "@/lib/utils";
import { Plus, MoreVertical, Edit, Trash, Copy, Eye } from "lucide-react";
import {
  groupSchedulesByDay,
  getTimeSlots,
  getScheduleDuration,
  getScheduleColor,
} from "../utils/schedule-utils";
import type { ScheduleData } from "../data/schema";
import {
  mapScheduleStatus,
  mapModality,
  mapSetType,
} from "@/components/mappers/enum-mappers";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Helper functions for status display
function getStatusEmoji(status: string): string {
  switch (status?.toUpperCase()) {
    case "CREATED":
      return "✅";
    case "FORWARDED":
      return "📤";
    case "CANCELLED":
      return "❌";
    case "DISSOLVED":
      return "🚫";
    case "FINAL":
      return "✔️";
    default:
      return "📋";
  }
}

function formatTime(time: string): string {
  if (!time) return "";
  // Remove seconds if present (HH:MM:SS -> HH:MM)
  return time.substring(0, 5);
}

interface ScheduleTimeGridV2Props {
  schedules: ScheduleData[];
  onScheduleClick?: (schedule: ScheduleData) => void;
  onCellClick?: (day: string, timeFrom: string, timeTo: string) => void;
  isAddMode?: boolean;
  onEditSchedule?: (schedule: ScheduleData) => void;
  onDeleteSchedule?: (schedule: ScheduleData) => void;
  onDuplicateSchedule?: (schedule: ScheduleData) => void;
  onViewSchedule?: (schedule: ScheduleData) => void;
}

interface GridCell {
  day: string;
  time: string;
  isOccupied: boolean;
  schedules: ScheduleData[];
  isSkipped: boolean; // For multi-slot schedules
}

interface SelectionState {
  isDragging: boolean;
  startCell: { day: string; time: string } | null;
  endCell: { day: string; time: string } | null;
  hoveredCell: { day: string; time: string } | null;
}

export function ScheduleTimeGridV2({
  schedules,
  onScheduleClick,
  onCellClick,
  isAddMode = true,
  onEditSchedule,
  onDeleteSchedule,
  onDuplicateSchedule,
  onViewSchedule,
}: ScheduleTimeGridV2Props) {
  const [selection, setSelection] = useState<SelectionState>({
    isDragging: false,
    startCell: null,
    endCell: null,
    hoveredCell: null,
  });
  const [hoveredSchedule, setHoveredSchedule] = useState<string | null>(null);

  const gridRef = useRef<HTMLDivElement>(null);
  const days = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];
  const timeSlots = getTimeSlots();
  const schedulesByDay = groupSchedulesByDay(schedules);

  const parseTime = (timeStr: string): number => {
    const [hours, minutes] = timeStr.split(":").map(Number);
    return hours * 60 + minutes;
  };

  const getNextTimeSlot = (currentTime: string): string => {
    const currentIndex = timeSlots.findIndex(
      (slot) => slot.value === currentTime
    );
    if (currentIndex !== -1 && currentIndex < timeSlots.length - 1) {
      return timeSlots[currentIndex + 1].value;
    }
    const [hours, minutes] = currentTime.split(":").map(Number);
    const totalMinutes = hours * 60 + minutes + 30;
    const newHours = Math.floor(totalMinutes / 60);
    const newMinutes = totalMinutes % 60;
    return `${newHours.toString().padStart(2, "0")}:${newMinutes
      .toString()
      .padStart(2, "0")}`;
  };

  const createGridData = (): GridCell[][] => {
    const grid: GridCell[][] = [];

    for (const timeSlot of timeSlots) {
      const row: GridCell[] = [];

      for (const day of days) {
        const daySchedules = schedulesByDay[day.toUpperCase()] || [];
        const slotTime = parseTime(timeSlot.value);

        const schedulesInSlot = daySchedules.filter((schedule) => {
          const startTime = parseTime(schedule.timeFrom);
          return startTime === slotTime;
        });

        const isOccupied = daySchedules.some((schedule) => {
          const startTime = parseTime(schedule.timeFrom);
          const endTime = parseTime(schedule.timeTo);
          return slotTime >= startTime && slotTime < endTime;
        });

        const isSkipped = daySchedules.some((schedule) => {
          const startTime = parseTime(schedule.timeFrom);
          const endTime = parseTime(schedule.timeTo);
          return slotTime > startTime && slotTime < endTime;
        });

        row.push({
          day,
          time: timeSlot.value,
          isOccupied,
          schedules: schedulesInSlot,
          isSkipped,
        });
      }

      grid.push(row);
    }

    return grid;
  };

  const gridData = createGridData();

  const isInSelectionRange = (day: string, time: string): boolean => {
    if (!selection.isDragging || !selection.startCell || !selection.endCell) {
      return false;
    }

    if (selection.startCell.day !== day || selection.endCell.day !== day) {
      return false;
    }

    const startTime = parseTime(selection.startCell.time);
    const endTime = parseTime(selection.endCell.time);
    const currentTime = parseTime(time);

    return currentTime >= startTime && currentTime <= endTime;
  };

  const handleMouseDown = (day: string, time: string, isOccupied: boolean) => {
    if (!isAddMode || isOccupied) return;

    setSelection({
      isDragging: true,
      startCell: { day, time },
      endCell: { day, time },
      hoveredCell: null,
    });
  };

  const handleMouseUp = (day: string, time: string, isOccupied: boolean) => {
    if (!isAddMode || isOccupied || !selection.isDragging) return;

    if (selection.startCell) {
      const startTime = selection.startCell.time;
      const endTime = selection.endCell ? selection.endCell.time : time;
      const timeTo = getNextTimeSlot(endTime);

      onCellClick?.(day, startTime, timeTo);
    }

    setSelection({
      isDragging: false,
      startCell: null,
      endCell: null,
      hoveredCell: null,
    });
  };

  const handleCellHover = (day: string, time: string) => {
    if (!selection.isDragging || !selection.startCell) return;

    if (selection.startCell.day === day) {
      const startTime = parseTime(selection.startCell.time);
      const currentTime = parseTime(time);

      if (currentTime >= startTime) {
        setSelection((prev) => ({
          ...prev,
          endCell: { day, time },
          hoveredCell: { day, time },
        }));
      }
    }
  };

  const handleMouseLeave = () => {
    if (selection.isDragging && selection.startCell) {
      setSelection((prev) => ({
        ...prev,
        endCell: prev.startCell,
        hoveredCell: null,
      }));
    }
  };

  useEffect(() => {
    const handleGlobalMouseUp = () => {
      if (selection.isDragging && selection.startCell) {
        if (selection.endCell) {
          const startTime = selection.startCell.time;
          const endTime = selection.endCell.time;
          const timeTo = getNextTimeSlot(endTime);

          onCellClick?.(selection.startCell.day, startTime, timeTo);
        }

        setSelection({
          isDragging: false,
          startCell: null,
          endCell: null,
          hoveredCell: null,
        });
      }
    };

    if (selection.isDragging) {
      document.addEventListener("mouseup", handleGlobalMouseUp);
      return () => document.removeEventListener("mouseup", handleGlobalMouseUp);
    }
  }, [
    selection.isDragging,
    selection.startCell,
    selection.endCell,
    onCellClick,
  ]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && selection.isDragging) {
        setSelection({
          isDragging: false,
          startCell: null,
          endCell: null,
          hoveredCell: null,
        });
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [selection.isDragging]);

  return (
    <div className="overflow-x-auto">
      <div
        ref={gridRef}
        className="min-w-[1200px]"
        onMouseLeave={handleMouseLeave}
      >
        <div className="grid grid-cols-8 gap-0 border-b">
          <div className="p-3 font-semibold text-sm bg-muted">Time</div>
          {days.map((day) => (
            <div
              key={day}
              className="p-3 font-semibold text-sm bg-muted text-center"
            >
              {day}
            </div>
          ))}
        </div>
        {gridData.map((row, rowIndex) => (
          <div
            key={timeSlots[rowIndex].value}
            className="grid grid-cols-8 gap-0 border-b"
          >
            <div className="p-3 text-sm font-medium bg-muted/50">
              {timeSlots[rowIndex].label}
            </div>
            {row.map((cell, cellIndex) => {
              if (cell.isSkipped) {
                return null;
              }

              const isInRange = isInSelectionRange(cell.day, cell.time);
              const isStartCell =
                selection.startCell?.day === cell.day &&
                selection.startCell?.time === cell.time;
              const isEndCell =
                selection.endCell?.day === cell.day &&
                selection.endCell?.time === cell.time &&
                !isStartCell;

              return (
                <div
                  key={`${cell.day}-${cell.time}`}
                  className={cn(
                    "relative border-r min-h-[80px] p-1 transition-colors select-none",
                    !cell.isOccupied && isAddMode && "cursor-pointer",
                    !cell.isOccupied &&
                      !selection.isDragging &&
                      "hover:bg-muted/50",
                    isInRange &&
                      !cell.isOccupied &&
                      "bg-primary/20 border-primary/50",
                    isInRange &&
                      cell.isOccupied &&
                      "bg-orange-100 border-orange-300",
                    isStartCell &&
                      "bg-primary/30 border-2 border-primary ring-2 ring-primary/20",
                    isEndCell &&
                      "bg-primary/40 border-2 border-primary ring-2 ring-primary/30"
                  )}
                  onMouseDown={() =>
                    handleMouseDown(cell.day, cell.time, cell.isOccupied)
                  }
                  onMouseUp={() =>
                    handleMouseUp(cell.day, cell.time, cell.isOccupied)
                  }
                  onMouseEnter={() => handleCellHover(cell.day, cell.time)}
                >
                  {isStartCell && (
                    <div className="absolute top-1 left-1 bg-primary text-primary-foreground text-xs px-1 py-0.5 rounded z-30">
                      Start
                    </div>
                  )}
                  {isEndCell && (
                    <div className="absolute top-1 right-1 bg-primary text-primary-foreground text-xs px-1 py-0.5 rounded z-30">
                      End
                    </div>
                  )}

                  {!cell.isOccupied && !selection.isDragging && isAddMode && (
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                      <div className="bg-primary/10 rounded-md p-2">
                        <Plus className="h-4 w-4 text-primary/60" />
                      </div>
                    </div>
                  )}
                  {cell.schedules.map((schedule, index) => {
                    const duration = getScheduleDuration(schedule);
                    const colorClass = getScheduleColor(schedule);
                    const totalSchedules = cell.schedules.length;
                    
                    // Calculate horizontal positioning for multiple schedules
                    const scheduleWidth = totalSchedules > 1 ? `${100 / totalSchedules}%` : '100%';
                    const leftPosition = totalSchedules > 1 ? `${(index * 100) / totalSchedules}%` : '0%';

                    return (
                      <div
                        key={schedule.id}
                        className={cn(
                          "absolute top-1 p-2 rounded-md border cursor-pointer transition-all z-10",
                          "hover:shadow-md hover:z-20",
                          colorClass,
                          hoveredSchedule === schedule.id &&
                            "ring-2 ring-primary shadow-lg",
                          selection.isDragging && "pointer-events-none"
                        )}
                        style={{
                          height: `${duration * 80 - 8}px`,
                          width: scheduleWidth,
                          left: leftPosition,
                          zIndex: hoveredSchedule === schedule.id ? 25 : 15,
                        }}
                        onMouseEnter={() => !selection.isDragging && setHoveredSchedule(schedule.id)}
                        onMouseLeave={() => !selection.isDragging && setHoveredSchedule(null)}
                        onClick={(e) => {
                          if (!selection.isDragging) {
                            e.stopPropagation();
                            onScheduleClick?.(schedule);
                          }
                        }}
                      >
                        <div className="flex items-start justify-between mb-1">
                          <div className={`font-bold flex-1 pr-1 ${duration === 1 ? 'text-xs' : 'text-sm'} line-clamp-1`}>
                            {schedule.courseName || schedule.code}
                          </div>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <button
                                className="p-1 -mt-1 -mr-1 rounded hover:bg-black/10 transition-colors flex-shrink-0"
                                onClick={(e) => {
                                  if (!selection.isDragging) {
                                    e.stopPropagation();
                                  }
                                }}
                                disabled={selection.isDragging}
                              >
                                <MoreVertical className="h-3 w-3" />
                              </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" side="right" className="w-48">
                              {onEditSchedule && (
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onEditSchedule(schedule);
                                  }}
                                >
                                  <Edit className="mr-2 h-4 w-4" />
                                  Edit
                                </DropdownMenuItem>
                              )}
                              {onDuplicateSchedule && (
                                <DropdownMenuItem
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onDuplicateSchedule(schedule);
                                  }}
                                >
                                  <Copy className="mr-2 h-4 w-4" />
                                  Duplicate
                                </DropdownMenuItem>
                              )}
                              {onDeleteSchedule && (
                                <>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onDeleteSchedule(schedule);
                                    }}
                                    className="text-destructive focus:text-destructive"
                                  >
                                    <Trash className="mr-2 h-4 w-4" />
                                    Delete
                                  </DropdownMenuItem>
                                </>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                        
                        {/* Always show time for single slot schedules */}
                        {duration === 1 && (
                          <div className="text-xs opacity-80 font-medium">
                            {formatTime(schedule.timeFrom)} - {formatTime(schedule.timeTo)}
                          </div>
                        )}
                        
                        {/* Progressive information display based on duration */}
                        {duration > 1 && (
                          <>
                            {/* Time - always show for multi-slot */}
                            <div className="text-xs opacity-80 font-medium mb-1">
                              🕐 {formatTime(schedule.timeFrom)} - {formatTime(schedule.timeTo)}
                            </div>
                            
                            {/* Status - show for duration > 1 */}
                            {schedule.scheduleStatus && (
                              <div className="text-xs opacity-90 line-clamp-1 mb-1">
                                {getStatusEmoji(schedule.scheduleStatus)} {mapScheduleStatus(schedule.scheduleStatus)}
                              </div>
                            )}
                            
                            {/* Room - show for duration > 2 */}
                            {duration > 2 && schedule.roomName && (
                              <div className="text-xs opacity-90 line-clamp-1 mb-1">
                                📍 {schedule.roomName}
                              </div>
                            )}
                            
                            {/* Faculty - show for duration > 3 */}
                            {duration > 3 && schedule.facultyName && (
                              <div className="text-xs opacity-90 line-clamp-1 mb-1">
                                👨‍🏫 {schedule.facultyName}
                              </div>
                            )}
                            
                            {/* Modality - show for duration > 4 */}
                            {duration > 4 && schedule.modality && (
                              <div className="text-xs opacity-80 mb-1">
                                💻 {mapModality(schedule.modality)}
                              </div>
                            )}
                            
                            {/* Set Type - show for duration > 5 */}
                            {duration > 5 && schedule.setType && schedule.setType !== "NA" && (
                              <div className="text-xs opacity-80 mb-1">
                                🎯 {mapSetType(schedule.setType)}
                              </div>
                            )}
                            
                            {/* Academic Year - show for duration > 6 */}
                            {duration > 6 && schedule.academicYear && (
                              <div className="text-xs opacity-70">
                                📅 {schedule.academicYear}
                              </div>
                            )}
                          </>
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

      <div className="mt-4 p-4 bg-muted/30 rounded-lg">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-sm font-semibold">Legend</h4>
          {isAddMode && (
            <div className="flex flex-col gap-1 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                <span>
                  Click for 30min slot • Click and drag for longer periods
                </span>
              </div>
              {selection.isDragging && (
                <div className="text-xs">
                  Drag to extend selection • Press ESC to cancel
                </div>
              )}
            </div>
          )}
        </div>
        <div className="flex flex-wrap gap-3 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-orange-100 border border-orange-300 rounded flex items-center justify-center">
              <span className="text-[8px] font-bold">OL</span>
            </div>
            <span>Overload</span>
          </div>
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
            <div className="w-4 h-4 bg-yellow-100 border border-yellow-300 rounded"></div>
            <span>Modular</span>
          </div>
        </div>
      </div>
    </div>
  );
}
