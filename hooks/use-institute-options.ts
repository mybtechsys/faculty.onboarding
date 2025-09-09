"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/lib/store/auth-store";

interface OptionItem {
  id: string;
  name: string;
  [key: string]: any;
}

interface UseInstituteOptionsProps {
  endpoint: 'faculty' | 'curriculums' | 'courses' | 'rooms' | 'sections';
  enabled?: boolean;
}

export function useInstituteOptions<T extends OptionItem>({ 
  endpoint, 
  enabled = true 
}: UseInstituteOptionsProps) {
  const { user } = useAuthStore();
  
  return useQuery<T[]>({
    queryKey: ['program-admin-options', endpoint, user?.instituteId],
    enabled: enabled && !!user?.instituteId && user?.role === 'PROGRAM_ADMIN',
    queryFn: async () => {
      const params = new URLSearchParams();
      
      // For Program Administrators, add institute filter
      if (user?.instituteId) {
        params.append('instituteId', user.instituteId);
      }
      
      const url = `/api/program-admin/options/${endpoint}${params.toString() ? `?${params.toString()}` : ''}`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch ${endpoint} options`);
      }
      
      const data = await response.json();
      return data.data || [];
    },
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    retry: 1,
  });
}

// Specialized hooks for Program Administrators
export const useProgramAdminFaculty = (enabled?: boolean) =>
  useInstituteOptions<{
    id: string;
    name: string;
    accountType: string;
    currentLoadUnits: number;
    maxRegularUnits: number;
    isOverloaded: boolean;
    overloadUnits: number;
    instituteId?: string;
    instituteName?: string;
    instituteShortName?: string;
  }>({ endpoint: 'faculty', enabled });

export const useProgramAdminCurriculums = (enabled?: boolean) =>
  useInstituteOptions<{
    id: string;
    name: string;
    programName: string;
    programShortName: string;
    instituteId: string;
    instituteShortName: string;
    instituteName: string;
    effectivity: string;
  }>({ endpoint: 'curriculums', enabled });