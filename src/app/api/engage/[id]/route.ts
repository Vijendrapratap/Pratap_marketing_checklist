import { errorJson, readJsonBody, requireStoreUser, okStateJson } from "@/lib/api-helpers";
import { getTodayDateKey, mutateStore } from "@/lib/store";

interface PatchEngageBody {
  commentedToday?: boolean;
  suggestedAngle?: string;
  postTopic?: string;
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {

  const access = await requireStoreUser(request, true);
  if ("response" in access) return access.response;
  const { id } = await params;
  const body = await readJsonBody<PatchEngageBody>(request);
  if (!body) {
    return errorJson("Invalid JSON body");
  }

  const { state, result } = await mutateStore(access.user.id, (draft) => {
    const target = draft.engagement.find((e) => e.id === id);
    if (!target) return null;
    if (typeof body.commentedToday === "boolean") {
      target.commentedToday = body.commentedToday;
      target.lastEngagedDate = body.commentedToday ? getTodayDateKey() : target.lastEngagedDate;
    }
    if (typeof body.suggestedAngle === "string") {
      target.suggestedAngle = body.suggestedAngle;
    }
    if (typeof body.postTopic === "string") {
      target.postTopic = body.postTopic;
    }
    return target;
  });

  if (!result) {
    return errorJson("Engagement target not found", 404);
  }
  return okStateJson({ state, target: result });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {

  const access = await requireStoreUser(request, true);
  if ("response" in access) return access.response;
  const { id } = await params;
  const { state, result } = await mutateStore(access.user.id, (draft) => {
    const before = draft.engagement.length;
    draft.engagement = draft.engagement.filter((e) => e.id !== id);
    return before !== draft.engagement.length;
  });

  if (!result) {
    return errorJson("Engagement target not found", 404);
  }
  return okStateJson({ state });
}
