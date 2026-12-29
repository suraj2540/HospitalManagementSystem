import { redirect } from "next/navigation";
import { Suspense } from "react";
import { get, type Hospital } from "@/lib/api";
import { getMe } from "@/lib/session";
import { Header } from "./components/header";
import { AdminForm, HospitalForm } from "./components/hospital-form";

// The platform owner manages hospitals. Hospital staff go to their patients.
async function Home() {
  const me = await getMe();
  if (me.role !== "PlatformOwner") redirect("/patients");
  const hospitals = await get<Hospital[]>("/hospitals");

  return (
    <>
      <Header me={me} />
      <h1 className="text-2xl font-semibold">Hospitals</h1>
      {hospitals.length === 0 ? (
        <p>No hospitals yet. Add the first one below.</p>
      ) : (
        <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {hospitals.map((hospital) => (
            <li key={hospital.id} className="space-y-1 py-3">
              <p className="font-medium">{hospital.name}</p>
              <AdminForm hospitalId={hospital.id} />
            </li>
          ))}
        </ul>
      )}
      <HospitalForm />
    </>
  );
}

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-3xl space-y-8 p-6">
      <Suspense fallback={<p>Loading...</p>}>
        <Home />
      </Suspense>
    </main>
  );
}
