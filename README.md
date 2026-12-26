# Auth-Protected Blog Dashboard & Web App (Next.js App Router)

A beginner-friendly, fully commented **Next.js (JavaScript)** project demonstrating:
- **Public & Protected Routes** using `src/middleware.js` + server-side checks
- **Authentication** with `HttpOnly` signed cookies (no external DB required!)
- **RESTful API Route Handlers** (`GET`, `POST`, `PATCH`, `DELETE`)
- **Form Handling & Validation** with `react-hook-form` + `zod`
- **Styling** with **Tailwind CSS** and **shadcn/ui-style** reusable components

> **New to the project?** Follow the [student-friendly development guide](docs/DEVELOPMENT_GUIDE.md) for starting a Next.js app, setting up Tailwind CSS, understanding the folder structure, and tracing the main application flows.

---

## Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```
2. **Set up environment variables** (optional for local dev; fallback secret included)
   ```bash
   cp .env.local.example .env.local
   ```
3. **Run the development server**
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Demo Login Credentials

Use these credentials on the `/login` page (or register a new account at `/register`):
- **Email:** `demo@blogdash.dev`
- **Password:** `password123`

---

## Project Structure

```text
src/
├── middleware.js                 # Protects /dashboard/* routes before page renders
├── app/
│   ├── layout.js                 # Root HTML shell & fonts
│   ├── globals.css               # Tailwind + shadcn/ui CSS variables
│   ├── (public)/                 # Public routes; group name is not part of the URL
│   │   ├── page.js               # Blog homepage (/)
│   │   ├── blog/[slug]/page.js   # Single blog post reader (/blog/[slug])
│   │   ├── login/page.js         # Login form (/login)
│   │   └── register/page.js      # Registration form (/register)
│   ├── (auth)/                   # Protected routes; group name is not part of the URL
│   │   ├── layout.js             # Session check + dashboard sidebar
│   │   ├── LogoutButton.jsx      # Dashboard sign-out action
│   │   └── dashboard/            # Protected dashboard routes
│   │       ├── page.js           # Overview stats & recent posts
│   │       └── posts/
│   │           ├── page.js       # Manage, search, toggle status & delete posts
│   │           ├── new/page.js   # Create a new blog post
│   │           └── [id]/edit/page.js # Edit an existing blog post
│   └── api/                      # Backend Route Handlers
│       ├── auth/
│       │   ├── login/route.js    # POST: Verify user & set HttpOnly cookie
│       │   ├── register/route.js # POST: Create user & set HttpOnly cookie
│       │   ├── logout/route.js   # POST: Clear auth cookie
│       │   └── me/route.js       # GET: Get current logged-in user
│       └── posts/
│           ├── route.js          # GET (list), POST (create - protected)
│           └── [id]/route.js     # GET (one), PATCH (update - protected), DELETE (protected)
├── components/
│   ├── Navbar.jsx                # Public top navigation bar
│   ├── PostForm.jsx              # Shared Create/Edit form with React Hook Form
│   └── ui/                       # Reusable shadcn/ui-style components
│       ├── badge.jsx
│       ├── button.jsx
│       ├── card.jsx
│       ├── input.jsx
│       ├── label.jsx
│       └── textarea.jsx
└── lib/
    ├── auth.js                   # Cookie signing/verification & session helper
    ├── db.js                     # Simple in-memory + seeded mock database
    ├── utils.js                  # cn() Tailwind class helper & date formatter
    └── validators.js             # Zod validation schemas
```

## Key Concepts Explained in Code Comments

1. **Server Components vs. Client Components (`"use client"`)**
   - Pages that only display data (like `src/app/(public)/page.js`) are **Server Components** by default.
   - Pages or widgets that use React hooks (`useState`, `useEffect`, `useForm`) or browser events (`onClick`) include `"use client"` at line 1.
2. **Middleware Protection (`src/middleware.js`)**
   - Runs *before* a route renders. Unauthenticated visitors to `/dashboard` are redirected to `/login?callbackUrl=/dashboard`.
3. **API Security**
   - Never rely on middleware alone! Mutating API routes (`POST`, `PATCH`, `DELETE /api/posts`) also verify the user session server-side and return `401 Unauthorized` if missing.
4. **React Hook Form + Zod**
   - `zod` defines the rules once in `src/lib/validators.js`, and `zodResolver` plugs them directly into `useForm()`.
