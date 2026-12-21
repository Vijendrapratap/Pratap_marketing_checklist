import { errorJson, makeId, readJsonBody, requireStoreUser, okStateJson } from "@/lib/api-helpers";
import { dailyTasks } from "@/lib/routines";
import { mutateStore } from "@/lib/store";
import { updateDefinition, type TaskInput } from "@/lib/tasks";
import type { DailyTask } from "@/types/command-os";

export async function POST(request: Request) {

  const access = await requireStoreUser(request, true);
  if ("response" in access) return access.response;
  const body = await readJsonBody<TaskInput & { action?: string }>(request);
  if (!body) return errorJson("Invalid task");
  if (body.action === "reset-day") {
    const { state } = await mutateStore(access.user.id, draft => {
      draft.tasks = dailyTasks(draft.routines.filter(r=>!draft.brands[r.brand].paused), draft.settings.activeDate);
    });
    return okStateJson({ state });
  }
  const title = typeof body.title === "string" && body.title.trim();
  if (!title) return errorJson("Task title is required");
  const { state, result } = await mutateStore(access.user.id, draft => {
    const brand = body.brand ?? "synthex";
    if (typeof brand !== "string" || !Object.hasOwn(draft.brands, brand) || draft.brands[brand].paused) return null;
    const task: DailyTask = {
      id: makeId("task"), title, brand, account: body.account ?? "brand-account",
      block: "radar-create", durationMin: 15, isNonNegotiable: false, completed: false,
      scheduledDate: draft.settings.activeDate, productTag: body.productTag, notes: body.notes,
    };
    updateDefinition(draft, task, body);
    draft.tasks.push(task);
    return task;
  });
  return result ? okStateJson({ state, task: result }, 201) : errorJson("Choose an active brand");
}
