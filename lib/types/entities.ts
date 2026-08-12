// Base Entity Type - All entities extend this
export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

// Generic types for forms and API operations
export type FormData<T> = Omit<T, keyof BaseEntity>;
export type CreateRequest<T> = Omit<
  T,
  | keyof BaseEntity
  | "institutePrimary"
  | "instituteTagged"
  | "instituteSecondary"
>;
export type UpdateRequest<T> = Omit<
  T,
  | "createdAt"
  | "updatedAt"
  | "institutePrimary"
  | "instituteTagged"
  | "instituteSecondary"
>;

// Faculty Types - matching API structure
export interface Faculty extends BaseEntity {
  // Basic Information
  name: string;
  email: string;
  employeeNumber?: string; // Format: "24-20052"

  // Professional Details
  type: "FULL_TIME" | "PART_TIME" | "GUEST_LECTURER" | "PERMANENT" | "CASUAL";
  designation:
    | "PRESIDENT"
    | "VICE_PRESIDENT"
    | "EXECUTIVE_ASSISTANT"
    | "ADMINISTRATIVE_ASSISTANT"
    | "DEAN"
    | "PROGRAM_ADMINISTRATOR"
    | "SUBJECT_COORDINATOR"
    | "PRINCIPAL"
    | "ASSISTANT_PRINCIPAL"
    | "PROFESSOR"
    | "ASSOCIATE_PROFESSOR"
    | "ASSISTANT_PROFESSOR"
    | "INSTRUCTOR"
    | "DEPARTMENT_CHAIR"
    | "ACADEMIC_DIRECTOR"
    | "RESEARCH_DIRECTOR"
    | "LAB_COORDINATOR"
    | "LIBRARIAN"
    | "COUNSELOR"
    | "CASHIER"
    | "REGISTRAR"
    | "HEAD"
    | "STAFF"
    | "FACULTY"
    | "SYSTEM_ADMINISTRATOR"
    | "SYSTEM_ENCODER"
    | "CUSTOM";
  degreeLevel: "DOCTORATE_DEGREE" | "MASTERS_DEGREE" | "BACHELORS_DEGREE" | "UNDERGRADUATE_DIPLOMA" | "JURIS_DOCTOR";

  // Administrative
  status: "ACTIVE" | "INACTIVE";
  reportsTo?: string;

  // Institute Associations
  institutePrimaryId?: string;
  instituteTaggedId?: string;
  institutePrimary?: Institute;
  instituteTagged?: Institute;

  // Load tracking
  currentLoadUnits?: number;
  maxRegularUnits?: number;
  isOverloaded?: boolean;
  overloadUnits?: number;

  // User account status
  hasUserAccount?: boolean;

  // Related entities
  sections?: any[];
  focalPrograms?: any[];
  schedules?: any[];
}

// Faculty Load Types
export interface FacultyLoadData {
  facultyId: string;
  facultyName: string;
  facultyType: Faculty["type"];
  // The term these numbers describe. Null when the caller asked for no specific term, in which case
  // the totals span every schedule the faculty has - render the term, never the bare number.
  academicYear: string | null;
  semester: "FIRST_SEMESTER" | "SECOND_SEMESTER" | "THIRD_SEMESTER" | "SUMMER" | null;
  currentLoadUnits: number;
  maxRegularUnits: number;
  overloadUnits: number;
  isOverloaded: boolean;
  // Flat summaries, not Schedule entities. The endpoint used to serialize entities directly and
  // returned 500 on every call once Jackson followed Schedule -> Faculty -> Schedule past its
  // 1000-deep nesting limit.
  regularSchedules: FacultyLoadScheduleSummary[];
  overloadSchedules: FacultyLoadScheduleSummary[];
}

export interface FacultyLoadScheduleSummary {
  id: string;
  code: string | null;
  subjectName: string | null;
  courseName: string | null;
  sectionName: string | null;
  roomName: string | null;
  units: number;
  lec: number | null;
  lab: number | null;
  prep: number | null;
  day: string | null;
  timeFrom: string | null;
  timeTo: string | null;
  academicYear: string | null;
  semester: "FIRST_SEMESTER" | "SECOND_SEMESTER" | "THIRD_SEMESTER" | "SUMMER" | null;
  isOverload: boolean;
  isSplitSchedule: boolean;
}

// Institute Types
export interface Institute extends BaseEntity {
  name: string;
  shortName: string;
  location: string;
  status: "ACTIVE" | "INACTIVE";
  code?: string; // Keep for backward compatibility
  address?: string;
  description?: string;
  logoUrl?: string;
}

// User Types
export interface User extends BaseEntity {
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  role: "ADMIN" | "FACULTY" | "STAFF" | "USER" | string; // Allow string for flexibility
  status: "ACTIVE" | "INACTIVE" | "PENDING" | "SUSPENDED";
  code?: string;
  position?: string;
  institute?: string;
  // Profile fields
  bio?: string;
  avatarUrl?: string;
  phoneNumber?: string;
  linkedinUrl?: string;
  twitterUrl?: string;
  githubUrl?: string;
}

// Program Types
export interface Program extends BaseEntity {
  name: string;
  shortName: string;
  status: string; // More flexible for programs
  focalPerson: string;
  instituteId?: string;
  institute?: Institute;
  code?: string; // Keep for backward compatibility
  description?: string;
  duration?: string;
  credits?: number;
}

// Subject Types
export interface Subject extends BaseEntity {
  curriculumId: string;
  curriculumName?: string; // Added to match backend response
  name: string;
  code: string;
  description: string;
  yearLevel?:
    | "FIRST_YEAR"
    | "SECOND_YEAR"
    | "THIRD_YEAR"
    | "FOURTH_YEAR"
    | "FIFTH_YEAR"
    | "GRADE_11"
    | "GRADE_12";
  semester?: "FIRST_SEMESTER" | "SECOND_SEMESTER" | "SUMMER";
  units: number;
  lec: number;
  lab: number;
  prep: number;
  credits?: number; // Keep for backward compatibility
  status: "ACTIVE" | "INACTIVE";
  curriculum?: Curriculum;
}

// Room Types
export interface Room extends BaseEntity {
  roomNumber: string;
  building?: string;
  isLecture: boolean;
  isLaboratory: boolean;
  capacity?: number;
  equipment?: string;
  location?: string;
  status?: "ACTIVE" | "INACTIVE";
  institutePrimaryId?: string;
  instituteSecondaryId?: string;
  institutePrimary?: Institute;
  instituteSecondary?: Institute;
}

// Schedule Types
export interface Schedule extends BaseEntity {
  code?: string;
  units?: number;
  lec?: number;
  lab?: number;
  prep?: number;
  modality: string;
  setType: string;
  facultyId?: string;
  facultyName?: string;
  roomId?: string;
  roomName?: string;
  studentGroup?: string;
  deliveryMode?: string;
  semester: string;
  day: string;
  timeFrom: string;
  timeTo: string;
  timeSlotFrom?: string;
  timeSlotTo?: string;
  tag?: string;
  scheduleStatus: string;
  sectionId?: string;
  // Subject is now primary - required for schedules
  subjectId: string;
  subjectName?: string;
  // Year level for subject filtering
  yearLevel?: string;
  // Course is optional - kept for backward compatibility
  courseId?: string;
  courseName?: string;
  curriculumId: string;
  academicYear: string;
  assignedTo: string;
  // Creator tracking
  createdById?: string;
  createdByName?: string;
  createdByType?: "ADMIN" | "PROGRAM_ADMIN";
  // Overload tracking
  isOverload?: boolean;
  loadSequence?: number;
  overloadWarning?: string;
  // Split Schedule Support - for schedules that are duplicates of the same subject
  isSplitSchedule?: boolean;
  parentScheduleId?: string;
  // Legacy fields for backward compatibility
  dayOfWeek?: string;
  startTime?: string;
  endTime?: string;
  status?: "ACTIVE" | "INACTIVE";
}

// Section Types
export interface Section extends BaseEntity {
  name: string;
  curriculumId?: string;
  curriculum?: Curriculum;
  academicYear: string;
  semester: "FIRST_SEMESTER" | "SECOND_SEMESTER" | "SUMMER";
  yearLevel:
    | "FIRST_YEAR"
    | "SECOND_YEAR"
    | "THIRD_YEAR"
    | "FOURTH_YEAR"
    | "FIFTH_YEAR"
    | "GRADE_11"
    | "GRADE_12";
  status: "ACTIVE" | "INACTIVE";
  programId?: string; // Keep for backward compatibility
  capacity?: number; // Keep for backward compatibility
  // Optional related entities
  courseId?: string;
  facultyId?: string;
  roomId?: string;
  course?: any;
  faculty?: any;
  room?: any;
  // Schedule count
  scheduleCount?: number;
  // Program Administrator who created this section
  createdById?: string;
  createdBy?: User;
}

// Curriculum Types
export interface Curriculum extends BaseEntity {
  program?: {
    id: string;
    name: string;
    shortName: string;
  };
  programId?: string; // For forms
  effectivity: string;
  status: string; // More flexible for curriculum
  name?: string; // Keep for backward compatibility
  subjectIds?: string[]; // Keep for backward compatibility
  description?: string;
}

// Course Types
export interface Course extends BaseEntity {
  name?: string;
  units?: string;
  status: "ACTIVE" | "INACTIVE";
  lec?: number;
  lab?: number;
  prep?: number;
  code?: string;
  description?: string;
  type?: string;
  yearLevel?: string;
  semester?: string;
  curriculumId?: string;
  curriculum?: Curriculum;

  // Legacy single subject support (backward compatibility)
  subjectId?: string;
  subject?: Subject;

  // New multiple subjects support
  subjectIds?: string[];
  subjects?: Subject[];

  // Calculated totals from all subjects
  totalLec?: number;
  totalLab?: number;
  totalPrep?: number;
  totalUnits?: number;

  // Legacy fields for backward compatibility
  facultyId?: string;
  sectionId?: string;
}
