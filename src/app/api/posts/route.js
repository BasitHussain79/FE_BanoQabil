import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { postSchema } from "@/lib/validators";

// GET /api/posts — List blog posts (supports ?status=published)
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");

  let results = [...db.posts].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  if (status) {
    results = results.filter((p) => p.status === status);
  }

  return NextResponse.json({ posts: results });
}

// POST /api/posts — Protected route to create a new blog post
export async function POST(request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized. Please log in." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = postSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid post data." },
        { status: 400 }
      );
    }

    const newPost = {
      id: `post-${Date.now()}`,
      ...parsed.data,
      views: 0,
      authorId: session.id,
      authorName: session.name,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.posts.unshift(newPost);
    return NextResponse.json({ post: newPost }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }
}
