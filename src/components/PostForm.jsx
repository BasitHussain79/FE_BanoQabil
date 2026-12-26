"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { postSchema } from "@/lib/validators";
import { slugify } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

/**
 * Reusable PostForm Component (Create & Edit)
 * Uses React Hook Form + Zod resolver for client-side validation.
 *
 * Props:
 * - initialData: existing post object (only passed when editing)
 * - mode: "create" | "edit"
 */
export function PostForm({ initialData = null, mode = "create" }) {
  const router = useRouter();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(postSchema),
    defaultValues: {
      title: initialData?.title || "",
      slug: initialData?.slug || "",
      category: initialData?.category || "Next.js",
      excerpt: initialData?.excerpt || "",
      content: initialData?.content || "",
      status: initialData?.status || "draft",
    },
  });

  // Helper: auto-generate URL slug when typing a title in "create" mode
  const handleTitleBlur = (e) => {
    if (mode === "create") {
      setValue("slug", slugify(e.target.value), { shouldValidate: true });
    }
  };

  // Called only when Zod validation passes!
  const onSubmit = async (formData) => {
    setServerError("");
    try {
      const endpoint = mode === "edit" ? `/api/posts/${initialData.id}` : "/api/posts";
      const method = mode === "edit" ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        setServerError(data.error || "Something went wrong. Please try again.");
        return;
      }

      // Redirect back to posts table and refresh Server Component cache
      router.push("/dashboard/posts");
      router.refresh();
    } catch {
      setServerError("Network error. Please check your connection.");
    }
  };

  return (
    <Card className="max-w-3xl">
      <CardHeader>
        <CardTitle>{mode === "edit" ? "Edit Blog Post" : "Create New Blog Post"}</CardTitle>
        <CardDescription>
          Fill in the details below. Validation is handled automatically by React Hook Form & Zod.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {serverError && (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              {serverError}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                placeholder="e.g., Mastering Next.js Middleware"
                {...register("title", { onBlur: handleTitleBlur })}
              />
              {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="slug">URL Slug</Label>
              <Input id="slug" placeholder="mastering-nextjs-middleware" {...register("slug")} />
              {errors.slug && <p className="text-xs text-destructive">{errors.slug.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Input id="category" placeholder="Next.js, React, Tailwind..." {...register("category")} />
              {errors.category && <p className="text-xs text-destructive">{errors.category.message}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="excerpt">Short Excerpt</Label>
            <Input
              id="excerpt"
              placeholder="A brief one-sentence summary shown on the homepage..."
              {...register("excerpt")}
            />
            {errors.excerpt && <p className="text-xs text-destructive">{errors.excerpt.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="content">Content</Label>
            <Textarea
              id="content"
              rows={8}
              placeholder="Write your article here..."
              {...register("content")}
            />
            {errors.content && <p className="text-xs text-destructive">{errors.content.message}</p>}
          </div>

          <div className="space-y-2 max-w-xs">
            <Label htmlFor="status">Publish Status</Label>
            <select
              id="status"
              {...register("status")}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="draft">Draft (Hidden from public)</option>
              <option value="published">Published (Live on blog)</option>
            </select>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? "Saving..."
                : mode === "edit"
                ? "Update Post"
                : "Create Post"}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
