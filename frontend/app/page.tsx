import Link from "next/link";
import { Suspense } from "react";
import { getHospitals } from "@/lib/api";
import { HospitalForm } from "./components/hospital-form";

async function HospitalList() {
  const hospitals = await getHospitals();
  if (hospitals.length === 0) return <p>No hospitals yet. Add the first one below.</p>;

  return (
    <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
      {hospitals.map((hospital) => (
        <li key={hospital.id}>
          <Link href={`/hospitals/${hospital.id}/patients`} className="block py-3 underline">
            {hospital.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-3xl space-y-8 p-6">
      <h1 className="text-2xl font-semibold">Hospitals</h1>
      <Suspense fallback={<p>Loading hospitals...</p>}>
        <HospitalList />
      </Suspense>
      <HospitalForm />
    </main>
  );
}
