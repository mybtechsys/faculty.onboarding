"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

// Type definitions for dropdown options
export interface DropdownOption {
  value: string;
  label: string;
}

export interface FacultyOption extends DropdownOption {
  accountType?: string;
  currentLoadUnits?: number;
  maxRegularUnits?: number;
  isOverloaded?: boolean;
  overloadUnits?: number;
}

export interface RoomOption extends DropdownOption {
  capacity?: number;
  institutePrimaryShortName?: string;
  institutePrimaryName?: string;
  instituteSecondaryShortName?: string;
  instituteSecondaryName?: string;
}

export interface CourseOption extends DropdownOption {
  code?: string;
  // Removed units - individual subject units should be used instead
}

export interface SubjectOption extends DropdownOption {
  code?: string;
  units?: number;
  lec?: number;
  lab?: number;
  prep?: number;
  curriculumId?: string;
  semester?: string;
  yearLevel?: string;
}

export interface CurriculumOption extends DropdownOption {
  programName?: string;
  programShortName?: string;
  instituteId?: string;
  instituteShortName?: string;
  instituteName?: string;
  effectivity?: string;
}

export interface SectionOption extends DropdownOption {
  yearLevel?: string;
  scheduleCount?: number;
  room?: any;
  faculty?: any;
  course?: any;
  curriculum?: any;
}

export interface InstituteOption extends DropdownOption {
  shortName?: string;
  name?: string;
  location?: string;
}

// Faculty options hook
export function useFacultyOptions() {
  return useQuery<FacultyOption[]>({
    queryKey: ["options", "faculty"],
    queryFn: async () => {
      const { data } = await api.get("/options/faculty");

      if (data?.data && Array.isArray(data.data)) {
        return data.data.map((faculty: any) => {
          const currentLoad = faculty.currentLoadUnits || 0;
          const maxLoad = faculty.maxRegularUnits || 24;
          const availableUnits = maxLoad - currentLoad;
          const loadInfo =
            availableUnits > 0
              ? `${availableUnits} units available`
              : faculty.isOverloaded
              ? `Overloaded by ${faculty.overloadUnits} units`
              : "At capacity";

          return {
            value: faculty.id,
            label: `${
              faculty.name || `${faculty.firstName} ${faculty.lastName}`
            } (${loadInfo})`,
            accountType: faculty.accountType,
            currentLoadUnits: faculty.currentLoadUnits,
            maxRegularUnits: faculty.maxRegularUnits,
            isOverloaded: faculty.isOverloaded,
            overloadUnits: faculty.overloadUnits,
          };
        });
      }

      return [];
    },
    staleTime: 1000 * 10, // 10 seconds - refresh frequently to show updated load
    gcTime: 1000 * 60 * 5, // 5 minutes
  });
}

// Room options hook
export function useRoomOptions(instituteId?: string) {
  return useQuery<RoomOption[]>({
    queryKey: ["options", "rooms", instituteId],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (instituteId) params.append("instituteId", instituteId);
      
      const url = params.toString()
        ? `/options/rooms?${params}`
        : "/options/rooms";
      const { data } = await api.get(url);

      if (data?.data && Array.isArray(data.data)) {
        return data.data.map((room: any) => ({
          value: room.id,
          label: room.name || room.roomNumber,
          capacity: room.capacity,
          institutePrimaryShortName: room.institutePrimaryShortName,
          institutePrimaryName: room.institutePrimaryName,
          instituteSecondaryShortName: room.instituteSecondaryShortName,
          instituteSecondaryName: room.instituteSecondaryName,
        }));
      }

      return [];
    },
    staleTime: 1000 * 60 * 30, // 30 minutes
    gcTime: 1000 * 60 * 60, // 1 hour
  });
}

// Section options hook
export function useSectionOptions(
  academicYear?: string,
  semester?: string,
  curriculumId?: string
) {
  return useQuery<SectionOption[]>({
    queryKey: ["options", "sections", academicYear, semester, curriculumId],
    enabled: !!(academicYear && semester && curriculumId), // Only fetch when all three are provided
    queryFn: async () => {
      const params = new URLSearchParams();
      if (academicYear) params.append("academicYear", academicYear);
      if (semester) params.append("semester", semester);
      if (curriculumId) params.append("curriculumId", curriculumId);

      const url = params.toString()
        ? `/options/sections?${params}`
        : "/options/sections";
      const { data } = await api.get(url);

      if (data?.data && Array.isArray(data.data)) {
        return data.data.map((section: any) => ({
          value: section.id,
          label: section.name,
          yearLevel: section.yearLevel,
          scheduleCount: section.scheduleCount,
          room: section.room,
          faculty: section.faculty,
          course: section.course,
          curriculum: section.curriculum,
        }));
      }

      return [];
    },
    enabled: true, // Always fetch sections
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}

// Subject options hook - PRIMARY way to get course content
export function useSubjectOptions(curriculumId?: string, semester?: string, yearLevel?: string) {
  return useQuery<SubjectOption[]>({
    queryKey: ["options", "subjects", curriculumId, semester, yearLevel],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (curriculumId) params.append("curriculumId", curriculumId);
      if (semester) params.append("semester", semester);
      if (yearLevel) params.append("yearLevel", yearLevel);

      const url = params.toString()
        ? `/subjects/by-curriculum/${curriculumId}?${params}`
        : "/subjects";
      const { data } = await api.get(url);

      if (data?.data && Array.isArray(data.data)) {
        return data.data.map((subject: any) => ({
          value: subject.id,
          label: `${subject.code} - ${subject.name} (${subject.units} units)`,
          code: subject.code,
          units: subject.units,
          lec: subject.lec,
          lab: subject.lab,
          prep: subject.prep,
          curriculumId: subject.curriculumId,
          semester: subject.semester,
          yearLevel: subject.yearLevel,
        }));
      }

      return [];
    },
    enabled: !!curriculumId, // Only fetch if curriculum is selected
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}

// Course options hook - OPTIONAL for backward compatibility
export function useCourseOptions(curriculumId?: string, semester?: string) {
  return useQuery<CourseOption[]>({
    queryKey: ["options", "courses", curriculumId, semester],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (curriculumId) params.append("curriculumId", curriculumId);
      if (semester) params.append("semester", semester);

      const url = params.toString()
        ? `/options/courses?${params}`
        : "/options/courses";
      const { data } = await api.get(url);

      if (data?.data && Array.isArray(data.data)) {
        return data.data.map((course: any) => ({
          value: course.id,
          label: `${course.code} - ${course.name}`,
          code: course.code,
          // Removed units - use individual subject units instead
        }));
      }

      return [];
    },
    enabled: true, // Always fetch courses, API will filter if curriculumId is provided
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}

// Curriculum options hook
export function useCurriculumOptions() {
  return useQuery<CurriculumOption[]>({
    queryKey: ["options", "curriculums"],
    queryFn: async () => {
      const { data } = await api.get("/options/curriculums");

      if (data?.data && Array.isArray(data.data)) {
        return data.data.map((curriculum: any) => ({
          value: curriculum.id,
          label:
            curriculum.name ||
            `${curriculum.programName} - ${curriculum.effectivity}`,
          programName: curriculum.programName,
          programShortName: curriculum.programShortName,
          instituteId: curriculum.instituteId,
          instituteShortName: curriculum.instituteShortName,
          instituteName: curriculum.instituteName,
          effectivity: curriculum.effectivity,
        }));
      }

      return [];
    },
    staleTime: 1000 * 60 * 30, // 30 minutes
    gcTime: 1000 * 60 * 60, // 1 hour
  });
}

// Institute options hook
export function useInstituteOptions() {
  return useQuery<InstituteOption[]>({
    queryKey: ["options", "institutes"],
    queryFn: async () => {
      const { data } = await api.get("/options/institutes");

      if (data?.data && Array.isArray(data.data)) {
        return data.data.map((institute: any) => ({
          value: institute.id,
          label: institute.name,
          shortName: institute.shortName,
          name: institute.name,
          location: institute.location,
        }));
      }

      return [];
    },
    staleTime: 1000 * 60 * 30, // 30 minutes
    gcTime: 1000 * 60 * 60, // 1 hour
  });
}

// Combined hook for schedule form options
export function useScheduleFormOptions() {
  const { data: faculties = [], isLoading: facultiesLoading } =
    useFacultyOptions();
  const { data: rooms = [], isLoading: roomsLoading } = useRoomOptions();
  const { data: curriculums = [], isLoading: curriculumsLoading } =
    useCurriculumOptions();

  // Semester options are static
  const semesters: DropdownOption[] = [
    { value: "FIRST_SEMESTER", label: "First Semester" },
    { value: "SECOND_SEMESTER", label: "Second Semester" },
    { value: "SUMMER", label: "Summer" },
    { value: "INTERSESSION", label: "Intersession" },
  ];

  // Modality options
  const modalities: DropdownOption[] = [
    { value: "MODULAR", label: "Modular" },
    { value: "ONLINE", label: "Online" },
    { value: "FACE_TO_FACE", label: "Face to Face" },
    { value: "BLENDED_FLEXIBLE", label: "Blended/Flexible" },
    { value: "HYBRID", label: "Hybrid" },
  ];

  // Set type options
  const setTypes: DropdownOption[] = [
    { value: "NA", label: "N/A" },
    { value: "SET_A", label: "Set A" },
    { value: "SET_B", label: "Set B" },
  ];

  // Day options
  const days: DropdownOption[] = [
    { value: "MONDAY", label: "Monday" },
    { value: "TUESDAY", label: "Tuesday" },
    { value: "WEDNESDAY", label: "Wednesday" },
    { value: "THURSDAY", label: "Thursday" },
    { value: "FRIDAY", label: "Friday" },
    { value: "SATURDAY", label: "Saturday" },
    { value: "SUNDAY", label: "Sunday" },
  ];

  // Status options
  const statuses: DropdownOption[] = [
    { value: "CREATED", label: "Created" },
    { value: "CANCELLED", label: "Cancelled" },
    { value: "FORWARDED", label: "Forwarded" },
    { value: "DISSOLVED", label: "Dissolved" },
    { value: "FINAL", label: "Final" },
  ];

  return {
    faculties,
    rooms,
    curriculums,
    semesters,
    modalities,
    setTypes,
    days,
    statuses,
    isLoading: facultiesLoading || roomsLoading || curriculumsLoading,
  };
}
