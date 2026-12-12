"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Copy, KeyRound, MessageCircle, Plug, Sliders } from "lucide-react";
import { BrandPill } from "@/components/BrandPill";
import {
  ACCOUNT_META,
  BRAND_META,
  type BrandId,
  type BrandPlaybook,
  type ConnectorSlot,
  type RolloverMode,
  type WorkspaceSettings,
} from "@/types/command-os";

interface AccountsAndSettingsProps {
  settings: WorkspaceSettings;
  playbooks: BrandPlaybook[];
  connectors: ConnectorSlot[];
  envReadiness: Record<string, boolean>;
  onUpdateSettings: (patch: {
    dailyBudgetMinutes?: number;
    rolloverMode?: RolloverMode;
  }) => Promise<void>;
  onUpdatePlaybook: (
    brand: BrandId,
    patch: Partial<Omit<BrandPlaybook, "brand">>
  ) => Promise<void>;
}

export function AccountsAndSettings({
  settings,
  playbooks,
  connectors,
  envReadiness,
  onUpdateSettings,
  onUpdatePlaybook,
}: AccountsAndSettingsProps) {
  const [activeBrand, setActiveBrand] = useState<BrandId>("synthex");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const activePlaybook =
    playbooks.find((p) => p.brand === activeBrand) ?? playbooks[0];

  async function copyText(key: string, text: string) {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1400);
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
          <div className="widget-card widget-wash-sky p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BrandPill brand={activePlaybook.brand} />
                <span className="text-xs font-semibold text-[var(--ink-secondary)]">
                  {activePlaybook.ticketOrOffer}
                </span>
              </div>
              <span className="text-xs text-[var(--ink-muted)]">
                Target: {activePlaybook.targetAudience}
              </span>
            </div>

            {/* Products Chips */}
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

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {/* Basic Brand Info / 1-Liner */}
              <div className="p-3.5 bg-white rounded-2xl border border-[var(--rule)] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--ink)]">
                    Quick Brand Info (1-Liner)
                  </span>
                  <button
                    type="button"
                    onClick={() => void copyText("oneLiner", activePlaybook.oneLiner)}
                    className="h-7 px-2.5 rounded-full bg-[var(--paper)] text-[11px] font-semibold inline-flex items-center gap-1"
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
                    void onUpdatePlaybook(activePlaybook.brand, {
                      oneLiner: e.target.value,
                    })
                  }
                  className="w-full text-xs bg-[var(--paper)] border border-[var(--rule)] rounded-xl p-2.5 text-[var(--ink-secondary)]"
                />
              </div>

              {/* Intro / Connection Note */}
              <div className="p-3.5 bg-white rounded-2xl border border-[var(--rule)] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--ink)]">
                    Intro / Connection Message
                  </span>
                  <button
                    type="button"
                    onClick={() => void copyText("intro", activePlaybook.introMessage)}
                    className="h-7 px-2.5 rounded-full bg-[var(--paper)] text-[11px] font-semibold inline-flex items-center gap-1"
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
                    void onUpdatePlaybook(activePlaybook.brand, {
                      introMessage: e.target.value,
                    })
                  }
                  className="w-full text-xs bg-[var(--paper)] border border-[var(--rule)] rounded-xl p-2.5 text-[var(--ink-secondary)]"
                />
              </div>

              {/* Main Outreach Message */}
              <div className="p-3.5 bg-white rounded-2xl border border-[var(--rule)] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--ink)]">
                    Main Outreach DM / Email
                  </span>
                  <button
                    type="button"
                    onClick={() => void copyText("outreach", activePlaybook.outreachMessage)}
                    className="h-7 px-2.5 rounded-full bg-[var(--ink)] text-white text-[11px] font-semibold inline-flex items-center gap-1"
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
                    void onUpdatePlaybook(activePlaybook.brand, {
                      outreachMessage: e.target.value,
                    })
                  }
                  className="w-full text-xs bg-[var(--paper)] border border-[var(--rule)] rounded-xl p-2.5 text-[var(--ink-secondary)]"
                />
              </div>

              {/* Follow-up Message */}
              <div className="p-3.5 bg-white rounded-2xl border border-[var(--rule)] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--ink)]">
                    Gentle Follow-Up
                  </span>
                  <button
                    type="button"
                    onClick={() => void copyText("followUp", activePlaybook.followUpMessage)}
                    className="h-7 px-2.5 rounded-full bg-[var(--paper)] text-[11px] font-semibold inline-flex items-center gap-1"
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
                    void onUpdatePlaybook(activePlaybook.brand, {
                      followUpMessage: e.target.value,
                    })
                  }
                  className="w-full text-xs bg-[var(--paper)] border border-[var(--rule)] rounded-xl p-2.5 text-[var(--ink-secondary)]"
                />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 2. Daily Cap & Account Hygiene */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="widget-card widget-wash-sun p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-display text-base font-bold text-[var(--ink)] inline-flex items-center gap-2">
              <Sliders className="h-4 w-4 text-[#F59E0B]" />
              Daily Time Cap
            </span>
            <span className="font-display text-sm font-bold tabular-nums">
              {settings.dailyBudgetMinutes}m / day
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

          <div className="flex items-center justify-between gap-2">
            <div className="flex gap-1.5">
              {[60, 90, 120].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => void onUpdateSettings({ dailyBudgetMinutes: m })}
                  className={`h-7 px-3 rounded-full text-xs font-semibold ${
                    settings.dailyBudgetMinutes === m
                      ? "bg-[var(--ink)] text-white"
                      : "bg-white border border-[var(--rule)]"
                  }`}
                >
                  {m}m
                </button>
              ))}
            </div>

            <div className="flex gap-1.5">
              {(["fresh-reset", "carry-over-drawer"] as RolloverMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => void onUpdateSettings({ rolloverMode: mode })}
                  className={`h-7 px-3 rounded-full text-xs font-semibold ${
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

        <div className="widget-card widget-wash-mint p-5 space-y-2.5">
          <div className="font-display text-base font-bold text-[var(--ink)]">
            Active Social Channels
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {Object.values(ACCOUNT_META)
              .slice(0, 4)
              .map((acc) => (
                <div
                  key={acc.id}
                  className="p-2.5 bg-white rounded-xl border border-[var(--rule)]"
                >
                  <div className="text-xs font-bold text-[var(--ink)]">{acc.label}</div>
                  <div className="text-[11px] text-[var(--ink-muted)] truncate">{acc.note}</div>
                </div>
              ))}
          </div>
          <div className="flex items-start gap-2 text-[11px] text-[#B45309] bg-[#FEF3C7]/60 p-2.5 rounded-xl">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
            <span>
              LinkedIn note: verify the 2nd LinkedIn only under your sister&apos;s real ownership, or use a Synthex Company Page on your 10k profile.
            </span>
          </div>
        </div>
      </section>

      {/* 3. Optional API Connectors */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Plug className="h-4 w-4 text-[var(--ink)]" />
          <h2 className="font-display text-base font-bold text-[var(--ink)]">
            Future API Connectors (Add Later)
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {connectors.map((conn) => {
            const isLive =
              (conn.id === "conn-grok" && envReadiness.grok) ||
              (conn.id === "conn-x" && (envReadiness.xSynthex || envReadiness.xCodesstellar)) ||
              (conn.id === "conn-linkedin" && envReadiness.linkedin);

            return (
              <div key={conn.id} className="widget-card p-4 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[var(--ink)]">{conn.name}</div>
                  <div className="text-xs text-[var(--ink-muted)] truncate">{conn.unlocks}</div>
                </div>
                <span
                  className={`shrink-0 inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                    isLive
                      ? "bg-[#D1FAE5] text-[#047857]"
                      : "bg-[var(--paper)] text-[var(--ink-muted)]"
                  }`}
                >
                  {isLive ? <CheckCircle2 className="h-3 w-3" /> : <KeyRound className="h-3 w-3" />}
                  {isLive ? "Live" : "Optional"}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
