import { InstituteData } from "@/app/dashboard/institutes/data/schema";

// Program data types and interfaces matching backend DTOs
export interface ProgramData {
  id: string;
  shortName: string;
  name: string;
  status: string;
  focalPerson: string;
  instituteId?: string;
  institute?: InstituteData;
  createdAt?: string;
  updatedAt?: string;
}

export type CreateProgramRequest = Omit<
  ProgramData,
  "id" | "createdAt" | "updatedAt" | "institute"
> & {
  instituteId: string;
};

export type UpdateProgramRequest = Omit<ProgramData, "createdAt" | "updatedAt" | "institute"> & {
  instituteId: string;
};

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
