import { z } from "zod";

export const createDesignationSchema = z.object({
  label: z.string().min(2, "Label must be at least 2 characters"),
  value: z.string().min(2, "Value must be at least 2 characters").max(50, "Value must be at most 50 characters"),
});

export const updateDesignationSchema = z.object({
  label: z.string().min(2, "Label must be at least 2 characters").optional(),
  value: z.string().min(2, "Value must be at least 2 characters").max(50, "Value must be at most 50 characters").optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
});

export type Designation = {
  id: string;
  label: string;
  value: string;
  status: "ACTIVE" | "INACTIVE";
  isSystem: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CreateDesignationInput = z.infer<typeof createDesignationSchema>;
export type UpdateDesignationInput = z.infer<typeof updateDesignationSchema>;