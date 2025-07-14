// Import all types from the centralized location
export type {
  FacultyData,
  CreateFacultyRequest,
  UpdateFacultyRequest,
  FacultyResponse,
  FacultyListResponse
} from "@/lib/types";


// Constants
export const FACULTY_TYPES = [
  "FULL_TIME",
  "PART_TIME",
  "GUEST_LECTURER",
  "PERMANENT",
  "CASUAL",
] as const;


export const STATUS_OPTIONS = ["ACTIVE", "INACTIVE"] as const;
