import { errorJson, makeId, readJsonBody, requireStoreUser, okStateJson } from "@/lib/api-helpers";
import { getTodayDateKey, mutateStore } from "@/lib/store";
import type { BrandId, ContentFormat, RadarItem } from "@/types/command-os";

interface CreateRadarBody {
  brand?: BrandId;
  category?: RadarItem["category"];
  title?: string;
  source?: string;
  velocityScore?: number;
  angleNote?: string;
  suggestedFormat?: ContentFormat;
}

export async function POST(request: Request) {

  const access = await requireStoreUser(request, true);
  if ("response" in access) return access.response;
  const body = await readJsonBody<CreateRadarBody>(request);
  if (!body || !body.title?.trim()) {
    return errorJson("Topic title is required");
  }

  const todayKey = getTodayDateKey();
  const brand = body.brand ?? "synthex";
  const { state, result } = await mutateStore(access.user.id, (draft) => {
    if (typeof brand !== "string" || !Object.hasOwn(draft.brands, brand)) return null;
    const item: RadarItem = {
      id: makeId("rad"),
      brand,
      category:
        body.category ??
        (brand === "synthex"
          ? "ai-marketing"
          : brand === "codesstellar"
            ? "cyber-pqc"
            : "ai-consulting"),
      title: body.title!.trim(),
      source: body.source?.trim() || "Domain Watch",
      velocityScore: Math.max(1, Math.min(100, Number(body.velocityScore) || 88)),
      angleNote: body.angleNote?.trim() || body.title!.trim(),
      suggestedFormat: body.suggestedFormat ?? "carousel",
      status: "inbox",
      createdAt: todayKey,
    };
    draft.radar.unshift(item);
    return item;
  });

  if (!result) return errorJson("Choose an existing brand");
  return okStateJson({ state, item: result }, 201);
}
