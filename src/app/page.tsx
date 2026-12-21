import { Suspense } from "react";
import { connection } from "next/server";
import { AuthScreen } from "@/components/AuthScreen";
import { CommandOSApp } from "@/components/CommandOSApp";
import { getConnectorReadiness } from "@/lib/adapters";
import { userIdFromCookies } from "@/lib/session";
import { readStore, sanitizeStateForClient } from "@/lib/store";
import { findUserById } from "@/lib/users";

async function CommandOSLoader() {
  await connection();
  const userId = await userIdFromCookies();
  const user = userId ? await findUserById(userId) : null;
  if (!user) return <AuthScreen />;
  const state = sanitizeStateForClient(await readStore(user.id));
  const envReadiness = getConnectorReadiness();
  return <CommandOSApp initialState={state} initialEnvReadiness={envReadiness} userEmail={user.email} />;
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-10 text-sm text-[var(--ink-muted)]">
          Loading Growth OS...
        </div>
      }
    >
      <CommandOSLoader />
    </Suspense>
  );
}
