// The Deen page's save paths (js/deen.js, js/dua-view.js, js/quran-view.js) go through the shared writers,
// show an undo toast, and show none when nothing changed. render, showUndo and prayerOpen are stubbed.
// Run: node tests/deen-page.test.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const load = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const ok = (name, fn) => { fn(); console.log("ok -", name); };

const TODAY = "2026-12-09";
let stored = "[]", renders = 0, toasts = [];
const ctx = {
  console, crypto: { randomUUID: () => Math.random().toString(36).slice(2) },
  localStorage: { getItem: () => stored, setItem: (_, v) => { stored = v; } },
  window: { dispatchEvent() {} }, Event: class {},
  render: () => { renders += 1; },
  showUndo: (message, undo) => toasts.push({ message, undo }),
  prayerOpen: () => true,
};
vm.createContext(ctx);
const deen = load("js/deen.js"), dua = load("js/dua-view.js");
const slice = (src, from, to) => src.slice(src.indexOf(from), src.indexOf(to));
const files = ["config.js", "config-academics.js", "prayer-times.js", "scoring.js", "score-chores.js", "score-health.js",
  "score-academics.js", "score-money.js", "score-personal.js", "score-people.js", "score-levels.js",
  "storage.js", "dua.js", "log-deen.js"];
vm.runInContext(files.map(f => load("js/" + f)).join("\n") +
  `\nfunction todayString() { return "${TODAY}"; }\nlet prayerDate = "${TODAY}";` +
  slice(deen, "// Tile and dial pass", "function setLabel") + slice(deen, "function setLabel", "// \"Ramadan completed\"") +
  slice(deen, "const RAMADAN_BUTTON_DAYS", "function drawRamadanDone") +
  slice(dua, "// Tick or untick", "// Dua detail") + "\nthis.api = { toggleDone, toggleFlag, toggleJamaah, stepRakah, toggleRamadan, toggleToday, togglePersonalLong, saveTodayAmount, PRAYERS };", ctx);
const A = ctx.api;
const events = () => JSON.parse(stored);
const reset = () => { stored = "[]"; renders = 0; toasts = []; };
const dhuhr = A.PRAYERS.find(p => p.id === "dhuhr");
const sunnah = dhuhr.sets.find(s => s.stepper);

ok("tick and untick a fard, each with a toast, and undo restores", () => {
  reset();
  A.toggleDone("dhuhr", "fard");
  assert.strictEqual(events().length, 1);
  assert.strictEqual(toasts.at(-1).message, "Dhuhr ticked");
  toasts.at(-1).undo();
  assert.strictEqual(events().length, 0);
  A.toggleDone("dhuhr", "fard");
  A.toggleDone("dhuhr", "fard");
  assert.strictEqual(toasts.at(-1).message, "Dhuhr unticked");
  assert.strictEqual(events().length, 0);
});

ok("a prayer whose window hasn't opened is not ticked", () => {
  reset();
  ctx.prayerOpen = () => false;
  A.toggleDone("dhuhr", "fard");
  ctx.prayerOpen = () => true;
  assert.strictEqual(events().length, 0);
  assert.strictEqual(toasts.length, 0);
});

ok("jama'ah ticks on time too, masjid toggles, flags toast", () => {
  reset();
  A.toggleDone("dhuhr", "fard");
  A.toggleJamaah("dhuhr", "fard");
  assert.deepStrictEqual([events()[0].jamaah, events()[0].onTime], [true, true]);
  A.toggleFlag("dhuhr", "fard", "masjid", "masjid");
  assert.strictEqual(events()[0].masjid, true);
  assert.strictEqual(toasts.at(-1).message, "Dhuhr masjid ticked");
});

ok("a flag on an unticked prayer changes nothing and shows no toast", () => {
  reset();
  A.toggleFlag("dhuhr", "fard", "masjid", "masjid");
  assert.strictEqual(toasts.length, 0);
  assert.strictEqual(events().length, 0);
});

ok("stepping a sunnah toasts, out of range is silent", () => {
  reset();
  A.toggleDone("dhuhr", "fard");
  toasts = [];
  A.stepRakah("dhuhr", sunnah, -1);
  assert.strictEqual(toasts.length, 0);
  A.stepRakah("dhuhr", sunnah, 2);
  assert.strictEqual(events().find(e => e.set === sunnah.id).rakah, 2);
  assert.strictEqual(toasts.length, 1);
});

ok("juz amount, once-a-day toggle, personal long and ramadan save with toasts", () => {
  reset();
  A.saveTodayAmount("quran", 3, "Juz 3");
  assert.strictEqual(events()[0].amount, 3);
  A.toggleToday("Own dua", e => e.activity === "dua", { activity: "dua" });
  assert.strictEqual(toasts.at(-1).message, "Own dua ticked");
  A.togglePersonalLong();
  assert.strictEqual(events().find(e => e.activity === "dua").long, true);
  A.toggleRamadan();
  assert.strictEqual(toasts.at(-1).message, "Ramadan completed");
  assert.strictEqual(toasts.length, 4);
  assert.ok(renders >= 4);
});
