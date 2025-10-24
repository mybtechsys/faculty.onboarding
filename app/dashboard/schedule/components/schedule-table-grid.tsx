"use client";

import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Plus, MapPin } from "lucide-react";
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

interface ScheduleTableGridProps {
  schedules: ScheduleData[];
  onScheduleClick?: (schedule: ScheduleData) => void;
  onCellClick?: (day: string, timeFrom: string, timeTo: string) => void;
  isAddMode?: boolean;
  onEditSchedule?: (schedule: ScheduleData) => void;
  onDeleteSchedule?: (schedule: ScheduleData) => void;
  onDuplicateSchedule?: (schedule: ScheduleData) => void;
  onViewSchedule?: (schedule: ScheduleData) => void;
  viewOnlyMode?: boolean;
  onQuickAdd?: (day: string, timeFrom: string, timeTo: string) => void;
  quickAddData?: any;
  highlightedSubjectId?: string;
}

interface GridCell {
  day: string;
  timeSlot: string;
  timeValue: string;
  schedules: ScheduleData[];
  isOccupied: boolean;
  isPartiallyOccupied: boolean; // True if only the top half is occupied (schedule ends here)
  occupyingSchedule?: ScheduleData;
}

interface SelectionState {
  isDragging: boolean;
  startCell: { day: string; timeValue: string; isPartial?: boolean } | null;
  endCell: { day: string; timeValue: string } | null;
}

export function ScheduleTableGrid({
  schedules,
  onScheduleClick,
  onCellClick,
  isAddMode = true,
  onEditSchedule,
  onDeleteSchedule,
  onDuplicateSchedule,
  onViewSchedule,
  viewOnlyMode = false,
  onQuickAdd,
  quickAddData,
  highlightedSubjectId,
}: ScheduleTableGridProps) {
  const [selection, setSelection] = useState<SelectionState>({
    isDragging: false,
    startCell: null,
    endCell: null,
  });
  const [hoveredSchedule, setHoveredSchedule] = useState<string | null>(null);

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
    // Handle both "HH:MM" and "HH:MM:SS" formats
    const parts = timeStr.split(":");
    const hours = parseInt(parts[0], 10);
    const minutes = parseInt(parts[1], 10);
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
          // Only show the schedule in its START time slot for rendering
          // This prevents duplicate rendering of the same schedule
          return startTime === slotTime;
        });

        // Find which schedule (if any) occupies this time slot
        const occupyingSchedule = daySchedules.find((schedule) => {
          const startTime = parseTime(schedule.timeFrom);
          const endTime = parseTime(schedule.timeTo);
          return slotTime >= startTime && slotTime <= endTime;
        });

        // Check if this slot is partially occupied (a schedule ends here)
        const isPartiallyOccupied = daySchedules.some((schedule) => {
          const endTime = parseTime(schedule.timeTo);
          const duration = getScheduleDuration(schedule);
          return duration > 1 && slotTime === endTime;
        });

        // A slot is fully occupied if there's a schedule in it and it's not just ending there
        const isFullyOccupied = !!occupyingSchedule && !isPartiallyOccupied;

        row.push({
          day,
          timeSlot: timeSlot.label,
          timeValue: timeSlot.value,
          schedules: schedulesInSlot,
          isOccupied: isFullyOccupied,
          isPartiallyOccupied,
          occupyingSchedule,
        });
      }

      grid.push(row);
    }

    return grid;
  };

  const gridData = createGridData();

  const isInSelectionRange = (day: string, timeValue: string): boolean => {
    if (!selection.isDragging || !selection.startCell || !selection.endCell) {
      return false;
    }

    if (selection.startCell.day !== day || selection.endCell.day !== day) {
      return false;
    }

    const startTime = parseTime(selection.startCell.timeValue);
    const endTime = parseTime(selection.endCell.timeValue);
    const currentTime = parseTime(timeValue);

    return currentTime >= startTime && currentTime <= endTime;
  };

  const handleCellMouseDown = (
    day: string,
    timeValue: string,
    isOccupied: boolean,
    isPartiallyOccupied: boolean
  ) => {
    // Don't start dragging if onCellClick is not provided (readOnly mode) or not in add mode
    // Allow clicking on partially occupied cells (bottom half is free)
    if (!isAddMode || (isOccupied && !isPartiallyOccupied) || !onCellClick) return;

    setSelection({
      isDragging: true,
      startCell: { day, timeValue, isPartial: isPartiallyOccupied },
      endCell: { day, timeValue },
    });
  };

  const handleCellMouseEnter = (day: string, timeValue: string) => {
    if (!selection.isDragging || !selection.startCell) return;

    if (selection.startCell.day === day) {
      const startTime = parseTime(selection.startCell.timeValue);
      const currentTime = parseTime(timeValue);

      if (currentTime >= startTime) {
        setSelection((prev) => ({
          ...prev,
          endCell: { day, timeValue },
        }));
      }
    }
  };

  const handleCellMouseUp = (day: string, timeValue: string) => {
    if (!selection.isDragging || !selection.startCell) return;

    const startTime = selection.startCell.timeValue;
    const endTimeSlot = selection.endCell
      ? selection.endCell.timeValue
      : timeValue;

    // Calculate the actual end time (next time slot after the selected end slot)
    const timeTo = getNextTimeSlot(endTimeSlot);

    onCellClick?.(day, startTime, timeTo);

    setSelection({
      isDragging: false,
      startCell: null,
      endCell: null,
    });
  };

  useEffect(() => {
    const handleGlobalMouseUp = () => {
      if (selection.isDragging && selection.startCell) {
        if (selection.endCell) {
          const startTime = selection.startCell.timeValue;
          const endTime = selection.endCell.timeValue;
          const timeTo = getNextTimeSlot(endTime);

          onCellClick?.(selection.startCell.day, startTime, timeTo);
        }

        setSelection({
          isDragging: false,
          startCell: null,
          endCell: null,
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

  const renderScheduleCard = (
    schedule: ScheduleData,
    cellIndex: number,
    totalInCell: number,
    cell: GridCell,
    rowIndex: number
  ) => {
    const duration = getScheduleDuration(schedule);
    // A schedule is forwarded if it has FORWARDED status
    // This should be set by the backend when creating from a forwarded subject
    const isForwarded = schedule.scheduleStatus === "FORWARDED";
    const colorClass = getScheduleColor(schedule);
    const isOverload = schedule.isOverload || false;
    const isSplitSchedule = schedule.isSplitSchedule || false;
    const isHighlightedSubject =
      highlightedSubjectId && schedule.subjectId === highlightedSubjectId;

    const scheduleWidth = totalInCell > 1 ? `${100 / totalInCell}%` : "100%";
    const leftPosition =
      totalInCell > 1 ? `${(cellIndex * 100) / totalInCell}%` : "0%";

    // Use 15-minute offset approach for cleaner visual separation
    // Each slot is 30 minutes, so 15 minutes = 50% of a slot = 32px
    const visualStartOffset = 32; // Start 15 minutes into first slot

    // Calculate the height to span multiple rows
    // Each row is h-16 (64px)
    // For a 7:30-9:00 schedule (duration = 3 slots):
    // - Base height: 3 * 64 = 192px (covers 7:30, 8:00, 8:30)
    // - We start 32px down (at 7:45 visual)
    // - We end at halfway through the last slot (32px reduction)
    // - Total height = base - start offset - end reduction
    const scheduleHeight = (duration * 64) - visualStartOffset - 32;

    // For the starting cell, show the schedule information
    return (
      <div
        key={schedule.id}
        className={cn(
          "absolute p-1 transition-all rounded-md overflow-hidden",
          // Color hierarchy:
          // 1. Highlighted forwarded subject (yellow)
          // 2. Forwarded schedule (purple)
          // 3. Regular schedule (default colors)
          isHighlightedSubject
            ? "bg-yellow-200 border-yellow-500 text-yellow-900"
            : isForwarded
            ? "bg-purple-200 border-purple-500 text-purple-900"
            : colorClass,
          !viewOnlyMode &&
            !isForwarded &&
            "cursor-pointer hover:shadow-md hover:z-10",
          isForwarded &&
            !isHighlightedSubject &&
            "cursor-not-allowed",
          !isForwarded && "cursor-pointer",
          "border-2",
          hoveredSchedule === schedule.id &&
            !isForwarded &&
            "ring-2 ring-primary shadow-lg",
          selection.isDragging && "pointer-events-none",
          isHighlightedSubject && "ring-2 ring-yellow-400",
          isForwarded && !isHighlightedSubject && "ring-1 ring-purple-300"
        )}
        style={{
          width: `calc(${scheduleWidth} - 4px)`, // Subtract for borders
          left: leftPosition,
          height: `${scheduleHeight - 4}px`, // Subtract 4px for borders
          // Always start 15 minutes (32px) into the first slot + 2px margin
          top: "34px",
          zIndex: hoveredSchedule === schedule.id ? 20 : 10, // Reduced z-index to prevent overlap with page elements
        }}
        onMouseEnter={() =>
          !selection.isDragging &&
          !isForwarded &&
          setHoveredSchedule(schedule.id)
        }
        onMouseLeave={() =>
          !selection.isDragging &&
          setHoveredSchedule(null)
        }
        onClick={(e) => {
          e.stopPropagation(); // Always stop propagation to prevent cell click

          // Don't allow clicking on forwarded schedules (unless highlighted for special case)
          if (isForwarded && !isHighlightedSubject) {
            return; // Disable click for forwarded schedules
          }
          // Always allow viewing schedule details, even in view-only mode
          if (!selection.isDragging) {
            onScheduleClick?.(schedule);
          }
        }}
        onMouseDown={(e) => {
          e.stopPropagation(); // Prevent starting drag selection when clicking on schedule
        }}
        onMouseUp={(e) => {
          e.stopPropagation(); // Prevent ending drag selection when releasing on schedule
        }}
      >
        <div className="flex flex-col h-full relative overflow-hidden p-2 justify-center items-center text-center">
          {/* Forwarded Badge */}
          {isForwarded && (
            <div className="absolute top-1 left-1 bg-amber-500 text-white text-xs font-bold px-2 py-1 rounded-full" style={{ zIndex: 45 }}>
              FWD
            </div>
          )}
          {/* Overload Badge */}
          {isOverload && (
            <div className="absolute top-1 right-1 bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded-full" style={{ zIndex: 45 }}>
              OL
            </div>
          )}

          {/* Split Schedule Badge (Duplicated) */}
          {isSplitSchedule && (
            <div className={`absolute top-1 ${isOverload ? 'right-12' : 'right-1'} bg-blue-500 text-white text-xs font-bold px-2 py-1 rounded-full`} style={{ zIndex: 45 }}>
              DS
            </div>
          )}

          {/* Course Code */}
          <div className="text-sm font-bold mb-1">{schedule.code || "N/A"}</div>

          {/* Room */}
          {schedule.roomName && (
            <div className="text-xs opacity-90 mb-0.5">{schedule.roomName}</div>
          )}

          {/* Faculty */}
          {schedule.facultyName && (
            <div className="text-xs opacity-80 mb-0.5 truncate w-full">
              {schedule.facultyName}
            </div>
          )}

          {/* Section */}
          {schedule.sectionName && (
            <div className="text-xs opacity-75 mb-0.5">
              {schedule.sectionName}
            </div>
          )}

          {/* Modality */}
          <div className="text-xs opacity-70">
            {schedule.modality === "FACE_TO_FACE"
              ? "Face to Face"
              : schedule.modality === "ONLINE"
              ? "Online"
              : schedule.modality === "HYBRID"
              ? "Hybrid"
              : schedule.modality === "MODULAR"
              ? "Modular"
              : schedule.modality === "BLENDED_FLEXIBLE"
              ? "Blended"
              : schedule.modality || "Not Set"}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse border border-gray-300">
        <thead>
          <tr>
            <th className="border border-gray-300 bg-muted p-2 text-sm font-semibold w-24">
              Time
            </th>
            {days.map((day) => (
              <th
                key={day}
                className="border border-gray-300 bg-muted p-2 text-sm font-semibold text-center min-w-32"
              >
                {day}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="relative">
          {gridData.map((row, rowIndex) => (
            <tr key={timeSlots[rowIndex].value}>
              <td className="border border-gray-300 bg-muted/50 p-2 text-sm font-medium text-center pointer-events-none select-none">
                {timeSlots[rowIndex].label}
              </td>

              {row.map((cell, cellIndex) => {
                const isInRange = isInSelectionRange(cell.day, cell.timeValue);
                const isStartCell =
                  selection.startCell?.day === cell.day &&
                  selection.startCell?.timeValue === cell.timeValue;
                const isEndCell =
                  selection.endCell?.day === cell.day &&
                  selection.endCell?.timeValue === cell.timeValue &&
                  !isStartCell;
                const isPartialStart = isStartCell && selection.startCell?.isPartial;

                return (
                  <td
                    key={`${cell.day}-${cell.timeValue}`}
                    className={cn(
                      "border border-gray-300 p-0 relative overflow-visible h-16",
                      (!cell.isOccupied || cell.isPartiallyOccupied) && isAddMode && "cursor-pointer",
                      !cell.isOccupied &&
                        !selection.isDragging &&
                        "hover:bg-muted/50",
                      cell.isPartiallyOccupied &&
                        !selection.isDragging &&
                        isAddMode &&
                        "hover:bg-gradient-to-b hover:from-transparent hover:via-transparent hover:to-muted/50"
                    )}
                    onMouseDown={() =>
                      handleCellMouseDown(
                        cell.day,
                        cell.timeValue,
                        cell.isOccupied,
                        cell.isPartiallyOccupied
                      )
                    }
                    onMouseEnter={() =>
                      handleCellMouseEnter(cell.day, cell.timeValue)
                    }
                    onMouseUp={() =>
                      handleCellMouseUp(cell.day, cell.timeValue)
                    }
                  >
                    {(!cell.isOccupied || cell.isPartiallyOccupied) && !selection.isDragging && isAddMode && (
                      <div className={cn(
                        "absolute flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity pointer-events-none", // Add pointer-events-none
                        cell.isPartiallyOccupied
                          ? "bottom-0 left-0 right-0 h-8" // Show in bottom half for partially occupied
                          : "inset-0" // Show in full cell for unoccupied
                      )} style={{ zIndex: 1 }}>
                        <div className="bg-primary/10 rounded-md p-2">
                          <Plus className="h-4 w-4 text-primary/60" />
                        </div>
                      </div>
                    )}

                    {/* Show schedule card only in the starting time slot */}
                    {cell.schedules.map((schedule, scheduleIndex) =>
                      renderScheduleCard(
                        schedule,
                        scheduleIndex,
                        cell.schedules.length,
                        cell,
                        rowIndex
                      )
                    )}

                    {/* Also check if any schedule ends at this slot and another starts here */}
                    {(() => {
                      const daySchedules = schedulesByDay[cell.day.toUpperCase()] || [];
                      const slotTime = parseTime(cell.timeValue);

                      // Find schedules that end at this exact time slot
                      const endingSchedules = daySchedules.filter((schedule) => {
                        const endTime = parseTime(schedule.timeTo);
                        const duration = getScheduleDuration(schedule);
                        return duration > 1 && endTime === slotTime;
                      });

                      // If there's a schedule ending here, render a visual indicator
                      if (endingSchedules.length > 0) {
                        return (
                          <div className="absolute top-0 left-0 right-0 h-8 bg-gradient-to-b from-transparent to-muted/20 pointer-events-none" style={{ zIndex: 1 }} />
                        );
                      }
                      return null;
                    })()}

                    {/* Selection visual indicators */}
                    {isStartCell && (
                      <div
                        className={cn(
                          "absolute left-0 right-0 bg-primary/30 pointer-events-none z-20",
                          isPartialStart
                            ? "bottom-0 h-8" // Start from bottom half if partial
                            : "inset-0" // Full cell if not partial
                        )}
                      >
                        <div className={cn(
                          "absolute left-1 bg-primary text-primary-foreground text-xs px-1 py-0.5 rounded",
                          isPartialStart ? "bottom-1" : "top-1"
                        )}>
                          Start
                        </div>
                      </div>
                    )}
                    {isEndCell && (
                      <div
                        className="absolute top-0 left-0 right-0 h-8 bg-primary/40 pointer-events-none z-20"
                      >
                        <div className="absolute top-1 right-1 bg-primary text-primary-foreground text-xs px-1 py-0.5 rounded">
                          End
                        </div>
                      </div>
                    )}
                    {/* Middle cells in range */}
                    {isInRange && !isStartCell && !isEndCell && (
                      <div className="absolute inset-0 bg-primary/20 pointer-events-none z-10" />
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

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
        <div className="flex flex-wrap gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-red-100 border-2 border-red-400 rounded">
              <span className="text-[10px] font-bold flex items-center justify-center h-full">
                OL
              </span>
            </div>
            <span className="font-medium">⚠️ Overload</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-blue-100 border-2 border-blue-400 rounded"></div>
            <span className="font-medium">🏫 Face to Face</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-green-100 border-2 border-green-400 rounded"></div>
            <span className="font-medium">💻 Online</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-teal-100 border-2 border-teal-400 rounded"></div>
            <span className="font-medium">🔄 Hybrid</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-yellow-100 border-2 border-yellow-400 rounded"></div>
            <span className="font-medium">📚 Modular</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-fuchsia-100 border-2 border-fuchsia-400 rounded"></div>
            <span className="font-medium">🔀 Blended/Flexible</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-purple-200 border-2 border-purple-500 rounded">
              <span className="text-[10px] font-bold flex items-center justify-center h-full text-purple-900">
                FWD
              </span>
            </div>
            <span className="font-medium">📤 Forwarded Schedule</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-yellow-200 border-2 border-yellow-500 rounded"></div>
            <span className="font-medium">✅ Assigned Forwarded</span>
          </div>
        </div>
      </div>
    </div>
  );
}
