import { TIME_SLOTS } from "@/lib/constants/time-slots";

/**
 * Convert raw time (HH:MM format) to the nearest time slot
 * @param rawTime - Time in 24-hour format (e.g., "08:00", "14:30")
 * @returns The matching or nearest time slot (e.g., "08:00 - 08:30 AM")
 */
export function getTimeSlotFromRawTime(timeFrom: string, timeTo: string): { fromSlot: string; toSlot: string } {
  // Helper function to parse time string to minutes
  const parseTime = (timeStr: string): number => {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
  };

  // Helper function to find the nearest time slot
  const findNearestSlot = (targetTime: string): string => {
    const targetMinutes = parseTime(targetTime);
    
    // Find the slot that contains or is closest to the target time
    for (let i = 0; i < TIME_SLOTS.length; i++) {
      const slot = TIME_SLOTS[i];
      // Extract the start time from the slot (e.g., "08:00" from "08:00 - 08:30 AM")
      const slotStartMatch = slot.match(/(\d{1,2}:\d{2})/);
      if (!slotStartMatch) continue;
      
      const slotStartTime = slotStartMatch[1];
      // Need to convert slot time to 24-hour format for comparison
      const isPM = slot.includes(' PM');
      const isAM = slot.includes(' AM');
      let slotHours = parseInt(slotStartTime.split(':')[0]);
      const slotMins = parseInt(slotStartTime.split(':')[1]);
      
      // Convert to 24-hour format
      if (isPM && slotHours !== 12) {
        slotHours += 12;
      } else if (isAM && slotHours === 12) {
        slotHours = 0;
      }
      
      const slotStartMinutes = slotHours * 60 + slotMins;
      
      // If this is the exact match or the target time falls within this slot
      if (i < TIME_SLOTS.length - 1) {
        const nextSlot = TIME_SLOTS[i + 1];
        const nextSlotStartMatch = nextSlot.match(/(\d{1,2}:\d{2})/);
        if (nextSlotStartMatch) {
          const nextSlotStartTime = nextSlotStartMatch[1];
          const nextIsPM = nextSlot.includes(' PM');
          const nextIsAM = nextSlot.includes(' AM');
          let nextSlotHours = parseInt(nextSlotStartTime.split(':')[0]);
          const nextSlotMins = parseInt(nextSlotStartTime.split(':')[1]);
          
          // Convert to 24-hour format
          if (nextIsPM && nextSlotHours !== 12) {
            nextSlotHours += 12;
          } else if (nextIsAM && nextSlotHours === 12) {
            nextSlotHours = 0;
          }
          
          const nextSlotStartMinutes = nextSlotHours * 60 + nextSlotMins;
          
          if (targetMinutes >= slotStartMinutes && targetMinutes < nextSlotStartMinutes) {
            return slot;
          }
        }
      } else {
        // Last slot
        if (targetMinutes >= slotStartMinutes) {
          return slot;
        }
      }
    }
    
    // If no exact match found, return the closest slot
    return TIME_SLOTS[0];
  };

  // Find the time slots that best represent the time range
  const fromSlot = findNearestSlot(timeFrom);
  
  // For the end time, we need to find the slot that ends at or after the target time
  const toMinutes = parseTime(timeTo);
  let toSlot = fromSlot;
  
  for (let i = 0; i < TIME_SLOTS.length; i++) {
    const slot = TIME_SLOTS[i];
    // Extract end time from slot (e.g., "08:30" from "08:00 - 08:30 AM")
    const slotEndMatch = slot.match(/- (\d{1,2}:\d{2})/);
    if (!slotEndMatch) continue;
    
    const slotEndTime = slotEndMatch[1];
    // Need to convert slot time to 24-hour format for comparison
    const isPM = slot.includes(' PM');
    const isAM = slot.includes(' AM');
    let slotHours = parseInt(slotEndTime.split(':')[0]);
    const slotMins = parseInt(slotEndTime.split(':')[1]);
    
    // Convert to 24-hour format
    if (isPM && slotHours !== 12) {
      slotHours += 12;
    } else if (isAM && slotHours === 12) {
      slotHours = 0;
    }
    
    const slotEndMinutes = slotHours * 60 + slotMins;
    
    // Find the slot whose end time matches or exceeds our target end time
    if (slotEndMinutes >= toMinutes) {
      toSlot = slot;
      break;
    }
  }
  
  // If toSlot is still the same as fromSlot but the duration suggests multiple slots,
  // find the appropriate end slot
  if (fromSlot === toSlot && toMinutes - parseTime(timeFrom) > 30) {
    const startIndex = TIME_SLOTS.indexOf(fromSlot);
    const slotsNeeded = Math.ceil((toMinutes - parseTime(timeFrom)) / 30);
    const endIndex = Math.min(startIndex + slotsNeeded - 1, TIME_SLOTS.length - 1);
    toSlot = TIME_SLOTS[endIndex];
  }
  
  return { fromSlot, toSlot };
}