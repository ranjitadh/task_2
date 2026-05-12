import { fetchUsers } from "@/lib/api";
import { UsersList } from "@/components/users-list";
import { User } from "@/types";

export default async function Home() {
  let users: User[] = [];

  try {
    users = await fetchUsers();
  } catch {
    return (
      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center p-6">
        <p>Something went wrong</p>
      </main>
    );
  }

  return <UsersList initialUsers={users} />;
}
