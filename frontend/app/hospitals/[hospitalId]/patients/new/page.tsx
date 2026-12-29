import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PatientForm } from "@/app/components/patient-form";
import { isId } from "@/lib/api";

async function Registration({ params }: Pick<PageProps<"/hospitals/[hospitalId]/patients/new">, "params">) {
  const { hospitalId } = await params;
  if (!isId(hospitalId)) notFound();

  return (
    <>
      <Link href={`/hospitals/${hospitalId}/patients`} className="underline">Back to patients</Link>
      <h1 className="text-2xl font-semibold">Register patient</h1>
      <PatientForm hospitalId={hospitalId} />
    </>
  );
}

export default function Page({ params }: PageProps<"/hospitals/[hospitalId]/patients/new">) {
  return (
    <main className="mx-auto w-full max-w-md space-y-6 p-6">
      <Suspense fallback={<p>Loading...</p>}>
        <Registration params={params} />
      </Suspense>
    </main>
  );
}
