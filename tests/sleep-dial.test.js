// The pure parts of the sleep dial (js/sleep-dial.js): point -> minutes, time in bed, starting times.
// Run: node tests/sleep-dial.test.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const load = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const ok = (name, fn) => { fn(); console.log("ok -", name); };

const TODAY = "2026-12-09";
const ctx = { console, localStorage: { getItem: () => null, setItem() {} } };
vm.createContext(ctx);
const files = ["config.js", "config-academics.js", "prayer-times.js", "scoring.js", "score-chores.js", "score-health.js",
  "score-academics.js", "score-money.js", "score-personal.js", "score-people.js", "score-levels.js",
  "storage.js", "log-health.js", "sleep-dial.js"];
vm.runInContext(files.map(f => load("js/" + f)).join("\n") +
  "\nthis.api = { dialMinutesFromPoint, minutesInBedBetween, dialStart, draftFor, SLEEP };", ctx);
const A = ctx.api;

// A point on a circle of radius 50 around (100, 100) at that many minutes after midnight.
const at = minutes => {
  const angle = minutes / 1440 * 2 * Math.PI;
  return A.dialMinutesFromPoint(100 + 50 * Math.sin(angle), 100 - 50 * Math.cos(angle), 100, 100);
};

ok("time in bed wraps past midnight", () => {
  assert.strictEqual(A.minutesInBedBetween(23 * 60 + 30, 7 * 60), 450);
  assert.strictEqual(A.minutesInBedBetween(15, 7 * 60), 405);
  assert.strictEqual(A.minutesInBedBetween(420, 420), 0);
});

ok("the top of the dial is midnight, right is 6, bottom is 12", () => {
  assert.strictEqual(A.dialMinutesFromPoint(100, 50, 100, 100), 0);
  assert.strictEqual(A.dialMinutesFromPoint(150, 100, 100, 100), 360);
  assert.strictEqual(A.dialMinutesFromPoint(100, 150, 100, 100), 720);
  assert.strictEqual(A.dialMinutesFromPoint(50, 100, 100, 100), 1080);
});

ok("points snap to 5 minutes and wrap at midnight", () => {
  assert.strictEqual(at(7 * 60 + 3), 7 * 60 + 5);
  assert.strictEqual(at(7 * 60 + 2), 7 * 60);
  assert.strictEqual(at(1439), 0);
  assert.strictEqual(at(1436), 1435);
});

ok("dialStart uses the saved night, then the usual bedtime, then the config", () => {
  const saved = [{ date: TODAY, activity: "sleep", bed: "23:10", wake: "06:40" }];
  assert.deepStrictEqual({ ...A.dialStart(saved, TODAY) }, { bed: 23 * 60 + 10, wake: 6 * 60 + 40 });

  const night = (date, bed) => ({ date, activity: "sleep", bed, wake: "07:00" });
  const usual = [night("2026-12-06", "23:00"), night("2026-12-07", "23:00"), night("2026-12-08", "23:00")];
  // usual 23:00 = 1380, wake = bed + SLEEP.hours (7.5 h = 450) = 1830 -> 390 (6:30)
  assert.deepStrictEqual({ ...A.dialStart(usual, TODAY) }, { bed: 1380, wake: 390 });

  const bedBy = A.SLEEP.bedBy.split(":").map(Number);
  const bed = bedBy[0] * 60 + bedBy[1];
  assert.deepStrictEqual({ ...A.dialStart([], TODAY) }, { bed, wake: (bed + A.SLEEP.hours * 60) % 1440 });
});

ok("a night with only a bedtime is not treated as saved", () => {
  const partial = [{ date: TODAY, activity: "sleep", bed: "21:00" }];
  assert.deepStrictEqual({ ...A.dialStart(partial, TODAY) }, { ...A.dialStart([], TODAY) });
});

ok("a stored draft is used for its own date only", () => {
  const fresh = { bed: 1380, wake: 390, fajrGap: 0 };
  const stored = { date: TODAY, bed: 1350, wake: 400, fajrGap: 10 };
  assert.deepStrictEqual({ ...A.draftFor(stored, TODAY, fresh) }, stored);
  assert.deepStrictEqual({ ...A.draftFor(stored, "2026-12-10", fresh) }, { ...fresh, date: "2026-12-10" });
  assert.deepStrictEqual({ ...A.draftFor(null, TODAY, fresh) }, { ...fresh, date: TODAY });
});
