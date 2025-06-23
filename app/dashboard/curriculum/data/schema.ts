export interface CurriculumData {
  id: string;
  program: {
    id: string;
    name: string;
  };
  effectivity: string;
  status: string;
  createdAt?: string;
  updatedAt?: string;
}

export type CurriculumFormData = Omit<CurriculumData, "id" | "createdAt" | "updatedAt" | "program"> & {
  programId: string;
};