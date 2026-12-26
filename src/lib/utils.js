import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * cn() — Class Name helper (standard shadcn/ui utility)
 * Combines conditional classes via `clsx` and resolves conflicting
 * Tailwind utilities via `tailwind-merge` (e.g. "p-2 p-4" -> "p-4").
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Converts a post title into a URL-friendly slug.
 * Example: "Hello Next.js 15!" -> "hello-nextjs-15"
 */
export function slugify(text = "") {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

/**
 * Formats an ISO date string into a readable format (e.g., "Dec 25, 2026").
 */
export function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
