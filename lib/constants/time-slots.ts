export const TIME_SLOTS = [
  "07:00 AM",
  "07:30 AM",
  "08:00 AM",
  "08:30 AM",
  "09:00 AM",
  "09:30 AM",
  "10:00 AM",
  "10:30 AM",
  "11:00 AM",
  "11:30 AM",
  "12:00 PM",
  "12:30 PM",
  "01:00 PM",
  "01:30 PM",
  "02:00 PM",
  "02:30 PM",
  "03:00 PM",
  "03:30 PM",
  "04:00 PM",
  "04:30 PM",
  "05:00 PM",
  "05:30 PM",
  "06:00 PM",
  "06:30 PM",
  "07:00 PM",
  "07:30 PM",
  "08:00 PM",
  "08:30 PM",
  "09:00 PM",
];

// TIME_OPTIONS removed - use TIME_SLOTS with parseTimeSlot instead

export interface ParsedTimeSlot {
  timeFrom: string;
  timeTo: string;
}

/**
 * Parse a time slot string into separate timeFrom and timeTo values
 * @param timeSlot - Time slot string like "08:00 AM" (30-minute duration assumed)
 * @returns Object with timeFrom and timeTo in 24-hour format
 */
export function parseTimeSlot(timeSlot: string): ParsedTimeSlot {
  if (!timeSlot) {
    return { timeFrom: "", timeTo: "" };
  }

  // Extract time from the time slot string (single time format)
  const timeRegex = /(\d{1,2}:\d{2}) (AM|PM)/;
  const match = timeSlot.match(timeRegex);

  if (!match) {
    return { timeFrom: "", timeTo: "" };
  }

  const [, startTime, period] = match;

  // Convert start time to 24-hour format
  const timeFrom = convertTo24Hour(startTime, period);

  // Calculate end time (30 minutes later)
  const timeTo = addMinutes(timeFrom, 30);

  return { timeFrom, timeTo };
}

/**
 * Convert 12-hour time format to 24-hour format
 * @param time - Time string like "08:00"
 * @param period - "AM" or "PM"
 * @returns Time in 24-hour format
 */
function convertTo24Hour(time: string, period: string): string {
  const [hours, minutes] = time.split(":");
  let hour24 = parseInt(hours, 10);

  if (period === "PM" && hour24 !== 12) {
    hour24 += 12;
  } else if (period === "AM" && hour24 === 12) {
    hour24 = 0;
  }

  return `${hour24.toString().padStart(2, "0")}:${minutes}`;
}

/**
 * Add minutes to a time in 24-hour format
 * @param time24 - Time in 24-hour format like "08:00"
 * @param minutes - Number of minutes to add
 * @returns Time in 24-hour format
 */
function addMinutes(time24: string, minutes: number): string {
  const [hours, mins] = time24.split(":").map(Number);
  const totalMinutes = hours * 60 + mins + minutes;
  const newHours = Math.floor(totalMinutes / 60) % 24;
  const newMins = totalMinutes % 60;

  return `${newHours.toString().padStart(2, "0")}:${newMins.toString().padStart(2, "0")}`;
}

/**
 * Create a time slot string from timeFrom value (single time format)
 * @param timeFrom - Time in 24-hour format like "08:00"
 * @param timeTo - Time in 24-hour format (optional, for backward compatibility)
 * @returns Time slot string like "08:00 AM"
 */
export function createTimeSlot(timeFrom: string, timeTo?: string): string {
  if (!timeFrom) {
    return "";
  }

  // Convert to 12-hour format and return single time
  return convertTo12Hour(timeFrom);
}

/**
 * Convert 24-hour time format to 12-hour format
 * @param time24 - Time in 24-hour format like "08:00"
 * @returns Time in 12-hour format like "08:00 AM"
 */
export function convertTo12Hour(time24: string): string {
  const [hours, minutes] = time24.split(":");
  let hour12 = parseInt(hours, 10);
  const period = hour12 >= 12 ? "PM" : "AM";

  if (hour12 === 0) {
    hour12 = 12;
  } else if (hour12 > 12) {
    hour12 -= 12;
  }

  return `${hour12.toString().padStart(2, "0")}:${minutes} ${period}`;
}
