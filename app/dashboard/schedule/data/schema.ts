// Schedule data types and interfaces matching backend DTOs
export interface ScheduleData {
  id: string;
  subject: string;
  section: string;
  days: string;
  timeStart: string;
  timeEnd: string;
  room: string;
  instructor: string;
  status: string;
  createdAt?: string;
  updatedAt?: string;
}

export type CreateScheduleRequest = Omit<ScheduleData, "id" | "createdAt" | "updatedAt">;

export type UpdateScheduleRequest = Omit<ScheduleData, "createdAt" | "updatedAt">;

export interface ScheduleResponse {
  success: boolean;
  message?: string;
  data?: ScheduleData;
}

export interface ScheduleListResponse {
  success: boolean;
  message?: string;
  data?: ScheduleData[];
}

// Constants
export const STATUS_OPTIONS = ["active", "inactive"] as const;

export const DAYS_OPTIONS = [
  { value: "Mon", label: "Monday" },
  { value: "Tue", label: "Tuesday" },
  { value: "Wed", label: "Wednesday" },
  { value: "Thu", label: "Thursday" },
  { value: "Fri", label: "Friday" },
  { value: "Sat", label: "Saturday" },
  { value: "Sun", label: "Sunday" },
] as const;