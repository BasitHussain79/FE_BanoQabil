import { PostForm } from "@/components/PostForm";

export default function NewPostPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">New Post</h1>
      <PostForm mode="create" />
    </div>
  );
}
