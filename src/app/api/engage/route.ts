import { errorJson, makeId, okJson, readJsonBody } from "@/lib/api-helpers";
import { mutateStore, sanitizeStateForClient } from "@/lib/store";
import type { AccountId, BrandId, EngagementTarget } from "@/types/command-os";

interface CreateEngageBody {
  brand?: BrandId;
  account?: AccountId;
  platform?: "x" | "linkedin";
  handleOrName?: string;
  roleOrNiche?: string;
  postTopic?: string;
  suggestedAngle?: string;
}

export async function POST(request: Request) {
  const body = await readJsonBody<CreateEngageBody>(request);
  if (!body || !body.handleOrName?.trim()) {
    return errorJson("Target handle or name is required");
  }

  const { state, result } = await mutateStore((draft) => {
    const target: EngagementTarget = {
      id: makeId("eng"),
      brand: body.brand ?? "codesstellar",
      account: body.account ?? "codesstellar-linkedin-10k",
      platform: body.platform ?? "linkedin",
      handleOrName: body.handleOrName!.trim(),
      roleOrNiche: body.roleOrNiche?.trim() || "Target Buyer / Peer",
      postTopic: body.postTopic?.trim() || "Relevant industry post",
      suggestedAngle:
        body.suggestedAngle?.trim() ||
        "Add a specific engineering/workflow insight, not a generic compliment.",
      commentedToday: false,
    };
    draft.engagement.unshift(target);
    return target;
  });

  return okJson({ state: sanitizeStateForClient(state), target: result }, 201);
}
