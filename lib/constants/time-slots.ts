export const TIME_OPTIONS = [
  { value: "07:00", label: "07:00 AM" },
  { value: "07:30", label: "07:30 AM" },
  { value: "08:00", label: "08:00 AM" },
  { value: "08:30", label: "08:30 AM" },
  { value: "09:00", label: "09:00 AM" },
  { value: "09:30", label: "09:30 AM" },
  { value: "10:00", label: "10:00 AM" },
  { value: "10:30", label: "10:30 AM" },
  { value: "11:00", label: "11:00 AM" },
  { value: "11:30", label: "11:30 AM" },
  { value: "12:00", label: "12:00 PM" },
  { value: "12:30", label: "12:30 PM" },
  { value: "13:00", label: "01:00 PM" },
  { value: "13:30", label: "01:30 PM" },
  { value: "14:00", label: "02:00 PM" },
  { value: "14:30", label: "02:30 PM" },
  { value: "15:00", label: "03:00 PM" },
  { value: "15:30", label: "03:30 PM" },
  { value: "16:00", label: "04:00 PM" },
  { value: "16:30", label: "04:30 PM" },
  { value: "17:00", label: "05:00 PM" },
  { value: "17:30", label: "05:30 PM" },
  { value: "18:00", label: "06:00 PM" },
  { value: "18:30", label: "06:30 PM" },
  { value: "19:00", label: "07:00 PM" },
  { value: "19:30", label: "07:30 PM" },
  { value: "20:00", label: "08:00 PM" },
  { value: "20:30", label: "08:30 PM" },
  { value: "21:00", label: "09:00 PM" },
  { value: "21:30", label: "09:30 PM" }
];

export const TIME_SLOTS = [
  "07:00 - 07:30 AM",
  "07:30 - 08:00 AM",
  "08:00 - 08:30 AM",
  "08:30 - 09:00 AM",
  "09:00 - 09:30 AM",
  "09:30 - 10:00 AM",
  "10:00 - 10:30 AM",
  "10:30 - 11:00 AM",
  "11:00 - 11:30 AM",
  "11:30 - 12:00 PM",
  "12:00 - 12:30 PM",
  "12:30 - 01:00 PM",
  "01:00 - 01:30 PM",
  "01:30 - 02:00 PM",
  "02:00 - 02:30 PM",
  "02:30 - 03:00 PM",
  "03:00 - 03:30 PM",
  "03:30 - 04:00 PM",
  "04:00 - 04:30 PM",
  "04:30 - 05:00 PM",
  "05:00 - 05:30 PM",
  "05:30 - 06:00 PM",
  "06:00 - 06:30 PM",
  "06:30 - 07:00 PM",
  "07:00 - 07:30 PM",
  "07:30 - 08:00 PM",
  "08:00 - 08:30 PM",
  "08:30 - 09:00 PM"
];

export interface ParsedTimeSlot {
  timeFrom: string;
  timeTo: string;
}

/**
 * Parse a time slot string into separate timeFrom and timeTo values
 * @param timeSlot - Time slot string like "08:00 - 08:30 AM"
 * @returns Object with timeFrom and timeTo in 24-hour format
 */
export function parseTimeSlot(timeSlot: string): ParsedTimeSlot {
  if (!timeSlot) {
    return { timeFrom: "", timeTo: "" };
  }

  // Extract start and end times from the time slot string
  const timeRegex = /(\d{1,2}:\d{2}) - (\d{1,2}:\d{2}) (AM|PM)/;
  const match = timeSlot.match(timeRegex);
  
  if (!match) {
    return { timeFrom: "", timeTo: "" };
  }

  const [, startTime, endTime, period] = match;
  
  // Convert to 24-hour format
  const timeFrom = convertTo24Hour(startTime, period);
  const timeTo = convertTo24Hour(endTime, period);
  
  return { timeFrom, timeTo };
}

/**
 * Convert 12-hour time format to 24-hour format
 * @param time - Time string like "08:00"
 * @param period - "AM" or "PM"
 * @returns Time in 24-hour format
 */
function convertTo24Hour(time: string, period: string): string {
  const [hours, minutes] = time.split(':');
  let hour24 = parseInt(hours, 10);
  
  if (period === 'PM' && hour24 !== 12) {
    hour24 += 12;
  } else if (period === 'AM' && hour24 === 12) {
    hour24 = 0;
  }
  
  return `${hour24.toString().padStart(2, '0')}:${minutes}`;
}

/**
 * Create a time slot string from timeFrom and timeTo values
 * @param timeFrom - Time in 24-hour format like "08:00"
 * @param timeTo - Time in 24-hour format like "08:30"
 * @returns Time slot string like "08:00 - 08:30 AM"
 */
export function createTimeSlot(timeFrom: string, timeTo: string): string {
  if (!timeFrom || !timeTo) {
    return "";
  }

  const fromDisplay = convertTo12Hour(timeFrom);
  const toDisplay = convertTo12Hour(timeTo);
  
  // Determine if we should show AM/PM for both or just the end time
  const fromPeriod = fromDisplay.includes('AM') ? 'AM' : 'PM';
  const toPeriod = toDisplay.includes('AM') ? 'AM' : 'PM';
  
  // Remove AM/PM from individual times
  const fromTime = fromDisplay.replace(/ (AM|PM)/, '');
  const toTime = toDisplay.replace(/ (AM|PM)/, '');
  
  return `${fromTime} - ${toTime} ${toPeriod}`;
}

/**
 * Convert 24-hour time format to 12-hour format
 * @param time24 - Time in 24-hour format like "08:00"
 * @returns Time in 12-hour format like "08:00 AM"
 */
export function convertTo12Hour(time24: string): string {
  const [hours, minutes] = time24.split(':');
  let hour12 = parseInt(hours, 10);
  const period = hour12 >= 12 ? 'PM' : 'AM';
  
  if (hour12 === 0) {
    hour12 = 12;
  } else if (hour12 > 12) {
    hour12 -= 12;
  }
  
  return `${hour12.toString().padStart(2, '0')}:${minutes} ${period}`;
}