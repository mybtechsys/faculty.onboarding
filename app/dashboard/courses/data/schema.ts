// Import all types from the centralized location
export type {
  CourseData,
  CreateCourseRequest,
  UpdateCourseRequest,
  CourseResponse,
  CourseListResponse
} from "@/lib/types";

// Constants
export const STATUS_OPTIONS = ["ACTIVE", "INACTIVE"] as const;

export const COURSE_TYPES = [
  "Common Courses",
  "Professional Courses",
  "Professional Electives",
  "GenED – Language and Humanities",
  "GenED – Mathematics, Natural Sciences and Technology",
  "GenED – Social Sciences and Communications",
  "Physical Education",
  "National Service Training Program",
  "Additional Requirements",
  "Practicum",
  "Thesis",
  "Preparatory Review",
] as const;
