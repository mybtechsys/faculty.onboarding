// Faculty data types and interfaces matching backend DTOs
export interface FacultyData {
  id: string;
  facultyId: string;
  email: string;
  officePrimary: string;
  type: "Full-time" | "Part-time" | "Adjunct" | "Visiting";
  designationLevel: string;
  enroll: "Yes" | "No";
  name: string;
  citation: string;
  status: "active" | "inactive";
  reportsTo: string;
  createdAt?: string;
  updatedAt?: string;
}

export type CreateFacultyRequest = Omit<FacultyData, "id" | "createdAt" | "updatedAt">;

export type UpdateFacultyRequest = Omit<FacultyData, "createdAt" | "updatedAt">;

export interface FacultyResponse {
  success: boolean;
  message?: string;
  data?: FacultyData;
}

export interface FacultyListResponse {
  success: boolean;
  message?: string;
  data?: FacultyData[];
}

// Form validation types
export interface FacultyFormData {
  facultyId: string;
  email: string;
  officePrimary: string;
  type: "Full-time" | "Part-time" | "Adjunct" | "Visiting";
  designationLevel: string;
  enroll: "Yes" | "No";
  name: string;
  citation: string;
  status: "active" | "inactive";
  reportsTo: string;
}

// Constants
export const FACULTY_TYPES = [
  "Full-time",
  "Part-time",
  "Adjunct",
  "Visiting",
] as const;

export const ENROLLMENT_OPTIONS = ["Yes", "No"] as const;

export const STATUS_OPTIONS = ["active", "inactive"] as const;
