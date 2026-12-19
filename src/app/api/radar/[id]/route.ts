import { errorJson, makeId, okJson, readJsonBody } from "@/lib/api-helpers";
import { getTodayDateKey, mutateStore, sanitizeStateForClient } from "@/lib/store";
import {
  BRAND_META,
  type AccountId,
  type ContentFormat,
  type ContentIdea,
  type RadarStatus,
} from "@/types/command-os";

interface PatchRadarBody {
  status?: RadarStatus;
  promoteToFormat?: ContentFormat;
}

const DEFAULT_ACCOUNT: Record<ContentIdea["brand"], AccountId> = {
  synthex: "synthex-x-fresh",
  codesstellar: "codesstellar-linkedin-10k",
  pratapai: "pratapai-hub",
};

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await readJsonBody<PatchRadarBody>(request);
  if (!body) {
    return errorJson("Invalid JSON body");
  }

  const todayKey = getTodayDateKey();
  const { state, result } = await mutateStore((draft) => {
    const item = draft.radar.find((r) => r.id === id);
    if (!item) return null;

    if (body.status) {
      item.status = body.status;
    }

    let createdIdea: ContentIdea | undefined;
    if (body.promoteToFormat) {
      item.status = "converted";
      createdIdea = {
        id: makeId("idea"),
        brand: item.brand,
        account: DEFAULT_ACCOUNT[item.brand],
        format: body.promoteToFormat,
        status: "idea",
        title: item.title,
        productFocus: BRAND_META[item.brand].products[0] ?? BRAND_META[item.brand].name,
        angle: item.angleNote,
        createdAt: todayKey,
      };
      draft.content.unshift(createdIdea);
    }

    return { item, createdIdea };
  });

  if (!result) {
    return errorJson("Radar item not found", 404);
  }
  return okJson({ state: sanitizeStateForClient(state), ...result });
}
