// Shared types for schedule components to improve type safety

import { z } from "zod";

// Common schedule form data interface
export interface ScheduleFormData {
  curriculumId: string;
  academicYear: string;
  semester: string;
  // Subject is now primary and required
  subjectId: string;
  // Course is optional for backward compatibility
  courseId?: string;
  facultyId?: string;
  sectionId?: string;
  day: string;
  timeSlotFrom: string;
  timeSlotTo: string;
  modality: string;
  setType: string;
  roomId?: string;
  scheduleStatus: string;
  units?: number;
  lec?: number;
  lab?: number;
  prep?: number;
}

// Enum validation schemas
export const DayEnum = z.enum([
  "MONDAY",
  "TUESDAY", 
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
  "SUNDAY"
]);

export const SemesterEnum = z.enum([
  "FIRST_SEMESTER",
  "SECOND_SEMESTER",
  "SUMMER",
  "INTERSESSION"
]);

export const ModalityEnum = z.enum([
  "FACE_TO_FACE",
  "ONLINE",
  "HYBRID"
]);

export const SetTypeEnum = z.enum([
  "NA",
  "SET_A",
  "SET_B",
  "SET_C",
  "SET_D"
]);

export const ScheduleStatusEnum = z.enum([
  "CREATED",
  "PUBLISHED",
  "CANCELLED",
  "DISSOLVED",
  "FINAL"
]);

// Shared form schema for validation
export const baseScheduleFormSchema = z.object({
  curriculumId: z.string().min(1, "Curriculum is required"),
  academicYear: z.string().min(1, "Academic year is required"),
  semester: SemesterEnum,
  // Subject is now primary and required
  subjectId: z.string().min(1, "Subject is required"),
  // Course is optional for backward compatibility
  courseId: z.string().optional(),
  facultyId: z.string().optional(),
  sectionId: z.string().optional(),
  day: DayEnum,
  timeSlotFrom: z.string().min(1, "Start time is required"),
  timeSlotTo: z.string().min(1, "End time is required"),
  modality: ModalityEnum,
  setType: SetTypeEnum,
  roomId: z.string().optional(),
  scheduleStatus: ScheduleStatusEnum,
  units: z.number().optional(),
  lec: z.number().optional(),
  lab: z.number().optional(),
  prep: z.number().optional(),
});

// Type for form submission response
export interface ScheduleSubmissionResult {
  success: boolean;
  data?: any;
  error?: string;
  overloadWarning?: string;
}

// Error types for better error handling
export class ScheduleValidationError extends Error {
  constructor(public field: string, message: string) {
    super(message);
    this.name = 'ScheduleValidationError';
  }
}

export class ScheduleAPIError extends Error {
  constructor(public code: string, message: string) {
    super(message);
    this.name = 'ScheduleAPIError';
  }
}