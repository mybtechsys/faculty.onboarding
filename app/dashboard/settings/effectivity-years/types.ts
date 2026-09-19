import { z } from "zod";

export const effectivityYearSchema = z.object({
  yearRange: z.string()
    .regex(/^\d{4}-\d{4}$/, "Year range must be in format YYYY-YYYY (e.g., 2025-2026)"),
  startYear: z.number()
    .min(2000, "Start year must be 2000 or later")
    .max(2100, "Start year must be before 2100"),
  endYear: z.number()
    .min(2001, "End year must be 2001 or later")
    .max(2101, "End year must be before 2101"),
  description: z.string().max(500, "Description must not exceed 500 characters").optional(),
  isCurrent: z.boolean().optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
  displayOrder: z.number().optional(),
}).refine(
  (data) => data.endYear === data.startYear + 1,
  {
    message: "End year must be exactly one year after start year",
    path: ["endYear"],
  }
);

// Only the semesters schedules are actually created with. THIRD_SEMESTER exists in the backend enum but
// no schedule form produces it, and INTERSESSION exists only on the frontend - the API would reject it.
export const CURRENT_TERM_SEMESTERS = [
  { value: "FIRST_SEMESTER", label: "First Semester" },
  { value: "SECOND_SEMESTER", label: "Second Semester" },
  { value: "SUMMER", label: "Summer" },
] as const;

export type TermSemester = (typeof CURRENT_TERM_SEMESTERS)[number]["value"];

export function termSemesterLabel(semester: string | null | undefined): string | null {
  if (!semester) return null;
  return CURRENT_TERM_SEMESTERS.find((option) => option.value === semester)?.label ?? semester;
}

export type EffectivityYear = {
  id: string;
  yearRange: string;
  startYear: number;
  endYear: number;
  description?: string;
  isCurrent: boolean;
  // Set only on the current year. Null on a current year means no term is chosen yet, and
  // teaching units cannot be synced until it is.
  currentSemester: TermSemester | null;
  status: "ACTIVE" | "INACTIVE";
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type CreateEffectivityYearInput = z.infer<typeof effectivityYearSchema>;
export type UpdateEffectivityYearInput = Partial<CreateEffectivityYearInput>;