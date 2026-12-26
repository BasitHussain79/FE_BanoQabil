import Link from "next/link";
import { getSession } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { BookOpen } from "lucide-react";

/**
 * Public Navbar (Server Component)
 * Reads the session on the server so there is no flicker between Login/Dashboard buttons!
 */
export async function Navbar() {
  const session = await getSession();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg tracking-tight">
          <BookOpen className="h-5 w-5 text-primary" />
          <span>BlogDash</span>
        </Link>

        <nav className="flex items-center gap-3">
          <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-foreground">
            Articles
          </Link>

          {session ? (
            <Link href="/dashboard">
              <Button size="sm">Go to Dashboard</Button>
            </Link>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">Log in</Button>
              </Link>
              <Link href="/register">
                <Button size="sm">Get Started</Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
