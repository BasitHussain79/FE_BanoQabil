import Link from "next/link";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";

export const dynamic = "force-dynamic";

export default function DashboardPage() {
  const totalPosts = db.posts.length;
  const publishedCount = db.posts.filter((p) => p.status === "published").length;
  const draftCount = totalPosts - publishedCount;
  const totalViews = db.posts.reduce((sum, p) => sum + (p.views || 0), 0);

  const recentPosts = [...db.posts]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard Overview</h1>
          <p className="text-muted-foreground">Track your blog performance and manage articles.</p>
        </div>
        <Link href="/dashboard/posts/new">
          <Button className="gap-2">
            <PlusCircle className="h-4 w-4" /> New Post
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <p className="text-sm text-muted-foreground">Total Posts</p>
            <CardTitle className="text-3xl">{totalPosts}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <p className="text-sm text-muted-foreground">Published</p>
            <CardTitle className="text-3xl text-emerald-600">{publishedCount}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <p className="text-sm text-muted-foreground">Drafts</p>
            <CardTitle className="text-3xl text-amber-600">{draftCount}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <p className="text-sm text-muted-foreground">Total Views</p>
            <CardTitle className="text-3xl">{totalViews.toLocaleString()}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Recent Posts List */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Recent Posts</CardTitle>
          <Link href="/dashboard/posts">
            <Button variant="ghost" size="sm">View All</Button>
          </Link>
        </CardHeader>
        <CardContent>
          <div className="divide-y">
            {recentPosts.map((post) => (
              <div key={post.id} className="flex items-center justify-between py-3 gap-4">
                <div>
                  <p className="font-medium">{post.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {post.category} • {formatDate(post.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={post.status === "published" ? "success" : "warning"}>
                    {post.status}
                  </Badge>
                  <Link href={`/dashboard/posts/${post.id}/edit`}>
                    <Button variant="outline" size="sm">Edit</Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
