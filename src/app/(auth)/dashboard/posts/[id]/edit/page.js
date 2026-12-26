import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { PostForm } from "@/components/PostForm";

export const dynamic = "force-dynamic";

export default async function EditPostPage({ params }) {
  const { id } = await params;
  const post = db.posts.find((p) => p.id === id);

  if (!post) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Edit Post</h1>
      <PostForm mode="edit" initialData={post} />
    </div>
  );
}
