export type Semester = "FIRST_SEMESTER" | "SECOND_SEMESTER" | "SUMMER" | "INTERSESSION";
export type YearLevel = "FIRST_YEAR" | "SECOND_YEAR" | "THIRD_YEAR" | "FOURTH_YEAR" | "FIFTH_YEAR";
export type Status = "ACTIVE" | "INACTIVE";

export interface CurriculumData {
  id: string;
  program: {
    id: string;
    name: string;
  };
  effectivity: string;
  status: string;
}

export interface SectionData {
  id: string;
  curriculumId?: string; // For forms
  curriculum?: CurriculumData; // From backend response
  academicYear: string;
  semester: Semester;
  yearLevel: YearLevel;
  name: string;
  status: Status;
  createdAt?: string;
  updatedAt?: string;
  
  // Optional related entities
  courseId?: string;
  facultyId?: string;
  roomId?: string;
  course?: any;
  faculty?: any;
  room?: any;
}

export type SectionFormData = Omit<SectionData, "id" | "createdAt" | "updatedAt" | "course" | "faculty" | "room" | "curriculum"> & {
  curriculumId: string;
};