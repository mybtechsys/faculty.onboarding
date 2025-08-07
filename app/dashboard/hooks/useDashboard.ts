import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

export interface DashboardStats {
  totalFaculty: number;
  activeFaculty: number;
  totalPrograms: number;
  activePrograms: number;
  totalCourses: number;
  totalSections: number;
  activeSections: number;
  totalRooms: number;
  totalSchedules: number;
  totalSubjects: number;
  totalUsers: number;
  totalInstitutes: number;
  facultyByType: {
    FULL_TIME: number;
    PART_TIME: number;
    GUEST_LECTURER: number;
    PERMANENT: number;
    CASUAL: number;
  };
  facultyByDegree: {
    DOCTORATE: number;
    MASTERS: number;
    UNDERGRADUATE: number;
  };
  topInstitutes: Array<{
    id: string;
    name: string;
    shortName: string;
    programCount: number;
    facultyCount: number;
  }>;
  performanceMetrics: {
    studentRetention: number;
    graduateEmployment: number;
    roomUtilization: number;
    budgetUtilized: number;
  };
  scheduleProgress: {
    finalized: number;
    created: number;
    forwarded: number;
  };
}

export interface DashboardTrends {
  facultyGrowth: Array<{
    month: string;
    count: number;
  }>;
  enrollmentTrends: Array<{
    month: string;
    btech: number;
    ie: number;
    total: number;
  }>;
  completionRates: {
    lastMonth: number;
    thisMonth: number;
    trend: number;
  };
}

export interface DashboardActivities {
  recentActivities: Array<{
    type: string;
    title: string;
    description: string;
    timestamp: string;
    icon: string;
  }>;
  upcomingEvents: Array<{
    title: string;
    description: string;
    date: string;
    icon: string;
    type: string;
  }>;
}

export const useDashboardStats = () => {
  return useQuery({
    queryKey: ["dashboard", "stats"],
    queryFn: async () => {
      const response = await api.get<DashboardStats>("/dashboard/stats");
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useDashboardTrends = () => {
  return useQuery({
    queryKey: ["dashboard", "trends"],
    queryFn: async () => {
      const response = await api.get<DashboardTrends>("/dashboard/trends");
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
  });
};

export const useDashboardActivities = () => {
  return useQuery({
    queryKey: ["dashboard", "activities"],
    queryFn: async () => {
      const response = await api.get<DashboardActivities>("/dashboard/activities");
      return response.data;
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

// Granular hooks for independent component data fetching
export const useDashboardKpi = () => {
  return useQuery({
    queryKey: ["dashboard", "stats", "kpi"],
    queryFn: async () => {
      const response = await api.get<{
        totalFaculty: number;
        activeFaculty: number;
        totalPrograms: number;
        activePrograms: number;
        totalSections: number;
        activeSections: number;
        totalRooms: number;
        roomUtilization: number;
      }>("/dashboard/stats/kpi");
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
  });
};

export const useFacultyAnalytics = () => {
  return useQuery({
    queryKey: ["dashboard", "stats", "faculty-analytics"],
    queryFn: async () => {
      const response = await api.get<{
        facultyByType: Record<string, number>;
        facultyByDegree: Record<string, number>;
        totalFaculty: number;
      }>("/dashboard/stats/faculty-analytics");
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
  });
};

export const usePerformanceMetrics = () => {
  return useQuery({
    queryKey: ["dashboard", "stats", "performance"],
    queryFn: async () => {
      const response = await api.get<{
        studentRetention: number;
        graduateEmployment: number;
        roomUtilization: number;
        budgetUtilized: number;
      }>("/dashboard/stats/performance");
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
  });
};

export const useScheduleProgress = () => {
  return useQuery({
    queryKey: ["dashboard", "stats", "schedule-progress"],
    queryFn: async () => {
      const response = await api.get<{
        finalized: number;
        created: number;
        forwarded: number;
        progressPercentage: number;
      }>("/dashboard/stats/schedule-progress");
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
  });
};

export const useTopInstitutes = () => {
  return useQuery({
    queryKey: ["dashboard", "stats", "top-institutes"],
    queryFn: async () => {
      const response = await api.get<
        Array<{
          id: string;
          name: string;
          shortName: string;
          programCount: number;
          facultyCount: number;
        }>
      >("/dashboard/stats/top-institutes");
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
  });
};

export const useEnrollmentTrends = () => {
  return useQuery({
    queryKey: ["dashboard", "trends", "enrollment"],
    queryFn: async () => {
      const response = await api.get<
        Array<{
          month: string;
          btech: number;
          ie: number;
          total: number;
        }>
      >("/dashboard/trends/enrollment");
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
  });
};