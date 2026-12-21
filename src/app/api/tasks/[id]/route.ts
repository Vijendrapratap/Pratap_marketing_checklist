import { errorJson, readJsonBody, requireStoreUser, okStateJson } from "@/lib/api-helpers";
import { mutateStore } from "@/lib/store";
import { complete, updateDefinition, type TaskInput } from "@/lib/tasks";

interface PatchTaskBody extends TaskInput {
  step?: number;
  done?: boolean;
  promoteCarryOver?: boolean;
  dismissCarryOver?: boolean;
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {

  const access = await requireStoreUser(request, true);
  if ("response" in access) return access.response;
  const { id } = await params;
  const body = await readJsonBody<PatchTaskBody>(request);
  if (!body) {
    return errorJson("Invalid JSON body");
  }
  if (body.title !== undefined && (typeof body.title !== "string" || !body.title.trim())) {
    return errorJson("Task title is required");
  }

  const { state, result } = await mutateStore(access.user.id, (draft) => {
    if (body.promoteCarryOver) {
      const idx = draft.carryOverTasks.findIndex((t) => t.id === id);
      if (idx === -1) return null;
      const [item] = draft.carryOverTasks.splice(idx, 1);
      const promoted = {
        ...item,
        scheduledDate: draft.settings.activeDate,
      };
      draft.tasks.push(promoted);
      return promoted;
    }

    if (body.dismissCarryOver) {
      const before = draft.carryOverTasks.length;
      draft.carryOverTasks = draft.carryOverTasks.filter((t) => t.id !== id);
      return before !== draft.carryOverTasks.length ? { dismissed: true } : null;
    }

    const task = draft.tasks.find((t) => t.id === id);
    if (!task) return null;
    if (body.brand !== undefined && (typeof body.brand !== "string" || !Object.hasOwn(draft.brands, body.brand) || draft.brands[body.brand].paused)) return null;

    if (body.step !== undefined) {
      const index = body.step;
      if (!Number.isInteger(index) || !task.steps?.[index]) return null;
      const checked = new Set(task.checked);
      if (body.done) checked.add(index);
      else checked.delete(index);
      task.checked = [...checked];
      complete(draft, task, checked.size === task.steps.length);
    } else if (typeof body.completed === "boolean") {
      task.checked = body.completed ? task.steps?.map((_, i) => i) : [];
      complete(draft, task, body.completed);
    } else if (typeof body.notes === "string") {
      task.notes = body.notes;
    } else {
      updateDefinition(draft, task, body);
    }
    return task;
  });

  if (!result) {
    return errorJson("Task not found", 404);
  }
  return okStateJson({ state, task: result });
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {

  const access = await requireStoreUser(request, true);
  if ("response" in access) return access.response;
  const { id } = await params;
  const { state, result } = await mutateStore(access.user.id, (draft) => {
    const routineId = draft.tasks.find(t => t.id === id)?.routineId;
    if (routineId) draft.routines = draft.routines.filter(r => r.id !== routineId);
    const before = draft.tasks.length;
    draft.tasks = draft.tasks.filter((t) => t.id !== id);
    return before !== draft.tasks.length;
  });

  if (!result) {
    return errorJson("Task not found", 404);
  }
  return okStateJson({ state });
}
