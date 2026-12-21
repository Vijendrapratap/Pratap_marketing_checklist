import { errorJson, makeId, readJsonBody, requireStoreUser, okStateJson } from "@/lib/api-helpers";
import { mutateStore } from "@/lib/store";
import type { BrandId, CreatorWatch } from "@/types/command-os";

interface CreateCreatorBody {
  name?: string;
  handle?: string;
  platform?: "x" | "linkedin";
  brand?: BrandId;
  niche?: string;
  talkingAbout?: string;
  contentIdea?: string;
}

interface PatchCreatorBody {
  id?: string;
  talkingAbout?: string;
  contentIdea?: string;
}

export async function POST(request: Request) {

  const access = await requireStoreUser(request, true);
  if ("response" in access) return access.response;
  const body = await readJsonBody<CreateCreatorBody>(request);
  if (!body || !body.name?.trim()) {
    return errorJson("Creator name is required");
  }

  const brand = body.brand ?? "synthex";
  const { state, result } = await mutateStore(access.user.id, (draft) => {
    if (typeof brand !== "string" || !Object.hasOwn(draft.brands, brand)) return null;
    const creator: CreatorWatch = {
      id: makeId("cr"),
      name: body.name!.trim(),
      handle: body.handle?.trim() || `@${body.name!.trim().toLowerCase().replace(/\s+/g, "")}`,
      platform: body.platform ?? "x",
      brand,
      niche: body.niche?.trim() || "Industry Voice",
      talkingAbout: body.talkingAbout?.trim() || "Watching latest posts & hooks.",
      contentIdea: body.contentIdea?.trim() || "Turn their core angle into our product story.",
    };
    draft.creators.unshift(creator);
    return creator;
  });

  if (!result) return errorJson("Choose an existing brand");
  return okStateJson({ state, creator: result }, 201);
}

export async function PATCH(request: Request) {

  const access = await requireStoreUser(request, true);
  if ("response" in access) return access.response;
  const body = await readJsonBody<PatchCreatorBody>(request);
  if (!body || !body.id) {
    return errorJson("Creator id is required");
  }

  const { state, result } = await mutateStore(access.user.id, (draft) => {
    const creator = draft.creators.find((c) => c.id === body.id);
    if (!creator) return null;
    if (typeof body.talkingAbout === "string") creator.talkingAbout = body.talkingAbout;
    if (typeof body.contentIdea === "string") creator.contentIdea = body.contentIdea;
    return creator;
  });

  if (!result) {
    return errorJson("Creator not found", 404);
  }
  return okStateJson({ state, creator: result });
}

export async function DELETE(request: Request) {

  const access = await requireStoreUser(request, true);
  if ("response" in access) return access.response;
  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (!id) return errorJson("id query param is required");

  const { state, result } = await mutateStore(access.user.id, (draft) => {
    const before = draft.creators.length;
    draft.creators = draft.creators.filter((c) => c.id !== id);
    return before !== draft.creators.length;
  });

  if (!result) {
    return errorJson("Creator not found", 404);
  }
  return okStateJson({ state });
}
