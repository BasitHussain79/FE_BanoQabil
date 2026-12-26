import Link from "next/link";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { Navbar } from "@/components/Navbar";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

// Force dynamic rendering so newly published posts appear immediately
export const dynamic = "force-dynamic";

/**
 * PUBLIC ROUTE: Blog Homepage ("/")
 * This is a Server Component — it reads published posts directly on the server.
 */
export default function HomePage() {
  const publishedPosts = db.posts
    .filter((post) => post.status === "published")
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6">
        {/* Hero Section */}
        <section className="mb-12 text-center max-w-2xl mx-auto">
          <Badge className="mb-4">Next.js App Router • Auth • API • React Hook Form</Badge>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
            Modern Blog &amp; Protected Dashboard
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Browse public articles below, or log in to access the protected CMS dashboard to create, edit, and publish posts.
          </p>
        </section>

        {/* Blog Grid */}
        <section className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {publishedPosts.map((post) => (
            <Card key={post.id} className="flex flex-col hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="secondary">{post.category}</Badge>
                  <span className="text-xs text-muted-foreground">{formatDate(post.createdAt)}</span>
                </div>
                <CardTitle className="line-clamp-2 text-lg">{post.title}</CardTitle>
                <CardDescription className="line-clamp-3 mt-2">{post.excerpt}</CardDescription>
              </CardHeader>
              <CardContent className="flex-1" />
              <CardFooter className="flex items-center justify-between border-t pt-4">
                <span className="text-xs text-muted-foreground">By {post.authorName}</span>
                <Link href={`/blog/${post.slug}`}>
                  <Button variant="ghost" size="sm" className="gap-1">
                    Read more <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </section>
      </main>
    </div>
  );
}
