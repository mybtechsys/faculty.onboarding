import { InstituteData } from "@/app/dashboard/institutes/data/schema";

// Faculty data types and interfaces matching backend DTOs
export interface FacultyData {
  id: string;
  email: string;
  type: "FULL_TIME" | "PART_TIME" | "GUEST_LECTURER" | "PERMANENT" | "CASUAL";
  designation:
    "PRESIDENT"|
    "VICE_PRESIDENT"|
    "EXECUTIVE_ASSISTANT"|
    "ADMINISTRATIVE_ASSISTANT"|
    "DEAN"|
    "PROGRAM_DIRECTOR"|
    "SUBJECT_COORDINATOR"|
    "PRINCIPAL"|
    "ASSISTANT_PRINCIPAL"|
    "ACCOUNTANT"|
    "CASHIER"|
    "REGISTRAR"|
    "HEAD"|
    "STAFF"|
    "FACULTY"|
    "SYSTEM_ADMINISTRATOR"|
    "SYSTEM_ENCODER";
  degreeLevel: "DOCTORATE_DEGREE" | "MASTERS_DEGREE" | "UNDERGRADUATE_DIPLOMA";
  name: string;
  citation: string;
  status: "ACTIVE" | "INACTIVE";
  reportsTo: string;
  createdAt?: string;
  updatedAt?: string;
  institutePrimary?: InstituteData;
  instituteTagged?: InstituteData;
}

export type CreateFacultyRequest = Omit<
  FacultyData,
  "id" | "createdAt" | "updatedAt" | "institutePrimary" | "instituteTagged"
> & {
  institutePrimaryId: string;
  instituteTaggedId?: string;
};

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
  type: "FULL_TIME" | "PART_TIME" | "GUEST_LECTURER" | "PERMANENT" | "CASUAL";
  designation:
    "PRESIDENT"|
    "VICE_PRESIDENT"|
    "EXECUTIVE_ASSISTANT"|
    "ADMINISTRATIVE_ASSISTANT"|
    "DEAN"|
    "PROGRAM_DIRECTOR"|
    "SUBJECT_COORDINATOR"|
    "PRINCIPAL"|
    "ASSISTANT_PRINCIPAL"|
    "ACCOUNTANT"|
    "CASHIER"|
    "REGISTRAR"|
    "HEAD"|
    "STAFF"|
    "FACULTY"|
    "SYSTEM_ADMINISTRATOR"|
    "SYSTEM_ENCODER";
  degreeLevel: "DOCTORATE_DEGREE" | "MASTERS_DEGREE" | "UNDERGRADUATE_DIPLOMA";
  enroll: "Yes" | "No";
  name: string;
  citation: string;
  status: "ACTIVE" | "INACTIVE";
  reportsTo: string;
}

// Constants
export const FACULTY_TYPES = [
  "FULL_TIME",
  "PART_TIME",
  "GUEST_LECTURER",
  "PERMANENT",
  "CASUAL",
] as const;

export const ENROLLMENT_OPTIONS = ["Yes", "No"] as const;

export const STATUS_OPTIONS = ["ACTIVE", "INACTIVE"] as const;
