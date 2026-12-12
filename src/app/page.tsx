import { Suspense } from "react";
import { connection } from "next/server";
import { CommandOSApp } from "@/components/CommandOSApp";
import { getConnectorReadiness } from "@/lib/adapters";
import { readStore, sanitizeStateForClient } from "@/lib/store";

async function CommandOSLoader() {
  await connection();
  const state = sanitizeStateForClient(await readStore());
  const envReadiness = getConnectorReadiness();
  return <CommandOSApp initialState={state} initialEnvReadiness={envReadiness} />;
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-10 text-sm text-[var(--ink-muted)]">
          Loading Pratap Command OS...
        </div>
      }
    >
      <CommandOSLoader />
    </Suspense>
  );
}
