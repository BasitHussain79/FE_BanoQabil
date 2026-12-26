import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { Navbar } from "@/components/Navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

/**
 * PUBLIC DYNAMIC ROUTE: "/blog/[slug]"
 * Reads the `slug` parameter from the URL and renders the matching article.
 */
export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const post = db.posts.find((p) => p.slug === slug && p.status === "published");

  if (!post) {
    notFound();
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <article className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <Link href="/">
          <Button variant="ghost" size="sm" className="mb-6 gap-2 -ml-2">
            <ArrowLeft className="h-4 w-4" /> Back to Articles
          </Button>
        </Link>

        <div className="flex items-center gap-3 mb-4">
          <Badge>{post.category}</Badge>
          <span className="text-sm text-muted-foreground">{formatDate(post.createdAt)}</span>
          <span className="text-sm text-muted-foreground">• By {post.authorName}</span>
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl mb-4">
          {post.title}
        </h1>
        <p className="text-lg text-muted-foreground border-b pb-6 mb-8">
          {post.excerpt}
        </p>

        <div className="space-y-4 leading-relaxed text-foreground/90 whitespace-pre-line">
          {post.content}
        </div>
      </article>
    </div>
  );
}
