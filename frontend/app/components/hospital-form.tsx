"use client";

import { useActionState } from "react";
import { createHospital } from "@/app/actions";
import { button, input } from "./styles";

export function HospitalForm() {
  const [state, action, pending] = useActionState(createHospital, {});

  return (
    <form action={action} className="space-y-2">
      <label htmlFor="name" className="block font-medium">Add a hospital</label>
      <div className="flex gap-2">
        <input id="name" name="name" required maxLength={200} className={input}
          defaultValue={state.values?.name} />
        <button disabled={pending} className={button}>Add</button>
      </div>
      {state.error && <p role="alert" className="text-red-600">{state.error}</p>}
    </form>
  );
}
