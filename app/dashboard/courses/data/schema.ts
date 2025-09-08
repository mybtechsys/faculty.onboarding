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
