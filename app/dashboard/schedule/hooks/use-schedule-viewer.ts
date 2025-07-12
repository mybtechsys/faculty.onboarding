"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { TIME_OPTIONS } from "@/lib/constants/time-slots";
import type { ScheduleData } from "../data/schema";

const BASE_URL = "/schedule";
const QUERY_KEY = ["schedule-viewer"];

export interface ScheduleViewerFilters {
  facultyId?: string;
  roomId?: string;
  sectionId?: string;
  day?: string;
  semester?: string;
  academicYear?: string;
}

// Helper to get today's day name in uppercase
export function getTodaysDayName(): string {
  const days = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  return days[new Date().getDay()];
}

// Get schedules for the viewer with specific filters
export function useScheduleViewer(filters: ScheduleViewerFilters) {
  return useQuery<ScheduleData[]>({
    queryKey: [...QUERY_KEY, filters],
    queryFn: async () => {
      try {
        // Build query params from filters
        const params = new URLSearchParams();
        
        // If no specific filter is selected, default to today's schedules
        const effectiveFilters = { ...filters };
        if (!filters.facultyId && !filters.roomId && !filters.sectionId) {
          effectiveFilters.day = getTodaysDayName();
        }
        
        Object.entries(effectiveFilters).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== '' && value !== 'all') {
            params.append(key, value.toString());
          }
        });
        
        const url = params.toString() ? `${BASE_URL}?${params}` : BASE_URL;
        
        console.log("=== SCHEDULE VIEWER FILTERS DEBUG ===");
        console.log("Effective filters:", effectiveFilters);
        console.log("Query params:", Object.fromEntries(params.entries()));
        console.log("Query string:", params.toString());
        console.log("Final URL:", url);
        console.log("=====================================");
        
        const response = await api.get(url);
        const data = response.data;
        
        // Handle different response structures
        if (data && data.data && Array.isArray(data.data.content)) {
          return data.data.content;
        }
        if (data && Array.isArray(data.data)) {
          return data.data;
        }
        if (Array.isArray(data)) {
          return data;
        }
        if (data && Array.isArray(data.content)) {
          return data.content;
        }
        
        console.warn("Unexpected schedule data format:", data);
        return [];
      } catch (error) {
        console.error("Error fetching schedules for viewer:", error);
        throw error;
      }
    },
    enabled: true, // Always enabled - will show today's schedules by default
    staleTime: 1000 * 60 * 2, // 2 minutes
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

// Helper to group schedules by day
export function groupSchedulesByDay(schedules: ScheduleData[]) {
  const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];
  const grouped: Record<string, ScheduleData[]> = {};
  
  days.forEach(day => {
    grouped[day] = schedules.filter(schedule => schedule.day === day);
  });
  
  return grouped;
}

// Helper to get time slots for the grid
export function getTimeSlots() {
  return TIME_OPTIONS.map(option => ({
    value: option.value,
    label: option.label
  }));
}

// Helper to check if a schedule occupies a time slot
export function isScheduleInTimeSlot(schedule: ScheduleData, timeSlot: string): boolean {
  const slotTime = parseTime(timeSlot);
  const startTime = parseTime(schedule.timeFrom);
  const endTime = parseTime(schedule.timeTo);
  
  return slotTime >= startTime && slotTime < endTime;
}

// Helper to parse time string to minutes
function parseTime(timeStr: string): number {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

// Helper to format schedule display
export function formatScheduleDisplay(schedule: ScheduleData): string {
  const parts = [];
  
  if (schedule.courseName) {
    parts.push(schedule.courseName);
  }
  
  if (schedule.sectionId) {
    parts.push(`Section: ${schedule.sectionId}`);
  }
  
  if (schedule.facultyName) {
    parts.push(`Faculty: ${schedule.facultyName}`);
  }
  
  if (schedule.roomName) {
    parts.push(`Room: ${schedule.roomName}`);
  }
  
  return parts.join(' | ');
}

// Helper to calculate schedule duration in 30-minute blocks
export function getScheduleDuration(schedule: ScheduleData): number {
  const startTime = parseTime(schedule.timeFrom);
  const endTime = parseTime(schedule.timeTo);
  const durationMinutes = endTime - startTime;
  return Math.ceil(durationMinutes / 30); // Number of 30-minute blocks
}

// Helper to get schedule color based on status or modality
export function getScheduleColor(schedule: ScheduleData): string {
  // Colors based on modality
  const modalityColors: Record<string, string> = {
    FACE_TO_FACE: 'bg-blue-100 border-blue-300 text-blue-900',
    ONLINE: 'bg-green-100 border-green-300 text-green-900',
    HYBRID: 'bg-purple-100 border-purple-300 text-purple-900',
    BLENDED_FLEXIBLE: 'bg-orange-100 border-orange-300 text-orange-900',
    MODULAR: 'bg-yellow-100 border-yellow-300 text-yellow-900',
  };
  
  return modalityColors[schedule.modality] || 'bg-gray-100 border-gray-300 text-gray-900';
}