import { getConnectorReadiness } from "@/lib/adapters";
import { okJson } from "@/lib/api-helpers";
import { readStore, sanitizeStateForClient } from "@/lib/store";

export async function GET() {
  const state = sanitizeStateForClient(await readStore());
  return okJson({
    state,
    envReadiness: getConnectorReadiness(),
  });
}
