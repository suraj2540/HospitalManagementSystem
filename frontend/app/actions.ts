"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isId, post, SESSION_COOKIE, type Hospital, type Patient } from "@/lib/api";

export type FormState = { error?: string; message?: string; values?: Record<string, string> };

// The API checks the signed-in user's role on every call these actions make.
const read = (formData: FormData, ...names: string[]) =>
  Object.fromEntries(names.map((name) => [name, String(formData.get(name) ?? "").trim()]));

// Passwords are not trimmed, and are never sent back to the form.
const secret = (formData: FormData, name: string) => String(formData.get(name) ?? "");

export async function login(_: FormState, formData: FormData): Promise<FormState> {
  const values = read(formData, "email");
  const result = await post<{ accessToken: string; expiresIn: number }>("/auth/login", {
    ...values,
    password: secret(formData, "password"),
  });
  if ("error" in result) {
    const error = result.status === 401 ? "Wrong email or password, or too many attempts." : result.error;
    return { error, values };
  }

  (await cookies()).set(SESSION_COOKIE, result.data.accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: result.data.expiresIn,
    path: "/",
  });
  redirect("/");
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/login");
}

export async function createHospital(_: FormState, formData: FormData): Promise<FormState> {
  const values = read(formData, "name", "adminEmail");
  const result = await post<Hospital>("/hospitals", {
    ...values,
    adminPassword: secret(formData, "password"),
  });
  if ("error" in result) return { error: result.error, values };

  revalidatePath("/");
  return { message: `${values.name} added.` };
}

export async function createHospitalAdmin(
  hospitalId: string,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = read(formData, "email");
  if (!isId(hospitalId)) return { error: "Unknown hospital.", values };

  const result = await post<Hospital>(`/hospitals/${hospitalId}/admins`, {
    ...values,
    password: secret(formData, "password"),
  });
  if ("error" in result) return { error: result.error, values };
  return { message: `${values.email} is now an admin.` };
}

export async function createUser(_: FormState, formData: FormData): Promise<FormState> {
  const values = read(formData, "email", "role");
  const result = await post("/users", { ...values, password: secret(formData, "password") });
  if ("error" in result) return { error: result.error, values };

  revalidatePath("/users");
  return { message: `${values.email} added.` };
}

export async function createPatient(_: FormState, formData: FormData): Promise<FormState> {
  const values = read(formData, "firstName", "lastName", "dateOfBirth", "gender", "phone");
  const result = await post<Patient>("/patients", {
    ...values,
    dateOfBirth: values.dateOfBirth || null,
  });
  if ("error" in result) return { error: result.error, values };

  revalidatePath("/patients");
  redirect("/patients");
}
