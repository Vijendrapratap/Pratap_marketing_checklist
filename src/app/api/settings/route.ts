import { errorJson, readJsonBody, requireStoreUser, okStateJson } from "@/lib/api-helpers";
import { mutateStore } from "@/lib/store";
import type { RolloverMode } from "@/types/command-os";

interface PatchSettingsBody {
  dailyBudgetMinutes?: number;
  rolloverMode?: RolloverMode;
}

export async function PATCH(request: Request) {

  const access = await requireStoreUser(request, true);
  if ("response" in access) return access.response;
  const body = await readJsonBody<PatchSettingsBody>(request);
  if (!body) {
    return errorJson("Invalid JSON body");
  }

  const { state } = await mutateStore(access.user.id, (draft) => {
    if (typeof body.dailyBudgetMinutes === "number") {
      draft.settings.dailyBudgetMinutes = Math.max(45, Math.min(180, body.dailyBudgetMinutes));
    }
    if (body.rolloverMode) {
      draft.settings.rolloverMode = body.rolloverMode;
    }
  });

  return okStateJson({ state });
}
