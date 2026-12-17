import { z } from "zod";

export const registerSchema = {
  body: z.object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
    email: z.string().trim().email("Valid email is required").toLowerCase(),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(128),
    role: z.enum(["student", "educator"]).default("student"),
  }),
};

export const loginSchema = {
  body: z.object({
    email: z.string().trim().email("Valid email is required").toLowerCase(),
    password: z.string().min(1, "Password is required"),
    rememberMe: z.boolean().optional(),
  }),
};

export const forgotPasswordSchema = {
  body: z.object({
    email: z.string().trim().email("Valid email is required").toLowerCase(),
  }),
};

export const resetPasswordSchema = {
  body: z.object({
    token: z.string().trim().min(1, "Reset token is required"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(128),
  }),
};

export const verifyEmailSchema = {
  body: z.object({
    token: z.string().trim().min(1, "Verification token is required"),
  }),
};
