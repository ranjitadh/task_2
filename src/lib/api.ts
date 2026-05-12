import { Post, User } from "@/types";

const API_BASE = "https://jsonplaceholder.typicode.com";

async function fetchJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return (await response.json()) as T;
}

export async function fetchUsers(): Promise<User[]> {
  return fetchJson<User[]>("/users");
}

export async function fetchPostsByUserId(userId: number): Promise<Post[]> {
  return fetchJson<Post[]>(`/posts?userId=${userId}`);
}
