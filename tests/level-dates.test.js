// overallLevelDates (js/score-levels.js) must give the same days as the plain binary search it
// replaced, on many made-up histories. Run: node tests/level-dates.test.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const load = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const ok = (name, fn) => { fn(); console.log("ok -", name); };

const TODAY = "2026-12-09";
const ctx = { console, localStorage: { getItem: () => null, setItem() {} } };
vm.createContext(ctx);
const files = ["config.js", "config-academics.js", "scoring.js", "score-chores.js", "score-health.js",
  "score-academics.js", "score-money.js", "score-personal.js", "score-people.js", "score-levels.js", "storage.js"];
vm.runInContext(files.map(f => load("js/" + f)).join("\n") +
  `\nfunction todayString() { return "${TODAY}"; }` +
  "\nthis.api = { overallLevelDates, xpByBranch, levelOf, PRAYERS, CHORES, DEADLINES };", ctx);
const A = ctx.api;

// The old version, kept here as the reference.
function oldLevelDates(events) {
  const days = [...new Set(events.map(e => e.date))].sort();
  const levels = new Map();
  const levelOn = i => {
    if (!levels.has(i)) levels.set(i, A.levelOf(A.xpByBranch(events.filter(e => e.date <= days[i])), null).level);
    return levels.get(i);
  };
  if (days.length === 0) return [];
  const dates = [];
  let low = 0;
  for (let level = 2; level <= levelOn(days.length - 1); level++) {
    let high = days.length - 1;
    while (low < high) {
      const mid = Math.floor((low + high) / 2);
      if (levelOn(mid) >= level) high = mid;
      else low = mid + 1;
    }
    dates.push(days[low]);
  }
  return dates;
}

// A small seeded random, so a failure can be run again.
function random(seed) {
  return () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
}

function dateBefore(daysAgo) {
  const d = new Date(TODAY + "T12:00Z");
  d.setUTCDate(d.getUTCDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

// `span` days of history with gaps, budgets, spends, no-spend days, deposits, chores and deadline ticks.
function history(seed, span, busy) {
  const r = random(seed);
  const events = [];
  let id = 0;
  const add = e => events.push({ id: `e${id++}`, at: id, ...e });
  for (let k = span; k >= 0; k--) {
    const date = dateBefore(k);
    if (r() > busy) continue; // a missed day
    if (k % 7 === 0) add({ date, activity: "budget", cents: 10000 });
    for (const p of A.PRAYERS) for (const s of p.sets.slice(0, 2)) if (r() < 0.8) add({ date, prayer: p.id, set: s.id });
    if (r() < 0.6) add({ date, activity: "quran", amount: 1 + Math.floor(r() * 2) });
    if (r() < 0.5) add({ date, activity: "adhkar", set: "morning" });
    for (const c of A.CHORES.list) if (r() < 0.25) add({ date, activity: "chore", chore: c.id });
    if (r() < 0.6) add({ date, activity: "sleep", hours: 6 + Math.floor(r() * 3) });
    if (r() < 0.5) add({ date, activity: "spend", cents: 300 + Math.floor(r() * 2000), category: "food" });
    else if (r() < 0.4) add({ date, activity: "no-spend" });
    if (r() < 0.1) add({ date, activity: "deposit", cents: 2000 });
    if (r() < 0.5) add({ date, activity: "study", course: "econ", minutes: 30 + Math.floor(r() * 90) });
    if (r() < 0.05 && A.DEADLINES.length) add({ date, activity: "deadline", deadline: A.DEADLINES[Math.floor(r() * A.DEADLINES.length)].id });
  }
  return events;
}

ok("empty list has no level dates", () => assert.deepStrictEqual([...A.overallLevelDates([])], []));

ok("same days as the old search on 12 made-up histories", () => {
  let levelsSeen = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const events = history(seed, 40 + seed * 8, 0.55 + (seed % 4) * 0.12);
    const want = oldLevelDates(events);
    assert.deepStrictEqual([...A.overallLevelDates(events)], want, `seed ${seed}`);
    levelsSeen += want.length;
  }
  assert.ok(levelsSeen > 20, `histories should reach some levels (got ${levelsSeen})`);
});

ok("two levels on one day", () => {
  const events = history(99, 30, 0.9);
  const lastDay = events[events.length - 1].date;
  for (let i = 0; i < 40; i++) events.push({ id: `q${i}`, date: lastDay, activity: "quran", amount: 30 });
  const want = oldLevelDates(events);
  assert.ok(want.filter(d => d === lastDay).length >= 2, "test should put two levels on the last day");
  assert.deepStrictEqual([...A.overallLevelDates(events)], want);
});

ok("overall XP of the days so far never drops (the search depends on it)", () => {
  for (let seed = 1; seed <= 6; seed++) {
    const events = history(seed, 70, 0.7);
    const days = [...new Set(events.map(e => e.date))].sort();
    let before = 0;
    for (const day of days) {
      const xp = Object.values(A.xpByBranch(events.filter(e => e.date <= day))).reduce((a, b) => a + b, 0);
      assert.ok(xp >= before, `seed ${seed}, ${day}: ${xp} < ${before}`);
      before = xp;
    }
  }
});

ok("a change on the last day is seen, and so is a change before it", () => {
  const day = (date, n) => Array.from({ length: n }, (_, i) => ({ date, activity: "quran", amount: 2, id: `${date}${i}` }));
  const first = day("2026-01-01", 1), later = day("2026-01-05", 40);
  const before = A.overallLevelDates(first).length;
  const all = [...A.overallLevelDates([...first, ...later])];
  assert.ok(all.length > before && all.at(-1) === "2026-01-05");
  assert.strictEqual(A.overallLevelDates(first).length, before);
  assert.ok([...A.overallLevelDates([...day("2026-01-02", 40), ...later])].includes("2026-01-02"));
});
