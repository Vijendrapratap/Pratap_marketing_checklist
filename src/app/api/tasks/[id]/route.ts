import { errorJson, okJson, readJsonBody } from "@/lib/api-helpers";
import { getTodayDateKey, mutateStore, sanitizeStateForClient } from "@/lib/store";
import type { BrandId, ExecutionBlockId } from "@/types/command-os";

interface PatchTaskBody {
  completed?: boolean;
  isNonNegotiable?: boolean;
  title?: string;
  durationMin?: number;
  brand?: BrandId;
  block?: ExecutionBlockId;
  promoteCarryOver?: boolean;
  dismissCarryOver?: boolean;
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await readJsonBody<PatchTaskBody>(request);
  if (!body) {
    return errorJson("Invalid JSON body");
  }

  const { state, result } = await mutateStore((draft) => {
    if (body.promoteCarryOver) {
      const idx = draft.carryOverTasks.findIndex((t) => t.id === id);
      if (idx === -1) return null;
      const [item] = draft.carryOverTasks.splice(idx, 1);
      const promoted = {
        ...item,
        scheduledDate: getTodayDateKey(),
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

    if (typeof body.completed === "boolean") {
      if (body.completed && !task.completed) {
        draft.settings.totalCompletedTasks += 1;
        task.completedAt = new Date().toISOString();
      } else if (!body.completed && task.completed) {
        draft.settings.totalCompletedTasks = Math.max(0, draft.settings.totalCompletedTasks - 1);
        task.completedAt = undefined;
      }
      task.completed = body.completed;
    }
    if (typeof body.isNonNegotiable === "boolean") {
      task.isNonNegotiable = body.isNonNegotiable;
    }
    if (typeof body.title === "string" && body.title.trim()) {
      task.title = body.title.trim();
    }
    if (typeof body.durationMin === "number") {
      task.durationMin = Math.max(5, Math.min(90, body.durationMin));
    }
    if (body.brand) {
      task.brand = body.brand;
    }
    if (body.block) {
      task.block = body.block;
    }
    return task;
  });

  if (!result) {
    return errorJson("Task not found", 404);
  }
  return okJson({ state: sanitizeStateForClient(state), task: result });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { state, result } = await mutateStore((draft) => {
    const before = draft.tasks.length;
    draft.tasks = draft.tasks.filter((t) => t.id !== id);
    return before !== draft.tasks.length;
  });

  if (!result) {
    return errorJson("Task not found", 404);
  }
  return okJson({ state: sanitizeStateForClient(state) });
}
