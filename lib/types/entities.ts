// Base Entity Type
export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

// Faculty Types
export interface Faculty extends BaseEntity {
  facultyId: string;
  email: string;
  officePrimary: string;
  type: "Full-time" | "Part-time" | "Adjunct" | "Visiting";
  designationLevel: string;
  enroll: "Yes" | "No";
  name: string;
  citation: string;
  status: "ACTIVE" | "INACTIVE";
  reportsTo: string;
}

export interface FacultyFormData {
  facultyId: string;
  email: string;
  officePrimary: string;
  type: "Full-time" | "Part-time" | "Adjunct" | "Visiting";
  designationLevel: string;
  enroll: "Yes" | "No";
  name: string;
  citation: string;
  status: "ACTIVE" | "INACTIVE";
  reportsTo: string;
}

// Institute Types
export interface Institute extends BaseEntity {
  name: string;
  code: string;
  status: "ACTIVE" | "INACTIVE";
  address?: string;
  description?: string;
}

export interface InstituteFormData {
  name: string;
  code: string;
  status: "ACTIVE" | "INACTIVE";
  address?: string;
  description?: string;
}

// User Types
export interface User extends BaseEntity {
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  status: "ACTIVE" | "INACTIVE";
}

export interface UserFormData {
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  status: "ACTIVE" | "INACTIVE";
  password?: string;
}

// Program Types
export interface Program extends BaseEntity {
  name: string;
  code: string;
  description?: string;
  status: "ACTIVE" | "INACTIVE";
  duration?: string;
  credits?: number;
}

export interface ProgramFormData {
  name: string;
  code: string;
  description?: string;
  status: "ACTIVE" | "INACTIVE";
  duration?: string;
  credits?: number;
}

// Subject Types
export interface Subject extends BaseEntity {
  name: string;
  code: string;
  description?: string;
  credits: number;
  status: "ACTIVE" | "INACTIVE";
}

export interface SubjectFormData {
  name: string;
  code: string;
  description?: string;
  credits: number;
  status: "ACTIVE" | "INACTIVE";
}

// Room Types
export interface Room extends BaseEntity {
  roomNumber: string;
  isLecture: boolean;
  isLaboratory: boolean;
  capacity?: number;
  equipment?: string;
  location?: string;
  institutePrimaryId?: string;
  instituteSecondaryId?: string;
  institutePrimary?: Institute;
  instituteSecondary?: Institute;
}

export interface RoomFormData {
  roomNumber: string;
  isLecture: boolean;
  isLaboratory: boolean;
  capacity?: number;
  equipment?: string;
  location?: string;
  institutePrimaryId?: string;
  instituteSecondaryId?: string;
}

// Schedule Types
export interface Schedule extends BaseEntity {
  facultyId: string;
  subjectId: string;
  roomId: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  status: "ACTIVE" | "INACTIVE";
}

export interface ScheduleFormData {
  facultyId: string;
  subjectId: string;
  roomId: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  status: "ACTIVE" | "INACTIVE";
}

// Section Types
export interface Section extends BaseEntity {
  name: string;
  programId: string;
  capacity: number;
  status: "ACTIVE" | "INACTIVE";
}

export interface SectionFormData {
  name: string;
  programId: string;
  capacity: number;
  status: "ACTIVE" | "INACTIVE";
}

// Curriculum Types
export interface Curriculum extends BaseEntity {
  name: string;
  programId: string;
  subjectIds: string[];
  status: "ACTIVE" | "INACTIVE";
  description?: string;
}

export interface CurriculumFormData {
  name: string;
  programId: string;
  subjectIds: string[];
  status: "ACTIVE" | "INACTIVE";
  description?: string;
}

// Course Types
export interface Course extends BaseEntity {
  name: string;
  code: string;
  subjectId: string;
  facultyId: string;
  sectionId: string;
  status: "ACTIVE" | "INACTIVE";
}

export interface CourseFormData {
  name: string;
  code: string;
  subjectId: string;
  facultyId: string;
  sectionId: string;
  status: "ACTIVE" | "INACTIVE";
}

// API Response Types
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Common Form Props
export interface FormProps<T> {
  data?: T;
  onSubmit: (data: T) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

// Table Column Types
export interface TableColumn<T> {
  key: keyof T;
  label: string;
  sortable?: boolean;
  render?: (value: any, row: T) => React.ReactNode;
}

// Filter Types
export interface FilterOption {
  label: string;
  value: string;
}

export interface TableFilters {
  search?: string;
  status?: string;
  [key: string]: any;
}
