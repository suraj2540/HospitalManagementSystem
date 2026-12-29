// Server-side only: the browser never calls the API directly.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const API_URL = process.env.API_URL ?? "http://localhost:5214";

export const SESSION_COOKIE = "session";

export type Role = "PlatformOwner" | "Admin" | "Doctor" | "Receptionist";
export type Me = { email: string; role: Role; hospitalName: string | null };
export type Hospital = { id: string; name: string };
export type User = { id: string; email: string; role: Role };
export type Patient = {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  phone: string;
};

export const isId = (value: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

async function authHeader(): Promise<Record<string, string>> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function get<T>(path: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, { headers: await authHeader() });
  if (response.status === 401) redirect("/login");
  if (!response.ok) throw new Error(`API request failed: ${response.status}`);
  return response.json();
}

export async function post<T>(
  path: string,
  body: unknown,
): Promise<{ data: T } | { error: string; status?: number }> {
  const auth = await authHeader();
  try {
    const response = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...auth },
      body: JSON.stringify(body),
    });
    const text = await response.text();
    const json = text ? JSON.parse(text) : null;
    if (response.ok) return { data: json };

    const messages = Object.values<string[]>(json?.errors ?? {}).flat();
    const fallback =
      response.status === 401 ? "Please sign in again."
      : response.status === 403 ? "You do not have permission to do that."
      : "The request could not be saved.";
    return { error: messages.join(" ") || fallback, status: response.status };
  } catch {
    return { error: "Cannot reach the API. Check that the backend is running." };
  }
}
