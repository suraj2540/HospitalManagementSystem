"use client";

import { useActionState } from "react";
import { createUser } from "@/app/actions";
import { Feedback, Field, NewPasswordField } from "./fields";
import { button, input } from "./styles";

export function UserForm() {
  const [state, action, pending] = useActionState(createUser, {});

  return (
    <form action={action} className="space-y-4">
      <h2 className="text-lg font-semibold">Add a staff member</h2>
      <Field label="Email" name="email" type="email" autoComplete="off"
        defaultValue={state.values?.email} />
      <NewPasswordField />
      <label className="block space-y-1">
        <span>Role</span>
        <select key={state.values?.role} name="role" required className={input}
          defaultValue={state.values?.role ?? ""}>
          <option value="" disabled>Select</option>
          <option>Receptionist</option>
          <option>Doctor</option>
          <option>Admin</option>
        </select>
      </label>
      <Feedback state={state} />
      <button disabled={pending} className={button}>Add user</button>
    </form>
  );
}
