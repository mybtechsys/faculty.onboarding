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
  
  return Math.ceil((endTime - startTime) / 30);
}

export function getScheduleColor(schedule: ScheduleData): string {
  const modality = schedule.modality?.toUpperCase() || 'FACE_TO_FACE';
  
  switch (modality) {
    case 'FACE_TO_FACE':
      return 'bg-blue-100 border-blue-300 text-blue-800';
    case 'ONLINE':
      return 'bg-green-100 border-green-300 text-green-800';
    case 'HYBRID':
      return 'bg-purple-100 border-purple-300 text-purple-800';
    case 'BLENDED_FLEXIBLE':
      return 'bg-orange-100 border-orange-300 text-orange-800';
    case 'MODULAR':
      return 'bg-yellow-100 border-yellow-300 text-yellow-800';
    default:
      return 'bg-gray-100 border-gray-300 text-gray-800';
  }
}