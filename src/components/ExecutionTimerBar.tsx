"use client";

import { useEffect, useState } from "react";
import { Pause, Play, Rocket, RotateCcw, Sun, Timer } from "lucide-react";
import { BRAND_META, type DailyTask, type WorkspaceSettings } from "@/types/command-os";

interface ExecutionTimerBarProps {
  tasks: DailyTask[];
  settings: WorkspaceSettings;
  focusedTask: DailyTask | null;
  onClearFocusedTask: () => void;
}

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function ExecutionTimerBar({
  tasks,
  settings,
  focusedTask,
  onClearFocusedTask,
}: ExecutionTimerBarProps) {
  const [secondsLeft, setSecondsLeft] = useState(() =>
    focusedTask ? focusedTask.durationMin * 60 : 25 * 60
  );
  const [isRunning, setIsRunning] = useState(() => Boolean(focusedTask));

  useEffect(() => {
    if (!isRunning) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isRunning]);

  const totalPlannedMin = tasks.reduce((sum, t) => sum + t.durationMin, 0);
  const completedMin = tasks
    .filter((t) => t.completed)
    .reduce((sum, t) => sum + t.durationMin, 0);

  const completionPct =
    tasks.length > 0
      ? Math.round((tasks.filter((t) => t.completed).length / tasks.length) * 100)
      : 0;

  return (
    <section
      aria-label="Daily Focus, Time Budget, and Progress"
      className="grid grid-cols-1 gap-3 sm:grid-cols-3"
    >
      {/* Card 1: Focus Timer (Warm Sun Wash) */}
      <div className="widget-card widget-wash-sun px-4 py-3.5 sm:px-5 sm:py-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)] mb-0.5">
            <Sun className="h-3.5 w-3.5 text-[#F59E0B]" />
            <span className="truncate">
              {focusedTask
                ? focusedTask.productTag || BRAND_META[focusedTask.brand].shortName
                : "Focus Clock"}
            </span>
          </div>
          <div className="font-display text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-[var(--ink)]">
            {formatClock(secondsLeft)}
          </div>
          {focusedTask && (
            <button
              type="button"
              onClick={onClearFocusedTask}
              className="mt-0.5 text-[11px] text-[var(--ink-muted)] hover:text-[var(--ink)] truncate max-w-[160px] block"
            >
              × {focusedTask.title}
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsRunning((r) => !r)}
            aria-label={isRunning ? "Pause timer" : "Start timer"}
            className="h-10 px-3.5 rounded-full bg-[var(--ink)] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-90 active:scale-[0.97] transition"
          >
            {isRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isRunning ? "Pause" : "Start"}
          </button>
          <button
            type="button"
            aria-label="Reset focus timer"
            onClick={() => {
              setIsRunning(false);
              setSecondsLeft((focusedTask?.durationMin ?? 25) * 60);
            }}
            className="h-10 w-10 rounded-full border border-[var(--rule-strong)] bg-white/80 text-[var(--ink-secondary)] hover:text-[var(--ink)] inline-flex items-center justify-center active:scale-[0.97] transition"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Card 2: Daily Budget & Brand Mix (Sky Wash) */}
      <div className="widget-card widget-wash-sky px-5 py-4 flex items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)]">
            <Timer className="h-3.5 w-3.5 text-[#0EA5E9]" />
            <span>Daily Cap</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold tracking-tight tabular-nums text-[var(--ink)]">
              {completedMin}m
            </span>
            <span className="text-xs font-medium text-[var(--ink-muted)] tabular-nums">
              / {totalPlannedMin}m (Cap {settings.dailyBudgetMinutes}m)
            </span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1 text-[11px] font-semibold">
          <span className="px-2 py-0.5 rounded-full bg-[#FFF3EB] text-[#C2410C]">
            Synthex
          </span>
          <span className="px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#047857]">
            Codesstellar
          </span>
        </div>
      </div>

      {/* Card 3: Daily Progress (Mint Wash) */}
      <div className="widget-card widget-wash-mint px-5 py-4 flex flex-col justify-between gap-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[var(--ink)]">Today&apos;s Progress</span>
          <Rocket className="h-4 w-4 text-[#10B981]" />
        </div>

        <div className="h-3.5 w-full bg-[var(--paper-recessed)] rounded-full overflow-hidden">
          <div
            style={{ width: `${Math.max(completionPct, 6)}%` }}
            className="h-full rounded-full bg-gradient-to-r from-[#0EA5E9] to-[#10B981] transition-[width] duration-300"
          />
        </div>

        <div className="flex items-center justify-between text-xs tabular-nums">
          <span className="font-semibold text-[var(--ink)]">{completionPct}%</span>
          <span className="text-[var(--ink-muted)]">
            {tasks.filter((t) => t.completed).length} of {tasks.length} done
          </span>
        </div>
      </div>
    </section>
  );
}
