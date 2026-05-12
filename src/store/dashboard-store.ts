"use client";

import { Post, User } from "@/types";
import { create } from "zustand";

type DashboardState = {
  users: User[];
  postsByUserId: Record<number, Post[]>;
  setUsers: (users: User[]) => void;
  setPosts: (userId: number, posts: Post[]) => void;
  addPost: (userId: number, post: Post) => void;
};

export const useDashboardStore = create<DashboardState>((set) => ({
  users: [],
  postsByUserId: {},
  setUsers: (users) => set({ users }),
  setPosts: (userId, posts) =>
    set((state) => ({
      postsByUserId: {
        ...state.postsByUserId,
        [userId]: posts,
      },
    })),
  addPost: (userId, post) =>
    set((state) => {
      const currentPosts = state.postsByUserId[userId] ?? [];

      return {
        postsByUserId: {
          ...state.postsByUserId,
          [userId]: [post, ...currentPosts],
        },
      };
    }),
}));
