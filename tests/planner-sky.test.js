// The Planner's day sky (js/planner-sky.js): clashes with prayers, card rows, short titles, the sun. The painting needs a
// canvas, so only the pure parts are tested. Run: node tests/planner-sky.test.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const load = f => fs.readFileSync(path.join(__dirname, "..", "js", f), "utf8");
const ok = (name, fn) => { fn(); console.log("ok -", name); };

const ctx = { console, localStorage: { getItem: () => null, setItem() {} } };
vm.createContext(ctx);
vm.runInContext(["config.js", "config-academics.js", "prayer-times.js", "scoring.js", "storage.js", "sun.js", "prayer-calc.js", "schedule.js", "planner-sky.js"].map(load).join("\n") +
  "\nthis.api = { skyClashes, skyRows, skyTitle, skyBlocks, skyPrayers, sunHeight, skyColors, skySummary };", ctx);
const A = ctx.api, plain = v => JSON.parse(JSON.stringify(v));

ok("Dec 22: Maghrib opens just before the PHYS final and Isha during it", () => {
  assert.deepStrictEqual(plain(A.skyClashes(A.skyBlocks("2026-12-22"), A.skyPrayers("2026-12-22"))), [
    { prayer: "Maghrib", text: "opens 11 minutes before your PHYS final exam." },
    { prayer: "Isha", text: "opens at 7:23 pm, during your PHYS final exam. You're out at 8:30 pm." },
  ]);
});
ok("study blocks and breaks are not clashes: you can step out of them", () => {
  assert.deepStrictEqual(plain(A.skyClashes([{ kind: "study", start: 800, end: 900 }, { kind: "break", start: 900, end: 950 }], [{ name: "Dhuhr", at: 820 }])), []);
});
ok("cards that would overlap go down a row, and free rows are used again", () => {
  assert.deepStrictEqual(plain(A.skyRows([0, 60, 120, 200])), [0, 1, 2, 0]);
  assert.deepStrictEqual(plain(A.skyRows([100], 150)), [1], "the top row stays clear for Now");
});
ok("short titles", () => {
  assert.strictEqual(A.skyTitle({ course: "phys", kind: "exam", title: "PHYS 124 Final Exam (Van Vliet Pavilion)" }), "PHYS final exam");
  assert.strictEqual(A.skyTitle({ course: "cmput", kind: "class", title: "CMPUT 175 lab D01" }), "CMPUT lab");
  assert.strictEqual(A.skyTitle({ kind: "break", title: "Dhuhr + lunch" }), "Dhuhr + lunch");
});
ok("the sun: low at noon in December, high in June, down at midnight", () => {
  assert.ok(Math.abs(A.sunHeight("2026-12-22", 813) - 13) < 1);
  assert.ok(Math.abs(A.sunHeight("2026-06-21", 813) - 60) < 1.5);
  assert.ok(A.sunHeight("2026-12-22", 60) < -40);
});
ok("every height gives real colours, past both ends too", () => {
  for (const height of [-60, -19, -5, 0, 9, 13, 60, 75]) {
    for (const color of Object.values(A.skyColors(height, true))) assert.ok(color.every(v => v >= 0 && v <= 255), String(height));
  }
});
ok("the summary says now, next or nothing left", () => {
  const blocks = [{ kind: "break", title: "Lunch", start: 720, end: 780 }];
  assert.strictEqual(A.skySummary(blocks, true, 700), "Free until 12:00 pm, then Lunch");
  assert.strictEqual(A.skySummary(blocks, true, 730), "Now: Lunch, until 1:00 pm");
  assert.strictEqual(A.skySummary(blocks, true, 800), "Nothing left on today's plan.");
  assert.strictEqual(A.skySummary([], true, 800), "Nothing planned.");
});
