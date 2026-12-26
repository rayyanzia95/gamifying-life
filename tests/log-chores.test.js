// The pure Chores writers (js/log-chores.js): events in, new events out, no DOM, no mutation.
// Run: node tests/log-chores.test.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const load = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const same = (a, b) => assert.deepStrictEqual(JSON.parse(JSON.stringify(a)), b);
const ok = (name, fn) => { fn(); console.log("ok -", name); };

const TODAY = "2026-12-11";
const ctx = { console, localStorage: { getItem: () => null, setItem() {} } };
vm.createContext(ctx);
const files = ["config.js", "config-academics.js", "prayer-times.js", "scoring.js", "score-chores.js", "score-health.js",
  "score-academics.js", "score-money.js", "score-personal.js", "score-people.js", "score-levels.js",
  "storage.js", "log-chores.js"];
vm.runInContext(files.map(f => load("js/" + f)).join("\n") +
  `\nfunction todayString() { return "${TODAY}"; }` +
  "\nthis.api = { logAddChore, logRemoveChore, choresThisWeek, choreList, logSaveChore, logNewChore, logArchiveChore, logRestoreChore };", ctx);
const A = ctx.api;

const SUN = "2026-12-06", LAST_WEEK = "2026-12-04";
const tick = (chore, date) => ({ date, activity: "chore", chore });

ok("a chore tick has the shape the Chores page saves", () => {
  same(A.logAddChore([], TODAY, "dishes"), [tick("dishes", TODAY)]);
});

ok("removing takes back this week's latest tick of that chore only", () => {
  const events = [{ ...tick("dishes", SUN), id: "a" }, { ...tick("dishes", TODAY), id: "b" },
    { ...tick("room", TODAY), id: "c" }, { ...tick("dishes", LAST_WEEK), id: "d" }];
  same(A.logRemoveChore(events, TODAY, "dishes").map(e => e.id), ["a", "c", "d"]);
});

ok("removing with no tick this week returns the same array", () => {
  const events = [tick("dishes", LAST_WEEK)];
  assert.strictEqual(A.logRemoveChore(events, TODAY, "dishes"), events);
  const none = [];
  assert.strictEqual(A.logRemoveChore(none, TODAY, "dishes"), none);
});

ok("writers do not mutate their input", () => {
  const events = [tick("dishes", TODAY)];
  const before = JSON.stringify(events);
  A.logAddChore(events, TODAY, "room"); A.logRemoveChore(events, TODAY, "dishes"); A.choresThisWeek(events, TODAY);
  assert.strictEqual(JSON.stringify(events), before);
});

ok("choresThisWeek puts the chore due today first, then the rest in list order", () => {
  const rows = A.choresThisWeek([], TODAY);
  assert.strictEqual(rows[0].chore.id, "laundry");
  assert.strictEqual(rows[0].dueToday, true);
  assert.strictEqual(rows.filter(r => r.dueToday).length, 1);
  same(rows.slice(1).map(r => r.chore.id), ["folding", "room", "desk", "washroom", "dishes", "ironing", "dusting"]);
});

ok("done chores sink to the end and are never counted as not-done", () => {
  const rows = A.choresThisWeek([tick("laundry", TODAY), tick("room", SUN)], TODAY);
  same(rows.map(r => r.done).lastIndexOf(false) < rows.map(r => r.done).indexOf(true), true);
  same(rows.filter(r => r.done).map(r => r.chore.id), ["laundry", "room"]);
  assert.strictEqual(rows.find(r => r.chore.id === "laundry").dueToday, false);
});

ok("a counted chore shows its count and target and is done at the target", () => {
  const dishes = events => A.choresThisWeek(events, TODAY).find(r => r.chore.id === "dishes");
  same([dishes([]).count, dishes([]).target, dishes([]).done], [0, 3, false]);
  const two = [tick("dishes", SUN), tick("dishes", TODAY)];
  same([dishes(two).count, dishes(two).done], [2, false]);
  const four = [...two, tick("dishes", TODAY), tick("dishes", TODAY)];
  same([dishes(four).count, dishes(four).done], [3, true]);
});

ok("a fortnightly chore done last week is covered, so it is done", () => {
  const row = A.choresThisWeek([tick("ironing", LAST_WEEK)], TODAY).find(r => r.chore.id === "ironing");
  same([row.done, row.count], [true, 0]);
});

ok("a chore is renamed in place, added, put away and brought back", () => {
  ctx.window = { dispatchEvent() {} };
  const dishes = A.choreList([]).find(c => c.id === "dishes"), names = events => A.choreList(events).map(c => c.name);
  const renamed = A.logSaveChore([], dishes, { name: " Wash up ", xp: "12", times: "2", everyWeeks: "1", hint: "" });
  same(A.choreList(renamed).find(c => c.id === "dishes"), { id: "dishes", name: "Wash up", xp: 12, times: 2 });
  const added = A.logNewChore(renamed, { name: "Water plants" });
  same(A.choreList(added).at(-1), { id: "water-plants", name: "Water plants", xp: 10 });
  const away = A.logArchiveChore(added, "dishes");
  assert.ok(!names(away).includes("Wash up"));
  assert.ok(names(A.logRestoreChore(away, "dishes")).includes("Wash up"));
});
