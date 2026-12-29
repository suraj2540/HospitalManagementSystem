"use client";

import { useActionState } from "react";
import { createPatient } from "@/app/actions";
import { button, input } from "./styles";

const fields = [
  { name: "firstName", label: "First name", type: "text", maxLength: 100 },
  { name: "lastName", label: "Last name", type: "text", maxLength: 100 },
  { name: "dateOfBirth", label: "Date of birth", type: "date" },
  { name: "phone", label: "Phone", type: "tel", maxLength: 20 },
];

export function PatientForm({ hospitalId }: { hospitalId: string }) {
  const [state, action, pending] = useActionState(createPatient.bind(null, hospitalId), {});

  return (
    <form action={action} className="space-y-4">
      {fields.map(({ label, ...field }) => (
        <label key={field.name} className="block space-y-1">
          <span>{label}</span>
          <input {...field} required className={input}
            defaultValue={state.values?.[field.name]} />
        </label>
      ))}
      <label className="block space-y-1">
        <span>Gender</span>
        {/* The key keeps the choice after React resets the form on an error. */}
        <select key={state.values?.gender} name="gender" required className={input}
          defaultValue={state.values?.gender ?? ""}>
          <option value="" disabled>Select</option>
          <option>Female</option>
          <option>Male</option>
          <option>Other</option>
        </select>
      </label>
      {state.error && <p role="alert" className="text-red-600">{state.error}</p>}
      <button disabled={pending} className={button}>
        {pending ? "Saving..." : "Register patient"}
      </button>
    </form>
  );
}
