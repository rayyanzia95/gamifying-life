// The pure Health writers (js/log-health.js): events in, new events out, no DOM, no mutation.
// Run: node tests/log-health.test.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const load = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
// Arrays made inside the vm have a different prototype, so compare them as plain JSON.
const same = (a, b) => assert.deepStrictEqual(JSON.parse(JSON.stringify(a)), b);
const ok = (name, fn) => { fn(); console.log("ok -", name); };

const TODAY = "2026-12-09", YESTERDAY = "2026-12-08"; // 2026-12-09 is a Wednesday, so the week starts 12-06
const ctx = { console, localStorage: { getItem: () => null, setItem() {} } };
vm.createContext(ctx);
const files = ["config.js", "config-academics.js", "prayer-times.js", "scoring.js", "score-chores.js", "score-health.js",
  "score-academics.js", "score-money.js", "score-personal.js", "score-people.js", "score-levels.js",
  "storage.js", "log-health.js"];
vm.runInContext(files.map(f => load("js/" + f)).join("\n") +
  `\nfunction todayString() { return "${TODAY}"; }` +
  "\nthis.api = { logSaveSleep, logClearSleep, logSaveDiet, logAddSession, logRemoveSession, logStepWater };", ctx);
const A = ctx.api;

ok("sleep merge keeps other fields", () => {
  const events = [{ date: TODAY, activity: "sleep", bed: "22:40", fajrGap: 20 }, { date: YESTERDAY, activity: "sleep", bed: "23:00" }];
  const next = A.logSaveSleep(events, TODAY, { wake: "07:10" });
  same(next.find(e => e.date === TODAY), { date: TODAY, activity: "sleep", bed: "22:40", fajrGap: 20, wake: "07:10" });
  assert.strictEqual(next.length, 2);
  assert.strictEqual(next.find(e => e.date === YESTERDAY).bed, "23:00");
});

ok("sleep on a new night starts a fresh event", () => {
  same(A.logSaveSleep([], TODAY, { bed: "22:00" }), [{ date: TODAY, activity: "sleep", bed: "22:00" }]);
});

ok("clear removes the night", () => {
  const events = [{ date: TODAY, activity: "sleep", bed: "22:40" }, { date: YESTERDAY, activity: "sleep", bed: "23:00" }];
  same(A.logClearSleep(events, TODAY), [{ date: YESTERDAY, activity: "sleep", bed: "23:00" }]);
  assert.strictEqual(A.logClearSleep(events, "2026-01-01"), events);
});

ok("diet new day gets backfill fields only for past dates", () => {
  same(A.logSaveDiet([], TODAY, { lunch: "okay" }), [{ date: TODAY, activity: "diet", lunch: "okay" }]);
  same(A.logSaveDiet([], YESTERDAY, { lunch: "okay" }), [{ date: YESTERDAY, activity: "diet", backfilled: true, lunch: "okay" }]);
});

ok("diet merge keeps other fields and does not add backfill to an existing day", () => {
  const events = [{ date: YESTERDAY, activity: "diet", lunch: "okay" }];
  same(A.logSaveDiet(events, YESTERDAY, { creatine: true }), [{ date: YESTERDAY, activity: "diet", lunch: "okay", creatine: true }]);
});

ok("water steps up and never goes below 0", () => {
  let events = A.logStepWater([], TODAY, 1);
  assert.strictEqual(events[0].water, 1);
  events = A.logStepWater(events, TODAY, -1);
  assert.strictEqual(events[0].water, 0);
  assert.strictEqual(A.logStepWater(events, TODAY, -1), events);
  const empty = [];
  assert.strictEqual(A.logStepWater(empty, TODAY, -1), empty);
});

ok("add session then remove takes back the latest this week", () => {
  let events = A.logAddSession([], YESTERDAY);
  events = A.logAddSession(events, TODAY);
  same(events.map(e => e.date), [YESTERDAY, TODAY]);
  same(A.logRemoveSession(events, TODAY).map(e => e.date), [YESTERDAY]);
});

ok("remove session with none this week returns same array", () => {
  const old = [{ date: "2026-12-01", activity: "exercise" }];
  assert.strictEqual(A.logRemoveSession(old, TODAY), old);
  const none = [];
  assert.strictEqual(A.logRemoveSession(none, TODAY), none);
});

ok("no mutation", () => {
  const events = [{ date: TODAY, activity: "sleep", bed: "22:40" }, { date: TODAY, activity: "diet", water: 2 },
    { date: TODAY, activity: "exercise" }];
  const before = JSON.stringify(events);
  const same_ = () => assert.strictEqual(JSON.stringify(events), before);
  A.logSaveSleep(events, TODAY, { wake: "07:00" }); same_();
  A.logClearSleep(events, TODAY); same_();
  A.logSaveDiet(events, TODAY, { lunch: "okay" }); same_();
  A.logStepWater(events, TODAY, 1); same_();
  A.logAddSession(events, TODAY); same_();
  A.logRemoveSession(events, TODAY); same_();
});
