import { z } from "zod";

const password = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Include an uppercase letter")
  .regex(/[a-z]/, "Include a lowercase letter")
  .regex(/[0-9]/, "Include a number");

export const registerFormSchema = z
  .object({
    fullName: z.string().trim().min(2, "Name is too short"),
    email: z.string().trim().email("Invalid email address"),
    password,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginFormSchema = z.object({
  email: z.string().trim().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordFormSchema = z.object({
  email: z.string().trim().email("Invalid email address"),
});

export const resetPasswordFormSchema = z
  .object({
    password,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const profileFormSchema = z.object({
  fullName: z.string().trim().min(2, "Name is too short"),
  avatarUrl: z.string().trim().url("Must be a valid URL").optional().or(z.literal("")),
});

export const tripFormSchema = z
  .object({
    destination: z.string().trim().min(2, "Destination is required"),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().min(1, "End date is required"),
    budget: z
      .union([z.string(), z.number()])
      .transform((v) => (v === "" ? undefined : Number(v)))
      .refine((v) => v === undefined || v >= 0, "Budget can't be negative")
      .optional(),
    travelers: z
      .union([z.string(), z.number()])
      .transform((v) => Number(v))
      .refine((v) => v >= 1, "At least 1 traveler"),
    interests: z.array(z.string()).default([]),
    transportPreference: z.string().optional(),
  })
  .refine((data) => new Date(data.endDate) >= new Date(data.startDate), {
    message: "End date must be on or after the start date",
    path: ["endDate"],
  });

export const expenseFormSchema = z.object({
  category: z.string().min(1, "Category is required"),
  description: z.string().trim().max(200).optional(),
  amount: z
    .union([z.string(), z.number()])
    .transform((v) => Number(v))
    .refine((v) => v >= 0, "Amount can't be negative"),
  expenseDate: z.string().min(1, "Date is required"),
});
