"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { User } from "@/types";
import { useDashboardStore } from "@/store/dashboard-store";

type UsersListProps = {
  initialUsers: User[];
};

export function UsersList({ initialUsers }: UsersListProps) {
  const [searchValue, setSearchValue] = useState("");
  const initializedUsersRef = useRef(false);
  const users = useDashboardStore((state) => state.users);
  const setUsers = useDashboardStore((state) => state.setUsers);

  useEffect(() => {
    if (!initializedUsersRef.current) {
      setUsers(initialUsers);
      initializedUsersRef.current = true;
    }
  }, [initialUsers, setUsers]);

  const filteredUsers = useMemo(() => {
    const value = searchValue.trim().toLowerCase();
    if (!value) {
      return users;
    }

    return users.filter((user) => {
      return (
        user.name.toLowerCase().includes(value) ||
        user.email.toLowerCase().includes(value)
      );
    });
  }, [searchValue, users]);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold">Users</h1>

      <input
        type="text"
        value={searchValue}
        onChange={(event) => setSearchValue(event.target.value)}
        placeholder="Search by name or email"
        className="w-full rounded-md border border-zinc-300 p-2"
      />

      <div className="overflow-auto rounded-md border border-zinc-200">
        <table className="w-full min-w-[700px] border-collapse text-left">
          <thead className="bg-zinc-100">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Company</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((user) => (
              <tr key={user.id} className="border-t border-zinc-200">
                <td className="p-3">{user.name}</td>
                <td className="p-3">{user.email}</td>
                <td className="p-3">{user.company.name}</td>
                <td className="p-3">
                  <Link
                    href={`/users/${user.id}`}
                    className="rounded bg-zinc-900 px-3 py-2 text-sm text-white"
                  >
                    View Posts
                  </Link>
                </td>
              </tr>
            ))}
            {filteredUsers.length === 0 ? (
              <tr>
                <td className="p-3 text-zinc-500" colSpan={4}>
                  No users found.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </main>
  );
}
