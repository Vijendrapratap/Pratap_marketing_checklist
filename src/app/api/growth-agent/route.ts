import { errorJson, makeId, readJsonBody, requireStoreUser, okStateJson } from "@/lib/api-helpers";
import { getTodayDateKey, mutateStore, readStore } from "@/lib/store";
import {
  type BrandId,
  type CommandOSState,
  type GrowthSuggestion,
} from "@/types/command-os";

interface GrowthAgentBody {
  action?: "generate" | "accept";
  suggestionId?: string;
  focusBrand?: BrandId | "all";
}

function buildHeuristicSuggestions(state: CommandOSState): GrowthSuggestion[] {
  const { platforms, radar } = state;
  const suggestions: GrowthSuggestion[] = [];

  for (const plat of platforms.slice(0, 4)) {
    const trend = radar.find(item => item.brand === plat.brand);
    const lowerName = plat.name.toLowerCase();

    if (lowerName.includes("x") || lowerName.includes("twitter") || lowerName.includes("threads")) {
      suggestions.push({
        id: makeId("gs"),
        brand: plat.brand,
        platform: plat.name,
        title: trend
          ? `Reply on 6 trending ${state.brands[plat.brand].shortName} threads about "${trend.title.slice(0, 46)}" + post 1 native visual`
          : `Run 8 high-value replies on ${plat.name} with zero external links in main post`,
        whyAlgorithmLikesIt: `${plat.algorithmFocus} Reply momentum + dwell time triggers feed expansion.`,
        actionType: "task",
        durationMin: 15,
      });
    } else if (lowerName.includes("linkedin")) {
      suggestions.push({
        id: makeId("gs"),
        brand: plat.brand,
        platform: plat.name,
        title: trend
          ? `Publish a ${trend.suggestedFormat} on "${trend.title.slice(0, 52)}" with a keyword comment CTA`
          : `Share a 5-slide carousel answering a buyer question for ${state.brands[plat.brand].name}`,
        whyAlgorithmLikesIt: `${plat.algorithmFocus} Early comments + saves drive 2nd-degree reach.`,
        actionType: "idea",
        format: trend?.suggestedFormat ?? "carousel",
        durationMin: 20,
      });
    } else if (lowerName.includes("youtube") || lowerName.includes("instagram") || lowerName.includes("tiktok")) {
      suggestions.push({
        id: makeId("gs"),
        brand: plat.brand,
        platform: plat.name,
        title: `Record a 45s screen-demo hook showcasing ${state.brands[plat.brand].products[0] ?? state.brands[plat.brand].name}`,
        whyAlgorithmLikesIt: `First 3-second retention & completion rate decide algorithmic push on ${plat.name}.`,
        actionType: "idea",
        format: "video",
        durationMin: 20,
      });
    } else {
      suggestions.push({
        id: makeId("gs"),
        brand: plat.brand,
        platform: plat.name,
        title: trend
          ? `Turn "${trend.title.slice(0, 50)}" into a flagship ${plat.name} breakdown`
          : `Publish native value post for ${state.brands[plat.brand].name} on ${plat.name}`,
        whyAlgorithmLikesIt: plat.algorithmFocus,
        actionType: "task",
        durationMin: 15,
      });
    }
  }

  return suggestions;
}

async function generateWithUserModel(
  state: CommandOSState
): Promise<GrowthSuggestion[] | null> {
  const { llmProvider, llmApiKey, llmModel } = state.apiConfig;
  if (llmProvider === "none" || !llmApiKey) return null;

  const platformsSummary = state.platforms
    .map((p) => `- ${p.name} (${p.brand}): stage=${p.stage}; algo=${p.algorithmFocus}`)
    .join("\n");

  const trendsSummary = state.radar
    .slice(0, 5)
    .map((r) => `- [${r.brand}] ${r.title} (velocity ${r.velocityScore})`)
    .join("\n");

  const prompt = `You advise Pratap on growth for these brands:
${Object.values(state.brands).map(b => `- ${b.id}: ${b.name} (${b.tagline})`).join("\n")}
Active platforms:
${platformsSummary}

Current trending topics:
${trendsSummary}

Return STRICT JSON array of 4 concrete daily traction actions optimized for platform algorithms and real trends. Each object must have:
{"brand":"${Object.keys(state.brands).join("|")}","platform":"string","title":"concise action","whyAlgorithmLikesIt":"short 1 sentence reason","actionType":"task|idea","format":"carousel|video|static|thread|linkedin-post","durationMin":15}`;

  try {
    let rawText = "";
    if (llmProvider === "gemini") {
      const model = llmModel || "gemini-2.5-flash";
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(llmApiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );
      if (!res.ok) return null;
      const data = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      };
      rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    } else if (llmProvider === "anthropic") {
      const model = llmModel || "claude-3-5-sonnet-latest";
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": llmApiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model,
          max_tokens: 900,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      if (!res.ok) return null;
      const data = (await res.json()) as { content?: { text?: string }[] };
      rawText = data.content?.[0]?.text ?? "";
    } else {
      const endpoint =
        llmProvider === "grok"
          ? "https://api.x.ai/v1/chat/completions"
          : llmProvider === "openrouter"
            ? "https://openrouter.ai/api/v1/chat/completions"
            : "https://api.openai.com/v1/chat/completions";
      const defaultModel =
        llmProvider === "grok"
          ? "grok-2-latest"
          : llmProvider === "openrouter"
            ? "openai/gpt-4o-mini"
            : "gpt-4o-mini";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${llmApiKey}`,
        },
        body: JSON.stringify({
          model: llmModel || defaultModel,
          messages: [{ role: "user", content: prompt }],
          temperature: 0.5,
        }),
      });
      if (!res.ok) return null;
      const data = (await res.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      rawText = data.choices?.[0]?.message?.content ?? "";
    }

    const match = rawText.match(/\[[\s\S]*\]/);
    if (!match) return null;
    const parsed = JSON.parse(match[0]) as Partial<GrowthSuggestion>[];
    if (!Array.isArray(parsed) || parsed.length === 0) return null;

    const valid = parsed.filter(item =>
      typeof item?.brand === "string" && Object.hasOwn(state.brands, item.brand) &&
      typeof item.title === "string" && item.title.trim() &&
      typeof item.whyAlgorithmLikesIt === "string" && typeof item.platform === "string"
    );
    if (!valid.length) return null;
    return valid.slice(0, 5).map((item) => ({
      id: makeId("gs"),
      brand: item.brand!,
      platform: item.platform || "Active Platform",
      title: item.title || "Execute high-traction growth action",
      whyAlgorithmLikesIt: item.whyAlgorithmLikesIt || "Boosts algorithmic velocity.",
      actionType: item.actionType === "idea" ? "idea" : "task",
      format: item.format && ["carousel","video","static","thread","linkedin-post"].includes(item.format)
        ? item.format : undefined,
      durationMin: Math.max(1, Math.min(180, Math.round(Number(item.durationMin) || 15))),
    }));
  } catch {
    return null;
  }
}

export async function POST(request: Request) {

  const access = await requireStoreUser(request, true);
  if ("response" in access) return access.response;
  const body = await readJsonBody<GrowthAgentBody>(request);
  if (!body) return errorJson("Invalid JSON body");

  if (body.action === "accept") {
    if (!body.suggestionId) return errorJson("suggestionId is required");
    const todayKey = getTodayDateKey();

    const { state, result } = await mutateStore(access.user.id, (draft) => {
      const suggestion = draft.growthSuggestions.find((g) => g.id === body.suggestionId);
      if (!suggestion || draft.brands[suggestion.brand].paused) return null;

      if (suggestion.actionType === "idea") {
        draft.content.unshift({
          id: makeId("idea"),
          brand: suggestion.brand,
          account:
            suggestion.brand === "synthex"
              ? "synthex-x-fresh"
              : suggestion.brand === "codesstellar"
                ? "codesstellar-linkedin-10k"
                : suggestion.brand === "pratapai" ? "pratapai-hub" : "brand-account",
          format: suggestion.format ?? "carousel",
          status: "idea",
          title: suggestion.title,
          productFocus: draft.brands[suggestion.brand].products[0] ?? "",
          angle: suggestion.whyAlgorithmLikesIt,
          createdAt: todayKey,
        });
      } else {
        draft.tasks.push({
          id: makeId("task"),
          title: suggestion.title,
          brand: suggestion.brand,
          account:
            suggestion.brand === "synthex"
              ? "synthex-x-fresh"
              : suggestion.brand === "codesstellar"
                ? "codesstellar-linkedin-10k"
                : suggestion.brand === "pratapai" ? "pratapai-hub" : "brand-account",
          block: "radar-create",
          durationMin: suggestion.durationMin,
          isNonNegotiable: false,
          completed: false,
          scheduledDate: todayKey,
          productTag: suggestion.platform,
        });
      }
      draft.growthSuggestions = draft.growthSuggestions.filter((g) => g.id !== body.suggestionId);
      return suggestion;
    });

    if (!result) return errorJson("Suggestion not found", 404);
    return okStateJson({ state });
  }

  const focusBrand = body.focusBrand ?? "all";
  const current = await readStore(access.user.id);
  const brands = Object.fromEntries(Object.entries(current.brands).filter(
    ([id, brand]) => !brand.paused && (focusBrand === "all" || id === focusBrand)
  ));
  const scoped = {
    ...current, brands,
    platforms: current.platforms.filter(p => Object.hasOwn(brands, p.brand)),
    radar: current.radar.filter(r => Object.hasOwn(brands, r.brand) && r.status !== "skipped"),
  };
  if (!scoped.platforms.length) return errorJson("Add a platform for an active brand in Settings first.");
  const aiSuggestions = await generateWithUserModel(scoped);
  const usedLiveModel = Boolean(aiSuggestions);
  const nextSuggestions = aiSuggestions ?? buildHeuristicSuggestions(scoped);

  const { state } = await mutateStore(access.user.id, (draft) => {
    const otherBrands = draft.growthSuggestions.filter(g => !Object.hasOwn(brands, g.brand));
    draft.growthSuggestions = [...nextSuggestions, ...otherBrands];
  });

  return okStateJson({
    state,
    mode: usedLiveModel ? "live-model" : "built-in-strategy",
  });
}
