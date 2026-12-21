import { errorJson, readJsonBody, requireStoreUser, okStateJson } from "@/lib/api-helpers";
import { parsePublicHttpUrl } from "@/lib/safe-url";
import { mutateStore } from "@/lib/store";
import type { LlmProvider, ScoutingProvider } from "@/types/command-os";

interface PatchApiConfigBody {
  llmProvider?: LlmProvider;
  llmApiKey?: string;
  llmModel?: string;
  clearLlmKey?: boolean;
  scoutingProvider?: ScoutingProvider;
  scoutingApiKey?: string;
  clearScoutingKey?: boolean;
  customFeedUrl?: string;
}

export async function PATCH(request: Request) {

  const access = await requireStoreUser(request, true);
  if ("response" in access) return access.response;
  const body = await readJsonBody<PatchApiConfigBody>(request);
  if (!body) return errorJson("Invalid JSON body");

  if (typeof body.customFeedUrl === "string") {
    const trimmed = body.customFeedUrl.trim();
    if (trimmed && !parsePublicHttpUrl(trimmed)) {
      return errorJson("customFeedUrl must be a public http or https URL");
    }
  }

  const { state } = await mutateStore(access.user.id, (draft) => {
    if (body.llmProvider) draft.apiConfig.llmProvider = body.llmProvider;
    if (typeof body.llmModel === "string") draft.apiConfig.llmModel = body.llmModel.trim();
    if (body.clearLlmKey) {
      draft.apiConfig.llmApiKey = "";
    } else if (typeof body.llmApiKey === "string" && body.llmApiKey.trim() && !body.llmApiKey.includes("••••")) {
      draft.apiConfig.llmApiKey = body.llmApiKey.trim();
    }

    if (body.scoutingProvider) draft.apiConfig.scoutingProvider = body.scoutingProvider;
    if (body.clearScoutingKey) {
      draft.apiConfig.scoutingApiKey = "";
    } else if (typeof body.scoutingApiKey === "string" && body.scoutingApiKey.trim() && !body.scoutingApiKey.includes("••••")) {
      draft.apiConfig.scoutingApiKey = body.scoutingApiKey.trim();
    }

    if (typeof body.customFeedUrl === "string") {
      draft.apiConfig.customFeedUrl = body.customFeedUrl.trim();
    }
  });

  return okStateJson({ state });
}
