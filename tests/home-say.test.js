// Home's type box (js/home-say.js): what a line is heard as, and what it saves. Run: node tests/home-say.test.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const load = f => fs.readFileSync(path.join(__dirname, "..", "js", f), "utf8");
const ok = (name, fn) => { fn(); console.log("ok -", name); };

const TODAY = "2026-12-09"; // a Wednesday
const ctx = { console, localStorage: { getItem: () => null, setItem() {} } };
vm.createContext(ctx);
const files = ["config.js", "config-academics.js", "prayer-times.js", "scoring.js", "score-chores.js", "score-health.js", "score-academics.js",
  "score-money.js", "score-personal.js", "score-people.js", "score-levels.js", "storage.js", "dua.js", "quran.js", "log-deen.js", "log-health.js",
  "log-money.js", "log-people.js", "log-chores.js", "log-study.js", "log-personal.js", "home-say.js"];
vm.runInContext(files.map(load).join("\n") + `
  function todayString() { return "${TODAY}"; }
  const OPENS = { fajr: 358, dhuhr: 810, asr: 935, maghrib: 1022, isha: 1120 };
  function prayerOpensAt(id) { return OPENS[id] ?? null; }
  function prayerOpen(id, date, now) { return OPENS[id] === undefined || now >= OPENS[id]; }
  this.hearLine = hearLine;`, ctx);

const NOW = 960; // 4:00 pm: Asr is open, Maghrib is not
const BASE = [{ date: "2026-12-01", activity: "person", name: "Mom", group: "lahore" }, { date: "2026-12-01", activity: "person", name: "Dad", group: "lahore" },
  { date: "2026-12-01", activity: "book", id: "b1", title: "Sample", pages: 300 }, { date: "2026-12-08", activity: "read", book: "b1", page: 40 }];
const hear = (line, events = BASE) => Array.from(ctx.hearLine(line, events, TODAY, NOW));
const text = (line, events) => hear(line, events).map(h => h.label ?? `? ${h.reason}`);
const save = (line, events = BASE) => JSON.parse(JSON.stringify(hear(line, events).filter(h => h.change).reduce((list, h) => h.change(list), events).slice()));
const added = (line, events = BASE) => save(line, events).filter(e => !events.some(b => JSON.stringify(b) === JSON.stringify(e)));

ok("a mixed line is heard part by part", () => {
  assert.deepStrictEqual(text("Prayed Asr on time at the masjid, 2 glasses of water and laundry"), ["Asr, on time, masjid", "Water +2", "Laundry"]);
});
ok("a prayer saves the same event the tile does", () => {
  assert.deepStrictEqual(added("asr in jamaah"), [{ date: TODAY, prayer: "asr", set: "fard", jamaah: true, onTime: true }]);
});
ok("saying it again never unticks", () => {
  const once = save("asr on time");
  assert.deepStrictEqual(save("asr on time", once), once);
  assert.strictEqual(save("asr and asr").filter(e => e.prayer === "asr").length, 1);
});
ok("a prayer that isn't open yet is not logged", () => {
  assert.deepStrictEqual(text("prayed maghrib"), ["? Maghrib opens at 5:02 pm"]);
  assert.deepStrictEqual(added("prayed maghrib"), []);
});
ok("didn't, missed, will and yesterday log nothing", () => {
  for (const line of ["didn't pray asr", "didn’t pray asr", "missed fajr", "skipped the gym", "no water", "will do laundry", "prayed fajr yesterday", "forgot to journal", "need to call mom"]) {
    assert.deepStrictEqual(added(line), [], line);
  }
});
ok("study time becomes 30-minute blocks, and a course number isn't minutes", () => {
  assert.deepStrictEqual(text("studied cmput for an hour, half an hour of physics, econ 90 min, phys 124, 2 blocks of astro"),
    ["CMPUT 175, 2 blocks", "PHYS 124, 1 block", "ECON 101, 3 blocks", "PHYS 124, 1 block", "ASTRO 101, 2 blocks"]);
  assert.strictEqual(added("studied cmput 175 for 2 hours").length, 4);
  assert.deepStrictEqual(text("studied for an hour"), ["? Which course?"]);
});
ok("money keeps cents, picks a category, and stays quiet in the message", () => {
  const [heard] = hear("spent 12.50 on lunch");
  assert.strictEqual(heard.label, "$12.50, Food out");
  assert.strictEqual(heard.quiet, "Spending");
  assert.strictEqual(added("spent 12.50 on lunch")[0].cents, 1250);
  assert.deepStrictEqual(text("spent some on food"), ["? How much did you spend?"]);
  assert.deepStrictEqual(text("no spend today"), ["No spend today"]);
});
ok("meals need a rating, and lunch you paid for is money", () => {
  assert.deepStrictEqual(text("healthy lunch, pizza for dinner, had breakfast"), ["Lunch, healthy", "Dinner, junk", "? Was breakfast healthy, okay or junk?"]);
});
ok("quran in halves adds to today's amount", () => {
  assert.deepStrictEqual(text("half a juz of quran"), ["Quran, 0.5 juz"]);
  const twice = save("half a juz", save("1 juz of quran"));
  assert.strictEqual(twice.find(e => e.activity === "quran").amount, 1.5);
});
ok("sleep reads both times", () => {
  assert.deepStrictEqual(added("slept 11 to 6:30").map(({ bed, wake }) => [bed, wake]), [["23:00", "06:30"]]);
  assert.deepStrictEqual(added("slept 12:15 - 7am").map(({ bed, wake }) => [bed, wake]), [["00:15", "07:00"]]);
  assert.deepStrictEqual(text("slept 7 hours"), ["? Say when, like “slept 11 to 6:30”"]);
});
ok("people come from the People page, and a second name shares the verb", () => {
  assert.deepStrictEqual(text("called mom and dad"), ["Called Mom", "Called Dad"]);
  assert.deepStrictEqual(text("texted Ahmed"), ["? They're not on your People page yet"]);
  assert.deepStrictEqual(text("called mom", save("called mom")), ["? Mom is already logged today"]);
});
ok("pages move the current book on, up to its last page", () => {
  assert.deepStrictEqual(text("read 20 pages"), ["Sample, page 60"]);
  assert.deepStrictEqual(text("read to page 142"), ["Sample, page 142"]);
  assert.deepStrictEqual(text("read 900 pages"), ["Sample, page 300"]);
  assert.deepStrictEqual(text("read 20 pages", []), ["? Add a book on the Personal page first"]);
});
ok("chores by everyday wording", () => {
  assert.deepStrictEqual(text("did the dishes, folded clothes, cleaned my room, washroom"), ["Dishes", "Folding clothes", "Clean room", "Clean washroom"]);
});
ok("anything else is a question, not a log", () => {
  assert.deepStrictEqual(text("asdf"), ["? “asdf”?"]);
  assert.deepStrictEqual(text("   "), []);
});
