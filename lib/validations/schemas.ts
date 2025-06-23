import { z } from "zod";

// Faculty Schema
export const facultySchema = z.object({
  facultyId: z.string().min(1, "Faculty ID is required"),
  email: z.string().email("Invalid email address"),
  officePrimary: z.string().min(1, "Office primary is required"),
  type: z.enum(["Full-time", "Part-time", "Adjunct", "Visiting"]),
  designationLevel: z.string().min(1, "Designation level is required"),
  enroll: z.enum(["Yes", "No"]),
  name: z.string().min(2, "Name must be at least 2 characters"),
  citation: z.string().min(1, "Citation is required"),
  status: z.enum(["active", "inactive"]),
  reportsTo: z.string().min(1, "Reports to is required"),
});

// Institute Schema
export const instituteSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  code: z.string().min(2, "Code must be at least 2 characters"),
  status: z.enum(["active", "inactive"]),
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
  status: z.enum(["active", "inactive"]),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .optional(),
});

// Program Schema
export const programSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  code: z.string().min(2, "Code must be at least 2 characters"),
  description: z.string().optional(),
  status: z.enum(["active", "inactive"]),
  duration: z.string().optional(),
  credits: z.number().min(1, "Credits must be at least 1").optional(),
});

// Subject Schema
export const subjectSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  code: z.string().min(2, "Code must be at least 2 characters"),
  description: z.string().optional(),
  credits: z.number().min(1, "Credits must be at least 1"),
  status: z.enum(["active", "inactive"]),
});

// Room Schema
export const roomSchema = z.object({
  number: z.string().min(1, "Room number is required"),
  building: z.string().min(1, "Building is required"),
  capacity: z.number().min(1, "Capacity must be at least 1"),
  type: z.string().min(1, "Room type is required"),
  status: z.enum(["active", "inactive"]),
  facilities: z.array(z.string()).optional(),
});

// Schedule Schema
export const scheduleSchema = z.object({
  facultyId: z.string().min(1, "Faculty is required"),
  subjectId: z.string().min(1, "Subject is required"),
  roomId: z.string().min(1, "Room is required"),
  dayOfWeek: z.string().min(1, "Day of week is required"),
  startTime: z.string().min(1, "Start time is required"),
  endTime: z.string().min(1, "End time is required"),
  status: z.enum(["active", "inactive"]),
});

// Section Schema
export const sectionSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  programId: z.string().min(1, "Program is required"),
  capacity: z.number().min(1, "Capacity must be at least 1"),
  status: z.enum(["active", "inactive"]),
});

// Curriculum Schema
export const curriculumSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  programId: z.string().min(1, "Program is required"),
  subjectIds: z.array(z.string()).min(1, "At least one subject is required"),
  status: z.enum(["active", "inactive"]),
  description: z.string().optional(),
});

// Course Schema
export const courseSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  code: z.string().min(2, "Code must be at least 2 characters"),
  subjectId: z.string().min(1, "Subject is required"),
  facultyId: z.string().min(1, "Faculty is required"),
  sectionId: z.string().min(1, "Section is required"),
  status: z.enum(["active", "inactive"]),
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

// Export types for use with react-hook-form
export type FacultyFormData = z.infer<typeof facultySchema>;
export type InstituteFormData = z.infer<typeof instituteSchema>;
export type UserFormData = z.infer<typeof userSchema>;
export type ProgramFormData = z.infer<typeof programSchema>;
export type SubjectFormData = z.infer<typeof subjectSchema>;
export type RoomFormData = z.infer<typeof roomSchema>;
export type ScheduleFormData = z.infer<typeof scheduleSchema>;
export type SectionFormData = z.infer<typeof sectionSchema>;
export type CurriculumFormData = z.infer<typeof curriculumSchema>;
export type CourseFormData = z.infer<typeof courseSchema>;
export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;
