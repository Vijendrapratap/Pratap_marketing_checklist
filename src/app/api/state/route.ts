import { getConnectorReadiness } from "@/lib/adapters";
import { okJson } from "@/lib/api-helpers";
import { readStore } from "@/lib/store";

export async function GET() {
  const state = await readStore();
  return okJson({
    state,
    envReadiness: getConnectorReadiness(),
  });
}
