// Course data types and interfaces matching backend DTOs
export interface CourseData {
  id: string;
  name?: string;
  units?: string;
  status: "ACTIVE" | "INACTIVE";
  createdAt?: string;
  updatedAt?: string;
  lec?: number;
  lab?: number;
  prep?: number;
  code?: string;
  description?: string;
  type?: string;
  yearLevel?: string;
  semester?: string;
  curriculumId?: string; // For forms and backend relation
  subjectId?: string; // For forms and backend relation
}

export type CreateCourseRequest = Omit<
  CourseData,
  "id" | "createdAt" | "updatedAt"
>;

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
export const STATUS_OPTIONS = ["ACTIVE", "INACTIVE"] as const;

export const COURSE_TYPES = [
  "Common Courses",
  "Professional Courses",
  "Professional Electives",
  "GenED – Language and Humanities",
  "GenED – Mathematics, Natural Sciences and Technology",
  "GenED – Social Sciences and Communications",
  "Physical Education",
  "National Service Training Program",
  "Additional Requirements",
  "Practicum",
  "Thesis",
  "Preparatory Review",
] as const;
