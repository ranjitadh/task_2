import { notFound } from "next/navigation";
import { UserPosts } from "@/components/user-posts";

type UserPostsPageProps = {
  params: Promise<{ id: string }>;
};

export default async function UserPostsPage({ params }: UserPostsPageProps) {
  const { id } = await params;
  const userId = Number(id);

  if (!Number.isInteger(userId) || userId <= 0) {
    notFound();
  }

  return <UserPosts userId={userId} />;
}
