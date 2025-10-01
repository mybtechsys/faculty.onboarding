// Enum mappings from backend to frontend display values

export const DayOfWeekLabels: Record<string, string> = {
  MONDAY: "Monday",
  TUESDAY: "Tuesday",
  WEDNESDAY: "Wednesday",
  THURSDAY: "Thursday",
  FRIDAY: "Friday",
  SATURDAY: "Saturday",
  SUNDAY: "Sunday",
};

export const DegreeLevelLabels: Record<string, string> = {
  DOCTORATE_DEGREE: "Doctorate Degree",
  MASTERS_DEGREE: "Masters Degree",
  BACHELORS_DEGREE: "Bachelors Degree",
  UNDERGRADUATE_DIPLOMA: "Undergraduate Diploma",
  JURIS_DOCTOR: "Juris Doctor",
};

export const DesignationLabels: Record<string, string> = {
  PRESIDENT: "President",
  VICE_PRESIDENT: "Vice President",
  EXECUTIVE_ASSISTANT: "Executive Assistant",
  DEAN: "Dean",
  PROGRAM_ADMINISTRATOR: "Program Administrator",
  ACADEMIC_DIRECTOR: "Academic Director",
  RESEARCH_DIRECTOR: "Research Director",
  DEPARTMENT_CHAIR: "Department Chair",
  SUBJECT_COORDINATOR: "Subject Coordinator",
  PRINCIPAL: "Principal",
  ASSISTANT_PRINCIPAL: "Assistant Principal",
  PROFESSOR: "Professor",
  ASSOCIATE_PROFESSOR: "Associate Professor",
  ASSISTANT_PROFESSOR: "Assistant Professor",
  INSTRUCTOR: "Instructor",
  FACULTY: "Faculty",
  LAB_COORDINATOR: "Lab Coordinator",
  LIBRARIAN: "Librarian",
  COUNSELOR: "Counselor",
  CASHIER: "Cashier",
  REGISTRAR: "Registrar",
  HEAD: "Head",
  STAFF: "Staff",
  SYSTEM_ADMINISTRATOR: "System Administrator",
  SYSTEM_ENCODER: "System Encoder",
  CUSTOM: "Custom",
};

export const FacultyTypeLabels: Record<string, string> = {
  FULL_TIME: "Full-time",
  PART_TIME: "Part-time",
  GUEST_LECTURER: "Guest Lecturer",
  PERMANENT: "Permanent",
  CASUAL: "Casual",
};

export const ModalityLabels: Record<string, string> = {
  MODULAR: "Modular",
  ONLINE: "Online",
  FACE_TO_FACE: "Face to Face",
  BLENDED_FLEXIBLE: "Blended/Flexible",
  HYBRID: "Hybrid",
};

export const RoomTypeLabels: Record<string, string> = {
  LECTURE_HALL: "Lecture Hall",
  LABORATORY: "Laboratory",
  COMPUTER_LAB: "Computer Lab",
  CONFERENCE_ROOM: "Conference Room",
  FACULTY_ROOM: "Faculty Room",
  ADMINISTRATIVE_ROOM: "Administrative Room",
  LIBRARY: "Library",
  AUDITORIUM: "Auditorium",
};

export const SemesterLabels: Record<string, string> = {
  FIRST_SEMESTER: "First Semester",
  SECOND_SEMESTER: "Second Semester",
  THIRD_SEMESTER: "Third Semester",
  SUMMER: "Summer",
};

export const StatusLabels: Record<string, string> = {
  ACTIVE: "Active",
  INACTIVE: "Inactive",
};

export const UserPositionLabels: Record<string, string> = {
  SYSTEM_ADMIN: "System Admin",
  HR_MANAGER: "HR Manager",
  INSTITUTE_HEAD: "Institute Head",
  ACADEMIC_COORDINATOR: "Academic Coordinator",
  REGISTRAR: "Registrar",
  IT_SUPPORT: "IT Support",
  DEAN: "Dean",
  VICE_PRESIDENT: "Vice President",
  PRESIDENT: "President",
};

export const YearLevelLabels: Record<string, string> = {
  FIRST_YEAR: "First Year",
  SECOND_YEAR: "Second Year",
  THIRD_YEAR: "Third Year",
  FOURTH_YEAR: "Fourth Year",
  FIFTH_YEAR: "Fifth Year",
  GRADE_11: "Grade 11",
  GRADE_12: "Grade 12",
};

export const ScheduleStatusLabels: Record<string, string> = {
  CREATED: "Created",
  CANCELLED: "Cancelled",
  FORWARDED: "Forwarded",
  DISSOLVED: "Dissolved",
  FINAL: "Final",
};

export const SetTypeLabels: Record<string, string> = {
  NA: "N/A",
  SET_A: "Set A",
  SET_B: "Set B",
};

// Type definitions for type safety
export type DayOfWeek = keyof typeof DayOfWeekLabels;
export type DegreeLevel = keyof typeof DegreeLevelLabels;
export type Designation = keyof typeof DesignationLabels;
export type FacultyType = keyof typeof FacultyTypeLabels;
export type Modality = keyof typeof ModalityLabels;
export type RoomType = keyof typeof RoomTypeLabels;
export type Semester = keyof typeof SemesterLabels;
export type Status = keyof typeof StatusLabels;
export type UserPosition = keyof typeof UserPositionLabels;
export type YearLevel = keyof typeof YearLevelLabels;
export type ScheduleStatus = keyof typeof ScheduleStatusLabels;
export type SetType = keyof typeof SetTypeLabels;

// Helper function to get label with fallback
export function getEnumLabel<T extends Record<string, string>>(
  enumLabels: T,
  value: string | null | undefined,
  fallback = "N/A"
): string {
  if (!value) return fallback;
  return enumLabels[value] || value;
}
