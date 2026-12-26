import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { LayoutDashboard, FileText, PlusCircle, Globe } from "lucide-react";
import { LogoutButton } from "./LogoutButton";

/**
 * PROTECTED LAYOUT: "/dashboard/*"
 *
 * Even though Middleware already blocks unauthenticated users, doing a
 * server-side `getSession()` check here is a best practice ("Defense in Depth").
 */
export default async function DashboardLayout({ children }) {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen bg-muted/30">
      {/* Sidebar */}
      <aside className="hidden w-64 flex-col border-r bg-background md:flex">
        <div className="flex h-16 items-center border-b px-6 font-bold text-lg">
          BlogDash CMS
        </div>

        <nav className="flex-1 space-y-1 p-4">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium hover:bg-secondary"
          >
            <LayoutDashboard className="h-4 w-4" /> Overview
          </Link>
          <Link
            href="/dashboard/posts"
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium hover:bg-secondary"
          >
            <FileText className="h-4 w-4" /> All Posts
          </Link>
          <Link
            href="/dashboard/posts/new"
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium hover:bg-secondary"
          >
            <PlusCircle className="h-4 w-4" /> New Post
          </Link>
          <Link
            href="/"
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <Globe className="h-4 w-4" /> View Live Blog
          </Link>
        </nav>

        <div className="border-t p-4">
          <p className="text-sm font-medium truncate">{session.name}</p>
          <p className="text-xs text-muted-foreground truncate mb-3">{session.email}</p>
          <LogoutButton />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 sm:p-8 overflow-auto">
        {children}
      </main>
    </div>
  );
}
