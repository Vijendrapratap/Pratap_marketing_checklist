import { readFile } from "node:fs/promises";
import path from "node:path";
import { dailyTasks } from "./routines";
import { createSeedState } from "@/lib/seed-data";
import { sql } from "@/lib/db";
import type { CommandOSState } from "@/types/command-os";

const STATE_ID = "default";

interface StateRow {
  document: CommandOSState | string;
}

export function getTodayDateKey(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Dubai" }).format(now);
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
  state.history[previousDate] = state.tasks;
  const yesterday = getYesterdayDateKey(todayKey);
  const active = state.tasks.filter(t => !state.brands[t.brand].paused);
  const finished = active.length && active.every(t => t.completed);
  state.settings.streakDays = finished && previousDate === yesterday
    ? state.settings.streakDays + 1 : 0;
  if (finished) state.settings.lastCompletedDate = previousDate;

  const weekStart = new Date(todayKey);
  weekStart.setUTCDate(weekStart.getUTCDate() - (weekStart.getUTCDay() + 6) % 7);
  if (previousDate < weekStart.toISOString().slice(0, 10)) {
    state.habits.forEach(h => h.days.fill(false));
  }

  const unfinished = state.tasks.filter((t) => !t.completed && !t.routineId);
  if (state.settings.rolloverMode === "carry-over-drawer" && unfinished.length > 0) {
    const existingIds = new Set(state.carryOverTasks.map((t) => t.id));
    const newlyCarried = unfinished
      .filter((t) => !existingIds.has(t.id))
      .map((t) => ({ ...t, carriedOverFrom: previousDate }));
    state.carryOverTasks = [...newlyCarried, ...state.carryOverTasks].slice(0, 12);
  }

  state.tasks = dailyTasks(state.routines.filter(r => !state.brands[r.brand].paused), todayKey);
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
  if (!parsed.routines) {
    parsed.brands = seed.brands;
    parsed.brandPlaybooks.push(...seed.brandPlaybooks.filter(pb => !parsed.brandPlaybooks.some(p => p.brand === pb.brand)));
    parsed.platforms.push(...seed.platforms.filter(p => p.brand === "pratapai" && !parsed.platforms.some(old => old.brand === p.brand)));
    parsed.routines = seed.routines;
    parsed.history = {};
    parsed.prospects = [];
    if (parsed.settings.activeDate === todayKey) {
      const retained = parsed.tasks.filter(t =>
        !t.id.startsWith(`task-${todayKey}-`) || t.completed || t.notes);
      parsed.tasks = [...seed.tasks, ...retained];
    }
    migrated = true;
  }
  return migrated;
}

function parseDocument(document: CommandOSState | string): CommandOSState {
  if (typeof document === "string") {
    return JSON.parse(document) as CommandOSState;
  }
  return document;
}

async function loadDocument(): Promise<CommandOSState | null> {
  const rows = await sql<StateRow>(
    "select document from command_os_state where id = $1",
    [STATE_ID],
  );
  if (rows.length === 0) return null;
  return parseDocument(rows[0].document);
}

// Only bootstrap an empty local development database from the previous JSON store.
// Never copy a developer's checklist or provider keys to a hosted database.
async function readLegacyWorkspace(): Promise<CommandOSState | null> {
  if (process.env.NODE_ENV !== "development" || process.env.DATABASE_URL?.trim() || process.env.CURSOR_APP_ID?.trim()) {
    return null;
  }
  const dir = process.env.COMMAND_OS_DATA_DIR || "data";
  try {
    return parseDocument(await readFile(path.join(dir, "command-os.json"), "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

async function loadStore(): Promise<CommandOSState> {
  const todayKey = getTodayDateKey();
  const stored = await loadDocument();
  const state = stored ?? await readLegacyWorkspace() ?? createSeedState(todayKey);
  const migrated = migrateLegacySchema(state, todayKey);
  // JSONB does not preserve object key order. Keep the checklist in routine order.
  const order = [...new Set([...state.routines.map(r => r.brand), ...Object.keys(state.brands)])];
  state.brands = Object.fromEntries(order.map(id => [id, state.brands[id]]));
  const rolled = reconcileCalendarDay(state, todayKey);
  if (!stored || migrated || rolled) await writeStore(state);
  return state;
}

async function writeStore(state: CommandOSState): Promise<void> {
  await sql(
    `insert into command_os_state (id, document, updated_at)
     values ($1, $2::jsonb, now())
     on conflict (id) do update
       set document = excluded.document,
           updated_at = now()`,
    [STATE_ID, JSON.stringify(state)],
  );
}

// Serialize read-modify-write cycles across the local server's route handlers.
const local = globalThis as typeof globalThis & { storeQueue?: Promise<void> };
function serialize<T>(run: () => Promise<T>) {
  const next = (local.storeQueue ?? Promise.resolve()).then(run);
  local.storeQueue = next.then(() => {}, () => {});
  return next;
}

export function readStore() {
  return serialize(loadStore);
}

export async function mutateStore<T>(
  mutator: (state: CommandOSState) => T | Promise<T>
): Promise<{ state: CommandOSState; result: T }> {
  return serialize(async () => {
    const state = await loadStore();
    const result = await mutator(state);
    await writeStore(state);
    return { state: sanitizeStateForClient(state), result };
  });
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
