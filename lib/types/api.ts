// API Response Types and Aliases
import type {
  Faculty, Institute, User, Program, Subject,
  Room, Schedule, Section, Curriculum, Course,
  BaseEntity, CreateRequest, UpdateRequest
} from "./entities";

// Type aliases for backward compatibility and clarity
export type FacultyData = Faculty;
export type InstituteData = Institute;
export type UserData = User;
export type ProgramData = Program;
export type SubjectData = Subject;
export type RoomData = Room;
export type ScheduleData = Schedule;
export type SectionData = Section;
export type CurriculumData = Curriculum;
export type CourseData = Course;

// Create request types
export type CreateFacultyRequest = CreateRequest<Faculty> & {
  institutePrimaryId?: string;
  instituteTaggedId?: string;
};
export type CreateInstituteRequest = CreateRequest<Institute>;
export type CreateUserRequest = CreateRequest<User> & { password: string };
export type CreateProgramRequest = CreateRequest<Program>;
export type CreateSubjectRequest = CreateRequest<Subject>;
export type CreateRoomRequest = CreateRequest<Room>;
export type CreateScheduleRequest = CreateRequest<Schedule>;
export type CreateSectionRequest = CreateRequest<Section>;
export type CreateCurriculumRequest = CreateRequest<Curriculum>;
export type CreateCourseRequest = CreateRequest<Course>;

// Update request types
export type UpdateFacultyRequest = UpdateRequest<Faculty>;
export type UpdateInstituteRequest = UpdateRequest<Institute>;
export type UpdateUserRequest = UpdateRequest<User>;
export type UpdateUserCredentialsRequest = {
  username: string;
  password?: string;
};
export type UpdateProgramRequest = UpdateRequest<Program>;
export type UpdateSubjectRequest = UpdateRequest<Subject>;
export type UpdateRoomRequest = UpdateRequest<Room>;
export type UpdateScheduleRequest = UpdateRequest<Schedule>;
export type UpdateSectionRequest = UpdateRequest<Section>;
export type UpdateCurriculumRequest = UpdateRequest<Curriculum>;
export type UpdateCourseRequest = UpdateRequest<Course>;

// Generic API Response wrapper
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

// Paginated response
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Individual entity responses
export type FacultyResponse = ApiResponse<FacultyData>;
export type InstituteResponse = ApiResponse<InstituteData>;
export type UserResponse = ApiResponse<UserData>;
export type ProgramResponse = ApiResponse<ProgramData>;
export type SubjectResponse = ApiResponse<SubjectData>;
export type RoomResponse = ApiResponse<RoomData>;
export type ScheduleResponse = ApiResponse<ScheduleData>;
export type SectionResponse = ApiResponse<SectionData>;
export type CurriculumResponse = ApiResponse<CurriculumData>;
export type CourseResponse = ApiResponse<CourseData>;

// List responses
export type FacultyListResponse = ApiResponse<FacultyData[]>;
export type InstituteListResponse = ApiResponse<InstituteData[]>;
export type UserListResponse = ApiResponse<UserData[]>;
export type ProgramListResponse = ApiResponse<ProgramData[]>;
export type SubjectListResponse = ApiResponse<SubjectData[]>;
export type RoomListResponse = ApiResponse<RoomData[]>;
export type ScheduleListResponse = ApiResponse<ScheduleData[]>;
export type SectionListResponse = ApiResponse<SectionData[]>;
export type CurriculumListResponse = ApiResponse<CurriculumData[]>;
export type CourseListResponse = ApiResponse<CourseData[]>;

// Paginated responses
export type PaginatedFacultyResponse = PaginatedResponse<FacultyData>;
export type PaginatedInstituteResponse = PaginatedResponse<InstituteData>;
export type PaginatedUserResponse = PaginatedResponse<UserData>;
export type PaginatedProgramResponse = PaginatedResponse<ProgramData>;
export type PaginatedSubjectResponse = PaginatedResponse<SubjectData>;
export type PaginatedRoomResponse = PaginatedResponse<RoomData>;
export type PaginatedScheduleResponse = PaginatedResponse<ScheduleData>;
export type PaginatedSectionResponse = PaginatedResponse<SectionData>;
export type PaginatedCurriculumResponse = PaginatedResponse<CurriculumData>;
export type PaginatedCourseResponse = PaginatedResponse<CourseData>;