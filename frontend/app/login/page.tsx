import { LoginForm } from "@/app/components/login-form";

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-sm space-y-6 p-6">
      <h1 className="text-2xl font-semibold">Sign in</h1>
      <LoginForm />
    </main>
  );
}
