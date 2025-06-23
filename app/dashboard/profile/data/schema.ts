import * as z from "zod";

export const profileFormSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  position: z.string().optional(),
  institute: z.string().optional(),
  bio: z.string().optional(),
  phoneNumber: z.string()
    .regex(/^\+?[1-9]\d{1,14}$/, "Invalid phone number")
    .or(z.literal(""))
    .optional(),
  linkedinUrl: z.string()
    .regex(/^(https?:\/\/)?(www\.)?linkedin\.com\/.*$/, "Invalid LinkedIn URL")
    .or(z.literal(""))
    .optional(),
  twitterUrl: z.string()
    .regex(/^(https?:\/\/)?(www\.)?twitter\.com\/.*$/, "Invalid Twitter URL")
    .or(z.literal(""))
    .optional(),
  githubUrl: z.string()
    .regex(/^(https?:\/\/)?(www\.)?github\.com\/.*$/, "Invalid GitHub URL")
    .or(z.literal(""))
    .optional(),
});

export const changePasswordSchema = z.object({
  oldPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
  confirmPassword: z.string().min(1, "Please confirm your password"),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export type ProfileFormData = z.infer<typeof profileFormSchema>;
export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;