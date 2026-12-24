
import { z } from "zod";

export const registerSchema = z.object({
    name: z
        .string()
        .min(3, "Name must be at least 3 characters")
        .max(50, "Name cannot exceed 50 characters")
        .trim(),

    email: z
        .string()
        .email("Please enter a valid email")
        .toLowerCase()
        .trim(),

    password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(30, "Password cannot exceed 30 characters"),

    profilePicture: z
        .string()
        .optional()
        .default("")
});

export const loginSchema = z.object({
    email: z
        .string()
        .email("Please enter a valid email")
        .toLowerCase()
        .trim(),

    password: z
        .string()
        .min(6, "Password must be at least 6 characters")
        .max(30, "Password cannot exceed 30 characters")
});