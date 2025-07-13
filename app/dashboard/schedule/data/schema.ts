// Schedule data types and interfaces matching backend DTOs
export interface ScheduleData {
  id: string;
  createdAt?: string;
  updatedAt?: string;
  code?: string;                    // Schedule code
  units?: number;
  lec?: number;
  lab?: number;
  prep?: number;
  modality: string;
  setType: string;
  facultyId?: string;
  facultyName?: string;
  roomId?: string;
  roomName?: string;
  studentGroup?: string;            // Student group information
  deliveryMode?: string;            // Delivery mode
  semester: string;
  day: string;
  timeFrom: string;                 // Will be converted from LocalTime
  timeTo: string;                   // Will be converted from LocalTime
  timeSlotFrom?: string;            // Display time like "08:00 AM"
  timeSlotTo?: string;              // Display time like "09:30 AM"
  tag?: string;                     // Schedule tag
  scheduleStatus: string;
  sectionId?: string;
  courseId: string;
  courseName?: string;
  curriculumId: string;
  academicYear: string;
  assignedTo: string;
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