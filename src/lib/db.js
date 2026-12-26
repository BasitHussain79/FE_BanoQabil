/**
 * Simple Mock Database (In-Memory with globalThis persistence)
 *
 * Why globalThis?
 * In Next.js dev mode, files can hot-reload. Storing the arrays on `globalThis`
 * keeps your newly created posts and registered users alive across page refreshes
 * while the dev server is running—no external database setup required!
 *
 * In production, replace these functions with Prisma, Drizzle, Mongoose, or Supabase.
 */

const initialUsers = [
  {
    id: "user-1",
    name: "Demo Author",
    email: "demo@blogdash.dev",
    // Demo password: "password123" (in production, ALWAYS hash with bcrypt/argon2!)
    password: "password123",
    role: "admin",
  },
];

const initialPosts = [
  {
    id: "post-1",
    title: "Understanding Next.js App Router & Middleware",
    slug: "understanding-nextjs-app-router-middleware",
    category: "Next.js",
    excerpt:
      "Learn how Server Components, Client Components, and Middleware work together to protect routes seamlessly.",
    content:
      "The Next.js App Router introduces a powerful mental model where components are Server Components by default. This means less JavaScript shipped to the browser and direct access to cookies and data sources.\n\n" +
      "When protecting routes like /dashboard, Middleware runs before the page even starts rendering. If the user lacks a valid auth cookie, Middleware immediately redirects them to /login.",
    status: "published",
    views: 1248,
    authorId: "user-1",
    authorName: "Demo Author",
    createdAt: "2026-12-10T10:00:00.000Z",
    updatedAt: "2026-12-10T10:00:00.000Z",
  },
  {
    id: "post-2",
    title: "Form Validation Made Easy with React Hook Form & Zod",
    slug: "form-validation-react-hook-form-zod",
    category: "React",
    excerpt:
      "Stop writing repetitive useState handlers for every input. Combine React Hook Form with Zod for clean, reusable validation.",
    content:
      "Managing complex forms with individual useState hooks quickly gets messy. React Hook Form uses uncontrolled inputs under the hood, which improves performance and keeps your components clean.\n\n" +
      "By pairing it with Zod via zodResolver, you define your validation schema once and reuse it on both the frontend form and your Next.js API route handlers.",
    status: "published",
    views: 892,
    authorId: "user-1",
    authorName: "Demo Author",
    createdAt: "2026-12-18T14:30:00.000Z",
    updatedAt: "2026-12-18T14:30:00.000Z",
  },
  {
    id: "post-3",
    title: "Styling Scalable Dashboards with Tailwind & shadcn/ui",
    slug: "styling-dashboards-tailwind-shadcn",
    category: "UI / UX",
    excerpt:
      "Build consistent, accessible design systems by owning your component code rather than fighting rigid UI libraries.",
    content:
      "Draft notes: cover semantic CSS variables (--primary, --muted, --border), the cn() utility function using clsx + tailwind-merge, and how to create reusable Button, Card, and Input primitives.",
    status: "draft",
    views: 134,
    authorId: "user-1",
    authorName: "Demo Author",
    createdAt: "2026-12-23T09:15:00.000Z",
    updatedAt: "2026-12-23T09:15:00.000Z",
  },
];

// Attach to globalThis so data survives Hot Module Replacement (HMR) in dev
if (!globalThis.__blogDashUsers) {
  globalThis.__blogDashUsers = [...initialUsers];
}
if (!globalThis.__blogDashPosts) {
  globalThis.__blogDashPosts = [...initialPosts];
}

export const db = {
  users: globalThis.__blogDashUsers,
  posts: globalThis.__blogDashPosts,
};
