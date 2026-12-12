"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Bot,
  Copy,
  Globe,
  KeyRound,
  MessageCircle,
  Plus,
  Sliders,
  Trash2,
} from "lucide-react";
import { BrandPill } from "@/components/BrandPill";
import {
  BRAND_META,
  type ApiKeysConfig,
  type BrandId,
  type BrandPlaybook,
  type LlmProvider,
  type OperatingPlatform,
  type RolloverMode,
  type ScoutingProvider,
  type WorkspaceSettings,
} from "@/types/command-os";

interface AccountsAndSettingsProps {
  settings: WorkspaceSettings;
  playbooks: BrandPlaybook[];
  platforms: OperatingPlatform[];
  apiConfig: ApiKeysConfig;
  onUpdateSettings: (patch: {
    dailyBudgetMinutes?: number;
    rolloverMode?: RolloverMode;
  }) => Promise<void>;
  onUpdatePlaybook: (
    brand: BrandId,
    patch: Partial<Omit<BrandPlaybook, "brand">>
  ) => Promise<void>;
  onAddPlatform: (input: {
    name: string;
    handle: string;
    brand: BrandId;
    stage: string;
    algorithmFocus: string;
  }) => Promise<void>;
  onDeletePlatform: (id: string) => Promise<void>;
  onSaveApiConfig: (patch: Partial<ApiKeysConfig> & {
    clearLlmKey?: boolean;
    clearScoutingKey?: boolean;
  }) => Promise<void>;
}

export function AccountsAndSettings({
  settings,
  playbooks,
  platforms,
  apiConfig,
  onUpdateSettings,
  onUpdatePlaybook,
  onAddPlatform,
  onDeletePlatform,
  onSaveApiConfig,
}: AccountsAndSettingsProps) {
  const [activeBrand, setActiveBrand] = useState<BrandId>("synthex");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Add Platform form
  const [showAddPlat, setShowAddPlat] = useState(false);
  const [platName, setPlatName] = useState("");
  const [platHandle, setPlatHandle] = useState("");
  const [platBrand, setPlatBrand] = useState<BrandId>("synthex");
  const [platStage, setPlatStage] = useState("Growth");
  const [platAlgo, setPlatAlgo] = useState("");

  // BYOK API Keys form
  const [llmProvider, setLlmProvider] = useState<LlmProvider>(apiConfig.llmProvider);
  const [llmApiKey, setLlmApiKey] = useState(apiConfig.llmApiKey);
  const [llmModel, setLlmModel] = useState(apiConfig.llmModel);
  const [scoutingProvider, setScoutingProvider] = useState<ScoutingProvider>(
    apiConfig.scoutingProvider
  );
  const [scoutingApiKey, setScoutingApiKey] = useState(apiConfig.scoutingApiKey);
  const [customFeedUrl, setCustomFeedUrl] = useState(apiConfig.customFeedUrl);
  const [keysSaved, setKeysSaved] = useState(false);

  const activePlaybook =
    playbooks.find((p) => p.brand === activeBrand) ?? playbooks[0];

  async function copyText(key: string, text: string) {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1400);
  }

  async function submitPlatform(e: React.FormEvent) {
    e.preventDefault();
    if (!platName.trim()) return;
    await onAddPlatform({
      name: platName.trim(),
      handle: platHandle.trim(),
      brand: platBrand,
      stage: platStage.trim(),
      algorithmFocus: platAlgo.trim(),
    });
    setPlatName("");
    setPlatHandle("");
    setPlatAlgo("");
    setShowAddPlat(false);
  }

  async function submitApiKeys(e: React.FormEvent) {
    e.preventDefault();
    await onSaveApiConfig({
      llmProvider,
      llmApiKey,
      llmModel,
      scoutingProvider,
      scoutingApiKey,
      customFeedUrl,
    });
    setKeysSaved(true);
    window.setTimeout(() => setKeysSaved(false), 1800);
  }

  return (
    <div className="space-y-6">
      {/* 1. Brand Intro & Outreach Messages Playbook */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-[var(--ink)] flex items-center gap-2">
            <MessageCircle className="h-4 w-4 text-[#0EA5E9]" />
            Brand Intro & Outreach Scripts
          </h2>

          <div className="flex flex-wrap gap-1.5">
            {(["synthex", "codesstellar", "pratapai"] as const).map((bId) => {
              const active = activeBrand === bId;
              return (
                <button
                  key={bId}
                  type="button"
                  onClick={() => setActiveBrand(bId)}
                  style={
                    active
                      ? { backgroundColor: BRAND_META[bId].accentHex, color: "#fff" }
                      : undefined
                  }
                  className={`h-8 px-3.5 rounded-full text-xs font-semibold border transition ${
                    active
                      ? "border-transparent"
                      : "bg-white text-[var(--ink-secondary)] border-[var(--rule)]"
                  }`}
                >
                  {BRAND_META[bId].name}
                </button>
              );
            })}
          </div>
        </div>

        {activePlaybook && (
          <div className="widget-card widget-wash-sky p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <BrandPill brand={activePlaybook.brand} />
                <span className="text-xs font-semibold text-[var(--ink-secondary)]">
                  {activePlaybook.ticketOrOffer}
                </span>
              </div>
              <span className="text-xs text-[var(--ink-muted)]">
                Target: {activePlaybook.targetAudience}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {BRAND_META[activePlaybook.brand].products.map((prod) => (
                <span
                  key={prod}
                  className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-white border border-[var(--rule)] text-[var(--ink-secondary)]"
                >
                  {prod}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
              <div className="p-3.5 bg-white rounded-2xl border border-[var(--rule)] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--ink)]">Quick Brand Info</span>
                  <button
                    type="button"
                    onClick={() => void copyText("oneLiner", activePlaybook.oneLiner)}
                    className="h-8 px-3 rounded-full bg-[var(--paper)] text-[11px] font-semibold inline-flex items-center gap-1"
                  >
                    <Copy className="h-3 w-3" />
                    {copiedKey === "oneLiner" ? "Copied" : "Copy"}
                  </button>
                </div>
                <textarea
                  rows={3}
                  aria-label="Brand one-liner"
                  value={activePlaybook.oneLiner}
                  onChange={(e) =>
                    void onUpdatePlaybook(activePlaybook.brand, { oneLiner: e.target.value })
                  }
                  className="w-full text-xs bg-[var(--paper)] border border-[var(--rule)] rounded-xl p-2.5 text-[var(--ink-secondary)]"
                />
              </div>

              <div className="p-3.5 bg-white rounded-2xl border border-[var(--rule)] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--ink)]">Intro / Connection Note</span>
                  <button
                    type="button"
                    onClick={() => void copyText("intro", activePlaybook.introMessage)}
                    className="h-8 px-3 rounded-full bg-[var(--paper)] text-[11px] font-semibold inline-flex items-center gap-1"
                  >
                    <Copy className="h-3 w-3" />
                    {copiedKey === "intro" ? "Copied" : "Copy"}
                  </button>
                </div>
                <textarea
                  rows={3}
                  aria-label="Intro message"
                  value={activePlaybook.introMessage}
                  onChange={(e) =>
                    void onUpdatePlaybook(activePlaybook.brand, { introMessage: e.target.value })
                  }
                  className="w-full text-xs bg-[var(--paper)] border border-[var(--rule)] rounded-xl p-2.5 text-[var(--ink-secondary)]"
                />
              </div>

              <div className="p-3.5 bg-white rounded-2xl border border-[var(--rule)] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--ink)]">Main Outreach DM / Email</span>
                  <button
                    type="button"
                    onClick={() => void copyText("outreach", activePlaybook.outreachMessage)}
                    className="h-8 px-3 rounded-full bg-[var(--ink)] text-white text-[11px] font-semibold inline-flex items-center gap-1"
                  >
                    <Copy className="h-3 w-3" />
                    {copiedKey === "outreach" ? "Copied" : "Copy"}
                  </button>
                </div>
                <textarea
                  rows={4}
                  aria-label="Outreach message"
                  value={activePlaybook.outreachMessage}
                  onChange={(e) =>
                    void onUpdatePlaybook(activePlaybook.brand, { outreachMessage: e.target.value })
                  }
                  className="w-full text-xs bg-[var(--paper)] border border-[var(--rule)] rounded-xl p-2.5 text-[var(--ink-secondary)]"
                />
              </div>

              <div className="p-3.5 bg-white rounded-2xl border border-[var(--rule)] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--ink)]">Gentle Follow-Up</span>
                  <button
                    type="button"
                    onClick={() => void copyText("followUp", activePlaybook.followUpMessage)}
                    className="h-8 px-3 rounded-full bg-[var(--paper)] text-[11px] font-semibold inline-flex items-center gap-1"
                  >
                    <Copy className="h-3 w-3" />
                    {copiedKey === "followUp" ? "Copied" : "Copy"}
                  </button>
                </div>
                <textarea
                  rows={4}
                  aria-label="Follow-up message"
                  value={activePlaybook.followUpMessage}
                  onChange={(e) =>
                    void onUpdatePlaybook(activePlaybook.brand, { followUpMessage: e.target.value })
                  }
                  className="w-full text-xs bg-[var(--paper)] border border-[var(--rule)] rounded-xl p-2.5 text-[var(--ink-secondary)]"
                />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 2. Operating Platforms Manager (Feeds Growth Lead Agent) */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-[var(--ink)] flex items-center gap-2">
            <Globe className="h-4 w-4 text-[#10B981]" />
            Platforms You Operate On
          </h2>
          <button
            type="button"
            onClick={() => setShowAddPlat((v) => !v)}
            className="h-9 px-3.5 rounded-full bg-[var(--ink)] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Platform
          </button>
        </div>

        {showAddPlat && (
          <form onSubmit={submitPlatform} className="widget-card p-4 grid grid-cols-1 gap-2.5 md:grid-cols-12 items-center">
            <input
              type="text"
              required
              aria-label="Platform name"
              value={platName}
              onChange={(e) => setPlatName(e.target.value)}
              placeholder="e.g. YouTube Shorts, Reddit, Newsletter"
              className="md:col-span-3 h-10 px-3 text-sm bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
            />
            <input
              type="text"
              aria-label="Account handle"
              value={platHandle}
              onChange={(e) => setPlatHandle(e.target.value)}
              placeholder="@handle or channel"
              className="md:col-span-2 h-10 px-3 text-sm bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
            />
            <select
              aria-label="Platform brand"
              value={platBrand}
              onChange={(e) => setPlatBrand(e.target.value as BrandId)}
              className="md:col-span-2 h-10 px-2.5 text-xs font-semibold bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
            >
              <option value="synthex">Synthex</option>
              <option value="codesstellar">Codesstellar</option>
              <option value="pratapai">Pratap AI</option>
            </select>
            <input
              type="text"
              aria-label="Channel stage"
              value={platStage}
              onChange={(e) => setPlatStage(e.target.value)}
              placeholder="Stage (e.g. Fresh / 10k)"
              className="md:col-span-2 h-10 px-3 text-xs bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
            />
            <input
              type="text"
              aria-label="Algorithm focus"
              value={platAlgo}
              onChange={(e) => setPlatAlgo(e.target.value)}
              placeholder="Algorithm priority..."
              className="md:col-span-2 h-10 px-3 text-xs bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
            />
            <button
              type="submit"
              className="md:col-span-1 h-10 rounded-xl bg-[#10B981] text-white text-xs font-semibold"
            >
              Add
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {platforms.map((plat) => (
            <div key={plat.id} className="widget-card widget-wash-mint p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <BrandPill brand={plat.brand} compact />
                  <span className="font-display text-sm font-bold text-[var(--ink)]">
                    {plat.name}
                  </span>
                </div>
                <button
                  type="button"
                  aria-label="Remove platform"
                  onClick={() => void onDeletePlatform(plat.id)}
                  className="h-8 w-8 rounded-full text-[var(--ink-muted)] hover:text-[#F43F5E] inline-flex items-center justify-center"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="text-xs text-[var(--ink-muted)]">
                <strong className="text-[var(--ink-secondary)]">{plat.handle}</strong> • {plat.stage}
              </div>
              <p className="text-xs text-[var(--ink-secondary)] bg-white/80 p-2.5 rounded-xl border border-[var(--rule)]">
                {plat.algorithmFocus}
              </p>
            </div>
          ))}
        </div>

        <div className="flex items-start gap-2 text-[11px] text-[#B45309] bg-[#FEF3C7]/70 p-3 rounded-2xl">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
          <span>
            LinkedIn note: verify the 2nd LinkedIn only under your sister&apos;s real ownership, or run a Synthex Company Page from your 10k profile.
          </span>
        </div>
      </section>

      {/* 3. Model & Scouting API Keys (BYOK) + Daily Cap */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <form
          onSubmit={submitApiKeys}
          className="lg:col-span-8 widget-card widget-wash-peach p-4 sm:p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-bold text-[var(--ink)] flex items-center gap-2">
              <Bot className="h-4 w-4 text-[#F97316]" />
              Your Model & Scouting API Keys (Local Only)
            </h2>
            {keysSaved && (
              <span className="text-xs font-semibold text-[#10B981]">Saved!</span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-[11px] font-semibold text-[var(--ink-muted)] mb-1">
                Growth Agent Model
              </label>
              <select
                aria-label="LLM Provider"
                value={llmProvider}
                onChange={(e) => setLlmProvider(e.target.value as LlmProvider)}
                className="w-full h-10 px-2.5 text-xs font-semibold bg-white border border-[var(--rule)] rounded-xl"
              >
                <option value="none">Built-in Playbook (No Key)</option>
                <option value="openai">OpenAI</option>
                <option value="gemini">Google Gemini</option>
                <option value="anthropic">Anthropic Claude</option>
                <option value="grok">xAI Grok</option>
                <option value="openrouter">OpenRouter</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[var(--ink-muted)] mb-1">
                Model API Key
              </label>
              <input
                type="password"
                aria-label="Model API key"
                value={llmApiKey}
                onChange={(e) => setLlmApiKey(e.target.value)}
                placeholder="Paste key (stored locally)"
                className="w-full h-10 px-3 text-xs bg-white border border-[var(--rule)] rounded-xl"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[var(--ink-muted)] mb-1">
                Model Name (Optional)
              </label>
              <input
                type="text"
                aria-label="Model identifier"
                value={llmModel}
                onChange={(e) => setLlmModel(e.target.value)}
                placeholder="e.g. gpt-4o-mini / gemini-2.5-flash"
                className="w-full h-10 px-3 text-xs bg-white border border-[var(--rule)] rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-[11px] font-semibold text-[var(--ink-muted)] mb-1">
                Scouting API
              </label>
              <select
                aria-label="Scouting provider"
                value={scoutingProvider}
                onChange={(e) => setScoutingProvider(e.target.value as ScoutingProvider)}
                className="w-full h-10 px-2.5 text-xs font-semibold bg-white border border-[var(--rule)] rounded-xl"
              >
                <option value="none">Manual / Built-in Radar</option>
                <option value="grok">xAI Grok (X Trends)</option>
                <option value="tavily">Tavily Search</option>
                <option value="serper">Serper Google Trends</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[var(--ink-muted)] mb-1">
                Scouting API Key
              </label>
              <input
                type="password"
                aria-label="Scouting API key"
                value={scoutingApiKey}
                onChange={(e) => setScoutingApiKey(e.target.value)}
                placeholder="Paste scouting key"
                className="w-full h-10 px-3 text-xs bg-white border border-[var(--rule)] rounded-xl"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[var(--ink-muted)] mb-1">
                Custom RSS / Feed URL
              </label>
              <input
                type="url"
                aria-label="Custom feed URL"
                value={customFeedUrl}
                onChange={(e) => setCustomFeedUrl(e.target.value)}
                placeholder="https://..."
                className="w-full h-10 px-3 text-xs bg-white border border-[var(--rule)] rounded-xl"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--ink-muted)]">
              <KeyRound className="h-3.5 w-3.5" />
              Keys stay in local gitignored <code className="font-mono-code">data/command-os.json</code>.
            </span>
            <div className="flex items-center gap-2">
              {apiConfig.llmApiKey && (
                <button
                  type="button"
                  onClick={() => {
                    setLlmApiKey("");
                    void onSaveApiConfig({ clearLlmKey: true });
                  }}
                  className="h-9 px-3 rounded-xl border border-[var(--rule)] bg-white text-xs font-semibold text-[var(--ink-secondary)]"
                >
                  Clear Model Key
                </button>
              )}
              <button
                type="submit"
                className="h-9 px-4 rounded-xl bg-[var(--ink)] text-white text-xs font-semibold"
              >
                Save Keys
              </button>
            </div>
          </div>
        </form>

        {/* Daily Cap Card */}
        <div className="lg:col-span-4 widget-card widget-wash-sun p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-display text-base font-bold text-[var(--ink)] inline-flex items-center gap-2">
              <Sliders className="h-4 w-4 text-[#F59E0B]" />
              Daily Cap
            </span>
            <span className="font-display text-sm font-bold tabular-nums">
              {settings.dailyBudgetMinutes}m
            </span>
          </div>

          <input
            type="range"
            aria-label="Daily time cap minutes"
            min={60}
            max={120}
            step={15}
            value={settings.dailyBudgetMinutes}
            onChange={(e) =>
              void onUpdateSettings({ dailyBudgetMinutes: Number(e.target.value) })
            }
            className="w-full accent-[#F97316]"
          />

          <div className="flex flex-wrap gap-1.5">
            {[60, 90, 120].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => void onUpdateSettings({ dailyBudgetMinutes: m })}
                className={`h-8 px-3 rounded-full text-xs font-semibold ${
                  settings.dailyBudgetMinutes === m
                    ? "bg-[var(--ink)] text-white"
                    : "bg-white border border-[var(--rule)]"
                }`}
              >
                {m}m
              </button>
            ))}
          </div>

          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-[var(--ink)]">Missed-day reset</div>
            <div className="flex gap-1.5">
              {(["fresh-reset", "carry-over-drawer"] as RolloverMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => void onUpdateSettings({ rolloverMode: mode })}
                  className={`h-8 px-3 rounded-full text-xs font-semibold ${
                    settings.rolloverMode === mode
                      ? "bg-[#0EA5E9] text-white"
                      : "bg-white border border-[var(--rule)] text-[var(--ink-secondary)]"
                  }`}
                >
                  {mode === "fresh-reset" ? "Fresh Reset" : "Carry-Over"}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
