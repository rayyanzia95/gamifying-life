// The pure Study writers (js/log-study.js): events in, new events out, no DOM, no mutation.
// Run: node tests/log-study.test.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const load = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const same = (a, b) => assert.deepStrictEqual(JSON.parse(JSON.stringify(a)), b);
const ok = (name, fn) => { fn(); console.log("ok -", name); };

const TODAY = "2026-12-09";
const ctx = { console, localStorage: { getItem: () => null, setItem() {} } };
vm.createContext(ctx);
const files = ["config.js", "config-academics.js", "prayer-times.js", "scoring.js", "score-chores.js", "score-health.js",
  "score-academics.js", "score-money.js", "score-personal.js", "score-people.js", "score-levels.js",
  "storage.js", "log-study.js"];
vm.runInContext(files.map(f => load("js/" + f)).join("\n") +
  `\nfunction todayString() { return "${TODAY}"; }` +
  "\nthis.api = { logAddBlock, logRemoveBlock, logToggleDeadline };", ctx);
const A = ctx.api;

const YESTERDAY = "2026-12-08";
const block = (course, date, id) => ({ date, activity: "study", course, ...(id ? { id } : {}) });
const tickOf = (deadline, date, id) => ({ date, activity: "deadline", deadline, ...(id ? { id } : {}) });

ok("a block has the shape the Academics page saves", () => {
  same(A.logAddBlock([], TODAY, "phys"), [block("phys", TODAY)]);
});

ok("removing takes back today's latest block of that course only", () => {
  const events = [block("phys", TODAY, "a"), block("econ", TODAY, "b"), block("phys", TODAY, "c"), block("phys", YESTERDAY, "d")];
  same(A.logRemoveBlock(events, TODAY, "phys").map(e => e.id), ["a", "b", "d"]);
});

ok("removing with no block today returns the same array", () => {
  const events = [block("phys", YESTERDAY), block("econ", TODAY)];
  assert.strictEqual(A.logRemoveBlock(events, TODAY, "phys"), events);
});

ok("a deadline tick adds an event dated today", () => {
  same(A.logToggleDeadline([], "phys-lab-7"), [tickOf("phys-lab-7", TODAY)]);
});

ok("ticking again removes every tick for that deadline and keeps the others", () => {
  const events = [tickOf("a", YESTERDAY, "1"), tickOf("b", TODAY, "2"), tickOf("a", TODAY, "3")];
  same(A.logToggleDeadline(events, "a").map(e => e.id), ["2"]);
});

ok("writers do not mutate their input", () => {
  const events = [block("phys", TODAY), tickOf("a", TODAY)];
  const before = JSON.stringify(events);
  A.logAddBlock(events, TODAY, "econ"); A.logRemoveBlock(events, TODAY, "phys");
  A.logToggleDeadline(events, "a"); A.logToggleDeadline(events, "z");
  assert.strictEqual(JSON.stringify(events), before);
});
