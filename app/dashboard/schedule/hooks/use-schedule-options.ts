"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

interface UseScheduleOptionsReturn {
  faculties: Array<{ id: string; name: string; accountType: string }>;
  rooms: Array<{ id: string; name: string; capacity: number }>;
  courses: Array<{ id: string; name: string; code: string; curriculumId: string }>;
  curriculums: Array<{ id: string; name: string; code: string }>;
  isLoading: boolean;
}

export function useScheduleOptions(): UseScheduleOptionsReturn {
  // Fetch faculties (all account types)
  const { data: faculties = [], isLoading: facultiesLoading } = useQuery({
    queryKey: ["faculties", "all-types"],
    queryFn: async () => {
      const { data } = await api.get("/faculty?size=100");
      // Handle paginated response
      if (data && data.data && Array.isArray(data.data.content)) {
        return data.data.content.map((faculty: any) => ({
          id: faculty.id,
          name: `${faculty.firstName} ${faculty.lastName}`,
          accountType: faculty.accountType,
        }));
      }
      // Handle direct array response
      if (data && Array.isArray(data.data)) {
        return data.data.map((faculty: any) => ({
          id: faculty.id,
          name: `${faculty.firstName} ${faculty.lastName}`,
          accountType: faculty.accountType,
        }));
      }
      return [];
    },
    staleTime: 1000 * 60 * 10, // 10 minutes
  });

  // Fetch rooms
  const { data: rooms = [], isLoading: roomsLoading } = useQuery({
    queryKey: ["rooms"],
    queryFn: async () => {
      const { data } = await api.get("/rooms?size=100");
      // Handle paginated response
      if (data && data.data && Array.isArray(data.data.content)) {
        return data.data.content.map((room: any) => ({
          id: room.id,
          name: room.roomNumber || room.name,
          capacity: room.capacity || 0,
        }));
      }
      // Handle direct array response
      if (data && Array.isArray(data.data)) {
        return data.data.map((room: any) => ({
          id: room.id,
          name: room.roomNumber || room.name,
          capacity: room.capacity || 0,
        }));
      }
      return [];
    },
    staleTime: 1000 * 60 * 10,
  });

  // Fetch courses
  const { data: courses = [], isLoading: coursesLoading } = useQuery({
    queryKey: ["courses"],
    queryFn: async () => {
      const { data } = await api.get("/courses?size=100");
      // Handle paginated response
      if (data && data.data && Array.isArray(data.data.content)) {
        return data.data.content.map((course: any) => ({
          id: course.id,
          name: course.name,
          code: course.code,
          curriculumId: course.curriculumId,
        }));
      }
      // Handle direct array response
      if (data && Array.isArray(data.data)) {
        return data.data.map((course: any) => ({
          id: course.id,
          name: course.name,
          code: course.code,
          curriculumId: course.curriculumId,
        }));
      }
      return [];
    },
    staleTime: 1000 * 60 * 10,
  });

  // Fetch curriculums
  const { data: curriculums = [], isLoading: curriculumsLoading } = useQuery({
    queryKey: ["curriculums"],
    queryFn: async () => {
      const { data } = await api.get("/curriculum?size=100");
      // Handle paginated response
      if (data && data.data && Array.isArray(data.data.content)) {
        return data.data.content.map((curriculum: any) => ({
          id: curriculum.id,
          name: curriculum.program?.name || curriculum.name || `Curriculum ${curriculum.id}`,
          code: curriculum.effectivity || curriculum.code,
        }));
      }
      // Handle direct array response
      if (data && Array.isArray(data.data)) {
        return data.data.map((curriculum: any) => ({
          id: curriculum.id,
          name: curriculum.program?.name || curriculum.name || `Curriculum ${curriculum.id}`,
          code: curriculum.effectivity || curriculum.code,
        }));
      }
      return [];
    },
    staleTime: 1000 * 60 * 10,
  });

  return {
    faculties,
    rooms,
    courses,
    curriculums,
    isLoading: facultiesLoading || roomsLoading || coursesLoading || curriculumsLoading,
  };
}

// Individual hook exports for compatibility
export function useCurriculums() {
  return useQuery({
    queryKey: ["curriculums"],
    queryFn: async () => {
      const { data } = await api.get("/curriculum?size=100");
      // Handle paginated response
      if (data && data.data && Array.isArray(data.data.content)) {
        return data.data.content.map((curriculum: any) => ({
          id: curriculum.id,
          name: curriculum.program?.name || curriculum.name || `Curriculum ${curriculum.id}`,
          code: curriculum.effectivity || curriculum.code,
        }));
      }
      // Handle direct array response
      if (data && Array.isArray(data.data)) {
        return data.data.map((curriculum: any) => ({
          id: curriculum.id,
          name: curriculum.program?.name || curriculum.name || `Curriculum ${curriculum.id}`,
          code: curriculum.effectivity || curriculum.code,
        }));
      }
      return [];
    },
    staleTime: 1000 * 60 * 10,
  });
}

export function useCourses(curriculumId?: string) {
  return useQuery({
    queryKey: ["courses", curriculumId],
    queryFn: async () => {
      const endpoint = curriculumId 
        ? `/courses?curriculumId=${curriculumId}&size=100`
        : "/courses?size=100";
      const { data } = await api.get(endpoint);
      
      // Handle paginated response
      if (data && data.data && Array.isArray(data.data.content)) {
        return data.data.content
          .filter((course: any) => !curriculumId || course.curriculumId === curriculumId)
          .map((course: any) => ({
            id: course.id,
            name: course.name,
            code: course.code,
            units: course.units,
            lec: course.lec,
            lab: course.lab,
            prep: course.prep,
            curriculumId: course.curriculumId,
          }));
      }
      // Handle direct array response
      if (data && Array.isArray(data.data)) {
        return data.data
          .filter((course: any) => !curriculumId || course.curriculumId === curriculumId)
          .map((course: any) => ({
            id: course.id,
            name: course.name,
            code: course.code,
            units: course.units,
            lec: course.lec,
            lab: course.lab,
            prep: course.prep,
            curriculumId: course.curriculumId,
          }));
      }
      return [];
    },
    enabled: !curriculumId || !!curriculumId,
    staleTime: 1000 * 60 * 10,
  });
}

export function useFaculty() {
  return useQuery({
    queryKey: ["faculties", "all-types"],
    queryFn: async () => {
      const { data } = await api.get("/faculty?size=100");
      // Handle paginated response
      if (data && data.data && Array.isArray(data.data.content)) {
        return data.data.content.map((faculty: any) => ({
          id: faculty.id,
          name: `${faculty.firstName} ${faculty.lastName}`,
          accountType: faculty.accountType,
        }));
      }
      // Handle direct array response
      if (data && Array.isArray(data.data)) {
        return data.data.map((faculty: any) => ({
          id: faculty.id,
          name: `${faculty.firstName} ${faculty.lastName}`,
          accountType: faculty.accountType,
        }));
      }
      return [];
    },
    staleTime: 1000 * 60 * 10,
  });
}

export function useRooms() {
  return useQuery({
    queryKey: ["rooms"],
    queryFn: async () => {
      const { data } = await api.get("/rooms?size=100");
      // Handle paginated response
      if (data && data.data && Array.isArray(data.data.content)) {
        return data.data.content.map((room: any) => ({
          id: room.id,
          name: room.roomNumber || room.name,
          capacity: room.capacity || 0,
        }));
      }
      // Handle direct array response
      if (data && Array.isArray(data.data)) {
        return data.data.map((room: any) => ({
          id: room.id,
          name: room.roomNumber || room.name,
          capacity: room.capacity || 0,
        }));
      }
      return [];
    },
    staleTime: 1000 * 60 * 10,
  });
}

export function useSections(academicYear?: string, semester?: string) {
  return useQuery({
    queryKey: ["sections", academicYear, semester],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append("size", "100");
      
      if (academicYear) {
        params.append("academicYear", academicYear);
      }
      if (semester) {
        params.append("semester", semester);
      }
      
      const endpoint = `/sections?${params.toString()}`;
      console.log('Fetching sections from:', endpoint);
      const { data } = await api.get(endpoint);
      
      console.log('Raw sections API response:', data);
      
      // Handle paginated response
      if (data && data.data && Array.isArray(data.data.content)) {
        const allSections = data.data.content;
        console.log('All sections from API:', allSections);
        
        return allSections.map((section: any) => {
          console.log('Processing section:', section);
          
          return {
            id: section.id,
            name: section.name || `Section ${section.id}`,
            academicYear: section.academicYear,
            semester: section.semester,
            yearLevel: section.yearLevel,
          };
        });
      }
      // Handle direct array response
      if (data && Array.isArray(data.data)) {
        const allSections = data.data;
        console.log('All sections from API (direct):', allSections);
        
        return allSections.map((section: any) => {
          console.log('Processing section (direct):', section);
          
          return {
            id: section.id,
            name: section.name || `Section ${section.id}`,
            academicYear: section.academicYear,
            semester: section.semester,
            yearLevel: section.yearLevel,
          };
        });
      }
      
      console.log('No sections found or unexpected format');
      return [];
    },
    enabled: !!(academicYear && semester), // Only fetch when both are provided
    staleTime: 1000 * 60 * 10,
  });
}

// New hook specifically for schedule forms that gets full curriculum data with nested relationships
export function useCurriculumsForSchedule() {
  return useQuery({
    queryKey: ["curriculums-schedule-full"],
    queryFn: async () => {
      const { data } = await api.get("/curriculum?size=100");
      
      // Handle paginated response
      if (data && data.data && Array.isArray(data.data.content)) {
        return data.data.content.map((curriculum: any) => ({
          id: curriculum.id,
          name: curriculum.name || `Curriculum ${curriculum.id}`,
          effectivity: curriculum.effectivity,
          yearLevel: curriculum.yearLevel,
          program: {
            id: curriculum.program?.id,
            name: curriculum.program?.name,
            shortName: curriculum.program?.shortName,
            institute: {
              id: curriculum.program?.institute?.id,
              name: curriculum.program?.institute?.name,
              shortName: curriculum.program?.institute?.shortName,
            }
          }
        }));
      }
      // Handle direct array response
      if (data && Array.isArray(data.data)) {
        return data.data.map((curriculum: any) => ({
          id: curriculum.id,
          name: curriculum.name || `Curriculum ${curriculum.id}`,
          effectivity: curriculum.effectivity,
          yearLevel: curriculum.yearLevel,
          program: {
            id: curriculum.program?.id,
            name: curriculum.program?.name,
            shortName: curriculum.program?.shortName,
            institute: {
              id: curriculum.program?.institute?.id,
              name: curriculum.program?.institute?.name,
              shortName: curriculum.program?.institute?.shortName,
            }
          }
        }));
      }
      return [];
    },
    staleTime: 1000 * 60 * 10,
  });
}

// New hook for courses filtered by curriculum and semester
export function useCoursesForSchedule(curriculumId?: string, semester?: string) {
  return useQuery({
    queryKey: ["courses-schedule", curriculumId, semester],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append("size", "100");
      
      // Note: We need to get the program_id from the curriculum first
      // For now, let's fetch all courses and filter client-side
      if (semester) {
        params.append("semester", semester);
      }
      
      const endpoint = `/courses?${params.toString()}`;
      console.log('Fetching courses from:', endpoint);
      const { data } = await api.get(endpoint);
      
      console.log('Raw courses API response:', data);
      
      // Handle paginated response
      if (data && data.data && Array.isArray(data.data.content)) {
        const allCourses = data.data.content;
        console.log('All courses from API:', allCourses);
        
        // Filter by semester first
        const filteredCourses = allCourses.filter((course: any) => {
          const matchesSemester = !semester || course.semester === semester;
          console.log(`Course ${course.name} - semester: ${course.semester}, matches: ${matchesSemester}`);
          return matchesSemester;
        });
        
        console.log('Filtered courses:', filteredCourses);
        
        return filteredCourses.map((course: any) => ({
          id: course.id,
          name: course.name,
          code: course.code,
          units: course.units,
          lec: course.lec,
          lab: course.lab,
          prep: course.prep,
          semester: course.semester,
          yearLevel: course.yearLevel || course.yearlevel, // Handle both field names
          programId: course.program_id,
        }));
      }
      // Handle direct array response
      if (data && Array.isArray(data.data)) {
        const allCourses = data.data;
        console.log('All courses from API (direct):', allCourses);
        
        const filteredCourses = allCourses.filter((course: any) => {
          const matchesSemester = !semester || course.semester === semester;
          return matchesSemester;
        });
        
        return filteredCourses.map((course: any) => ({
          id: course.id,
          name: course.name,
          code: course.code,
          units: course.units,
          lec: course.lec,
          lab: course.lab,
          prep: course.prep,
          semester: course.semester,
          yearLevel: course.yearLevel || course.yearlevel,
          programId: course.program_id,
        }));
      }
      return [];
    },
    enabled: !!(semester), // Only need semester to be selected
    staleTime: 1000 * 60 * 10,
  });
}

// New hook for faculty that gets all faculty without pagination
export function useFacultyForSchedule() {
  return useQuery({
    queryKey: ["faculty-schedule-all"],
    queryFn: async () => {
      const { data } = await api.get("/faculty?size=1000"); // Large size to get all
      
      console.log('Raw faculty API response:', data);
      
      // Handle paginated response
      if (data && data.data && Array.isArray(data.data.content)) {
        const allFaculty = data.data.content;
        console.log('All faculty from API:', allFaculty);
        
        return allFaculty.map((faculty: any) => {
          console.log('Processing faculty member:', faculty);
          
          // Handle different possible field names
          const firstName = faculty.firstName || faculty.first_name || faculty.fname || '';
          const lastName = faculty.lastName || faculty.last_name || faculty.lname || '';
          const fullName = faculty.name || `${firstName} ${lastName}`.trim() || `Faculty ${faculty.id}`;
          
          return {
            id: faculty.id,
            name: fullName,
            employeeId: faculty.employeeId || faculty.employee_id || faculty.empId || '',
            accountType: faculty.accountType || faculty.account_type || faculty.type || '',
            type: faculty.type || faculty.accountType || faculty.account_type || '',
            firstName: firstName,
            lastName: lastName,
          };
        });
      }
      // Handle direct array response
      if (data && Array.isArray(data.data)) {
        const allFaculty = data.data;
        console.log('All faculty from API (direct):', allFaculty);
        
        return allFaculty.map((faculty: any) => {
          console.log('Processing faculty member (direct):', faculty);
          
          // Handle different possible field names
          const firstName = faculty.firstName || faculty.first_name || faculty.fname || '';
          const lastName = faculty.lastName || faculty.last_name || faculty.lname || '';
          const fullName = faculty.name || `${firstName} ${lastName}`.trim() || `Faculty ${faculty.id}`;
          
          return {
            id: faculty.id,
            name: fullName,
            employeeId: faculty.employeeId || faculty.employee_id || faculty.empId || '',
            accountType: faculty.accountType || faculty.account_type || faculty.type || '',
            type: faculty.type || faculty.accountType || faculty.account_type || '',
            firstName: firstName,
            lastName: lastName,
          };
        });
      }
      return [];
    },
    staleTime: 1000 * 60 * 10,
  });
}