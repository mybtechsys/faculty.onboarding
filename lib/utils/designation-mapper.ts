import { useActiveDesignations } from "@/app/dashboard/designations/hooks/use-designations";
import { useMemo } from "react";

// Static fallback mappings for common designations
const FALLBACK_DESIGNATIONS: Record<string, string> = {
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

/**
 * Hook to get designation label from value
 * Fetches designations from API and provides mapping functions
 */
export function useDesignationMapper() {
  const { data: designations = [], isLoading } = useActiveDesignations();

  const designationMap = useMemo(() => {
    const map = new Map<string, string>();
    
    // Add designations from API
    designations.forEach((designation: any) => {
      if (designation?.value && designation?.label) {
        map.set(designation.value, designation.label);
      }
    });
    
    // Add fallback designations if not already present
    Object.entries(FALLBACK_DESIGNATIONS).forEach(([value, label]) => {
      if (!map.has(value)) {
        map.set(value, label);
      }
    });
    
    return map;
  }, [designations]);

  const getLabel = (value: string | null | undefined): string => {
    if (!value) return "N/A";
    return designationMap.get(value) || value;
  };

  const getValue = (label: string | null | undefined): string | undefined => {
    if (!label) return undefined;
    
    // Search in API designations first
    const designation = designations.find((d: any) => d?.label === label);
    if (designation?.value) return designation.value;
    
    // Search in fallback designations
    const fallbackEntry = Object.entries(FALLBACK_DESIGNATIONS).find(
      ([_, l]) => l === label
    );
    if (fallbackEntry) return fallbackEntry[0];
    
    return undefined;
  };

  return {
    getLabel,
    getValue,
    isLoading,
    designations,
    designationMap,
  };
}

/**
 * Static function to map designation value to label using fallback mappings
 * Use this when you can't use hooks (e.g., in table columns)
 */
export function mapDesignationStatic(value: string | null | undefined): string {
  if (!value) return "N/A";
  return FALLBACK_DESIGNATIONS[value] || value;
}