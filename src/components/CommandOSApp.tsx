"use client";

import { useState } from "react";
import {
  LayoutGrid,
  Layers,
  Radar,
  Send,
  Settings2,
  Zap,
} from "lucide-react";
import { AccountsAndSettings } from "@/components/AccountsAndSettings";
import { ContentStudio } from "@/components/ContentStudio";
import { EngageAndLeads } from "@/components/EngageAndLeads";
import { ExecutionTimerBar } from "@/components/ExecutionTimerBar";
import { MissionBoard } from "@/components/MissionBoard";
import { TopicRadar } from "@/components/TopicRadar";
import {
  BRAND_META,
  type BrandId,
  type CommandOSState,
  type ContentFormat,
  type ContentIdea,
  type CreatorWatch,
  type DailyTask,
  type EngagementTarget,
  type RolloverMode,
} from "@/types/command-os";

type TabId = "mission" | "radar" | "studio" | "engage" | "accounts";

interface CommandOSAppProps {
  initialState: CommandOSState;
  initialEnvReadiness: Record<string, boolean>;
}

async function apiJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || `Request failed (${res.status})`);
  }
  return (await res.json()) as T;
}

export function CommandOSApp({
  initialState,
  initialEnvReadiness,
}: CommandOSAppProps) {
  const [state, setState] = useState<CommandOSState>(initialState);
  const [activeTab, setActiveTab] = useState<TabId>("mission");
  const [brandFilter, setBrandFilter] = useState<BrandId | "all">("all");
  const [focusedTask, setFocusedTask] = useState<DailyTask | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function mutate(
    url: string,
    method: "POST" | "PATCH" | "DELETE",
    body?: unknown
  ): Promise<{ state: CommandOSState; createdIdea?: ContentIdea } | null> {
    try {
      const res = await apiJson<{ state: CommandOSState; createdIdea?: ContentIdea }>(url, {
        method,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
      setState(res.state);
      setErrorMsg(null);
      return res;
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Action failed");
      return null;
    }
  }

  const remainingTasks = state.tasks.filter((t) => !t.completed).length;
  const inboxRadarCount = state.radar.filter((r) => r.status === "inbox").length;
  const ideaCount = state.content.filter((c) => c.status !== "shipped").length;
  const remainingOutreach = state.outreachQuotas.filter(
    (q) => q.doneCount < q.targetCount
  ).length;

  const tabs: { id: TabId; label: string; badge?: number; icon: React.ReactNode }[] = [
    {
      id: "mission",
      label: "Dashboard",
      badge: remainingTasks,
      icon: <LayoutGrid className="h-4 w-4" />,
    },
    {
      id: "radar",
      label: "Radar",
      badge: inboxRadarCount,
      icon: <Radar className="h-4 w-4" />,
    },
    {
      id: "studio",
      label: "Studio",
      badge: ideaCount,
      icon: <Layers className="h-4 w-4" />,
    },
    {
      id: "engage",
      label: "Outreach",
      badge: remainingOutreach,
      icon: <Send className="h-4 w-4" />,
    },
    {
      id: "accounts",
      label: "Setup",
      icon: <Settings2 className="h-4 w-4" />,
    },
  ];

  async function handleQuickCapture(
    mode: "radar" | "idea" | "task",
    brand: BrandId,
    text: string
  ) {
    if (mode === "radar") {
      await mutate("/api/radar", "POST", {
        brand,
        title: text,
        source: "Quick Capture",
        angleNote: text,
      });
      return;
    }
    if (mode === "idea") {
      await mutate("/api/content", "POST", {
        brand,
        format: "carousel",
        title: text,
        angle: text,
      });
      return;
    }
    await mutate("/api/tasks", "POST", {
      title: text,
      brand,
      account:
        brand === "synthex"
          ? "synthex-x-fresh"
          : brand === "codesstellar"
            ? "codesstellar-linkedin-10k"
            : "pratapai-hub",
      block: "radar-create",
      durationMin: 15,
      isNonNegotiable: false,
    });
  }

  return (
    <div className="min-h-screen flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-3 focus:py-2 focus:bg-[var(--ink)] focus:text-white focus:rounded-lg focus:text-xs focus:font-semibold"
      >
        Skip to main content
      </a>

      {/* Clean Life-OS Header */}
      <header className="max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6 pb-3 no-print">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-[#38BDF8] via-[#FACC15] to-[#FB923C] border border-[var(--ink)]/20 flex items-center justify-center shadow-sm shrink-0">
              <Zap className="h-5 w-5 text-[var(--ink)] fill-[#FDE047]" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--ink)] leading-none">
                Growth OS
              </h1>
              <p className="text-xs text-[var(--ink-muted)] mt-1.5 flex items-center gap-1.5">
                <span>Pratap AI</span>
                <span>/</span>
                <span>Synthex & Codesstellar</span>
                <span>•</span>
                <span className="tabular-nums">{state.settings.activeDate}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Brand filter">
            <button
              type="button"
              onClick={() => setBrandFilter("all")}
              className={`h-8 px-3 rounded-full text-xs font-semibold border transition ${
                brandFilter === "all"
                  ? "bg-[var(--ink)] text-white border-[var(--ink)]"
                  : "bg-white text-[var(--ink-secondary)] border-[var(--rule)] hover:border-[var(--ink)]"
              }`}
            >
              All
            </button>
            {(["synthex", "codesstellar", "pratapai"] as const).map((bId) => {
              const meta = BRAND_META[bId];
              const active = brandFilter === bId;
              return (
                <button
                  key={bId}
                  type="button"
                  onClick={() => setBrandFilter(bId)}
                  style={
                    active
                      ? { backgroundColor: meta.accentHex, borderColor: meta.accentHex, color: "#fff" }
                      : undefined
                  }
                  className={`h-8 px-3 rounded-full text-xs font-semibold border inline-flex items-center gap-1.5 transition ${
                    active
                      ? ""
                      : "bg-white text-[var(--ink-secondary)] border-[var(--rule)] hover:border-[var(--ink)]"
                  }`}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: active ? "#fff" : meta.accentHex }}
                  />
                  {meta.shortName}
                </button>
              );
            })}
          </div>
        </div>

        <nav aria-label="Workspace modules" className="mt-4 flex flex-wrap items-center gap-1.5">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`h-9 px-3.5 inline-flex items-center gap-2 rounded-full text-xs font-semibold border transition active:scale-[0.98] ${
                  active
                    ? "bg-[var(--ink)] text-white border-[var(--ink)] shadow-xs"
                    : "bg-white text-[var(--ink-secondary)] border-[var(--rule)] hover:border-[var(--rule-strong)] hover:text-[var(--ink)]"
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {typeof tab.badge === "number" && (
                  <span
                    className={`text-[11px] px-1.5 rounded-full tabular-nums ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-[var(--paper)] text-[var(--ink-secondary)]"
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </header>

      <main id="main-content" className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-4 space-y-6">
        {errorMsg && (
          <div
            role="alert"
            className="p-3 bg-[#FFF1F2] border border-[#F43F5E]/30 text-xs font-medium text-[#BE123C] rounded-2xl"
          >
            {errorMsg}
          </div>
        )}

        <div className="no-print">
          <ExecutionTimerBar
            key={focusedTask?.id ?? "default-timer"}
            tasks={state.tasks}
            settings={state.settings}
            focusedTask={focusedTask}
            onClearFocusedTask={() => setFocusedTask(null)}
          />
        </div>

        {activeTab === "mission" && (
          <MissionBoard
            tasks={state.tasks}
            carryOverTasks={state.carryOverTasks}
            habits={state.habits}
            content={state.content}
            engagement={state.engagement}
            outreachQuotas={state.outreachQuotas}
            creators={state.creators}
            streakDays={state.settings.streakDays}
            rolloverMode={state.settings.rolloverMode}
            brandFilter={brandFilter}
            onToggleTask={async (task: DailyTask) => {
              await mutate(`/api/tasks/${task.id}`, "PATCH", {
                completed: !task.completed,
              });
            }}
            onDeleteTask={async (id: string) => {
              await mutate(`/api/tasks/${id}`, "DELETE");
            }}
            onAddTask={async (input) => {
              await mutate("/api/tasks", "POST", input);
            }}
            onResetDay={async () => {
              await mutate("/api/tasks", "POST", { action: "reset-day" });
            }}
            onHandleCarryOver={async (id, action) => {
              await mutate(
                `/api/tasks/${id}`,
                "PATCH",
                action === "promote"
                  ? { promoteCarryOver: true }
                  : { dismissCarryOver: true }
              );
            }}
            onToggleHabit={async (habitId, dayIndex) => {
              await mutate("/api/habits", "PATCH", { habitId, dayIndex });
            }}
            onQuickCapture={handleQuickCapture}
            onFocusTask={(task) => setFocusedTask(task)}
            onNavigateTab={(tab) => setActiveTab(tab)}
          />
        )}

        {activeTab === "radar" && (
          <TopicRadar
            items={state.radar}
            creators={state.creators}
            brandFilter={brandFilter}
            onAddRadar={async (input) => {
              await mutate("/api/radar", "POST", input);
            }}
            onPromoteToIdea={async (id: string, format: ContentFormat) => {
              const res = await mutate(`/api/radar/${id}`, "PATCH", {
                promoteToFormat: format,
              });
              if (res?.createdIdea) {
                setActiveTab("studio");
              }
            }}
            onAddCreator={async (input) => {
              await mutate("/api/creators", "POST", input);
            }}
            onUpdateCreator={async (id, patch) => {
              await mutate("/api/creators", "PATCH", { id, ...patch });
            }}
            onDeleteCreator={async (id) => {
              await mutate(`/api/creators?id=${encodeURIComponent(id)}`, "DELETE");
            }}
            onCreateIdeaFromCreator={async (creator: CreatorWatch) => {
              await mutate("/api/content", "POST", {
                brand: creator.brand,
                format: creator.platform === "x" ? "thread" : "carousel",
                title: creator.contentIdea || `Inspired by ${creator.name}`,
                angle: `From ${creator.handle}: ${creator.talkingAbout}`,
              });
              setActiveTab("studio");
            }}
          />
        )}

        {activeTab === "studio" && (
          <ContentStudio
            ideas={state.content}
            brandFilter={brandFilter}
            onCreateIdea={async (input) => {
              await mutate("/api/content", "POST", input);
            }}
            onUpdateIdea={async (id, patch) => {
              await mutate(`/api/content/${id}`, "PATCH", patch);
            }}
            onDeleteIdea={async (id) => {
              await mutate(`/api/content/${id}`, "DELETE");
            }}
          />
        )}

        {activeTab === "engage" && (
          <EngageAndLeads
            outreachQuotas={state.outreachQuotas}
            engagement={state.engagement}
            brandFilter={brandFilter}
            onIncrementQuota={async (id, delta) => {
              await mutate("/api/outreach", "PATCH", { id, delta });
            }}
            onAddQuota={async (input) => {
              await mutate("/api/outreach", "POST", input);
            }}
            onDeleteQuota={async (id) => {
              await mutate(`/api/outreach?id=${encodeURIComponent(id)}`, "DELETE");
            }}
            onToggleEngage={async (target: EngagementTarget) => {
              await mutate(`/api/engage/${target.id}`, "PATCH", {
                commentedToday: !target.commentedToday,
              });
            }}
            onAddEngage={async (input) => {
              await mutate("/api/engage", "POST", input);
            }}
            onDeleteEngage={async (id) => {
              await mutate(`/api/engage/${id}`, "DELETE");
            }}
          />
        )}

        {activeTab === "accounts" && (
          <AccountsAndSettings
            settings={state.settings}
            playbooks={state.brandPlaybooks}
            connectors={state.connectors}
            envReadiness={initialEnvReadiness}
            onUpdateSettings={async (patch: {
              dailyBudgetMinutes?: number;
              rolloverMode?: RolloverMode;
            }) => {
              await mutate("/api/settings", "PATCH", patch);
            }}
            onUpdatePlaybook={async (brand, patch) => {
              await mutate("/api/playbooks", "PATCH", { brand, ...patch });
            }}
          />
        )}
      </main>
    </div>
  );
}
