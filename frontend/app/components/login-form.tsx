"use client";

import { useActionState } from "react";
import { login } from "@/app/actions";
import { Feedback, Field } from "./fields";
import { button } from "./styles";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, {});

  return (
    <form action={action} className="space-y-4">
      <Field label="Email" name="email" type="email" autoComplete="username"
        defaultValue={state.values?.email} />
      <Field label="Password" name="password" type="password" autoComplete="current-password" />
      <Feedback state={state} />
      <button disabled={pending} className={button}>Sign in</button>
    </form>
  );
}
