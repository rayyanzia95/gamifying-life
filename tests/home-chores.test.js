// Home's Chores, Study and Personal cards (js/home-chores.js, home-study.js, home-personal.js): only the pure helpers
// are tested; drawing needs a DOM.
// Run: node tests/home-chores.test.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const load = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const ok = (name, fn) => { fn(); console.log("ok -", name); };

const TODAY = "2026-12-09"; // a Wednesday: the week starts 12-06
const ctx = { console, localStorage: { getItem: () => null, setItem() {} }, registerHomeCard() {} };
vm.createContext(ctx);
const files = ["config.js", "config-academics.js", "prayer-times.js", "scoring.js", "score-chores.js", "score-health.js",
  "score-academics.js", "score-money.js", "score-personal.js", "score-people.js", "score-levels.js", "storage.js",
  "log-chores.js", "log-study.js", "log-personal.js", "home-chores.js", "home-study.js", "home-personal.js"];
vm.runInContext(files.map(f => load("js/" + f)).join("\n") +
  "\nthis.api = { homeChoreSplit, homeChoreTag, homeBlocks, homeExamsSoon, homePagesToday, homeWeekCount, homeParsePage };", ctx);
const api = ctx.api;
const plain = value => JSON.parse(JSON.stringify(value));

ok("chores: the first four show, the rest wait behind more", () => {
  const split = api.homeChoreSplit([1, 2, 3, 4, 5, 6]);
  assert.deepStrictEqual(plain(split), { first: [1, 2, 3, 4], rest: [5, 6] });
  assert.deepStrictEqual(plain(api.homeChoreSplit([1, 2])), { first: [1, 2], rest: [] });
  assert.deepStrictEqual(plain(api.homeChoreSplit([])), { first: [], rest: [] });
});
ok("chores: tag says due today, else the usual day, else nothing", () => {
  assert.strictEqual(api.homeChoreTag({ dueToday: true, chore: { hint: "Wed" } }), "due today");
  assert.strictEqual(api.homeChoreTag({ dueToday: false, chore: { hint: "Fri" } }), "Fri");
  assert.strictEqual(api.homeChoreTag({ dueToday: false, chore: {} }), "");
});
ok("study: blocks today, in total or for one course", () => {
  const events = [{ date: TODAY, activity: "study", course: "phys" }, { date: TODAY, activity: "study", course: "econ" },
    { date: TODAY, activity: "study", course: "phys" }, { date: "2026-12-08", activity: "study", course: "phys" }];
  assert.strictEqual(api.homeBlocks(events, TODAY), 3);
  assert.strictEqual(api.homeBlocks(events, TODAY, "phys"), 2);
  assert.strictEqual(api.homeBlocks([], TODAY, "phys"), 0);
});
ok("study: exams within a week, after today, not ticked", () => {
  const soon = plain(api.homeExamsSoon([], TODAY));
  assert.ok(soon.every(d => d.kind === "exam" && d.date > TODAY && d.date <= "2026-12-16"));
  assert.ok(soon.some(d => d.date === "2026-12-14"), "the ECON final on 12-14 is within 7 days");
  const ticked = [{ date: TODAY, activity: "deadline", deadline: "econ-final-exam" }];
  assert.ok(!plain(api.homeExamsSoon(ticked, TODAY)).some(d => d.date === "2026-12-14"));
});
ok("personal: pages today add up across books, earlier days don't count", () => {
  const events = [{ date: "2026-12-08", activity: "read", book: "a", page: 40 },
    { date: TODAY, activity: "read", book: "a", page: 55 }, { date: TODAY, activity: "read", book: "b", page: 10 }];
  assert.strictEqual(api.homePagesToday(events, TODAY), 25);
  assert.strictEqual(api.homePagesToday([], TODAY), 0);
});
ok("personal: week count starts on Sunday", () => {
  const events = [{ date: "2026-12-05", activity: "alone" }, { date: "2026-12-06", activity: "alone" },
    { date: TODAY, activity: "alone" }, { date: TODAY, activity: "friends" }];
  assert.strictEqual(api.homeWeekCount(events, TODAY, "alone"), 2);
  assert.strictEqual(api.homeWeekCount(events, TODAY, "friends"), 1);
});
ok("personal: a page must be a whole number from 0 to the last page", () => {
  const book = { pages: 320 };
  assert.strictEqual(api.homeParsePage("142", book), 142);
  assert.strictEqual(api.homeParsePage("0", book), 0);
  for (const bad of ["", " ", "321", "-1", "4.5", "abc"]) assert.strictEqual(api.homeParsePage(bad, book), null);
});
