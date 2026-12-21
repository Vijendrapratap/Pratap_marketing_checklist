import { channels, type DailyTask, type CommandOSState } from "@/types/command-os";
import { makeId } from "./api-helpers";

export type TaskInput = Partial<DailyTask> & { repeat?: boolean };

export function updateDefinition(state: CommandOSState, task: DailyTask, input: TaskInput) {
  if (input.brand && Object.hasOwn(state.brands, input.brand)) task.brand = input.brand;
  if (input.title?.trim()) task.title = input.title.trim();
  if (input.block) task.block = input.block;
  if (input.channel && channels.includes(input.channel)) task.channel = input.channel;
  if (typeof input.isNonNegotiable === "boolean") task.isNonNegotiable = input.isNonNegotiable;
  if (typeof input.durationMin === "number") {
    task.durationMin = Math.min(180, Math.max(1, Math.round(input.durationMin)));
  }
  if (Array.isArray(input.steps)) {
    const done = new Map<string, number>();
    for (const index of task.checked ?? []) {
      const label = task.steps?.[index];
      if (label) done.set(label, (done.get(label) ?? 0) + 1);
    }
    task.steps = input.steps.filter(s => typeof s === "string").map(s => s.trim()).filter(Boolean);
    task.checked = task.steps.flatMap((label, i) => {
      const count = done.get(label) ?? 0;
      if (!count) return [];
      done.set(label, count - 1);
      return [i];
    });
    if (task.steps.length) complete(state, task, task.checked.length === task.steps.length);
  }
  if (input.repeat === false && task.routineId) {
    state.routines = state.routines.filter(r => r.id !== task.routineId);
    delete task.routineId;
  }
  if (input.repeat) task.routineId ??= makeId("routine");
  if (task.routineId) {
    const template: DailyTask = {
      ...task, id: task.routineId, routineId: undefined, scheduledDate: "",
      checked: [], completed: false, completedAt: undefined, notes: undefined,
    };
    const i = state.routines.findIndex(r => r.id === template.id);
    if (i < 0) state.routines.push(template);
    else state.routines[i] = template;
  }
}

export function complete(state: CommandOSState, task: DailyTask, value: boolean) {
  if (task.completed === value) return;
  task.completed = value;
  task.completedAt = value ? new Date().toISOString() : undefined;
  state.settings.totalCompletedTasks = Math.max(0, state.settings.totalCompletedTasks + (value ? 1 : -1));
}
