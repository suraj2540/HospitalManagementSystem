import { redirect } from "next/navigation";
import { cache } from "react";
import { get, type Me, type Role } from "./api";

export const getMe = cache(() => get<Me>("/auth/me"));

// Decides what a page shows. The API enforces the same rules on the data.
export async function requireRole(...roles: Role[]) {
  const me = await getMe();
  if (!roles.includes(me.role)) redirect("/");
  return me;
}
