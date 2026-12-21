import { errorJson, makeId, readJsonBody, requireStoreUser, okStateJson } from "@/lib/api-helpers";
import { pipelineGuide, suggestedDate } from "@/lib/pipeline";
import { mutateStore } from "@/lib/store";
import { leadStages, type Prospect } from "@/types/command-os";

function clean(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export async function POST(request: Request) {

  const access = await requireStoreUser(request, true);
  if ("response" in access) return access.response;
  const body = await readJsonBody<Prospect>(request);
  const name = clean(body?.name);
  if (!body || !name || !leadStages.includes(body.stage)) return errorJson("Enter a name and stage");
  const guide = pipelineGuide[body.stage];
  const finished = body.stage === "Won" || body.stage === "Closed";
  const followUp = clean(body.followUp);
  if (!finished && body.followUp !== undefined && !validDate(followUp)) {
    return errorJson("Choose a valid follow-up date");
  }
  const steps = Array.isArray(body.checked) ? body.checked : [];
  const { state, result } = await mutateStore(access.user.id, draft => {
    if (typeof body.brand !== "string" || !Object.hasOwn(draft.brands, body.brand)) return "Choose a brand";
    const index = draft.prospects.findIndex(p => p.id === body.id);
    if (body.id !== undefined && index < 0) return "Lead no longer exists";
    const lead: Prospect = {
      id: body.id ?? makeId("lead"),
      name,
      brand: body.brand,
      stage: body.stage,
      contact: clean(body.contact),
      notes: clean(body.notes),
      source: clean(body.source),
      company: clean(body.company),
      followUp: finished ? "" : followUp || suggestedDate(draft.settings.activeDate, body.stage),
      nextAction: finished ? guide.action : clean(body.nextAction) || guide.action,
      checked: [...new Set(steps.filter(i => Number.isInteger(i) && i >= 0 && i < guide.steps.length))],
    };
    if (index >= 0) draft.prospects[index] = lead;
    else draft.prospects.unshift(lead);
    return null;
  });
  return result ? errorJson(result) : okStateJson({ state });
}
