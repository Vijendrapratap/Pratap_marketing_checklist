import { errorJson, readJsonBody, requireStoreUser, okStateJson } from "@/lib/api-helpers";
import { mutateStore } from "@/lib/store";

interface ToggleHabitBody {
  habitId?: string;
  dayIndex?: number;
}

export async function PATCH(request: Request) {

  const access = await requireStoreUser(request, true);
  if ("response" in access) return access.response;
  const body = await readJsonBody<ToggleHabitBody>(request);
  if (!body || !body.habitId || typeof body.dayIndex !== "number") {
    return errorJson("habitId and dayIndex are required");
  }
  const idx = body.dayIndex;
  if (idx < 0 || idx > 6) {
    return errorJson("dayIndex must be 0..6");
  }

  const { state, result } = await mutateStore(access.user.id, (draft) => {
    const habit = draft.habits.find((h) => h.id === body.habitId);
    if (!habit) return null;
    habit.days[idx] = !habit.days[idx];
    return habit;
  });

  if (!result) {
    return errorJson("Habit not found", 404);
  }
  return okStateJson({ state, habit: result });
}
