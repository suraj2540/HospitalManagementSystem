import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { button } from "@/app/components/styles";
import { getHospitals, getPatients, isId } from "@/lib/api";

async function Patients({ params }: Pick<PageProps<"/hospitals/[hospitalId]/patients">, "params">) {
  const { hospitalId } = await params;
  if (!isId(hospitalId)) notFound();
  const hospital = (await getHospitals()).find((h) => h.id === hospitalId);
  if (!hospital) notFound();
  const patients = await getPatients(hospitalId);

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">{hospital.name}: patients</h1>
        <Link href={`/hospitals/${hospitalId}/patients/new`} className={button}>
          Register patient
        </Link>
      </div>
      {patients.length === 0 ? (
        <p>No patients registered yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-zinc-300 dark:border-zinc-700">
                {["Name", "Date of birth", "Gender", "Phone"].map((heading) => (
                  <th key={heading} className="py-2 pr-4">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {patients.map((p) => (
                <tr key={p.id} className="border-b border-zinc-200 dark:border-zinc-800">
                  <td className="py-2 pr-4">{p.firstName} {p.lastName}</td>
                  <td className="py-2 pr-4">{p.dateOfBirth}</td>
                  <td className="py-2 pr-4">{p.gender}</td>
                  <td className="py-2 pr-4">{p.phone}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export default function Page({ params }: PageProps<"/hospitals/[hospitalId]/patients">) {
  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 p-6">
      <Link href="/" className="underline">All hospitals</Link>
      <Suspense fallback={<p>Loading patients...</p>}>
        <Patients params={params} />
      </Suspense>
    </main>
  );
}
