import { errorJson, makeId, okJson, readJsonBody } from "@/lib/api-helpers";
import { createDailyRoutineTasks } from "@/lib/seed-data";
import { getTodayDateKey, mutateStore, sanitizeStateForClient } from "@/lib/store";
import type { AccountId, BrandId, DailyTask, ExecutionBlockId } from "@/types/command-os";

interface CreateTaskBody {
  action?: "reset-day";
  title?: string;
  brand?: BrandId;
  account?: AccountId;
  block?: ExecutionBlockId;
  durationMin?: number;
  isNonNegotiable?: boolean;
  productTag?: string;
  notes?: string;
}

export async function POST(request: Request) {
  const body = await readJsonBody<CreateTaskBody>(request);
  if (!body) {
    return errorJson("Invalid JSON body");
  }

  if (body.action === "reset-day") {
    const todayKey = getTodayDateKey();
    const { state } = await mutateStore((draft) => {
      draft.tasks = createDailyRoutineTasks(todayKey);
      draft.settings.activeDate = todayKey;
    });
    return okJson({ state: sanitizeStateForClient(state) });
  }

  const title = body.title?.trim();
  if (!title) {
    return errorJson("Task title is required");
  }

  const todayKey = getTodayDateKey();
  const { state, result } = await mutateStore((draft) => {
    const task: DailyTask = {
      id: makeId("task"),
      title,
      brand: body.brand ?? "synthex",
      account: body.account ?? "synthex-x-fresh",
      block: body.block ?? "radar-create",
      durationMin: Math.max(5, Math.min(90, Number(body.durationMin) || 15)),
      isNonNegotiable: Boolean(body.isNonNegotiable),
      completed: false,
      scheduledDate: todayKey,
      productTag: body.productTag?.trim() || undefined,
      notes: body.notes?.trim() || undefined,
    };
    draft.tasks.push(task);
    return task;
  });

  return okJson({ state: sanitizeStateForClient(state), task: result }, 201);
}
