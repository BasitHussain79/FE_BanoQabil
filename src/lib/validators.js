import { z } from "zod";

/**
 * Zod Validation Schemas
 * Defined once here so both client-side forms (React Hook Form)
 * and server-side API routes share the exact same validation rules.
 */

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const registerSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters."),
    email: z.string().email("Please enter a valid email address."),
    password: z.string().min(6, "Password must be at least 6 characters."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const postSchema = z.object({
  title: z.string().min(4, "Title must be at least 4 characters.").max(120),
  slug: z
    .string()
    .min(3, "Slug must be at least 3 characters.")
    .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens."),
  category: z.string().min(2, "Please select or enter a category."),
  excerpt: z.string().min(10, "Excerpt must be at least 10 characters.").max(280),
  content: z.string().min(20, "Content must be at least 20 characters."),
  status: z.enum(["draft", "published"]).default("draft"),
});
