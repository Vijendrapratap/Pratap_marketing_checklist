import { errorJson, makeId, readJsonBody, requireStoreUser, okStateJson } from "@/lib/api-helpers";
import { mutateStore } from "@/lib/store";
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

  const access = await requireStoreUser(request, true);
  if ("response" in access) return access.response;
  const body = await readJsonBody<CreateEngageBody>(request);
  if (!body || !body.handleOrName?.trim()) {
    return errorJson("Target handle or name is required");
  }

  const brand = body.brand ?? "codesstellar";
  const { state, result } = await mutateStore(access.user.id, (draft) => {
    if (typeof brand !== "string" || !Object.hasOwn(draft.brands, brand) || draft.brands[brand].paused) return null;
    const target: EngagementTarget = {
      id: makeId("eng"),
      brand,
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

  if (!result) return errorJson("Choose an active brand");
  return okStateJson({ state, target: result }, 201);
}
