import { errorJson, makeId, readJsonBody, requireStoreUser, okStateJson } from "@/lib/api-helpers";
import { mutateStore } from "@/lib/store";
import type { BrandId, OperatingPlatform } from "@/types/command-os";

interface CreatePlatformBody {
  name?: string;
  handle?: string;
  brand?: BrandId;
  stage?: string;
  algorithmFocus?: string;
}

export async function POST(request: Request) {

  const access = await requireStoreUser(request, true);
  if ("response" in access) return access.response;
  const body = await readJsonBody<CreatePlatformBody>(request);
  if (!body || !body.name?.trim()) {
    return errorJson("Platform name is required");
  }

  const brand = body.brand ?? "synthex";
  const { state, result } = await mutateStore(access.user.id, (draft) => {
    if (typeof brand !== "string" || !Object.hasOwn(draft.brands, brand)) return null;
    const platform: OperatingPlatform = {
      id: makeId("plat"),
      name: body.name!.trim(),
      handle: body.handle?.trim() || "Active Channel",
      brand,
      stage: body.stage?.trim() || "Growth",
      algorithmFocus:
        body.algorithmFocus?.trim() ||
        "Native short-form hooks, high-retention carousels, and consistent replies.",
    };
    draft.platforms.push(platform);
    return platform;
  });

  if (!result) return errorJson("Choose an existing brand");
  return okStateJson({ state, platform: result }, 201);
}

export async function DELETE(request: Request) {

  const access = await requireStoreUser(request, true);
  if ("response" in access) return access.response;
  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  if (!id) return errorJson("id query param is required");

  const { state, result } = await mutateStore(access.user.id, (draft) => {
    const before = draft.platforms.length;
    draft.platforms = draft.platforms.filter((p) => p.id !== id);
    return before !== draft.platforms.length;
  });

  if (!result) return errorJson("Platform not found", 404);
  return okStateJson({ state });
}
