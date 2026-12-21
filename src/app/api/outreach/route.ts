import { errorJson, makeId, readJsonBody, requireStoreUser, okStateJson } from "@/lib/api-helpers";
import { mutateStore } from "@/lib/store";
import type { BrandId, OutreachQuota } from "@/types/command-os";

interface CreateQuotaBody {
  title?: string;
  brand?: BrandId;
  channel?: string;
  audience?: string;
  targetCount?: number;
}

interface PatchQuotaBody {
  id?: string;
  delta?: number;
  doneCount?: number;
}

export async function POST(request: Request) {

  const access = await requireStoreUser(request, true);
  if ("response" in access) return access.response;
  const body = await readJsonBody<CreateQuotaBody>(request);
  if (!body || !body.title?.trim()) {
    return errorJson("Target title is required");
  }

  const brand = body.brand ?? "pratapai";
  const { state, result } = await mutateStore(access.user.id, (draft) => {
    if (typeof brand !== "string" || !Object.hasOwn(draft.brands, brand) || draft.brands[brand].paused) return null;
    const quota: OutreachQuota = {
      id: makeId("oq"),
      title: body.title!.trim(),
      brand,
      channel: body.channel?.trim() || "LinkedIn",
      audience: body.audience?.trim() || "US Executives",
      doneCount: 0,
      targetCount: Math.max(1, Math.min(500, Number(body.targetCount) || 25)),
    };
    draft.outreachQuotas.unshift(quota);
    return quota;
  });

  if (!result) return errorJson("Choose an active brand");
  return okStateJson({ state, quota: result }, 201);
}

export async function PATCH(request: Request) {

  const access = await requireStoreUser(request, true);
  if ("response" in access) return access.response;
  const body = await readJsonBody<PatchQuotaBody>(request);
  if (!body || !body.id) {
    return errorJson("Quota id is required");
  }

  const { state, result } = await mutateStore(access.user.id, (draft) => {
    const quota = draft.outreachQuotas.find((q) => q.id === body.id);
    if (!quota) return null;
    if (typeof body.delta === "number") {
      quota.doneCount = Math.max(0, Math.min(quota.targetCount, quota.doneCount + body.delta));
    } else if (typeof body.doneCount === "number") {
      quota.doneCount = Math.max(0, Math.min(quota.targetCount, body.doneCount));
    }
    return quota;
  });

  if (!result) {
    return errorJson("Outreach quota not found", 404);
  }
  return okStateJson({ state, quota: result });
}

export async function DELETE(request: Request) {

  const access = await requireStoreUser(request, true);
  if ("response" in access) return access.response;
  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (!id) return errorJson("id query param is required");

  const { state, result } = await mutateStore(access.user.id, (draft) => {
    const before = draft.outreachQuotas.length;
    draft.outreachQuotas = draft.outreachQuotas.filter((q) => q.id !== id);
    return before !== draft.outreachQuotas.length;
  });

  if (!result) {
    return errorJson("Outreach quota not found", 404);
  }
  return okStateJson({ state });
}
