import Link from "next/link";
import { logout } from "@/app/actions";
import type { Me } from "@/lib/api";

export function Header({ me }: { me: Me }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-300 pb-3 dark:border-zinc-700">
      <nav className="flex gap-4">
        {me.role === "PlatformOwner" ? (
          <Link href="/" className="underline">Hospitals</Link>
        ) : (
          <Link href="/patients" className="underline">Patients</Link>
        )}
        {me.role === "Admin" && <Link href="/users" className="underline">Users</Link>}
      </nav>
      <form action={logout} className="flex items-center gap-3 text-sm">
        <span>{me.email} ({me.role === "PlatformOwner" ? "Platform owner" : me.role})</span>
        <button className="underline">Sign out</button>
      </form>
    </header>
  );
}
