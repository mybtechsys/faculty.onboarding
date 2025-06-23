import { InstituteData } from "@/app/dashboard/institutes/data/schema";

// Program data types and interfaces matching backend DTOs
export interface ProgramData {
  id: string;
  office: string;
  shortName: string;
  name: string;
  status: string;
  focalPerson: string;
  createdAt?: string;
  updatedAt?: string;
  institute: InstituteData;
}

export type CreateProgramRequest = Omit<
  ProgramData,
  "id" | "createdAt" | "updatedAt"
>;

export type UpdateProgramRequest = Omit<ProgramData, "createdAt" | "updatedAt">;

export interface ProgramResponse {
  success: boolean;
  message?: string;
  data?: ProgramData;
}

export interface ProgramListResponse {
  success: boolean;
  message?: string;
  data?: ProgramData[];
}

// Constants
export const STATUS_OPTIONS = ["active", "inactive"] as const;
