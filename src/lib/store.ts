import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { createDailyRoutineTasks, createSeedState } from "@/lib/seed-data";
import type { CommandOSState } from "@/types/command-os";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "command-os.json");

export function getTodayDateKey(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

function getYesterdayDateKey(todayKey: string): string {
  const date = new Date(`${todayKey}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

function reconcileCalendarDay(state: CommandOSState, todayKey: string): boolean {
  if (state.settings.activeDate === todayKey) {
    return false;
  }

  const previousDate = state.settings.activeDate;
  const completedAny = state.tasks.some((t) => t.completed);
  const nonNegotiablesDone = state.tasks
    .filter((t) => t.isNonNegotiable)
    .every((t) => t.completed);

  if (completedAny && nonNegotiablesDone) {
    const yesterdayKey = getYesterdayDateKey(todayKey);
    if (previousDate === yesterdayKey || state.settings.lastCompletedDate === yesterdayKey) {
      state.settings.streakDays = Math.max(1, state.settings.streakDays + 1);
    } else {
      state.settings.streakDays = 1;
    }
    state.settings.lastCompletedDate = previousDate;
  } else if (previousDate < getYesterdayDateKey(todayKey)) {
    state.settings.streakDays = 0;
  }

  const unfinished = state.tasks.filter((t) => !t.completed);
  if (state.settings.rolloverMode === "carry-over-drawer" && unfinished.length > 0) {
    const existingIds = new Set(state.carryOverTasks.map((t) => t.id));
    const newlyCarried = unfinished
      .filter((t) => !existingIds.has(t.id))
      .map((t) => ({ ...t, carriedOverFrom: previousDate }));
    state.carryOverTasks = [...newlyCarried, ...state.carryOverTasks].slice(0, 12);
  }

  state.tasks = createDailyRoutineTasks(todayKey);
  state.engagement = state.engagement.map((target) => ({
    ...target,
    commentedToday: false,
  }));
  state.outreachQuotas = state.outreachQuotas.map((q) => ({
    ...q,
    doneCount: 0,
  }));
  state.settings.activeDate = todayKey;

  return true;
}

function migrateLegacySchema(parsed: CommandOSState, todayKey: string): boolean {
  const seed = createSeedState(todayKey);
  let migrated = false;

  if (!parsed.habits) {
    parsed.habits = seed.habits;
    migrated = true;
  }
  if (!parsed.creators) {
    parsed.creators = seed.creators;
    migrated = true;
  }
  if (!parsed.outreachQuotas) {
    parsed.outreachQuotas = seed.outreachQuotas;
    migrated = true;
  }
  if (!parsed.brandPlaybooks) {
    parsed.brandPlaybooks = seed.brandPlaybooks;
    migrated = true;
  }
  if (!parsed.platforms) {
    parsed.platforms = seed.platforms;
    migrated = true;
  }
  if (!parsed.apiConfig) {
    parsed.apiConfig = seed.apiConfig;
    migrated = true;
  }
  if (!parsed.growthSuggestions) {
    parsed.growthSuggestions = seed.growthSuggestions;
    migrated = true;
  }
  if ("leads" in (parsed as unknown as Record<string, unknown>)) {
    delete (parsed as unknown as Record<string, unknown>).leads;
    migrated = true;
  }
  return migrated;
}

export async function readStore(): Promise<CommandOSState> {
  const todayKey = getTodayDateKey();
  try {
    const raw = await readFile(DATA_FILE, "utf-8");
    const parsed = JSON.parse(raw) as CommandOSState;
    const migrated = migrateLegacySchema(parsed, todayKey);
    const rolled = reconcileCalendarDay(parsed, todayKey);
    if (migrated || rolled) {
      await writeStore(parsed);
    }
    return parsed;
  } catch {
    const seeded = createSeedState(todayKey);
    await writeStore(seeded);
    return seeded;
  }
}

export async function writeStore(state: CommandOSState): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  const tempFile = path.join(DATA_DIR, `command-os.${process.pid}.tmp`);
  await writeFile(tempFile, JSON.stringify(state, null, 2), "utf-8");
  await rename(tempFile, DATA_FILE);
}

export async function mutateStore<T>(
  mutator: (state: CommandOSState) => T | Promise<T>
): Promise<{ state: CommandOSState; result: T }> {
  const state = await readStore();
  const result = await mutator(state);
  await writeStore(state);
  return { state, result };
}

function maskSecret(secret: string): string {
  if (!secret) return "";
  if (secret.length <= 8) return "••••••••";
  return `${secret.slice(0, 4)}••••${secret.slice(-4)}`;
}

export function sanitizeStateForClient(state: CommandOSState): CommandOSState {
  return {
    ...state,
    apiConfig: {
      ...state.apiConfig,
      llmApiKey: maskSecret(state.apiConfig.llmApiKey),
      scoutingApiKey: maskSecret(state.apiConfig.scoutingApiKey),
    },
  };
}
