export interface SectionData {
  id: string;
  curriculum: string;
  academicYear: string;
  semester: string;
  yearLevel: string;
  name: string;
  status: string;
  createdAt?: string;
  updatedAt?: string;
}

export type SectionFormData = Omit<SectionData, "id" | "createdAt" | "updatedAt">;