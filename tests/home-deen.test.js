// Home's Deen column data (js/home-deen.js): row order, which row is next, what is dimmed, the count line.
// The drawing needs a DOM, so only the pure functions are tested. prayerOpensAt and prayerOpen are stubbed
// with fixed times (min after midnight): fajr 5:58, dhuhr 13:30, asr 15:35, maghrib 17:02, isha 18:40.
// Run: node tests/home-deen.test.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const load = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const ok = (name, fn) => { fn(); console.log("ok -", name); };

const TODAY = "2026-12-09";
const OPENS = { fajr: 358, dhuhr: 810, asr: 935, maghrib: 1022, isha: 1120 };
const ctx = { console, localStorage: { getItem: () => null, setItem() {} }, registerHomeCard() {} };
vm.createContext(ctx);
const files = ["config.js", "config-academics.js", "prayer-times.js", "scoring.js", "score-chores.js", "score-health.js",
  "score-academics.js", "score-money.js", "score-personal.js", "score-people.js", "score-levels.js",
  "storage.js", "dua.js", "log-deen.js", "home-deen.js"];
vm.runInContext(files.map(f => load("js/" + f)).join("\n") +
  `\nfunction todayString() { return "${TODAY}"; }` +
  `\nconst OPENS = ${JSON.stringify(OPENS)};` +
  "\nfunction prayerOpensAt(id) { return OPENS[id] ?? null; }" +
  "\nfunction prayerOpen(id, date, now) { return OPENS[id] === undefined || now >= OPENS[id]; }" +
  "\nthis.api = { deenRows, deenCount, nextFardId };", ctx);
const A = ctx.api;
const at = (h, m) => h * 60 + m;
const tick = (prayer, set = "fard") => ({ date: TODAY, prayer, set });

ok("rows run in the day's order with adhkar after Fajr and Asr", () => {
  const ids = A.deenRows([], TODAY, at(15, 10)).map(r => r.id);
  assert.deepStrictEqual(Array.from(ids), ["tahajjud", "fajr", "adhkar:morning", "dhuhr", "asr", "adhkar:evening", "maghrib", "isha"]);
});

ok("the next fard is the first one still to open, with minutes to go", () => {
  const next = A.deenRows([], TODAY, at(15, 10)).filter(r => r.next);
  assert.strictEqual(next.length, 1);
  assert.strictEqual(next[0].id, "asr");
  assert.strictEqual(next[0].inMinutes, 25);
  assert.strictEqual(A.nextFardId(TODAY, at(19, 0)), null);
  assert.strictEqual(A.nextFardId(TODAY, at(3, 0)), "fajr");
});

ok("a prayer whose window has not opened is dimmed; a ticked one is not", () => {
  const rows = A.deenRows([tick("fajr")], TODAY, at(15, 10));
  const dim = id => rows.find(r => r.id === id).dim;
  assert.strictEqual(dim("fajr"), false);
  assert.strictEqual(dim("maghrib"), true);
  assert.strictEqual(dim("asr"), false); // closed but next: shown plainly with its stripe
  assert.strictEqual(dim("tahajjud"), true); // bonus, not done
  assert.strictEqual(dim("dhuhr"), false); // open and waiting to be ticked
});

ok("closed is about being tickable, dim only about looks", () => {
  const rows = A.deenRows([], TODAY, at(15, 10));
  const get = id => rows.find(r => r.id === id);
  assert.strictEqual(get("asr").closed, true);
  assert.strictEqual(get("maghrib").closed, true);
  assert.strictEqual(get("dhuhr").closed, false);
  assert.strictEqual(get("tahajjud").closed, false); // dimmed as a bonus, but tickable
  assert.strictEqual(get("adhkar:evening").dim, false);
});

ok("done reads today's events only", () => {
  const events = [tick("fajr"), { date: "2026-12-08", prayer: "dhuhr", set: "fard" }, { date: TODAY, activity: "adhkar", time: "morning" }];
  const rows = A.deenRows(events, TODAY, at(15, 10));
  const done = rows.filter(r => r.done).map(r => r.id);
  assert.deepStrictEqual(Array.from(done), ["fajr", "adhkar:morning"]);
});

ok("the count skips the bonus Tahajjud and names the next prayer", () => {
  const events = [tick("tahajjud", "tahajjud"), tick("fajr"), tick("dhuhr")];
  assert.strictEqual(A.deenCount(A.deenRows(events, TODAY, at(15, 10))), "2 / 7 · next Asr 3:35pm");
  assert.strictEqual(A.deenCount(A.deenRows([], TODAY, at(23, 0))), "0 / 7");
});
