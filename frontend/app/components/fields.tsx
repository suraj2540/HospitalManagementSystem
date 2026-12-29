import type { ComponentProps } from "react";
import type { FormState } from "@/app/actions";
import { input } from "./styles";

export function Field({ label, ...props }: ComponentProps<"input"> & { label: string }) {
  return (
    <label className="block space-y-1">
      <span>{label}</span>
      <input required className={input} {...props} />
    </label>
  );
}

export function NewPasswordField() {
  return (
    <Field label="Password (8+ characters with upper and lower case, a number and a symbol)"
      name="password" type="password" minLength={8} autoComplete="new-password" />
  );
}

export function Feedback({ state }: { state: FormState }) {
  if (state.error) return <p role="alert" className="text-red-600">{state.error}</p>;
  if (state.message) return <p role="status" className="text-green-600">{state.message}</p>;
  return null;
}
