import { z } from "zod";

const passwordSchema = z.string().min(8).refine((value) => /[A-Z]/.test(value) && /[a-z]/.test(value) && /\d/.test(value), {
  message: "Password must contain at least one uppercase letter, one lowercase letter, and one number",
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().email("Please provide a valid email"),
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: z.string().trim().email("Please provide a valid email"),
  password: z.string().min(1, "Password is required"),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: passwordSchema,
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
