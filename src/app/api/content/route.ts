import { errorJson, makeId, okJson, readJsonBody } from "@/lib/api-helpers";
import { getTodayDateKey, mutateStore, sanitizeStateForClient } from "@/lib/store";
import {
  BRAND_META,
  type AccountId,
  type BrandId,
  type ContentFormat,
  type ContentIdea,
} from "@/types/command-os";

interface CreateIdeaBody {
  brand?: BrandId;
  account?: AccountId;
  format?: ContentFormat;
  title?: string;
  productFocus?: string;
  angle?: string;
}

export async function POST(request: Request) {
  const body = await readJsonBody<CreateIdeaBody>(request);
  if (!body || !body.title?.trim()) {
    return errorJson("Idea title is required");
  }

  const todayKey = getTodayDateKey();
  const brand = body.brand ?? "synthex";

  const { state, result } = await mutateStore((draft) => {
    const idea: ContentIdea = {
      id: makeId("idea"),
      brand,
      account:
        body.account ??
        (brand === "synthex"
          ? "synthex-x-fresh"
          : brand === "codesstellar"
            ? "codesstellar-linkedin-10k"
            : "pratapai-hub"),
      format: body.format ?? "carousel",
      status: "idea",
      title: body.title!.trim(),
      productFocus: body.productFocus?.trim() || BRAND_META[brand].products[0] || "Brand",
      angle: body.angle?.trim() || body.title!.trim(),
      createdAt: todayKey,
    };
    draft.content.unshift(idea);
    return idea;
  });

  return okJson({ state: sanitizeStateForClient(state), idea: result }, 201);
}
