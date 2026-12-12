"use client";

import { useState } from "react";
import {
  Bot,
  Briefcase,
  Check,
  Flame,
  Layers,
  Mail,
  MessageCircle,
  PenLine,
  Play,
  Plus,
  Radar,
  RefreshCw,
  Sparkles,
  Trash2,
} from "lucide-react";
import { BrandPill } from "@/components/BrandPill";
import {
  BRAND_META,
  type AccountId,
  type BrandId,
  type ContentIdea,
  type CreatorWatch,
  type DailyHabit,
  type DailyTask,
  type EngagementTarget,
  type ExecutionBlockId,
  type GrowthSuggestion,
  type OutreachQuota,
  type RolloverMode,
} from "@/types/command-os";

interface MissionBoardProps {
  tasks: DailyTask[];
  carryOverTasks: DailyTask[];
  habits: DailyHabit[];
  content: ContentIdea[];
  engagement: EngagementTarget[];
  outreachQuotas: OutreachQuota[];
  creators: CreatorWatch[];
  growthSuggestions: GrowthSuggestion[];
  hasLlmKey: boolean;
  streakDays: number;
  rolloverMode: RolloverMode;
  brandFilter: BrandId | "all";
  onToggleTask: (task: DailyTask) => Promise<void>;
  onDeleteTask: (id: string) => Promise<void>;
  onAddTask: (input: {
    title: string;
    brand: BrandId;
    account: AccountId;
    block: ExecutionBlockId;
    durationMin: number;
    isNonNegotiable: boolean;
    productTag: string;
  }) => Promise<void>;
  onResetDay: () => Promise<void>;
  onHandleCarryOver: (id: string, action: "promote" | "dismiss") => Promise<void>;
  onToggleHabit: (habitId: string, dayIndex: number) => Promise<void>;
  onQuickCapture: (mode: "radar" | "idea" | "task", brand: BrandId, text: string) => Promise<void>;
  onGenerateGrowthMoves: () => Promise<void>;
  onAcceptGrowthMove: (id: string) => Promise<void>;
  onFocusTask: (task: DailyTask) => void;
  onNavigateTab: (tab: "radar" | "studio" | "engage" | "accounts") => void;
}

const SLOT_LABELS = ["9:00 AM", "9:15 AM", "9:30 AM", "9:45 AM", "10:00 AM", "10:15 AM", "10:30 AM", "10:45 AM"];
const DAY_LETTERS = ["M", "T", "W", "T", "F", "S", "S"];

function taskIcon(block: ExecutionBlockId) {
  switch (block) {
    case "radar-create":
      return <Layers className="h-4 w-4 text-[var(--ink-secondary)]" />;
    case "sniper-engage":
      return <MessageCircle className="h-4 w-4 text-[var(--ink-secondary)]" />;
    case "outreach-leads":
      return <Mail className="h-4 w-4 text-[var(--ink-secondary)]" />;
    case "founder-hub":
      return <Briefcase className="h-4 w-4 text-[var(--ink-secondary)]" />;
  }
}

export function MissionBoard({
  tasks,
  carryOverTasks,
  habits,
  content,
  engagement,
  outreachQuotas,
  creators,
  growthSuggestions,
  hasLlmKey,
  streakDays,
  rolloverMode,
  brandFilter,
  onToggleTask,
  onDeleteTask,
  onAddTask,
  onResetDay,
  onHandleCarryOver,
  onToggleHabit,
  onQuickCapture,
  onGenerateGrowthMoves,
  onAcceptGrowthMove,
  onFocusTask,
  onNavigateTab,
}: MissionBoardProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newBrand, setNewBrand] = useState<BrandId>("synthex");
  const [newMinutes, setNewMinutes] = useState(15);
  const [newCore, setNewCore] = useState(false);

  const [captureText, setCaptureText] = useState("");
  const [captureMode, setCaptureMode] = useState<"radar" | "idea" | "task">("radar");
  const [captureBrand, setCaptureBrand] = useState<BrandId>("synthex");
  const [captureSaved, setCaptureSaved] = useState(false);
  const [agentLoading, setAgentLoading] = useState(false);

  const visibleTasks =
    brandFilter === "all" ? tasks : tasks.filter((t) => t.brand === brandFilter);

  const visibleSuggestions =
    brandFilter === "all"
      ? growthSuggestions
      : growthSuggestions.filter((g) => g.brand === brandFilter);

  const topTasks = visibleTasks.slice(0, 4);

  function calcBrandGoal(bId: BrandId) {
    const bTasks = tasks.filter((t) => t.brand === bId);
    const done = bTasks.filter((t) => t.completed).length;
    const total = Math.max(bTasks.length, 1);
    const pct = Math.round((done / total) * 100);
    return { done, total, pct };
  }

  const synthexGoal = calcBrandGoal("synthex");
  const codesstellarGoal = calcBrandGoal("codesstellar");
  const pratapGoal = calcBrandGoal("pratapai");

  const engagedDone = engagement.filter((e) => e.commentedToday).length;
  const engagedTotal = Math.max(engagement.length, 1);
  const engagedPct = Math.round((engagedDone / engagedTotal) * 100);
  const ringCircumference = 2 * Math.PI * 30;
  const ringOffset = ringCircumference * (1 - engagedPct / 100);

  const ideaCol = content.filter((c) => c.status === "idea");
  const queuedCol = content.filter((c) => c.status === "queued");
  const shippedCol = content.filter((c) => c.status === "shipped");

  const totalOutreachDone = outreachQuotas.reduce((s, q) => s + q.doneCount, 0);
  const totalOutreachTarget = Math.max(
    outreachQuotas.reduce((s, q) => s + q.targetCount, 0),
    1
  );

  async function handleAddTaskSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    await onAddTask({
      title: newTitle.trim(),
      brand: newBrand,
      account:
        newBrand === "synthex"
          ? "synthex-x-fresh"
          : newBrand === "codesstellar"
            ? "codesstellar-linkedin-10k"
            : "pratapai-hub",
      block: "radar-create",
      durationMin: newMinutes,
      isNonNegotiable: newCore,
      productTag: BRAND_META[newBrand].products[0] ?? "",
    });
    setNewTitle("");
    setNewCore(false);
    setShowAdd(false);
  }

  async function handleCaptureSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!captureText.trim()) return;
    await onQuickCapture(captureMode, captureBrand, captureText.trim());
    setCaptureText("");
    setCaptureSaved(true);
    window.setTimeout(() => setCaptureSaved(false), 1800);
  }

  async function refreshAgent() {
    setAgentLoading(true);
    try {
      await onGenerateGrowthMoves();
    } finally {
      setAgentLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* MAIN 2-COLUMN LIFE-OS GRID */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
        {/* LEFT COLUMN (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* TODAY SCHEDULE */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[var(--ink)]">Today</h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowAdd((v) => !v)}
                  className="h-9 px-3.5 rounded-full bg-[var(--ink)] text-white text-xs font-semibold inline-flex items-center gap-1 hover:opacity-90"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
                <button
                  type="button"
                  title="Reset today's routine"
                  onClick={() => void onResetDay()}
                  className="h-9 w-9 rounded-full border border-[var(--rule-strong)] bg-white text-[var(--ink-secondary)] hover:text-[var(--ink)] inline-flex items-center justify-center"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {showAdd && (
              <form
                onSubmit={handleAddTaskSubmit}
                className="widget-card p-3.5 flex flex-wrap items-center gap-2"
              >
                <input
                  type="text"
                  required
                  aria-label="New daily task"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Send 50 US executive connection requests"
                  className="flex-1 min-w-[180px] h-10 px-3 text-sm bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
                />
                <select
                  aria-label="Task brand"
                  value={newBrand}
                  onChange={(e) => setNewBrand(e.target.value as BrandId)}
                  className="h-10 px-2.5 text-xs font-semibold bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
                >
                  <option value="synthex">Synthex</option>
                  <option value="codesstellar">Codesstellar</option>
                  <option value="pratapai">Pratap AI</option>
                </select>
                <input
                  type="number"
                  aria-label="Task minutes"
                  min={5}
                  max={60}
                  step={5}
                  value={newMinutes}
                  onChange={(e) => setNewMinutes(Number(e.target.value) || 15)}
                  className="w-16 h-10 px-2 text-xs text-center tabular-nums bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
                />
                <label className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-secondary)] cursor-pointer px-1">
                  <input
                    type="checkbox"
                    checked={newCore}
                    onChange={(e) => setNewCore(e.target.checked)}
                    className="h-4 w-4 accent-[#10B981]"
                  />
                  Core
                </label>
                <button
                  type="submit"
                  className="h-10 px-4 rounded-xl bg-[#0EA5E9] text-white text-xs font-semibold"
                >
                  Save
                </button>
              </form>
            )}

            <div className="widget-card widget-wash-sky overflow-hidden divide-y divide-[var(--rule)]">
              {visibleTasks.map((task, idx) => {
                const slot = SLOT_LABELS[idx] ?? `+${task.durationMin}m`;
                return (
                  <div
                    key={task.id}
                    className={`group flex items-center justify-between gap-2.5 px-3.5 sm:px-4 py-3 transition-colors ${
                      task.completed ? "bg-white/40" : "hover:bg-white/80"
                    }`}
                  >
                    <div className="flex items-start sm:items-center gap-2.5 sm:gap-3 min-w-0">
                      <div className="flex flex-col items-start w-14 sm:w-16 shrink-0">
                        <span className="text-[11px] font-medium text-[var(--ink-muted)] tabular-nums">
                          {slot}
                        </span>
                        <button
                          type="button"
                          aria-label={task.completed ? "Mark incomplete" : "Mark complete"}
                          onClick={() => void onToggleTask(task)}
                          className={`mt-1 h-5 w-5 rounded-full border flex items-center justify-center transition ${
                            task.completed
                              ? "bg-[#0EA5E9] border-[#0EA5E9] text-white"
                              : "border-[#CBD5E1] bg-white hover:border-[#0EA5E9]"
                          }`}
                        >
                          {task.completed && <Check className="h-3 w-3 stroke-[3]" />}
                        </button>
                      </div>

                      <div className="min-w-0">
                        <p
                          className={`text-sm font-semibold leading-snug ${
                            task.completed
                              ? "line-through text-[var(--ink-muted)]"
                              : "text-[var(--ink)]"
                          }`}
                        >
                          {task.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5 mt-0.5 text-[11px] text-[var(--ink-muted)]">
                          <span
                            className="font-semibold"
                            style={{ color: BRAND_META[task.brand].accentHex }}
                          >
                            {BRAND_META[task.brand].shortName}
                          </span>
                          <span>•</span>
                          <span className="tabular-nums">{task.durationMin}m</span>
                          {task.productTag && (
                            <>
                              <span>•</span>
                              <span>{task.productTag}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        title="Start timer on this task"
                        onClick={() => onFocusTask(task)}
                        className="h-9 w-9 rounded-full bg-[var(--paper)] text-[var(--ink-secondary)] hover:bg-[#0EA5E9] hover:text-white inline-flex items-center justify-center transition"
                      >
                        <Play className="h-3.5 w-3.5" />
                      </button>
                      <span className="hidden sm:inline-flex h-9 w-9 rounded-full bg-[var(--paper)]/70 items-center justify-center">
                        {taskIcon(task.block)}
                      </span>
                      <button
                        type="button"
                        aria-label="Delete task"
                        onClick={() => void onDeleteTask(task.id)}
                        className="h-9 w-9 rounded-full text-[var(--ink-muted)] hover:text-[#F43F5E] inline-flex items-center justify-center opacity-70 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* GROWTH LEAD AGENT MOVES */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-lg font-bold text-[var(--ink)] inline-flex items-center gap-1.5">
                  <Bot className="h-4 w-4 text-[#10B981]" />
                  Growth Lead Moves
                </h2>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#047857]">
                  {hasLlmKey ? "Live AI" : "Algo Playbook"}
                </span>
              </div>
              <button
                type="button"
                disabled={agentLoading}
                onClick={() => void refreshAgent()}
                className="h-8 px-3 rounded-full bg-white border border-[var(--rule-strong)] text-xs font-semibold text-[var(--ink)] inline-flex items-center gap-1.5 hover:border-[var(--ink)] disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#F97316]" />
                {agentLoading ? "Thinking..." : "Suggest Moves"}
              </button>
            </div>

            <div className="widget-card widget-wash-mint p-4 space-y-2.5">
              {visibleSuggestions.length === 0 ? (
                <p className="text-xs text-[var(--ink-muted)] text-center py-2">
                  Tap &quot;Suggest Moves&quot; for fresh algorithm-backed actions across your platforms.
                </p>
              ) : (
                visibleSuggestions.map((move) => (
                  <div
                    key={move.id}
                    className="p-3 bg-white rounded-2xl border border-[var(--rule)] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <BrandPill brand={move.brand} compact />
                        <span className="text-[11px] font-semibold text-[var(--ink-muted)]">
                          {move.platform}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-[var(--ink)] leading-snug">
                        {move.title}
                      </p>
                      <p className="text-[11px] text-[var(--ink-secondary)]">
                        {move.whyAlgorithmLikesIt}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void onAcceptGrowthMove(move.id)}
                      className="h-9 px-3.5 rounded-full bg-[var(--ink)] text-white text-xs font-semibold shrink-0 self-start sm:self-center"
                    >
                      {move.actionType === "idea" ? "+ Studio" : "+ Today"}
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* TOP TASKS */}
          <section className="space-y-2.5">
            <h2 className="font-display text-lg font-bold text-[var(--ink)]">Top Tasks</h2>
            <div className="widget-card overflow-hidden divide-y divide-[var(--rule)]">
              {topTasks.map((task, idx) => {
                const priority = task.isNonNegotiable
                  ? { label: "High", cls: "bg-[#D1FAE5] text-[#047857]" }
                  : idx === 1
                    ? { label: "Medium", cls: "bg-[#DBEAFE] text-[#1D4ED8]" }
                    : { label: "Low", cls: "bg-[#F3F4F6] text-[#4B5563]" };
                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => void onToggleTask(task)}
                    className="w-full text-left flex items-center gap-3 px-4 py-3 hover:bg-[var(--paper)]/60 transition"
                  >
                    <span
                      className={`h-4 w-4 rounded-[4px] border flex items-center justify-center shrink-0 ${
                        task.completed
                          ? "bg-[#0EA5E9] border-[#0EA5E9] text-white"
                          : "border-[#CBD5E1] bg-white"
                      }`}
                    >
                      {task.completed && <Check className="h-3 w-3 stroke-[3]" />}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-md shrink-0 ${priority.cls}`}
                    >
                      {priority.label}
                    </span>
                    <span
                      className={`text-sm font-medium truncate ${
                        task.completed ? "line-through text-[var(--ink-muted)]" : "text-[var(--ink)]"
                      }`}
                    >
                      {task.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* BRAND GOALS */}
          <section className="space-y-2.5">
            <h2 className="font-display text-lg font-bold text-[var(--ink)]">Brand Goals</h2>
            <div className="widget-card widget-wash-peach p-4 space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--ink)]">Synthex.studio · X & Content</span>
                  <span className="text-[var(--ink-muted)] tabular-nums">
                    ({synthexGoal.pct}% · {synthexGoal.done}/{synthexGoal.total})
                  </span>
                </div>
                <div className="h-2.5 w-full bg-[var(--paper-recessed)] rounded-full overflow-hidden">
                  <div
                    style={{ width: `${Math.max(synthexGoal.pct, 10)}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-[#F97316] to-[#FACC15] transition-[width] duration-300"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--ink)]">Codesstellar · 10k LinkedIn & PQC</span>
                  <span className="text-[var(--ink-muted)] tabular-nums">
                    ({codesstellarGoal.pct}% · {codesstellarGoal.done}/{codesstellarGoal.total})
                  </span>
                </div>
                <div className="h-2.5 w-full bg-[var(--paper-recessed)] rounded-full overflow-hidden">
                  <div
                    style={{ width: `${Math.max(codesstellarGoal.pct, 10)}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-[#0EA5E9] to-[#10B981] transition-[width] duration-300"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--ink)]">Pratap AI · $5k–$10k Outreach</span>
                  <span className="text-[var(--ink-muted)] tabular-nums">
                    ({pratapGoal.pct}% · {pratapGoal.done}/{pratapGoal.total})
                  </span>
                </div>
                <div className="h-2.5 w-full bg-[var(--paper-recessed)] rounded-full overflow-hidden">
                  <div
                    style={{ width: `${Math.max(pratapGoal.pct, 10)}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-[#10B981] to-[#38BDF8] transition-[width] duration-300"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* HABITS */}
          <section className="space-y-2.5">
            <h2 className="font-display text-lg font-bold text-[var(--ink)]">Habits</h2>
            <div className="widget-card p-3.5 sm:p-4 space-y-3">
              <div className="grid grid-cols-[minmax(88px,1fr)_repeat(7,24px)] sm:grid-cols-[1fr_repeat(7,26px)] gap-1 sm:gap-1.5 items-center text-[11px] font-semibold text-[var(--ink-muted)]">
                <span>Daily</span>
                {DAY_LETTERS.map((d, i) => (
                  <span key={`${d}-${i}`} className="text-center">
                    {d}
                  </span>
                ))}
              </div>

              <div className="space-y-2">
                {habits.map((habit) => (
                  <div
                    key={habit.id}
                    className="grid grid-cols-[minmax(88px,1fr)_repeat(7,24px)] sm:grid-cols-[1fr_repeat(7,26px)] gap-1 sm:gap-1.5 items-center"
                  >
                    <span className="text-xs font-medium text-[var(--ink)] truncate">
                      {habit.label}
                    </span>
                    {habit.days.map((checked, dayIdx) => (
                      <button
                        key={dayIdx}
                        type="button"
                        aria-label={`${habit.label} ${DAY_LETTERS[dayIdx]}`}
                        onClick={() => void onToggleHabit(habit.id, dayIdx)}
                        className={`h-6 w-6 rounded-[6px] flex items-center justify-center text-white text-[11px] font-bold transition active:scale-95 ${
                          checked
                            ? "bg-[#34A876]"
                            : "bg-[#EAECEF] text-[#9CA3AF] hover:bg-[#DFE3E8]"
                        }`}
                      >
                        {checked ? "✓" : "×"}
                      </button>
                    ))}
                  </div>
                ))}
              </div>

              <div className="pt-1 flex justify-end">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FEF3C7] text-[#B45309] text-xs font-semibold tabular-nums">
                  <Flame className="h-3.5 w-3.5 text-[#F59E0B]" />
                  {streakDays} day streak
                </span>
              </div>
            </div>
          </section>

          {/* QUICK CAPTURE */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[var(--ink)]">Quick Capture</h2>
              {captureSaved && (
                <span className="text-xs font-semibold text-[#10B981]">Saved!</span>
              )}
            </div>
            <form onSubmit={handleCaptureSubmit} className="widget-card widget-wash-sky p-4 space-y-3">
              <textarea
                rows={3}
                aria-label="Quick capture note"
                value={captureText}
                onChange={(e) => setCaptureText(e.target.value)}
                placeholder="Spot a creator trend, post idea, or daily task..."
                className="w-full text-sm bg-white/80 border border-[var(--rule)] rounded-xl p-3 text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[#0EA5E9]"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <PenLine className="h-3.5 w-3.5 text-[var(--ink-muted)] mr-0.5" />
                  {(["radar", "idea", "task"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setCaptureMode(m)}
                      className={`h-8 px-2.5 rounded-full text-[11px] font-semibold border transition ${
                        captureMode === m
                          ? "bg-[var(--ink)] text-white border-[var(--ink)]"
                          : "bg-white text-[var(--ink-secondary)] border-[var(--rule)]"
                      }`}
                    >
                      +{m}
                    </button>
                  ))}
                  <select
                    aria-label="Capture brand"
                    value={captureBrand}
                    onChange={(e) => setCaptureBrand(e.target.value as BrandId)}
                    className="h-8 px-2 rounded-full text-[11px] font-semibold bg-white border border-[var(--rule)]"
                  >
                    <option value="synthex">Synthex</option>
                    <option value="codesstellar">Codesstellar</option>
                    <option value="pratapai">Pratap AI</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="h-9 px-4 rounded-xl bg-[var(--ink)] text-white text-xs font-semibold hover:opacity-90"
                >
                  Save
                </button>
              </div>
            </form>
          </section>
        </div>
      </div>

      {/* CONTENT IDEAS PIPELINE */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[var(--ink)]">Content Ideas</h2>
          <button
            type="button"
            onClick={() => onNavigateTab("studio")}
            className="text-xs font-semibold text-[#0EA5E9] hover:underline"
          >
            Open Studio →
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {[
            { title: "Ideas", pillCls: "bg-[#DBEAFE] text-[#1D4ED8]", items: ideaCol },
            { title: "To Create", pillCls: "bg-[#FEF3C7] text-[#B45309]", items: queuedCol },
            { title: "Posted", pillCls: "bg-[#D1FAE5] text-[#047857]", items: shippedCol },
          ].map((col) => (
            <div key={col.title} className="widget-card p-3.5 space-y-2.5 bg-[#F9FAFB]">
              <span className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-md ${col.pillCls}`}>
                {col.title}
              </span>
              <div className="space-y-2">
                {col.items.length === 0 ? (
                  <p className="text-xs text-[var(--ink-muted)] py-2">Empty</p>
                ) : (
                  col.items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onNavigateTab("studio")}
                      className="w-full text-left p-2.5 bg-white border border-[var(--rule)] rounded-xl hover:border-[var(--ink)] transition flex items-center justify-between gap-2 shadow-xs"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[var(--ink)] truncate">
                          {item.title}
                        </div>
                        <div className="text-[10px] text-[var(--ink-muted)] uppercase font-semibold">
                          {item.format}
                        </div>
                      </div>
                      <span
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: BRAND_META[item.brand].accentHex }}
                      />
                    </button>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* BOTTOM 3-CARD STRIP */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => onNavigateTab("engage")}
          className="widget-card p-4 text-left hover:border-[var(--rule-strong)] transition space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="font-display text-base font-bold text-[var(--ink)]">Outreach Targets</span>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-[#D1FAE5] text-[#047857]">
              Active
            </span>
          </div>
          <div className="h-12 flex items-end gap-2 px-1">
            {outreachQuotas.slice(0, 4).map((q) => {
              const pct = Math.max(16, Math.round((q.doneCount / Math.max(q.targetCount, 1)) * 40));
              return (
                <div key={q.id} className="flex-1 flex flex-col items-center">
                  <div
                    style={{
                      height: `${pct}px`,
                      backgroundColor: BRAND_META[q.brand].accentHex,
                    }}
                    className="w-full rounded-t-md opacity-85"
                  />
                </div>
              );
            })}
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="font-display text-xl font-bold tabular-nums text-[var(--ink)]">
              {totalOutreachDone} / {totalOutreachTarget}
            </span>
            <span className="text-[var(--ink-muted)]">Connects & DMs</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab("engage")}
          className="widget-card p-4 text-left hover:border-[var(--rule-strong)] transition flex items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <span className="font-display text-base font-bold text-[var(--ink)] block">
              Engagement
            </span>
            <div className="font-display text-2xl font-bold tabular-nums text-[var(--ink)]">
              {engagedDone} / {engagedTotal}
            </div>
            <span className="text-xs text-[var(--ink-muted)] block">Daily comments</span>
          </div>

          <svg className="h-20 w-20 -rotate-90 shrink-0" viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="30" fill="none" stroke="#E5E7EB" strokeWidth="8" />
            <circle
              cx="40"
              cy="40"
              r="30"
              fill="none"
              stroke="#10B981"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringOffset}
            />
          </svg>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab("radar")}
          className="widget-card widget-wash-peach p-4 text-left hover:border-[var(--rule-strong)] transition flex flex-col justify-between gap-2"
        >
          <div className="flex items-center justify-between">
            <span className="font-display text-base font-bold text-[var(--ink)]">
              Creators Radar
            </span>
            <Radar className="h-4 w-4 text-[#F97316]" />
          </div>
          <div className="font-display text-2xl font-bold tabular-nums text-[var(--ink)]">
            {creators.length} watched
          </div>
          <span className="text-xs text-[var(--ink-muted)]">
            Track what top voices post →
          </span>
        </button>
      </section>

      {/* Optional Carry-Over Drawer */}
      {rolloverMode === "carry-over-drawer" && carryOverTasks.length > 0 && (
        <section className="widget-card p-4 space-y-2">
          <h3 className="font-display text-sm font-bold text-[var(--ink)]">
            Carry-Over ({carryOverTasks.length})
          </h3>
          <div className="space-y-1.5">
            {carryOverTasks.map((task) => (
              <div
                key={task.id}
                className="flex items-center justify-between gap-2 p-2 bg-[var(--paper)] rounded-xl"
              >
                <span className="text-xs font-medium truncate">{task.title}</span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => void onHandleCarryOver(task.id, "promote")}
                    className="h-7 px-2.5 rounded-lg bg-[var(--ink)] text-white text-[11px] font-semibold"
                  >
                    Today
                  </button>
                  <button
                    type="button"
                    onClick={() => void onHandleCarryOver(task.id, "dismiss")}
                    className="h-7 px-2.5 rounded-lg border border-[var(--rule)] text-[11px]"
                  >
                    Clear
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
