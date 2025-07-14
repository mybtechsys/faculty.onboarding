// Import all types from the centralized location
export type {
  ScheduleData,
  CreateScheduleRequest,
  UpdateScheduleRequest,
  ScheduleResponse,
  ScheduleListResponse
} from "@/lib/types";

// For select options that need id and name
export interface SelectOption {
  id: string;
  name: string;
}

// Extended interfaces for related entities
export interface CurriculumOption extends SelectOption {
  programId?: string;
  yearLevel?: string;
}

export interface CourseOption extends SelectOption {
  code?: string;
  yearLevel?: string;
  semester?: string;
}

export interface FacultyOption extends SelectOption {
  employeeId?: string;
  type?: string;
}

export interface RoomOption extends SelectOption {
  roomNumber?: string;
  capacity?: number;
  type?: string;
}

export interface SectionOption extends SelectOption {
  programId?: string;
  yearLevel?: string;
}