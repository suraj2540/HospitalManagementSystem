import { Suspense } from "react";
import { Header } from "@/app/components/header";
import { PatientForm } from "@/app/components/patient-form";
import { requireRole } from "@/lib/session";

async function Registration() {
  const me = await requireRole("Receptionist");

  return (
    <>
      <Header me={me} />
      <h1 className="text-2xl font-semibold">Register patient</h1>
      <PatientForm />
    </>
  );
}

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-md space-y-6 p-6">
      <Suspense fallback={<p>Loading...</p>}>
        <Registration />
      </Suspense>
    </main>
  );
}
