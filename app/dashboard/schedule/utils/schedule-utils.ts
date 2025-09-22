import { TIME_SLOTS, parseTimeSlot } from "@/lib/constants/time-slots";
import type { ScheduleData } from "../data/schema";

export function groupSchedulesByDay(schedules: ScheduleData[]): Record<string, ScheduleData[]> {
  const grouped: Record<string, ScheduleData[]> = {};
  
  schedules.forEach(schedule => {
    const day = schedule.day.toUpperCase();
    if (!grouped[day]) {
      grouped[day] = [];
    }
    grouped[day].push(schedule);
  });
  
  return grouped;
}

export function getTimeSlots() {
  return TIME_SLOTS.map(slot => {
    const { timeFrom } = parseTimeSlot(slot);
    return {
      value: timeFrom,
      label: slot
    };
  });
}

export function getScheduleDuration(schedule: ScheduleData): number {
  const parseTime = (timeStr: string): number => {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
  };
  
  const startTime = parseTime(schedule.timeFrom);
  const endTime = parseTime(schedule.timeTo);
  const durationInMinutes = endTime - startTime;
  const slots = Math.ceil(durationInMinutes / 30);
  
  // Debug log for problematic schedules
  if (schedule.timeFrom === "11:00" && schedule.timeTo === "13:00") {
    console.log("Duration Calculation:", {
      timeFrom: schedule.timeFrom,
      timeTo: schedule.timeTo,
      startMinutes: startTime,
      endMinutes: endTime,
      durationInMinutes,
      slots
    });
  }
  
  return slots;
}

export function getScheduleColor(schedule: ScheduleData): string {
  // Check if schedule is forwarded
  if (schedule.scheduleStatus === 'FORWARDED') {
    return 'bg-amber-100 border-amber-400 text-amber-900 hover:bg-amber-200';
  }

  // Check if schedule is marked as overload
  if (schedule.isOverload) {
    return 'bg-orange-100 border-orange-400 text-orange-900 hover:bg-orange-200';
  }

  const modality = schedule.modality?.toUpperCase() || 'FACE_TO_FACE';

  switch (modality) {
    case 'FACE_TO_FACE':
      return 'bg-blue-100 border-blue-400 text-blue-900 hover:bg-blue-200';
    case 'ONLINE':
      return 'bg-green-100 border-green-400 text-green-900 hover:bg-green-200';
    case 'HYBRID':
      return 'bg-purple-100 border-purple-400 text-purple-900 hover:bg-purple-200';
    case 'BLENDED_FLEXIBLE':
      return 'bg-orange-100 border-orange-400 text-orange-900 hover:bg-orange-200';
    case 'MODULAR':
      return 'bg-yellow-100 border-yellow-400 text-yellow-900 hover:bg-yellow-200';
    default:
      return 'bg-gray-100 border-gray-400 text-gray-900 hover:bg-gray-200';
  }
}