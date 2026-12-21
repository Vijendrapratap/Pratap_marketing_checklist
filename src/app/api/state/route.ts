import { connection } from "next/server";
import { getConnectorReadiness } from "@/lib/adapters";
import { requireStoreUser, okStateJson } from "@/lib/api-helpers";
import { readStore } from "@/lib/store";

export async function GET(request: Request) {
  // Loading can migrate the workspace or roll the day forward. Never do this during a build.
  await connection();
  const access = await requireStoreUser(request, false);
  if ("response" in access) return access.response;
  const state = await readStore(access.user.id);
  return okStateJson({
    state,
    envReadiness: getConnectorReadiness(),
  });
}
