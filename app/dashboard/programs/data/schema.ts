// Import all types from the centralized location
export type {
  ProgramData,
  CreateProgramRequest,
  UpdateProgramRequest,
  ProgramResponse,
  ProgramListResponse
} from "@/lib/types";

// Constants
export const STATUS_OPTIONS = ["active", "inactive"] as const;
