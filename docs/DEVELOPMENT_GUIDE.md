# BlogDash: A Beginner's Guide to Building the Project

This guide teaches the ideas behind this project in small steps. It starts with
creating a Next.js app and installing Tailwind CSS, then explains how the
existing BlogDash pages, authentication, APIs, forms, and data fit together.

The examples match this repository: JavaScript, the Next.js App Router, and
Tailwind CSS 3. The project is a learning demo. Its in-memory data store and
simple password handling are not suitable for a production website.

## What you will learn

- How to create a Next.js project and run it locally.
- How to add Tailwind CSS 3 to a Next.js project.
- How folders and `page.js` files become URLs.
- When to use Server Components and Client Components.
- How a browser form talks to an API route.
- How the signed-cookie login flow protects dashboard pages.
- How posts are listed, created, edited, published, and deleted.
- How to extend the project safely and where to look when something breaks.

## 1. Before you begin

Install a current Node.js LTS release. Node.js includes `npm`, which downloads
and runs the packages used by this app. Check that both commands work:

```bash
node --version
npm --version
```

You should also be comfortable opening a terminal, changing directories, and
editing files. You do not need to know all of React before starting; the
examples below explain the important pieces.

## 2. Create a Next.js app from scratch

To create a new app with the same general setup as this project, run:

```bash
npx create-next-app@15 blogdash --js --eslint --app --src-dir --tailwind --import-alias "@/*"
cd blogdash
npm run dev
```

The options mean:

- `@15`: use the Next.js 15 toolchain, which is what this project uses.
- `--js`: use JavaScript instead of TypeScript.
- `--eslint`: include linting configuration.
- `--app`: use the App Router.
- `--src-dir`: keep application code under `src/`.
- `--tailwind`: set up Tailwind during scaffolding.
- `--import-alias "@/*"`: allow imports such as `@/components/Navbar`.

Open [http://localhost:3000](http://localhost:3000). The development server
updates the page as you edit files. Stop it with `Ctrl+C`.

> The create-next-app prompts and defaults can change over time. This project
> uses Next.js 15 and Tailwind CSS 3; keep those versions in mind when comparing
> generated files with this repository.

## 3. Set up Tailwind CSS 3

Tailwind lets you style elements by adding utility classes directly in JSX, for
example `className="rounded-md px-4 py-2"`. This repository uses Tailwind CSS 3.
The create-next-app command above normally installs and configures Tailwind for
you. If you scaffolded Next.js without Tailwind and want to add the same
Tailwind 3 setup manually, run this in the app directory:

```bash
npm install -D tailwindcss@3.4.16 postcss autoprefixer
npx tailwindcss init -p
```

### Tell Tailwind where your JSX files live

In `tailwind.config.js`, Tailwind's `content` list must include the folders where
you write class names. This project keeps pages and components under `src/`:

```js
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx,mdx}"],
  theme: {
    extend: {},
  },
  plugins: [],
};
```

The project's actual config also adds semantic colors such as `bg-background`
and `text-primary`. Those colors are backed by CSS variables in
[`src/app/globals.css`](../src/app/globals.css).

### Load Tailwind in the global stylesheet

The beginning of `src/app/globals.css` should contain Tailwind's three layers:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

The root layout imports this stylesheet once. Because all pages render inside
the root layout, the styles are available throughout the app:

```js
import "./globals.css";
```

The repository's [`postcss.config.mjs`](../postcss.config.mjs) enables the
Tailwind PostCSS plugin. Keep the Tailwind config, PostCSS config, and global
CSS consistent with each other when changing versions. Tailwind CSS 4 uses a
different setup; do not copy its instructions into this Tailwind 3 project
without migrating the configuration deliberately.

## 4. Install and run this project

If you are working in the existing repository, do not scaffold another app.
From the project root, install its declared dependencies:

```bash
npm install
```

Copy the example environment file and set a private development secret:

```bash
cp .env.local.example .env.local
openssl rand -base64 32
```

Paste the generated value after `AUTH_SECRET=` in `.env.local`. Keep `.env.local`
private and do not commit it. The application has a development fallback secret,
but using a local value avoids relying on that fallback.

Start the app:

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000). The demo login is:

- Email: `demo@blogdash.dev`
- Password: `password123`

The scripts currently defined in `package.json` are:

- `npm run dev` — start the development server.
- `npm run build` — compile and check a production build.
- `npm start` — serve a previously built app.
- `npm run lint` — run the configured Next.js lint command.

Before deploying, verify the lint command against your installed Next.js version
and add tests as the project grows.

## 5. Understand the folder structure

Next.js uses the App Router: folders define URL segments, and special filenames
such as `page.js`, `layout.js`, and `route.js` define what happens at those
segments.

```text
.
├── .env.local.example
├── README.md
├── docs/
│   └── DEVELOPMENT_GUIDE.md
├── jsconfig.json
├── next.config.mjs
├── package.json
├── postcss.config.mjs
├── tailwind.config.js
└── src/
    ├── middleware.js
    ├── app/
    │   ├── globals.css
    │   ├── layout.js
    │   ├── (public)/
    │   │   ├── page.js
    │   │   ├── login/page.js
    │   │   ├── register/page.js
    │   │   └── blog/[slug]/page.js
    │   ├── (auth)/
    │   │   ├── layout.js
    │   │   ├── LogoutButton.jsx
    │   │   └── dashboard/
    │   │       ├── page.js
    │   │       └── posts/
    │   │           ├── page.js
    │   │           ├── new/page.js
    │   │           └── [id]/edit/page.js
    │   └── api/
    │       ├── auth/
    │       │   ├── login/route.js
    │       │   ├── logout/route.js
    │       │   ├── me/route.js
    │       │   └── register/route.js
    │       └── posts/
    │           ├── route.js
    │           └── [id]/route.js
    ├── components/
    │   ├── Navbar.jsx
    │   ├── PostForm.jsx
    │   └── ui/
    │       ├── badge.jsx
    │       ├── button.jsx
    │       ├── card.jsx
    │       ├── input.jsx
    │       ├── label.jsx
    │       └── textarea.jsx
    └── lib/
        ├── auth-constants.js
        ├── auth.js
        ├── db.js
        ├── utils.js
        └── validators.js
```

Here is what the main areas do:

- `src/app/` contains pages, layouts, global styles, and API endpoints.
- `src/app/(public)/` groups public-facing pages.
- `src/app/(auth)/` groups pages that require a signed-in user.
- Parentheses make a **route group**. `(public)` and `(auth)` do not appear in
  the URL. For example, `(public)/login/page.js` is `/login`.
- `src/app/api/` contains server-side HTTP handlers, not visual pages.
- `src/components/` contains UI shared by multiple routes.
- `src/components/ui/` contains small reusable controls such as buttons, cards,
  labels, inputs, badges, and text areas.
- `src/lib/` contains shared logic: authentication, validation, formatting,
  slugs, and the demo data store.
- `src/middleware.js` runs before matched page requests and handles early
  redirects.

The route files resolve to these URLs:

- `(public)/page.js` → `/`
- `(public)/login/page.js` → `/login`
- `(public)/register/page.js` → `/register`
- `(public)/blog/[slug]/page.js` → `/blog/:slug`, for example
  `/blog/understanding-nextjs-app-router-middleware`
- `(auth)/dashboard/page.js` → `/dashboard`
- `(auth)/dashboard/posts/page.js` → `/dashboard/posts`
- `(auth)/dashboard/posts/new/page.js` → `/dashboard/posts/new`
- `(auth)/dashboard/posts/[id]/edit/page.js` →
  `/dashboard/posts/:id/edit`

## 6. How a page is rendered

The root layout in [`src/app/layout.js`](../src/app/layout.js) wraps every
route. A route's `page.js` provides its page content. Layouts can wrap a group
of related pages; the auth layout checks the session and provides the dashboard
sidebar.

```mermaid
flowchart TD
    Browser[Browser requests a URL] --> Middleware[src/middleware.js]
    Middleware --> RootLayout[src/app/layout.js]
    RootLayout --> RoutePage[Matching page.js]
    RoutePage --> Components[Shared components]
    RoutePage --> Data[Server data or API request]
    Components --> Browser
```

### Server Components and Client Components

In the App Router, a page or component is a **Server Component by default**.
Server Components are useful for reading data on the server and rendering
HTML. The home page reads published posts from `db.posts` directly.

Add `"use client";` at the top of a file when it needs browser-side React
features such as state, effects, form hooks, event handlers, or client-side
navigation. For example:

```jsx
"use client";

import { useState } from "react";

export function ExampleCounter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>Count: {count}</button>;
}
```

The login page, registration page, post form, logout button, and post-management
page are client components because they handle interactive forms or events.
Keep components server-rendered unless they need client behavior; this avoids
sending unnecessary JavaScript to the browser.

## 7. How public and protected routes work

The public group contains the homepage, public article reader, login, and
registration pages. The `(auth)` layout protects everything nested below it.
It calls `getSession()` and redirects to `/login` if there is no valid session.

Middleware also checks requests to `/dashboard/*`. It validates the cookie's
signature before deciding whether to redirect. This is why an arbitrary cookie
named `auth_token` is not enough to access the dashboard.

```mermaid
flowchart TD
    Request[Request for a page] --> Match{Matched by middleware?}
    Match -->|No| Render[Render the route]
    Match -->|Yes| Cookie{Valid signed auth_token?}
    Cookie -->|Dashboard and no valid token| Login[Redirect to /login]
    Cookie -->|Login/register and valid token| Dashboard[Redirect to /dashboard]
    Cookie -->|Otherwise| Render
    Render --> AuthLayout{"Inside the (auth) group?"}
    AuthLayout -->|Yes| Session[getSession server check]
    Session -->|No session| Login
    Session -->|Session exists| Protected[Render protected page]
    AuthLayout -->|No| Public[Render public page]
```

The two checks serve different purposes:

- Middleware can redirect early, before a matched page is rendered.
- The `(auth)` layout checks the session on the server as defense in depth.
- Protected API handlers must check the session themselves. A page redirect
  does not secure an API endpoint.

### Login flow

The login form is in
[`src/app/(public)/login/page.js`](<../src/app/(public)/login/page.js>). It sends
the submitted email and password to `/api/auth/login`. The server validates the
input, finds a matching demo user, signs a token, and sets an HttpOnly cookie.

```mermaid
sequenceDiagram
    participant Student as Browser login form
    participant API as POST /api/auth/login
    participant Auth as src/lib/auth.js
    participant Middleware as src/middleware.js
    participant Page as Dashboard
    Student->>API: email and password
    API->>API: Validate with loginSchema
    API->>Auth: Sign user payload
    Auth-->>API: Signed token
    API-->>Student: Set HttpOnly auth_token cookie
    Student->>Middleware: Navigate to /dashboard
    Middleware->>Middleware: Verify token signature
    Middleware->>Page: Allow request
    Page->>Auth: getSession()
    Auth-->>Page: Verified session
```

`HttpOnly` means browser JavaScript cannot read the cookie directly. The browser
still sends it with same-site requests. `src/lib/auth-constants.js` holds the
cookie name and shared signing secret. The server auth utility signs and checks
tokens using Node crypto; middleware uses the Web Crypto API for its Edge
runtime.

The login form supports a `callbackUrl` query parameter so a user can return to
the page they originally requested. When adding redirects, validate that a
destination is a local path; do not allow user-supplied external redirect URLs.

Registration follows a similar route through `/api/auth/register`; on success,
the API also creates a signed session cookie.

Logout sends `POST /api/auth/logout`, which expires the cookie, then navigates
the browser to `/login`.

## 8. Forms and validation

[`src/lib/validators.js`](../src/lib/validators.js) defines Zod schemas for
login, registration, and blog posts. A schema describes valid input. For
example:

```js
export const postSchema = z.object({
  title: z.string().min(4).max(120),
  slug: z.string().min(3).regex(/^[a-z0-9-]+$/),
  category: z.string().min(2),
  excerpt: z.string().min(10).max(280),
  content: z.string().min(20),
  status: z.enum(["draft", "published"]).default("draft"),
});
```

The client uses `react-hook-form` with `zodResolver(postSchema)` to display
helpful form errors. The API uses the same schema again on the server. This
second check matters: a user can call an API directly without using the form.

[`src/components/PostForm.jsx`](../src/components/PostForm.jsx) is shared by
the create and edit pages:

- Create mode sends `POST /api/posts`.
- Edit mode sends `PATCH /api/posts/:id`.
- The title blur handler generates a URL slug with `slugify()`.
- A successful save navigates back to the posts list.

When adding a new field, update the form, its default value, the Zod schema, and
the API's data handling together.

## 9. API routes and post data

In the App Router, a `route.js` file exports a function named for the HTTP
method. For example, `src/app/api/posts/route.js` exports `GET` and `POST`.

The project's endpoints are:

- `POST /api/auth/login` — validate credentials, set a session cookie.
- `POST /api/auth/register` — validate and register a user, set a cookie.
- `POST /api/auth/logout` — expire the session cookie.
- `GET /api/auth/me` — return the current user or `401`.
- `GET /api/posts` — list posts; accepts an optional `?status=published` filter.
- `POST /api/posts` — create a post; requires a session and validates with Zod.
- `GET /api/posts/:id` — find one post by ID or slug.
- `PATCH /api/posts/:id` — update a post; requires a session.
- `DELETE /api/posts/:id` — delete a post; requires a session.

For a typical protected API handler, check the session before changing data:

```js
export async function POST(request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  // Read, validate, and save the submitted data here.
}
```

The demo store in [`src/lib/db.js`](../src/lib/db.js) keeps arrays on
`globalThis`. That helps the data survive hot reloads during local development,
but it is not a real database:

- Restarting the process can reset the data.
- Multiple server instances do not share the same memory.
- Users and passwords are stored in plain text in this learning example.

There is an important current behavior to understand: the public
`GET /api/posts` handler returns all posts unless a status filter is supplied.
The public `GET /api/posts/:id` handler also returns a post without checking
whether it is a draft. The homepage and public article page separately filter
to published posts. Before using this as a real service, make the API's
public/private data rules explicit and enforce them on the server.

The item `PATCH` handler currently merges request JSON directly into a post;
it does not validate updates with `postSchema` or check post ownership. Treat
that as demo-only behavior. Production code should validate updates and enforce
authorization for each record.

## 10. Styling and reusable UI

Tailwind classes are used directly in JSX:

```jsx
<main className="mx-auto max-w-6xl px-4 py-12">
  <h1 className="text-3xl font-bold tracking-tight">Manage Posts</h1>
</main>
```

Some classes in this app are semantic rather than raw colors. For example,
`bg-background`, `text-muted-foreground`, and `border-input` resolve through
Tailwind's theme in `tailwind.config.js` to CSS custom properties in
`globals.css`. This makes it possible to change the design palette centrally.

Reusable controls live under `src/components/ui/`. The `cn()` helper in
`src/lib/utils.js` combines conditional classes and resolves conflicting
Tailwind classes:

```js
cn("px-2 py-1", isLarge && "px-4 py-2", className);
```

Use an existing UI component when it fits; add a new reusable component when
multiple pages need the same behavior or presentation.

## 11. Add a feature: a category field example

Use this checklist when extending the project:

1. **Decide where the data belongs.** For a new post field, update the post
   schema and the form, not only the visual page.
2. **Update validation.** Add the field to `postSchema` in
   `src/lib/validators.js`.
3. **Update the form.** Add a control and a default value in
   `src/components/PostForm.jsx`.
4. **Update display pages.** Show the field where needed, such as the homepage,
   article page, or dashboard.
5. **Check the API.** Ensure the server accepts and validates the field.
6. **Verify the flow.** Create or edit a post and confirm the data appears where
   expected.
7. **Build the project.** Run `npm run build` to catch syntax and compilation
   errors.

For a new page, create a folder under the appropriate route group and add
`page.js`. For example, `src/app/(public)/about/page.js` creates `/about`.
Remember that putting the page under `(auth)` means it inherits the protected
layout.

## 12. Troubleshooting

### The page returns a redirect loop

Check both the middleware redirect and the `(auth)` layout's `getSession()`
check. They must agree on what counts as a valid token. Clear an old or invalid
`auth_token` cookie in the browser and sign in again.

### Tailwind classes do not appear

Check that:

- `tailwind.config.js` scans `./src/**/*.{js,jsx,ts,tsx,mdx}`.
- `globals.css` contains the Tailwind directives.
- `src/app/layout.js` imports `./globals.css`.
- The class name is written literally in a scanned file. Dynamically assembling
  fragments such as `"bg-" + color` may prevent Tailwind from detecting it.

### An API returns `401 Unauthorized`

The route may require a valid session. Sign in first and make sure the browser
request includes cookies. Also check that `AUTH_SECRET` is the same for signing
and verification and that `.env.local` is loaded by the running server.

### A post is missing

Confirm it is `published` for the public blog pages. Drafts appear in the
dashboard but are intentionally excluded by the homepage and article reader.
Remember that the demo in-memory database resets when its process restarts.

### The production build fails

Run `npm run build` and start with the first source error in the output.
JavaScript strings cannot contain a raw line break inside ordinary double
quotes. Use a template literal or join strings with `\n`:

```js
const content = "First paragraph.\n\n" + "Second paragraph.";
```

## 13. Before using this as a real production app

This repository is designed for learning. Before handling real users or content:

- Replace `src/lib/db.js` with a persistent database and migrations.
- Hash passwords with a password-hashing library; never store plain-text
  passwords.
- Validate every API input, including update requests.
- Enforce authorization and ownership at the data/API layer.
- Ensure public APIs never reveal drafts or private fields.
- Use a strong, private `AUTH_SECRET`; rotate it if it is exposed.
- Review session expiration, rate limiting, CSRF protections, logging, and
  account recovery.
- Add automated tests for authentication, public/private access, and post CRUD.
- Review the deployment platform's runtime behavior before relying on in-memory
  state or middleware.

## 14. A simple learning path

Try these steps in order:

1. Change the homepage heading and see hot reload update the page.
2. Add a Tailwind utility to a card and observe the styling change.
3. Add a new seeded published post in `src/lib/db.js`.
4. Register a local demo account and inspect the dashboard.
5. Create a draft, then publish it and compare the dashboard with the public
   homepage.
6. Trace a login request from the form to the API, cookie, middleware, and
   protected layout.
7. Add a field to the post form, schema, API, and display pages.
8. Replace the in-memory store with a database only after the existing request
   and validation flow makes sense.

The best way to learn this project is to follow one piece of data from the form
to the API, into storage, and back onto a page.
