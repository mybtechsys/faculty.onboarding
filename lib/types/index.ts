// Auth Types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData extends LoginCredentials {
  firstName: string;
  lastName: string;
  role?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// User Types
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  status: "active" | "inactive";
  lastLogin: string;
}

// Profile Types
export interface Profile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  title: string;
  department: string;
  officeLocation: string;
  officeHours: string;
  phoneNumber: string;
  bio: string;
  researchInterests: string[];
  teachingAreas: string[];
}

// Faculty Types
export interface Faculty {
  id: string;
  name: string;
  officePrimary: string;
  type: string;
  designationLevel: string;
  enroll: string;
  citation: string;
  status: "active" | "inactive";
  reportsTo: string;
}

// Course Types
export interface Course {
  id: string;
  code: string;
  name: string;
  units: number;
  description: string;
  prerequisites: string[];
  status: "active" | "inactive";
}

// Curriculum Types
export interface Curriculum {
  id: string;
  program: string;
  effectivity: string;
  status: "active" | "inactive";
}

// Program Types
export interface Program {
  id: string;
  office: string;
  shortName: string;
  name: string;
  status: "active" | "inactive";
  focalPerson: string;
}

// Room Types
export interface Room {
  id: string;
  name: string;
  capacity: number;
  type: string;
  building: string;
  floor: string;
  status: "active" | "inactive";
}

// Schedule Types
export interface Schedule {
  id: string;
  subject: string;
  section: string;
  days: string[];
  time: string;
  room: string;
  instructor: string;
  status: "active" | "inactive";
}

// Section Types
export interface Section {
  id: string;
  curriculum: string;
  academicYear: string;
  semester: string;
  yearLevel: string;
  name: string;
  status: "active" | "inactive";
}

// Subject Types
export interface Subject {
  id: string;
  code: string;
  name: string;
  units: number;
  description: string;
  prerequisites: string[];
  status: "active" | "inactive";
} 