// Import all types from the centralized location
export type {
  SectionData,
  CreateSectionRequest,
  UpdateSectionRequest,
  SectionResponse,
  SectionListResponse
} from "@/lib/types";

// Re-export type aliases for convenience
export type Semester = "FIRST_SEMESTER" | "SECOND_SEMESTER" | "SUMMER";
export type YearLevel = "FIRST_YEAR" | "SECOND_YEAR" | "THIRD_YEAR" | "FOURTH_YEAR" | "FIFTH_YEAR";
export type Status = "ACTIVE" | "INACTIVE";