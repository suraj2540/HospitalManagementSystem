"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isId, post, type Hospital, type Patient } from "@/lib/api";

export type FormState = { error?: string; values?: Record<string, string> };

const read = (formData: FormData, ...names: string[]) =>
  Object.fromEntries(names.map((name) => [name, String(formData.get(name) ?? "").trim()]));

// No login yet: anyone who can reach this app can call these actions.
export async function createHospital(_: FormState, formData: FormData): Promise<FormState> {
  const values = read(formData, "name");
  const result = await post<Hospital>("/hospitals", values);
  if ("error" in result) return { error: result.error, values };

  revalidatePath("/");
  redirect(`/hospitals/${result.data.id}/patients`);
}

export async function createPatient(
  hospitalId: string,
  _: FormState,
  formData: FormData,
): Promise<FormState> {
  const values = read(formData, "firstName", "lastName", "dateOfBirth", "gender", "phone");
  if (!isId(hospitalId)) return { error: "Unknown hospital.", values };

  const result = await post<Patient>(`/hospitals/${hospitalId}/patients`, {
    ...values,
    dateOfBirth: values.dateOfBirth || null,
  });
  if ("error" in result) return { error: result.error, values };

  revalidatePath(`/hospitals/${hospitalId}/patients`);
  redirect(`/hospitals/${hospitalId}/patients`);
}
