"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { fetchPostsByUserId } from "@/lib/api";
import { useDashboardStore } from "@/store/dashboard-store";
import { Post } from "@/types";

const postSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  body: z.string().trim().min(1, "Body is required"),
});

type UserPostsProps = {
  userId: number;
};

const EMPTY_POSTS: Post[] = [];

function getLocalPosts(userId: number): Post[] {
  const key = `local-posts-${userId}`;
  const raw = localStorage.getItem(key);

  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw) as Post[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    localStorage.removeItem(key);
    return [];
  }
}

function saveLocalPosts(userId: number, posts: Post[]) {
  const key = `local-posts-${userId}`;
  localStorage.setItem(key, JSON.stringify(posts));
}

export function UserPosts({ userId }: UserPostsProps) {
  const [apiIsLoading, setApiIsLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [formErrors, setFormErrors] = useState<{ title?: string; body?: string }>(
    {},
  );
  const [currentPage, setCurrentPage] = useState(1);

  const posts = useDashboardStore(
    (state) => state.postsByUserId[userId] ?? EMPTY_POSTS,
  );
  const setPosts = useDashboardStore((state) => state.setPosts);
  const addPost = useDashboardStore((state) => state.addPost);

  useEffect(() => {
    let active = true;

    const loadPosts = async () => {
      setApiIsLoading(true);
      setApiError(null);

      try {
        const [apiPosts, localPosts] = await Promise.all([
          fetchPostsByUserId(userId),
          Promise.resolve(getLocalPosts(userId)),
        ]);

        if (active) {
          setPosts(userId, [...localPosts, ...apiPosts]);
        }
      } catch {
        if (active) {
          setApiError("Something went wrong");
        }
      } finally {
        if (active) {
          setApiIsLoading(false);
        }
      }
    };

    void loadPosts();

    return () => {
      active = false;
    };
  }, [setPosts, userId]);

  const postsPerPage = 5;
  const totalPages = Math.max(1, Math.ceil(posts.length / postsPerPage));
  const pageToRender = Math.min(currentPage, totalPages);
  const paginatedPosts = useMemo(() => {
    const start = (pageToRender - 1) * postsPerPage;
    return posts.slice(start, start + postsPerPage);
  }, [pageToRender, posts]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormErrors({});

    const result = postSchema.safeParse({ title, body });
    if (!result.success) {
      const fieldErrors = result.error.flatten().fieldErrors;
      setFormErrors({
        title: fieldErrors.title?.[0],
        body: fieldErrors.body?.[0],
      });
      return;
    }

    const newPost: Post = {
      id: Date.now(),
      userId,
      title: result.data.title,
      body: result.data.body,
    };

    const updatedLocalPosts = [newPost, ...getLocalPosts(userId)];
    saveLocalPosts(userId, updatedLocalPosts);
    addPost(userId, newPost);
    setTitle("");
    setBody("");
    setCurrentPage(1);
  };

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">User Posts</h1>
        <Link href="/" className="rounded border border-zinc-400 px-3 py-2">
          Back to Users
        </Link>
      </div>

      <section className="rounded-md border border-zinc-200 p-4">
        <h2 className="mb-4 text-lg font-semibold">Add New Post</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">Title</span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="rounded border border-zinc-300 p-2"
            />
            {formErrors.title ? (
              <span className="text-sm text-red-600">{formErrors.title}</span>
            ) : null}
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">Body</span>
            <textarea
              value={body}
              onChange={(event) => setBody(event.target.value)}
              rows={4}
              className="rounded border border-zinc-300 p-2"
            />
            {formErrors.body ? (
              <span className="text-sm text-red-600">{formErrors.body}</span>
            ) : null}
          </label>

          <button
            type="submit"
            className="w-fit rounded bg-zinc-900 px-4 py-2 text-white"
          >
            Save Post
          </button>
        </form>
      </section>

      <section className="rounded-md border border-zinc-200 p-4">
        <h2 className="mb-4 text-lg font-semibold">Posts</h2>

        {apiIsLoading ? <p>Loading users...</p> : null}
        {apiError ? <p>{apiError}</p> : null}

        {!apiIsLoading && !apiError ? (
          <>
            <div className="flex flex-col gap-3">
              {paginatedPosts.map((post) => (
                <article key={post.id} className="rounded border border-zinc-200 p-3">
                  <h3 className="font-semibold">{post.title}</h3>
                  <p className="text-sm text-zinc-700">{post.body}</p>
                </article>
              ))}
              {posts.length === 0 ? <p>No posts available.</p> : null}
            </div>

            {posts.length > 0 ? (
              <div className="mt-4 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                  disabled={pageToRender === 1}
                  className="rounded border border-zinc-400 px-3 py-1 disabled:opacity-50"
                >
                  Previous
                </button>
                <span className="text-sm">
                  Page {pageToRender} of {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                  disabled={pageToRender === totalPages}
                  className="rounded border border-zinc-400 px-3 py-1 disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            ) : null}
          </>
        ) : null}
      </section>
    </main>
  );
}
