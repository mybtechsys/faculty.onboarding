"use client";

import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Plus } from "lucide-react";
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
}

interface GridCell {
  day: string;
  timeSlot: string;
  timeValue: string;
  schedules: ScheduleData[];
  isOccupied: boolean;
}

interface SelectionState {
  isDragging: boolean;
  startCell: { day: string; timeValue: string } | null;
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

        row.push({
          day,
          timeSlot: timeSlot.label,
          timeValue: timeSlot.value,
          schedules: schedulesInSlot,
          isOccupied,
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
    isOccupied: boolean
  ) => {
    if (!isAddMode || isOccupied) return;

    setSelection({
      isDragging: true,
      startCell: { day, timeValue },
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

    onCellClick?.(day, startTime, endTimeSlot);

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
    totalInCell: number
  ) => {
    const duration = getScheduleDuration(schedule);
    const colorClass = getScheduleColor(schedule);
    const isOverload = schedule.isOverload || false;

    const scheduleWidth = totalInCell > 1 ? `${100 / totalInCell}%` : "100%";
    const leftPosition =
      totalInCell > 1 ? `${(cellIndex * 100) / totalInCell}%` : "0%";

    return (
      <div
        key={schedule.id}
        className={cn(
          "absolute inset-0 p-2 rounded border cursor-pointer transition-all overflow-auto",
          "hover:shadow-md hover:z-10",
          isOverload ? "border-2 border-orange-500 bg-orange-100" : colorClass,
          hoveredSchedule === schedule.id && "ring-2 ring-primary shadow-lg",
          selection.isDragging && "pointer-events-none"
        )}
        style={{
          width: scheduleWidth,
          left: leftPosition,
          height: `${duration * 100}%`,
          zIndex: hoveredSchedule === schedule.id ? 15 : 10,
        }}
        onMouseEnter={() =>
          !selection.isDragging && setHoveredSchedule(schedule.id)
        }
        onMouseLeave={() => !selection.isDragging && setHoveredSchedule(null)}
        onClick={(e) => {
          if (!selection.isDragging) {
            e.stopPropagation();
            onScheduleClick?.(schedule);
          }
        }}
      >
        <div className="flex flex-col h-full relative">
          {/* Overload Badge */}
          {isOverload && (
            <div className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full z-20">
              OL
            </div>
          )}
          <div className="flex-1 min-w-0 space-y-1">
            <div className="text-base font-bold break-words">
              {schedule.courseName || schedule.code}
            </div>
            {schedule.code && schedule.courseName && (
              <div className="text-sm font-semibold opacity-90 break-words">
                {schedule.code}
              </div>
            )}
            <div className="text-sm font-medium">
              {(() => {
                const modality =
                  schedule.modality?.toUpperCase() || "FACE_TO_FACE";
                switch (modality) {
                  case "FACE_TO_FACE":
                    return "🏫 Face to Face";
                  case "ONLINE":
                    return "💻 Online";
                  case "HYBRID":
                    return "🔄 Hybrid";
                  case "BLENDED_FLEXIBLE":
                    return "📱 Blended Flexible";
                  case "MODULAR":
                    return "📚 Modular";
                  default:
                    return "🏫 Face to Face";
                }
              })()}
            </div>
            {schedule.setType && schedule.setType !== "NA" && (
              <div className="text-sm font-medium opacity-90">
                📋 {mapSetType(schedule.setType)}
              </div>
            )}
            {duration > 1 && schedule.facultyName && (
              <div className="text-sm font-medium opacity-85 break-words">
                👨‍🏫 {schedule.facultyName}
              </div>
            )}
            {duration > 1 && schedule.roomName && (
              <div className="text-sm font-medium opacity-85 break-words">
                📍 {schedule.roomName}
              </div>
            )}
            {duration > 2 && (
              <div className="text-sm opacity-75">
                🕐 {schedule.timeFrom} - {schedule.timeTo}
              </div>
            )}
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

        <tbody>
          {gridData.map((row, rowIndex) => (
            <tr key={timeSlots[rowIndex].value} className="h-20">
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

                return (
                  <td
                    key={`${cell.day}-${cell.timeValue}`}
                    className={cn(
                      "border border-gray-300 p-0 relative",
                      !cell.isOccupied && isAddMode && "cursor-pointer",
                      !cell.isOccupied &&
                        !selection.isDragging &&
                        "hover:bg-muted/50",
                      isInRange && !cell.isOccupied && "bg-primary/20",
                      isInRange && cell.isOccupied && "bg-orange-100",
                      isStartCell && "bg-primary/30 ring-2 ring-primary",
                      isEndCell && "bg-primary/40 ring-2 ring-primary"
                    )}
                    onMouseDown={() =>
                      handleCellMouseDown(
                        cell.day,
                        cell.timeValue,
                        cell.isOccupied
                      )
                    }
                    onMouseEnter={() =>
                      handleCellMouseEnter(cell.day, cell.timeValue)
                    }
                    onMouseUp={() =>
                      handleCellMouseUp(cell.day, cell.timeValue)
                    }
                  >
                    {!cell.isOccupied && !selection.isDragging && isAddMode && (
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                        <div className="bg-primary/10 rounded-md p-2">
                          <Plus className="h-4 w-4 text-primary/60" />
                        </div>
                      </div>
                    )}

                    {cell.schedules.map((schedule, scheduleIndex) =>
                      renderScheduleCard(
                        schedule,
                        scheduleIndex,
                        cell.schedules.length
                      )
                    )}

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
            <div className="w-5 h-5 bg-blue-100 border-2 border-blue-400 rounded"></div>
            <span className="font-medium">🏫 Face to Face</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-green-100 border-2 border-green-400 rounded"></div>
            <span className="font-medium">💻 Online</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-purple-100 border-2 border-purple-400 rounded"></div>
            <span className="font-medium">🔄 Hybrid</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-orange-100 border-2 border-orange-400 rounded"></div>
            <span className="font-medium">📱 Blended Flexible</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-yellow-100 border-2 border-yellow-400 rounded"></div>
            <span className="font-medium">📚 Modular</span>
          </div>
        </div>
      </div>
    </div>
  );
}
