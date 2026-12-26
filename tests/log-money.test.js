// The pure Money writers (js/log-money.js): events in, new events out, no DOM, no mutation.
// Run: node tests/log-money.test.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const load = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const same = (a, b) => assert.deepStrictEqual(JSON.parse(JSON.stringify(a)), b);
const ok = (name, fn) => { fn(); console.log("ok -", name); };

const TODAY = "2026-12-09", YESTERDAY = "2026-12-08"; // a Wednesday: the week starts 12-06
const ctx = { console, localStorage: { getItem: () => null, setItem() {} } };
vm.createContext(ctx);
const files = ["config.js", "config-academics.js", "prayer-times.js", "scoring.js", "score-chores.js", "score-health.js",
  "score-academics.js", "score-money.js", "score-personal.js", "score-people.js", "score-levels.js",
  "storage.js", "log-money.js"];
vm.runInContext(files.map(f => load("js/" + f)).join("\n") +
  `\nfunction todayString() { return "${TODAY}"; }` +
  "\nthis.api = { parseCents, MAX_SPEND_DOLLARS, logAddSpend, logEditSpend, logToggleNoSpend, logAddDeposit, logSetBudget, logSaveGoal, logRemoveEvent, currentGoal };", ctx);
const A = ctx.api;

ok("parseCents reads dollars as cents", () => {
  assert.strictEqual(A.parseCents("14.5"), 1450);
  assert.strictEqual(A.parseCents("$8.50"), 850);
  assert.strictEqual(A.parseCents(" 25 "), 2500);
});

ok("parseCents rejects zero, negatives, words and typos over the limit", () => {
  for (const bad of ["", "0", "-3", "abc", "$"]) assert.strictEqual(A.parseCents(bad), null);
  assert.strictEqual(A.parseCents(String(A.MAX_SPEND_DOLLARS)), A.MAX_SPEND_DOLLARS * 100);
  assert.strictEqual(A.parseCents(String(A.MAX_SPEND_DOLLARS + 1)), null);
});

ok("a spend has the shape the Money page saves, with the note only when there is one", () => {
  same(A.logAddSpend([], TODAY, 850, "food", ""), [{ date: TODAY, activity: "spend", cents: 850, category: "food" }]);
  same(A.logAddSpend([], TODAY, 850, "food", "  tea  "),
    [{ date: TODAY, activity: "spend", cents: 850, category: "food", note: "tea" }]);
});

ok("a spend ends that day's no-spend and leaves other days alone", () => {
  const events = [{ date: TODAY, activity: "no-spend" }, { date: YESTERDAY, activity: "no-spend" }];
  same(A.logAddSpend(events, TODAY, 100, "fun", ""),
    [{ date: YESTERDAY, activity: "no-spend" }, { date: TODAY, activity: "spend", cents: 100, category: "fun" }]);
});

ok("editing a spend keeps its id and date, and a vanished spend is added back", () => {
  const old = { id: "s1", date: YESTERDAY, activity: "spend", cents: 500, category: "food", note: "old" };
  const other = { id: "s2", date: YESTERDAY, activity: "spend", cents: 100, category: "fun" };
  same(A.logEditSpend([old, other], { ...old }, YESTERDAY, 900, "groceries", ""),
    [{ id: "s1", date: YESTERDAY, activity: "spend", cents: 900, category: "groceries" }, other]);
  same(A.logEditSpend([other], old, YESTERDAY, 900, "groceries", "x"),
    [other, { id: "s1", date: YESTERDAY, activity: "spend", cents: 900, category: "groceries", note: "x" }]);
});

ok("no-spend toggles on and off for that date", () => {
  const on = A.logToggleNoSpend([], TODAY);
  same(on, [{ date: TODAY, activity: "no-spend" }]);
  same(A.logToggleNoSpend(on, TODAY), []);
  same(A.logToggleNoSpend(on, YESTERDAY).length, 2);
});

ok("a deposit is added with today's date", () => {
  same(A.logAddDeposit([], TODAY, 2500), [{ date: TODAY, activity: "deposit", cents: 2500 }]);
});

ok("a budget starts this week, or edits this week's", () => {
  const first = A.logSetBudget([], 20000);
  same(first, [{ date: TODAY, activity: "budget", cents: 20000 }]);
  same(A.logSetBudget(first, 15000), [{ date: TODAY, activity: "budget", cents: 15000 }]);
  const lastWeek = [{ date: "2026-12-01", activity: "budget", cents: 20000 }];
  same(A.logSetBudget(lastWeek, 15000), [...lastWeek, { date: TODAY, activity: "budget", cents: 15000 }]);
});

ok("budget edit matches by identity, not id", () => {
  const events = [{ date: "2026-12-01", activity: "budget", cents: 1 }, { date: TODAY, activity: "budget", cents: 2 },
    { date: YESTERDAY, activity: "note" }];
  same(A.logSetBudget(events, 9).map(e => e.cents), [1, 9, null]);
});

ok("no mutation", () => {
  const events = [{ id: "a", date: TODAY, activity: "no-spend" }, { id: "b", date: TODAY, activity: "budget", cents: 1 },
    { id: "c", date: TODAY, activity: "spend", cents: 5, category: "food" }];
  const before = JSON.stringify(events);
  const same_ = () => assert.strictEqual(JSON.stringify(events), before);
  A.logAddSpend(events, TODAY, 100, "fun", "n"); same_();
  A.logEditSpend(events, events[2], TODAY, 100, "fun", "n"); same_();
  A.logToggleNoSpend(events, TODAY); same_();
  A.logAddDeposit(events, TODAY, 100); same_();
  A.logSetBudget(events, 50); same_();
});

ok("editing a savings goal keeps its deposits, and a reached one makes way for a new one", () => {
  const goal = { id: "g", date: "2026-12-01", activity: "savings-goal", name: "Shoes", cents: 5000 }, put = { date: YESTERDAY, activity: "deposit", cents: 3000 };
  const edited = A.logSaveGoal([goal, put], 4000, "Boots");
  same(edited, [{ ...goal, name: "Boots", cents: 4000 }, put]);
  assert.equal(A.currentGoal(edited).saved, 3000);
  same(A.logSaveGoal([{ ...goal, cents: 3000 }, put], 9000, "Laptop").at(-1), { date: TODAY, activity: "savings-goal", name: "Laptop", cents: 9000 });
});

ok("removing takes out one of two equal spends, and nothing that is already gone", () => {
  const spend = { date: TODAY, activity: "spend", cents: 500, category: "food" }, events = [spend, { ...spend }];
  assert.equal(A.logRemoveEvent(events, { ...spend }).length, 1);
  assert.strictEqual(A.logRemoveEvent(events, { ...spend, cents: 1 }), events);
});
