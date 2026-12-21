import { connection } from "next/server";
import { getConnectorReadiness } from "@/lib/adapters";
import { okJson, requireStoreUser } from "@/lib/api-helpers";
import { readStore, sanitizeStateForClient } from "@/lib/store";

export async function GET(request: Request) {
  // Loading can migrate the workspace or roll the day forward. Never do this during a build.
  await connection();
  const access = await requireStoreUser(request, false);
  if ("response" in access) return access.response;
  const state = sanitizeStateForClient(await readStore(access.user.id));
  return okJson({
    state,
    envReadiness: getConnectorReadiness(),
  });
}
