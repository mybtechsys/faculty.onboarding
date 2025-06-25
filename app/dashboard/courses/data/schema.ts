// Course data types and interfaces matching backend DTOs
export interface CourseData {
  id: string;
  name: string;
  units: string;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
  yearLevel?: string;
  semester?: string;
  lectureHrs?: number;
  labHrs?: number;
  preparatoryHrs?: number;
  code?: string;
  types?: string[] | string;
}

export type CreateCourseRequest = Omit<CourseData, "id" | "createdAt" | "updatedAt">;

export type UpdateCourseRequest = Omit<CourseData, "createdAt" | "updatedAt">;

export interface CourseResponse {
  success: boolean;
  message?: string;
  data?: CourseData;
}

export interface CourseListResponse {
  success: boolean;
  message?: string;
  data?: CourseData[];
}

// Constants
export const STATUS_OPTIONS = ["active", "inactive"] as const;