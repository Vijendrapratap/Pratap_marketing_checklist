import { errorJson, makeId, readJsonBody, requireStoreUser, okStateJson } from "@/lib/api-helpers";
import { dailyTasks, guides, makeRoutines } from "@/lib/routines";
import { mutateStore } from "@/lib/store";

interface BrandInput {
  id?: string;
  paused?: boolean;
  name: string;
  audience?: string;
  guides?: string[];
}

export async function POST(request: Request) {

  const access = await requireStoreUser(request, true);
  if ("response" in access) return access.response;
  const body = await readJsonBody<BrandInput>(request);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  if (!body || !name || name.length > 60) return errorJson("Enter a brand name up to 60 characters");
  if (body.id !== undefined && typeof body.id !== "string") return errorJson("Invalid brand");
  const { state, result } = await mutateStore(access.user.id, draft => {
    if (Object.values(draft.brands).some(b => b.id !== body.id && b.name.toLowerCase() === name.toLowerCase())) return null;
    if (body.id) {
      if (!Object.hasOwn(draft.brands, body.id)) return null;
      const brand = draft.brands[body.id];
      if (brand.name !== name) {
        if (brand.tagline === brand.name) brand.tagline = name;
        brand.name = brand.shortName = name;
      }
      const playbook = draft.brandPlaybooks.find(p => p.brand === body.id);
      if (playbook && typeof body.audience === "string") playbook.targetAudience = body.audience.trim();
      if (typeof body.paused === "boolean") {
        draft.brands[body.id].paused = body.paused;
        if (!body.paused) {
          const missing = draft.routines.filter(r => r.brand === body.id && !draft.tasks.some(t => t.routineId === r.id));
          draft.tasks.push(...dailyTasks(missing, draft.settings.activeDate));
        }
      }
      return body.id;
    }
    const id = makeId("brand");
    const colors = ["#e26429", "#7a56da", "#078572", "#cc4972", "#2268da"];
    const accentHex = colors[Object.keys(draft.brands).length % colors.length];
    draft.brands[id] = {
      id, name, shortName: name, accentHex, tintHex: accentHex + "16", products: [],
      primaryOffer: "", tagline: name, badgeClass: "", borderLeftClass: "",
    };
    draft.brandPlaybooks.push({
      brand: id, oneLiner: "", targetAudience: typeof body.audience === "string" ? body.audience.trim() : "", ticketOrOffer: "",
      introMessage: "", outreachMessage: "", followUpMessage: "",
    });
    const keys = Array.isArray(body.guides) ? [...new Set(body.guides)].filter(k => typeof k === "string" && Object.hasOwn(guides, k)) : [];
    const routines = makeRoutines(id, keys);
    draft.routines.push(...routines);
    draft.tasks.push(...dailyTasks(routines, draft.settings.activeDate));
    for (const channel of new Set(routines.map(r => r.channel))) {
      if (channel === "X" || channel === "LinkedIn") {
        draft.platforms.push({id:makeId("platform"), brand:id, name:channel, handle:name, stage:"New", algorithmFocus:"Start conversations with potential customers."});
      }
    }
    return id;
  });
  return result ? okStateJson({state, brandId:result}) : errorJson("Choose a unique brand name");
}
