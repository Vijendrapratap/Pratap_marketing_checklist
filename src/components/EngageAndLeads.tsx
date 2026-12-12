"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  MessageSquare,
  Plus,
  Send,
  Trash2,
} from "lucide-react";
import { BrandPill } from "@/components/BrandPill";
import {
  ACCOUNT_META,
  BRAND_META,
  type AccountId,
  type BrandId,
  type EngagementTarget,
  type OutreachQuota,
} from "@/types/command-os";

interface EngageAndLeadsProps {
  outreachQuotas: OutreachQuota[];
  engagement: EngagementTarget[];
  brandFilter: BrandId | "all";
  onIncrementQuota: (id: string, delta: number) => Promise<void>;
  onAddQuota: (input: {
    title: string;
    brand: BrandId;
    channel: string;
    audience: string;
    targetCount: number;
  }) => Promise<void>;
  onDeleteQuota: (id: string) => Promise<void>;
  onToggleEngage: (target: EngagementTarget) => Promise<void>;
  onAddEngage: (input: {
    brand: BrandId;
    account: AccountId;
    platform: "x" | "linkedin";
    handleOrName: string;
    roleOrNiche: string;
    postTopic: string;
    suggestedAngle: string;
  }) => Promise<void>;
  onDeleteEngage: (id: string) => Promise<void>;
}

export function EngageAndLeads({
  outreachQuotas,
  engagement,
  brandFilter,
  onIncrementQuota,
  onAddQuota,
  onDeleteQuota,
  onToggleEngage,
  onAddEngage,
  onDeleteEngage,
}: EngageAndLeadsProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showAddQuota, setShowAddQuota] = useState(false);
  const [showAddEngage, setShowAddEngage] = useState(false);

  // Add outreach quota
  const [qTitle, setQTitle] = useState("");
  const [qBrand, setQBrand] = useState<BrandId>("pratapai");
  const [qChannel, setQChannel] = useState("10k LinkedIn");
  const [qAudience, setQAudience] = useState("US Executives");
  const [qTarget, setQTarget] = useState(50);

  // Add engagement target
  const [engBrand, setEngBrand] = useState<BrandId>("codesstellar");
  const [engPlatform, setEngPlatform] = useState<"x" | "linkedin">("linkedin");
  const [engHandle, setEngHandle] = useState("");
  const [engTopic, setEngTopic] = useState("");
  const [engAngle, setEngAngle] = useState("");

  const visibleQuotas = outreachQuotas.filter(
    (q) => brandFilter === "all" || q.brand === brandFilter
  );
  const visibleEngage = engagement.filter(
    (e) => brandFilter === "all" || e.brand === brandFilter
  );

  async function copyAngle(id: string, text: string) {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1400);
  }

  async function submitQuota(e: React.FormEvent) {
    e.preventDefault();
    if (!qTitle.trim()) return;
    await onAddQuota({
      title: qTitle.trim(),
      brand: qBrand,
      channel: qChannel.trim(),
      audience: qAudience.trim(),
      targetCount: qTarget,
    });
    setQTitle("");
    setShowAddQuota(false);
  }

  async function submitEngage(e: React.FormEvent) {
    e.preventDefault();
    if (!engHandle.trim()) return;
    await onAddEngage({
      brand: engBrand,
      account:
        engPlatform === "linkedin"
          ? "codesstellar-linkedin-10k"
          : engBrand === "synthex"
            ? "synthex-x-fresh"
            : "codesstellar-x-old",
      platform: engPlatform,
      handleOrName: engHandle.trim(),
      roleOrNiche: "Target Niche",
      postTopic: engTopic.trim() || "Industry post",
      suggestedAngle: engAngle.trim() || "Add specific tactical insight.",
    });
    setEngHandle("");
    setEngTopic("");
    setEngAngle("");
    setShowAddEngage(false);
  }

  return (
    <div className="space-y-7">
      {/* SECTION 1: Daily Outreach Targets */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-[var(--ink)]">
            Daily Outreach Targets
          </h2>
          <button
            type="button"
            onClick={() => setShowAddQuota((v) => !v)}
            className="h-8 px-3.5 rounded-full bg-[var(--ink)] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Target
          </button>
        </div>

        {showAddQuota && (
          <form onSubmit={submitQuota} className="widget-card p-4 grid grid-cols-1 gap-2.5 md:grid-cols-12 items-center">
            <input
              type="text"
              required
              aria-label="Outreach target title"
              value={qTitle}
              onChange={(e) => setQTitle(e.target.value)}
              placeholder="e.g. Send 50 connection requests to US executives"
              className="md:col-span-4 h-9 px-3 text-sm bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
            />
            <select
              aria-label="Target brand"
              value={qBrand}
              onChange={(e) => setQBrand(e.target.value as BrandId)}
              className="md:col-span-2 h-9 px-2 text-xs font-semibold bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
            >
              <option value="pratapai">Pratap AI</option>
              <option value="codesstellar">Codesstellar</option>
              <option value="synthex">Synthex</option>
            </select>
            <input
              type="text"
              aria-label="Outreach channel"
              value={qChannel}
              onChange={(e) => setQChannel(e.target.value)}
              placeholder="Channel"
              className="md:col-span-2 h-9 px-3 text-xs bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
            />
            <input
              type="text"
              aria-label="Target audience"
              value={qAudience}
              onChange={(e) => setQAudience(e.target.value)}
              placeholder="Audience"
              className="md:col-span-2 h-9 px-3 text-xs bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
            />
            <input
              type="number"
              aria-label="Daily target count"
              min={1}
              max={500}
              value={qTarget}
              onChange={(e) => setQTarget(Number(e.target.value) || 25)}
              className="md:col-span-1 h-9 px-2 text-xs text-center tabular-nums bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
            />
            <button
              type="submit"
              className="md:col-span-1 h-9 rounded-xl bg-[#0EA5E9] text-white text-xs font-semibold"
            >
              Save
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {visibleQuotas.map((quota) => {
            const pct = Math.min(100, Math.round((quota.doneCount / Math.max(quota.targetCount, 1)) * 100));
            const complete = quota.doneCount >= quota.targetCount;
            return (
              <article
                key={quota.id}
                className={`widget-card p-4 space-y-3 ${
                  complete ? "widget-wash-mint" : "widget-wash-sky"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <BrandPill brand={quota.brand} compact />
                      <span className="text-[11px] font-medium text-[var(--ink-muted)]">
                        {quota.channel}
                      </span>
                    </div>
                    <h3 className="font-display text-sm font-bold text-[var(--ink)]">
                      {quota.title}
                    </h3>
                    <p className="text-xs text-[var(--ink-muted)]">{quota.audience}</p>
                  </div>
                  <button
                    type="button"
                    aria-label="Remove quota"
                    onClick={() => void onDeleteQuota(quota.id)}
                    className="h-7 w-7 rounded-full text-[var(--ink-muted)] hover:text-[#F43F5E] inline-flex items-center justify-center"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="space-y-1.5">
                  <div className="h-2.5 w-full bg-[var(--paper-recessed)] rounded-full overflow-hidden">
                    <div
                      style={{
                        width: `${Math.max(pct, 4)}%`,
                        backgroundColor: BRAND_META[quota.brand].accentHex,
                      }}
                      className="h-full rounded-full transition-[width] duration-300"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold tabular-nums text-[var(--ink)]">
                      {quota.doneCount} / {quota.targetCount}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void onIncrementQuota(quota.id, 1)}
                        className="h-7 px-2.5 rounded-full bg-white border border-[var(--rule-strong)] text-xs font-semibold hover:border-[var(--ink)]"
                      >
                        +1
                      </button>
                      <button
                        type="button"
                        onClick={() => void onIncrementQuota(quota.id, 5)}
                        className="h-7 px-2.5 rounded-full bg-white border border-[var(--rule-strong)] text-xs font-semibold hover:border-[var(--ink)]"
                      >
                        +5
                      </button>
                      <button
                        type="button"
                        onClick={() => void onIncrementQuota(quota.id, 10)}
                        className="h-7 px-2.5 rounded-full bg-[var(--ink)] text-white text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <Send className="h-3 w-3" />
                        +10
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* SECTION 2: Daily Comments / Network Engagement */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold text-[var(--ink)]">
            Daily Engagement Checklist
          </h2>
          <button
            type="button"
            onClick={() => setShowAddEngage((v) => !v)}
            className="h-8 px-3.5 rounded-full bg-white border border-[var(--rule-strong)] text-xs font-semibold text-[var(--ink)] inline-flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Niche
          </button>
        </div>

        {showAddEngage && (
          <form onSubmit={submitEngage} className="widget-card p-4 grid grid-cols-1 gap-2.5 md:grid-cols-12 items-center">
            <input
              type="text"
              required
              aria-label="Target group or creator"
              value={engHandle}
              onChange={(e) => setEngHandle(e.target.value)}
              placeholder="Target creator or niche group"
              className="md:col-span-3 h-9 px-3 text-sm bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
            />
            <select
              aria-label="Engagement brand"
              value={engBrand}
              onChange={(e) => setEngBrand(e.target.value as BrandId)}
              className="md:col-span-2 h-9 px-2 text-xs font-semibold bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
            >
              <option value="codesstellar">Codesstellar</option>
              <option value="synthex">Synthex</option>
              <option value="pratapai">Pratap AI</option>
            </select>
            <select
              aria-label="Engagement platform"
              value={engPlatform}
              onChange={(e) => setEngPlatform(e.target.value as "x" | "linkedin")}
              className="md:col-span-2 h-9 px-2 text-xs bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
            >
              <option value="linkedin">LinkedIn</option>
              <option value="x">X / Twitter</option>
            </select>
            <input
              type="text"
              aria-label="Comment angle"
              value={engAngle}
              onChange={(e) => setEngAngle(e.target.value)}
              placeholder="Reply angle..."
              className="md:col-span-4 h-9 px-3 text-sm bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
            />
            <button
              type="submit"
              className="md:col-span-1 h-9 rounded-xl bg-[#10B981] text-white text-xs font-semibold"
            >
              Add
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {visibleEngage.map((target) => (
            <div
              key={target.id}
              className={`widget-card p-4 space-y-2.5 ${
                target.commentedToday ? "opacity-65 bg-[#F9FAFB]" : ""
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <BrandPill brand={target.brand} compact />
                  <span className="text-[11px] font-semibold text-[var(--ink-muted)]">
                    {ACCOUNT_META[target.account].label}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => void onToggleEngage(target)}
                    className={`h-7 px-3 rounded-full text-xs font-semibold inline-flex items-center gap-1 transition ${
                      target.commentedToday
                        ? "bg-[#10B981] text-white"
                        : "bg-[var(--paper)] text-[var(--ink)] border border-[var(--rule)]"
                    }`}
                  >
                    <Check className="h-3 w-3" />
                    {target.commentedToday ? "Done" : "Check"}
                  </button>
                  <button
                    type="button"
                    aria-label="Delete engagement target"
                    onClick={() => void onDeleteEngage(target.id)}
                    className="h-7 w-7 rounded-full text-[var(--ink-muted)] hover:text-[#F43F5E] inline-flex items-center justify-center"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div>
                <h3 className="font-display text-sm font-bold text-[var(--ink)]">
                  {target.handleOrName}
                </h3>
                <p className="text-xs text-[var(--ink-muted)]">{target.postTopic}</p>
              </div>

              <div className="p-2.5 bg-[var(--paper)] rounded-xl flex items-start justify-between gap-2">
                <p className="text-xs text-[var(--ink-secondary)]">
                  <MessageSquare className="h-3 w-3 inline mr-1.5 text-[var(--ink-muted)]" />
                  {target.suggestedAngle}
                </p>
                <button
                  type="button"
                  onClick={() => void copyAngle(target.id, target.suggestedAngle)}
                  className="shrink-0 h-7 px-2.5 rounded-lg bg-white border border-[var(--rule)] text-[11px] font-semibold inline-flex items-center gap-1"
                >
                  <Copy className="h-3 w-3" />
                  {copiedId === target.id ? "Copied" : "Copy"}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
