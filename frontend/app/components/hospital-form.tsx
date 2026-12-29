"use client";

import { useActionState } from "react";
import { createHospital, createHospitalAdmin } from "@/app/actions";
import { Feedback, Field, NewPasswordField } from "./fields";
import { button } from "./styles";

export function HospitalForm() {
  const [state, action, pending] = useActionState(createHospital, {});

  return (
    <form action={action} className="space-y-4">
      <h2 className="text-lg font-semibold">Add a hospital</h2>
      <Field label="Hospital name" name="name" maxLength={200} defaultValue={state.values?.name} />
      <Field label="Admin email" name="adminEmail" type="email" autoComplete="off"
        defaultValue={state.values?.adminEmail} />
      <NewPasswordField />
      <Feedback state={state} />
      <button disabled={pending} className={button}>Add hospital</button>
    </form>
  );
}

export function AdminForm({ hospitalId }: { hospitalId: string }) {
  const [state, action, pending] = useActionState(createHospitalAdmin.bind(null, hospitalId), {});

  return (
    <details>
      <summary className="cursor-pointer text-sm underline">Add an admin</summary>
      <form action={action} className="mt-3 space-y-3">
        <Field label="Admin email" name="email" type="email" autoComplete="off"
          defaultValue={state.values?.email} />
        <NewPasswordField />
        <Feedback state={state} />
        <button disabled={pending} className={button}>Add admin</button>
      </form>
    </details>
  );
}
