import { errorJson, makeId, readJsonBody, requireStoreUser, okStateJson } from "@/lib/api-helpers";
import { getTodayDateKey, mutateStore } from "@/lib/store";
import {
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

  const access = await requireStoreUser(request, true);
  if ("response" in access) return access.response;
  const body = await readJsonBody<CreateIdeaBody>(request);
  if (!body || !body.title?.trim()) {
    return errorJson("Idea title is required");
  }

  const todayKey = getTodayDateKey();
  const brand = body.brand ?? "synthex";

  const { state, result } = await mutateStore(access.user.id, (draft) => {
    if (typeof brand !== "string" || !Object.hasOwn(draft.brands, brand)) return null;
    const idea: ContentIdea = {
      id: makeId("idea"),
      brand,
      account:
        body.account ??
        (brand === "synthex"
          ? "synthex-x-fresh"
          : brand === "codesstellar"
            ? "codesstellar-linkedin-10k"
            : brand === "pratapai" ? "pratapai-hub" : "brand-account"),
      format: body.format ?? "carousel",
      status: "idea",
      title: body.title!.trim(),
      productFocus: body.productFocus?.trim() || draft.brands[brand].products[0] || "Brand",
      angle: body.angle?.trim() || body.title!.trim(),
      createdAt: todayKey,
    };
    draft.content.unshift(idea);
    return idea;
  });

  if (!result) return errorJson("Choose an existing brand");
  return okStateJson({ state, idea: result }, 201);
}
