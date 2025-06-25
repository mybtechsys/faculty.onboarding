export interface TimeSlot {
  time: string;
  startTime: string;
  endTime: string;
}

export interface ScheduleCell {
  id?: string;
  courseCode?: string;
  room?: string;
  section?: string;
  studentGroup?: string;
  deliveryMode?: string;
  isEmpty: boolean;
  rowSpan?: number;
}

export interface ScheduleGrid {
  timeSlots: TimeSlot[];
  days: string[];
  grid: { [day: string]: { [time: string]: ScheduleCell } };
}

import { ScheduleViewItem } from '@/lib/types/schedule';

export { ScheduleViewItem as ScheduleItem };

const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

// Generate all 30-minute time slots from 7:00 AM to 9:00 PM
export function generateTimeSlots(): TimeSlot[] {
  const slots: TimeSlot[] = [];
  const startHour = 7;
  const endHour = 21; // 9:00 PM

  for (let hour = startHour; hour < endHour; hour++) {
    // First half hour
    slots.push({
      time: `${formatHour(hour)}:00-${formatHour(hour)}:30 ${getAmPm(hour)}`,
      startTime: `${hour}:00`,
      endTime: `${hour}:30`
    });
    
    // Second half hour
    const nextHour = hour === 11 ? 12 : hour;
    const nextAmPm = hour === 11 ? 'PM' : getAmPm(hour);
    slots.push({
      time: `${formatHour(hour)}:30-${formatHour(nextHour + 1)}:00 ${nextAmPm}`,
      startTime: `${hour}:30`,
      endTime: `${hour + 1}:00`
    });
  }

  return slots;
}

function formatHour(hour: number): string {
  if (hour === 0 || hour === 12) return '12';
  if (hour > 12) return (hour - 12).toString();
  return hour.toString();
}

function getAmPm(hour: number): string {
  return hour < 12 ? 'AM' : 'PM';
}

// Parse time string (e.g., "11:00 AM") to 24-hour format
function parseTime(timeStr: string): { hour: number; minute: number } {
  const [time, period] = timeStr.split(' ');
  const [hourStr, minuteStr] = time.split(':');
  let hour = parseInt(hourStr);
  const minute = parseInt(minuteStr);

  if (period === 'PM' && hour !== 12) {
    hour += 12;
  } else if (period === 'AM' && hour === 12) {
    hour = 0;
  }

  return { hour, minute };
}

// Check if a schedule item fits within a time slot
function fitsInTimeSlot(scheduleStart: string, scheduleEnd: string, slotStart: string, slotEnd: string): boolean {
  const schedStartTime = parseTime(scheduleStart);
  const schedEndTime = parseTime(scheduleEnd);
  const slotStartTime = parseTime(slotStart + ' AM'); // Assuming slots are in 24h format
  const slotEndTime = parseTime(slotEnd + ' AM');

  // Convert to minutes for easier comparison
  const schedStartMinutes = schedStartTime.hour * 60 + schedStartTime.minute;
  const schedEndMinutes = schedEndTime.hour * 60 + schedEndTime.minute;
  const slotStartMinutes = slotStartTime.hour * 60 + slotStartTime.minute;
  const slotEndMinutes = slotEndTime.hour * 60 + slotEndTime.minute;

  return schedStartMinutes <= slotStartMinutes && schedEndMinutes >= slotEndMinutes;
}

// Calculate how many time slots a schedule item spans
function calculateRowSpan(startTime: string, endTime: string, timeSlots: TimeSlot[]): number {
  let span = 0;
  const schedStart = parseTime(startTime);
  const schedEnd = parseTime(endTime);
  const schedStartMinutes = schedStart.hour * 60 + schedStart.minute;
  const schedEndMinutes = schedEnd.hour * 60 + schedEnd.minute;

  for (const slot of timeSlots) {
    const slotStart = parseTime(slot.startTime + ' AM');
    const slotEnd = parseTime(slot.endTime + ' AM');
    const slotStartMinutes = slotStart.hour * 60 + slotStart.minute;
    const slotEndMinutes = slotEnd.hour * 60 + slotEnd.minute;

    if (schedStartMinutes <= slotStartMinutes && schedEndMinutes >= slotEndMinutes) {
      span++;
    }
  }

  return span;
}

export function transformScheduleToGrid(schedules: ScheduleViewItem[]): ScheduleGrid {
  const timeSlots = generateTimeSlots();
  const grid: { [day: string]: { [time: string]: ScheduleCell } } = {};

  // Initialize empty grid
  DAYS_OF_WEEK.forEach(day => {
    grid[day] = {};
    timeSlots.forEach(slot => {
      grid[day][slot.time] = { isEmpty: true };
    });
  });

  // Fill in schedule items
  schedules.forEach(schedule => {
    const day = schedule.day;
    if (!DAYS_OF_WEEK.includes(day)) return;

    // Find matching time slots
    timeSlots.forEach((slot, index) => {
      if (fitsInTimeSlot(schedule.startTime, schedule.endTime, slot.startTime, slot.endTime)) {
        // Only set the cell if it's the first slot this schedule occupies
        if (index === 0 || !fitsInTimeSlot(schedule.startTime, schedule.endTime, timeSlots[index - 1].startTime, timeSlots[index - 1].endTime)) {
          const rowSpan = calculateRowSpan(schedule.startTime, schedule.endTime, timeSlots);
          grid[day][slot.time] = {
            id: schedule.id,
            courseCode: schedule.courseCode,
            room: schedule.room,
            section: schedule.section,
            studentGroup: schedule.studentGroup,
            deliveryMode: schedule.deliveryMode,
            isEmpty: false,
            rowSpan
          };
        } else {
          // Mark subsequent slots as occupied but not rendered
          grid[day][slot.time] = { isEmpty: false, rowSpan: 0 };
        }
      }
    });
  });

  return {
    timeSlots,
    days: DAYS_OF_WEEK,
    grid
  };
}