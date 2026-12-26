import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

// GET /api/posts/[id] — Fetch a single post by ID or slug
export async function GET(_request, { params }) {
  const { id } = await params;
  const post = db.posts.find((p) => p.id === id || p.slug === id);

  if (!post) {
    return NextResponse.json({ error: "Post not found." }, { status: 404 });
  }

  return NextResponse.json({ post });
}

// PATCH /api/posts/[id] — Protected route to update a post
export async function PATCH(request, { params }) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await params;
  const index = db.posts.findIndex((p) => p.id === id);
  if (index === -1) {
    return NextResponse.json({ error: "Post not found." }, { status: 404 });
  }

  try {
    const updates = await request.json();
    db.posts[index] = {
      ...db.posts[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    return NextResponse.json({ post: db.posts[index] });
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
}

// DELETE /api/posts/[id] — Protected route to delete a post
export async function DELETE(_request, { params }) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await params;
  const index = db.posts.findIndex((p) => p.id === id);
  if (index === -1) {
    return NextResponse.json({ error: "Post not found." }, { status: 404 });
  }

  db.posts.splice(index, 1);
  return NextResponse.json({ success: true });
}
