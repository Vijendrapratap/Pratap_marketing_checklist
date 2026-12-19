import { errorJson, okJson, readJsonBody } from "@/lib/api-helpers";
import { mutateStore, sanitizeStateForClient } from "@/lib/store";
import type { BrandId, BrandPlaybook } from "@/types/command-os";

interface PatchPlaybookBody {
  brand?: BrandId;
  oneLiner?: string;
  targetAudience?: string;
  ticketOrOffer?: string;
  introMessage?: string;
  outreachMessage?: string;
  followUpMessage?: string;
}

export async function PATCH(request: Request) {
  const body = await readJsonBody<PatchPlaybookBody>(request);
  if (!body || !body.brand) {
    return errorJson("brand is required");
  }

  const { state, result } = await mutateStore((draft) => {
    const pb = draft.brandPlaybooks.find((p) => p.brand === body.brand);
    if (!pb) return null;
    const fields: (keyof Omit<BrandPlaybook, "brand">)[] = [
      "oneLiner",
      "targetAudience",
      "ticketOrOffer",
      "introMessage",
      "outreachMessage",
      "followUpMessage",
    ];
    for (const f of fields) {
      if (typeof body[f] === "string") {
        pb[f] = body[f]!;
      }
    }
    return pb;
  });

  if (!result) {
    return errorJson("Playbook not found", 404);
  }
  return okJson({ state: sanitizeStateForClient(state), playbook: result });
}
