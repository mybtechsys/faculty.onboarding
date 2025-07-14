// Import all types from the centralized location
export type {
  SubjectData,
  CreateSubjectRequest,
  UpdateSubjectRequest,
  SubjectResponse,
  SubjectListResponse
} from "@/lib/types";

// Constants
export const STATUS_OPTIONS = ["ACTIVE", "INACTIVE"] as const;