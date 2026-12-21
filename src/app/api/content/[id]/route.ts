import { errorJson, readJsonBody, requireStoreUser, okStateJson } from "@/lib/api-helpers";
import { mutateStore } from "@/lib/store";
import type { ContentIdea } from "@/types/command-os";

type PatchIdeaBody = Partial<
  Pick<ContentIdea, "brand" | "account" | "format" | "status" | "title" | "productFocus" | "angle">
>;

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {

  const access = await requireStoreUser(request, true);
  if ("response" in access) return access.response;
  const { id } = await params;
  const body = await readJsonBody<PatchIdeaBody>(request);
  if (!body) {
    return errorJson("Invalid JSON body");
  }

  const { state, result } = await mutateStore(access.user.id, (draft) => {
    const idea = draft.content.find((c) => c.id === id);
    if (!idea) return null;
    if (body.brand !== undefined && (typeof body.brand !== "string" || !Object.hasOwn(draft.brands, body.brand))) {
      return null;
    }
    Object.assign(idea, body);
    return idea;
  });

  if (!result) {
    return errorJson("Content idea not found", 404);
  }
  return okStateJson({ state, idea: result });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {

  const access = await requireStoreUser(request, true);
  if ("response" in access) return access.response;
  const { id } = await params;
  const { state, result } = await mutateStore(access.user.id, (draft) => {
    const before = draft.content.length;
    draft.content = draft.content.filter((c) => c.id !== id);
    return before !== draft.content.length;
  });

  if (!result) {
    return errorJson("Content idea not found", 404);
  }
  return okStateJson({ state });
}
