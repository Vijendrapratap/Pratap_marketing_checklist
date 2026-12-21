import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import { after, before, beforeEach, test } from "node:test";
import next from "next";

// Force the production server's disposable in-memory PGlite backend, even with .env files.
process.env.DATABASE_URL = "";
process.env.CURSOR_APP_ID = "";
process.env.NODE_ENV = "production";
delete process.env.SESSION_SECRET;
const app = next({ dev: false });
const server = createServer(app.getRequestHandler());
let seed;
let cookie = "";
let userId = "";

function origin() {
  return `http://127.0.0.1:${server.address().port}`;
}

function cookieFrom(res) {
  const parts = typeof res.headers.getSetCookie === "function" ? res.headers.getSetCookie() : [];
  const match = parts.map((part) => part.split(";")[0]).find((part) => part.startsWith("growth_os_session="));
  return match ?? "";
}

async function api(path, method = "GET", body, expected = 200) {
  const headers = {
    "Content-Type": "application/json",
    "Sec-Fetch-Site": "same-origin",
    Origin: origin(),
  };
  if (cookie) headers.Cookie = cookie;
  const res = await fetch(`${origin()}/api/${path}`, {
    method, headers, body: body === undefined ? undefined : JSON.stringify(body),
  });
  assert.equal(res.status, expected, `${method} ${path} returned ${res.status}`);
  return res.json();
}

async function fixture(state) {
  const db = await globalThis.dbLocal;
  await db.query(
    "update command_os_workspaces set document = $1::jsonb where user_id = $2",
    [JSON.stringify(state), userId],
  );
}

before(async () => {
  await app.prepare();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");

  const signedOut = await fetch(`${origin()}/api/state`);
  assert.equal(signedOut.status, 401);
  const signedOutBody = await signedOut.json();
  assert.equal(signedOutBody.state, undefined);

  const signup = await fetch(`${origin()}/api/auth/signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Sec-Fetch-Site": "same-origin",
      Origin: origin(),
    },
    body: JSON.stringify({ email: "owner@example.com", password: "password1" }),
  });
  assert.equal(signup.status, 200);
  cookie = cookieFrom(signup);
  assert.ok(cookie.startsWith("growth_os_session="));
  const setCookie = (signup.headers.getSetCookie?.() ?? []).join("\n");
  assert.match(setCookie, /HttpOnly/i);
  assert.doesNotMatch(setCookie, /(?:^|;\s*)Secure(?:;|$)/i);
  const db = await globalThis.dbLocal;
  const users = await db.query("select id from users where email = $1", ["owner@example.com"]);
  userId = users.rows[0].id;

  seed = (await api("state")).state;
  assert.equal(seed.tasks.length, 15);
  assert.equal(seed.tasks.reduce((sum, task) => sum + task.durationMin, 0), 90);
});
beforeEach(() => fixture(seed));
after(async () => {
  server.close();
  await app.close();
  await (await globalThis.dbLocal)?.close();
});

test("migrating a same-day checklist retains notes, custom tasks and private keys", async () => {
  const old = structuredClone(seed);
  for (const key of ["brands", "history", "routines", "prospects"]) delete old[key];
  const id = 'task-' + old.settings.activeDate;
  old.tasks = [
    { ...old.tasks[0], id: id + "-1", notes: "Keep this" },
    { ...old.tasks[1], id: id + "-2" },
    { ...old.tasks[2], id: "custom" },
  ];
  old.apiConfig.llmApiKey = "example-private-value";
  await fixture(old);
  const { state } = await api("state");
  assert.equal(state.tasks.length, seed.tasks.length + 2);
  assert.equal(state.tasks.find(t => t.id === id + "-1").notes, "Keep this");
  assert.ok(state.tasks.some(t => t.id === "custom"));
  assert.equal(state.apiConfig.llmApiKey, "exam••••alue");
  const result = await api("tasks/custom", "PATCH", { completed: true });
  assert.ok(!JSON.stringify(result).includes(old.apiConfig.llmApiKey));
  const db = await globalThis.dbLocal;
  const { rows } = await db.query("select document from command_os_workspaces where user_id = $1", [userId]);
  assert.equal(rows[0].document.apiConfig.llmApiKey, old.apiConfig.llmApiKey);
});

test("rollover archives progress, starts clean routines and carries only one-offs", async () => {
  const old = structuredClone(seed);
  const date = "2020-01-01";
  old.settings.activeDate = date;
  old.settings.rolloverMode = "carry-over-drawer";
  old.tasks[0].checked = [0];
  old.tasks[0].notes = "Yesterday";
  old.tasks.push({ ...old.tasks[0], routineId: undefined, id: "one-off" });
  old.habits[0].days.fill(true);
  old.outreachQuotas[0].doneCount = 4;
  await fixture(old);
  const { state } = await api("state");
  assert.equal(state.history[date][0].notes, "Yesterday");
  assert.deepEqual(state.tasks[0].checked, []);
  assert.equal(state.tasks[0].notes, undefined);
  assert.deepEqual(state.carryOverTasks.map(t => t.id), ["one-off"]);
  assert.ok(!state.habits[0].days.some(Boolean));
  assert.equal(state.outreachQuotas[0].doneCount, 0);
  await api("tasks/one-off", "PATCH", { promoteCarryOver: true });
  const saved = (await api("state")).state;
  assert.equal(saved.tasks.at(-1).scheduledDate, saved.settings.activeDate);
  assert.equal(saved.carryOverTasks.length, 0);
});

test("step edits keep progress and concurrent updates complete a task once", async () => {
  const { task } = await api("tasks", "POST", {
    title: "Follow up", steps: ["Send", "Send", "Log"], repeat: true,
  }, 201);
  const path = "tasks/" + task.id;
  await api(path, "PATCH", { step: 0, done: true });
  const edited = await api(path, "PATCH", { title: "Review", steps: task.steps });
  assert.deepEqual(edited.task.checked, [0]);
  await Promise.all([1, 2].map(step => api(path, "PATCH", { step, done: true })));
  const { state } = await api("state");
  assert.equal(state.tasks.at(-1).completed, true);
  assert.equal(state.settings.totalCompletedTasks, 1);
  assert.deepEqual(state.routines.at(-1).checked, []);
  assert.equal(state.routines.at(-1).title, "Review");
  const removed = await api(path, "DELETE");
  assert.ok(!removed.state.routines.some(t => t.id === task.routineId));
});

test("brand pause and resume preserve progress and prevent invalid outreach", async () => {
  const { brandId: id, state } = await api("brands", "POST", { name: "Example", guides: ["x", "x"] });
  assert.equal(state.tasks.filter(t => t.brand === id).length, 1);
  await api("tasks/" + state.tasks.at(-1).id, "PATCH", { step: 1, done: true });
  await api("brands", "POST", { id, name: "Example", paused: true });
  for (const brand of ["", id, "missing"]) {
    await api("outreach", "POST", { brand, title: "Test" }, 400);
    await api("engage", "POST", { brand, handleOrName: "Test" }, 400);
  }
  const resumed = await api("brands", "POST", { id, name: "Updated", paused: false, audience: "Founders" });
  assert.equal(resumed.state.tasks.filter(t => t.brand === id).length, 1);
  assert.deepEqual(resumed.state.tasks.at(-1).checked, [1]);
  assert.equal(resumed.state.brandPlaybooks.at(-1).targetAudience, "Founders");
});

test("leads get a follow-up, reject invalid dates and lose reminders when won", async () => {
  const input = { brand: "synthex", name: "Test lead", stage: "New", checked: [0, 0, 12] };
  await api("prospects", "POST", { ...input, followUp: "2026-02-30" }, 400);
  const { state } = await api("prospects", "POST", input);
  const lead = state.prospects[0];
  assert.deepEqual(lead.checked, [0]);
  assert.equal(lead.followUp, state.settings.activeDate);
  await api("prospects", "POST", { ...lead, stage: "Won", notes: "Signed" });
  const saved = (await api("state")).state.prospects;
  assert.equal(saved.length, 1);
  assert.equal(saved[0].notes, "Signed");
  assert.equal(saved[0].followUp, "");
});

test("brand suggestions respect the selected radar and retain other brands' ideas", async () => {
  const { state, mode } = await api("growth-agent", "POST", { focusBrand: "pratapai" });
  assert.equal(mode, "built-in-strategy");
  const idea = state.growthSuggestions.find(g => g.brand === "pratapai");
  const trend = seed.radar.find(t => t.brand === "pratapai");
  assert.ok(idea.title.includes(trend.title.slice(0, 52)));
  assert.ok(state.growthSuggestions.some(g => g.brand === "synthex"));
  const accepted = await api("growth-agent", "POST", { action: "accept", suggestionId: idea.id });
  assert.equal(accepted.state.content[0].title, idea.title);
});

test("a second account starts from seed data and cannot read the first workspace", async () => {
  await api("tasks", "POST", { title: "Private task" }, 201);
  const other = await fetch(`${origin()}/api/auth/signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Sec-Fetch-Site": "same-origin",
      Origin: origin(),
    },
    body: JSON.stringify({ email: "other@example.com", password: "password1" }),
  });
  assert.equal(other.status, 200);
  const otherCookie = cookieFrom(other);
  const res = await fetch(`${origin()}/api/state`, { headers: { Cookie: otherCookie } });
  assert.equal(res.status, 200);
  const { state } = await res.json();
  assert.equal(state.tasks.length, 15);
  assert.ok(!state.tasks.some(task => task.title === "Private task"));
});
