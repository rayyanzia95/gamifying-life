// Home's Money and People cards (js/home-money.js, js/home-people.js): only the pure helpers are tested; drawing needs a DOM.
// Also covers the helpers moved into log-money.js / log-people.js for these cards.
// Run: node tests/home-money.test.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const load = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const ok = (name, fn) => { fn(); console.log("ok -", name); };

const TODAY = "2026-12-09"; // a Wednesday: the week starts 12-06
const ctx = { console, localStorage: { getItem: () => null, setItem() {} }, registerHomeCard() {} };
vm.createContext(ctx);
const files = ["config.js", "config-academics.js", "prayer-times.js", "scoring.js", "score-chores.js", "score-health.js",
  "score-academics.js", "score-money.js", "score-personal.js", "score-people.js", "score-levels.js",
  "storage.js", "log-money.js", "log-people.js", "home-money.js", "home-people.js"];
vm.runInContext(files.map(f => load("js/" + f)).join("\n") +
  "\nthis.api = { dollars, currentGoal, savedPercent, budgetLeftShare, moneyWeek, homeContacts, homeCloseDates, homeKeyPart, personKinds };", ctx);
const api = ctx.api;
const plain = value => JSON.parse(JSON.stringify(value));

ok("dollars formats cents", () => assert.strictEqual(api.dollars(850), "$8.50"));
ok("budget left share is left / budget, 0 with no budget", () => {
  assert.strictEqual(api.budgetLeftShare({ budget: 10000, left: 6200 }), 0.62);
  assert.strictEqual(api.budgetLeftShare({ budget: null, left: 0 }), 0);
});
ok("goal progress counts deposits since the goal was set", () => {
  const events = [{ date: "2026-12-01", activity: "savings-goal", name: "Laptop", cents: 100000 },
    { date: "2026-12-05", activity: "deposit", cents: 34000 }];
  const goal = api.currentGoal(events);
  assert.strictEqual(goal.saved, 34000);
  assert.strictEqual(api.savedPercent(goal), 34);
  assert.strictEqual(api.currentGoal([]), null);
});
ok("week numbers: budget, spent, left", () => {
  const events = [{ date: "2026-12-06", activity: "budget", cents: 10000 }, { date: TODAY, activity: "spend", cents: 3800, category: "food" }];
  const week = api.moneyWeek(events, "2026-12-06");
  assert.deepStrictEqual([week.budget, week.spent, week.left], [10000, 3800, 6200]);
});
ok("a visit pill only for groups you visit", () => {
  assert.deepStrictEqual(plain(api.personKinds({ group: "lahore" })).map(k => k.id), ["call", "text"]);
  assert.deepStrictEqual(plain(api.personKinds({ group: "family" })).map(k => k.id), ["call", "text", "visit"]);
});
ok("contacts come group by group", () => {
  const events = [{ activity: "person", name: "Sara", group: "friends" }, { activity: "person", name: "Mum", group: "lahore" }];
  assert.deepStrictEqual(plain(api.homeContacts(events)).map(p => p.name), ["Mum", "Sara"]);
  assert.deepStrictEqual(plain(api.homeContacts([])), []);
});
ok("only dates within the wish window show", () => {
  const events = [{ activity: "people-date", label: "Ali", kind: "birthday", day: "12-14" },
    { activity: "people-date", label: "Later", kind: "birthday", day: "03-01" }];
  assert.deepStrictEqual(plain(api.homeCloseDates(events, TODAY)).map(d => d.label), ["Ali"]);
});
ok("key parts are selector-safe", () => assert.strictEqual(api.homeKeyPart(`Ammi's "b-day"`), "Ammi-s-b-day-"));
