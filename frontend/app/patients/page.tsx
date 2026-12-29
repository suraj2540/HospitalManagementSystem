import Link from "next/link";
import { Suspense } from "react";
import { Header } from "@/app/components/header";
import { button } from "@/app/components/styles";
import { get, type Patient } from "@/lib/api";
import { requireRole } from "@/lib/session";

async function Patients() {
  const me = await requireRole("Admin", "Doctor", "Receptionist");
  const patients = await get<Patient[]>("/patients");

  return (
    <>
      <Header me={me} />
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">{me.hospitalName}: patients</h1>
        {me.role === "Receptionist" && (
          <Link href="/patients/new" className={button}>Register patient</Link>
        )}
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

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 p-6">
      <Suspense fallback={<p>Loading patients...</p>}>
        <Patients />
      </Suspense>
    </main>
  );
}
