// Subject data types and interfaces matching backend DTOs
export interface SubjectData {
  id: string;
  code: string;
  name: string;
  description: string;
  units: number;
  lec: number;
  lab: number;
  prep: number;
  status: string;
  createdAt?: string;
  updatedAt?: string;
}

export type CreateSubjectRequest = Omit<SubjectData, "id" | "createdAt" | "updatedAt">;

export type UpdateSubjectRequest = Omit<SubjectData, "createdAt" | "updatedAt">;

export interface SubjectResponse {
  success: boolean;
  message?: string;
  data?: SubjectData;
}

export interface SubjectListResponse {
  success: boolean;
  message?: string;
  data?: SubjectData[];
}

// Constants
export const STATUS_OPTIONS = ["active", "inactive"] as const;