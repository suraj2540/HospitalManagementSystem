"use client";

import { button } from "./components/styles";

export default function Error({ retry }: { retry: () => void }) {
  return (
    <main className="mx-auto w-full max-w-3xl space-y-4 p-6">
      <h1 className="text-2xl font-semibold">Could not load data</h1>
      <p>Check that the backend API and PostgreSQL are running.</p>
      <button onClick={() => retry()} className={button}>Try again</button>
    </main>
  );
}
