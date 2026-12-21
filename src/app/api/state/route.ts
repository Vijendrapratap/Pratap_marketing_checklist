import { connection } from "next/server";
import { getConnectorReadiness } from "@/lib/adapters";
import { okJson } from "@/lib/api-helpers";
import { readStore, sanitizeStateForClient } from "@/lib/store";

export async function GET() {
  // Loading can migrate the workspace or roll the day forward. Never do this during a build.
  await connection();
  const state = sanitizeStateForClient(await readStore());
  return okJson({
    state,
    envReadiness: getConnectorReadiness(),
  });
}
