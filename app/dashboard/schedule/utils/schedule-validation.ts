import type { ScheduleData } from "../data/schema";

interface TimeConflict {
  schedule: ScheduleData;
  conflictType: 'room' | 'faculty' | 'section';
  message: string;
}

/**
 * Check if two time ranges overlap
 */
function timeRangesOverlap(
  start1: string,
  end1: string,
  start2: string,
  end2: string
): boolean {
  const parseTime = (timeStr: string): number => {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
  };

  const start1Minutes = parseTime(start1);
  const end1Minutes = parseTime(end1);
  const start2Minutes = parseTime(start2);
  const end2Minutes = parseTime(end2);

  return start1Minutes < end2Minutes && end1Minutes > start2Minutes;
}

/**
 * Check for schedule conflicts
 */
export function checkScheduleConflicts(
  newSchedule: Partial<ScheduleData>,
  existingSchedules: ScheduleData[]
): TimeConflict[] {
  const conflicts: TimeConflict[] = [];

  if (!newSchedule.day || !newSchedule.timeFrom || !newSchedule.timeTo) {
    return conflicts;
  }

  // Filter schedules for the same day
  const sameDaySchedules = existingSchedules.filter(
    (schedule) => schedule.day === newSchedule.day
  );

  for (const existingSchedule of sameDaySchedules) {
    // Skip if it's the same schedule (for editing)
    if (newSchedule.id && newSchedule.id === existingSchedule.id) {
      continue;
    }

    // Check if times overlap
    if (
      timeRangesOverlap(
        newSchedule.timeFrom,
        newSchedule.timeTo,
        existingSchedule.timeFrom,
        existingSchedule.timeTo
      )
    ) {
      // Check room conflict
      if (
        newSchedule.roomId &&
        existingSchedule.roomId &&
        newSchedule.roomId === existingSchedule.roomId
      ) {
        conflicts.push({
          schedule: existingSchedule,
          conflictType: 'room',
          message: `Room ${existingSchedule.roomName} is already booked for ${existingSchedule.courseName} at this time`,
        });
      }

      // Check faculty conflict
      if (
        newSchedule.facultyId &&
        existingSchedule.facultyId &&
        newSchedule.facultyId === existingSchedule.facultyId
      ) {
        conflicts.push({
          schedule: existingSchedule,
          conflictType: 'faculty',
          message: `${existingSchedule.facultyName} is already teaching ${existingSchedule.courseName} at this time`,
        });
      }

      // Check section conflict
      if (
        newSchedule.sectionId &&
        existingSchedule.sectionId &&
        newSchedule.sectionId === existingSchedule.sectionId
      ) {
        conflicts.push({
          schedule: existingSchedule,
          conflictType: 'section',
          message: `Section already has ${existingSchedule.courseName} scheduled at this time`,
        });
      }
    }
  }

  return conflicts;
}

/**
 * Format conflict messages for display
 */
export function formatConflictMessages(conflicts: TimeConflict[]): string[] {
  const messages: string[] = [];
  
  // Group by conflict type to avoid duplicate messages
  const roomConflicts = conflicts.filter(c => c.conflictType === 'room');
  const facultyConflicts = conflicts.filter(c => c.conflictType === 'faculty');
  const sectionConflicts = conflicts.filter(c => c.conflictType === 'section');

  if (roomConflicts.length > 0) {
    messages.push(`⚠️ Room Conflict: ${roomConflicts[0].message}`);
  }

  if (facultyConflicts.length > 0) {
    messages.push(`⚠️ Faculty Conflict: ${facultyConflicts[0].message}`);
  }

  if (sectionConflicts.length > 0) {
    messages.push(`⚠️ Section Conflict: ${sectionConflicts[0].message}`);
  }

  return messages;
}