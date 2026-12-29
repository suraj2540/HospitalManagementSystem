import { Suspense } from "react";
import { Header } from "@/app/components/header";
import { UserForm } from "@/app/components/user-form";
import { get, type User } from "@/lib/api";
import { requireRole } from "@/lib/session";

async function Users() {
  const me = await requireRole("Admin");
  const users = await get<User[]>("/users");

  return (
    <>
      <Header me={me} />
      <h1 className="text-2xl font-semibold">{me.hospitalName}: users</h1>
      <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
        {users.map((user) => (
          <li key={user.id} className="flex justify-between py-2">
            <span>{user.email}</span>
            <span>{user.role}</span>
          </li>
        ))}
      </ul>
      <UserForm />
    </>
  );
}

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 p-6">
      <Suspense fallback={<p>Loading users...</p>}>
        <Users />
      </Suspense>
    </main>
  );
}
