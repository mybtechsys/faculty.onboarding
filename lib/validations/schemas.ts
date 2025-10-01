import { z } from "zod";
import type { 
  Faculty, Institute, User, Program, Subject, 
  Room, Schedule, Section, Curriculum, Course,
  FormData 
} from "@/lib/types/entities";

// Faculty Schema - matching API structure
export const facultySchema = z.object({
  // Basic Information
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  citation: z.string().optional(),
  
  // Professional Details
  type: z.enum(["FULL_TIME", "PART_TIME", "GUEST_LECTURER", "PERMANENT", "CASUAL"]),
  designation: z.enum([
    "PRESIDENT", "VICE_PRESIDENT", "EXECUTIVE_ASSISTANT",
    "ADMINISTRATIVE_ASSISTANT", "DEAN", "PROGRAM_ADMINISTRATOR",
    "SUBJECT_COORDINATOR", "PRINCIPAL", "ASSISTANT_PRINCIPAL",
    "PROFESSOR", "ASSOCIATE_PROFESSOR", "ASSISTANT_PROFESSOR",
    "INSTRUCTOR", "DEPARTMENT_CHAIR", "ACADEMIC_DIRECTOR",
    "RESEARCH_DIRECTOR", "LAB_COORDINATOR", "LIBRARIAN",
    "COUNSELOR", "CASHIER", "REGISTRAR",
    "HEAD", "STAFF", "FACULTY",
    "SYSTEM_ADMINISTRATOR", "SYSTEM_ENCODER", "CUSTOM"
  ]),
  degreeLevel: z.enum(["DOCTORATE_DEGREE", "MASTERS_DEGREE", "BACHELORS_DEGREE", "UNDERGRADUATE_DIPLOMA", "JURIS_DOCTOR"]),
  
  // Administrative
  status: z.enum(["ACTIVE", "INACTIVE"]).default("ACTIVE"),
  reportsTo: z.string().optional(),
  
  // Institute Associations
  institutePrimaryId: z.string().optional(),
  instituteTaggedId: z.string().optional(),
});

// Institute Schema
export const instituteSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  shortName: z.string().min(2, "Short name must be at least 2 characters"),
  location: z.string().min(2, "Location must be at least 2 characters"),
  status: z.enum(["ACTIVE", "INACTIVE"]),
  code: z.string().optional(),
  address: z.string().optional(),
  description: z.string().optional(),
});

// User Schema
export const userSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  email: z.string().email("Invalid email address"),
  firstName: z.string().min(2, "First name must be at least 2 characters"),
  lastName: z.string().min(2, "Last name must be at least 2 characters"),
  role: z.string().min(1, "Role is required"),
  status: z.enum(["ACTIVE", "INACTIVE"]),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .optional(),
});

// Program Schema
export const programSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  shortName: z.string().min(2, "Short name must be at least 2 characters"),
  status: z.string(),
  focalPerson: z.string(),
  instituteId: z.string().optional(),
  code: z.string().optional(),
  description: z.string().optional(),
  duration: z.string().optional(),
  credits: z.number().min(1, "Credits must be at least 1").optional(),
});

// Subject Schema
export const subjectSchema = z.object({
  curriculumId: z.string().min(1, "Curriculum is required"),
  name: z.string().min(2, "Name must be at least 2 characters"),
  code: z.string().min(2, "Code must be at least 2 characters"),
  description: z.string(),
  units: z.number().min(0, "Units must be at least 0"),
  lec: z.number().min(0, "Lecture hours must be at least 0"),
  lab: z.number().min(0, "Lab hours must be at least 0"),
  prep: z.number().min(0, "Prep hours must be at least 0"),
  status: z.enum(["ACTIVE", "INACTIVE"]),
});

// Room Schema
export const roomSchema = z.object({
  roomNumber: z.string().min(1, "Room number is required"),
  isLecture: z.boolean(),
  isLaboratory: z.boolean(),
  capacity: z.number().min(1, "Capacity must be at least 1").optional(),
  equipment: z.string().optional(),
  location: z.string().optional(),
  institutePrimaryId: z.string().optional(),
  instituteSecondaryId: z.string().optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
});

// Schedule Schema
export const scheduleSchema = z.object({
  code: z.string().optional(),
  units: z.number().optional(),
  lec: z.number().optional(),
  lab: z.number().optional(),
  prep: z.number().optional(),
  modality: z.string(),
  setType: z.string(),
  facultyId: z.string().optional(),
  facultyName: z.string().optional(),
  roomId: z.string().optional(),
  roomName: z.string().optional(),
  studentGroup: z.string().optional(),
  deliveryMode: z.string().optional(),
  semester: z.string(),
  day: z.string(),
  timeFrom: z.string(),
  timeTo: z.string(),
  timeSlotFrom: z.string().optional(),
  timeSlotTo: z.string().optional(),
  tag: z.string().optional(),
  scheduleStatus: z.string(),
  sectionId: z.string().optional(),
  courseId: z.string(),
  courseName: z.string().optional(),
  curriculumId: z.string(),
  academicYear: z.string(),
  assignedTo: z.string(),
});

// Section Schema
export const sectionSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  curriculumId: z.string().optional(),
  academicYear: z.string(),
  semester: z.enum(["FIRST_SEMESTER", "SECOND_SEMESTER", "THIRD_SEMESTER", "SUMMER"]),
  yearLevel: z.enum(["FIRST_YEAR", "SECOND_YEAR", "THIRD_YEAR", "FOURTH_YEAR", "FIFTH_YEAR", "GRADE_11", "GRADE_12"]),
  status: z.enum(["ACTIVE", "INACTIVE"]),
  programId: z.string().optional(),
  capacity: z.number().min(1, "Capacity must be at least 1").optional(),
  courseId: z.string().optional(),
  facultyId: z.string().optional(),
  roomId: z.string().optional(),
});

// Curriculum Schema
export const curriculumSchema = z.object({
  programId: z.string().optional(),
  effectivity: z.string(),
  status: z.string(),
  name: z.string().optional(),
  subjectIds: z.array(z.string()).optional(),
  description: z.string().optional(),
});

// Course Schema
export const courseSchema = z.object({
  name: z.string().optional(),
  units: z.string().optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]),
  lec: z.number().optional(),
  lab: z.number().optional(),
  prep: z.number().optional(),
  code: z.string().optional(),
  description: z.string().optional(),
  type: z.string().optional(),
  yearLevel: z.string().optional(),
  semester: z.string().optional(),
  curriculumId: z.string().optional(),
  subjectId: z.string().optional(),
});

// Auth Schemas
export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z
  .object({
    username: z.string().min(3, "Username must be at least 3 characters"),
    email: z.string().email("Invalid email address"),
    firstName: z.string().min(2, "First name must be at least 2 characters"),
    lastName: z.string().min(2, "Last name must be at least 2 characters"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Confirm password is required"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().email("Invalid email address"),
});

// Export form data types - these are used for form validation
export type FacultyFormData = FormData<Faculty>;
export type InstituteFormData = FormData<Institute>;
export type UserFormData = FormData<User> & { password?: string };
export type ProgramFormData = FormData<Program>;
export type SubjectFormData = FormData<Subject>;
export type RoomFormData = FormData<Room>;
export type ScheduleFormData = FormData<Schedule>;
export type SectionFormData = FormData<Section>;
export type CurriculumFormData = FormData<Curriculum>;
export type CourseFormData = FormData<Course>;

// Auth-specific form types
export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;

// Re-export entities for convenience
export type {
  Faculty, Institute, User, Program, Subject,
  Room, Schedule, Section, Curriculum, Course,
  BaseEntity, FormData, CreateRequest, UpdateRequest
} from "@/lib/types/entities";
