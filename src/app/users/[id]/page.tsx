import { notFound } from "next/navigation";
import { UserPosts } from "@/components/user-posts";

type UserPostsPageProps = {
  params: { id: string };
};

export default async function UserPostsPage({ params }: UserPostsPageProps) {
  const { id } = params;
  const userId = Number(id);

  if (!Number.isInteger(userId) || userId <= 0) {
    notFound();
  }

  return <UserPosts userId={userId} />;
}
