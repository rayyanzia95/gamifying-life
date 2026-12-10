// The pure Deen writers (js/log-deen.js): events in, new events out, no DOM, no mutation.
// Run: node tests/log-deen.test.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const load = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
// Arrays made inside the vm have a different prototype, so compare them as plain JSON.
const same = (a, b) => assert.deepStrictEqual(JSON.parse(JSON.stringify(a)), b);
const ok = (name, fn) => { fn(); console.log("ok -", name); };

const TODAY = "2026-12-09", YESTERDAY = "2026-12-08";
const ctx = { console, localStorage: { getItem: () => null, setItem() {} } };
vm.createContext(ctx);
const files = ["config.js", "config-academics.js", "prayer-times.js", "scoring.js", "score-chores.js", "score-health.js",
  "score-academics.js", "score-money.js", "score-personal.js", "score-people.js", "score-levels.js",
  "storage.js", "dua.js", "log-deen.js"];
vm.runInContext(files.map(f => load("js/" + f)).join("\n") +
  `\nfunction todayString() { return "${TODAY}"; }` +
  "\nthis.api = { logTogglePrayer, logUpdatePrayer, logToggleFlag, logToggleJamaah, logToggleOnTime, logToggleDua," +
  " logStepRakah, logSetTodayAmount, logToggleToday, logTogglePersonalLong, logToggleRamadan, PRAYERS, RAMADAN_END };", ctx);
const A = ctx.api;
const dhuhr = A.PRAYERS.find(p => p.id === "dhuhr");
const sunnah = dhuhr.sets.find(s => s.id === "sunnah");
const day = (events, date = TODAY) => events.filter(e => e.date === date);

ok("tick then untick fard removes its sunnah and flags", () => {
  let events = A.logTogglePrayer([], "dhuhr", "fard", TODAY);
  events = A.logStepRakah(events, "dhuhr", sunnah, TODAY, 2);
  events = A.logToggleFlag(events, "dhuhr", "fard", TODAY, "masjid");
  assert.strictEqual(day(events).length, 2);
  assert.strictEqual(events.find(e => e.set === "fard").masjid, true);
  events = A.logTogglePrayer(events, "dhuhr", "fard", TODAY);
  assert.strictEqual(day(events).filter(e => e.prayer === "dhuhr").length, 0);
});

ok("untick of a sunnah leaves the fard alone", () => {
  let events = A.logTogglePrayer([], "dhuhr", "fard", TODAY);
  events = A.logTogglePrayer(events, "dhuhr", "sunnah", TODAY);
  assert.strictEqual(events.length, 2);
  events = A.logTogglePrayer(events, "dhuhr", "sunnah", TODAY);
  same(events.map(e => e.set), ["fard"]);
});

ok("untick clamps dua-after-prayers", () => {
  let events = A.logTogglePrayer([], "dhuhr", "fard", TODAY);
  events = A.logTogglePrayer(events, "asr", "fard", TODAY);
  events = A.logSetTodayAmount(events, "dua-after-prayers", 2);
  events = A.logTogglePrayer(events, "asr", "fard", TODAY);
  assert.strictEqual(events.find(e => e.activity === "dua-after-prayers").amount, 1);
  events = A.logTogglePrayer(events, "dhuhr", "fard", TODAY);
  assert.strictEqual(events.some(e => e.activity === "dua-after-prayers"), false);
});

ok("yesterday tick is backfilled, today is not", () => {
  const late = A.logTogglePrayer([], "fajr", "fard", YESTERDAY)[0];
  const now = A.logTogglePrayer([], "fajr", "fard", TODAY)[0];
  assert.strictEqual(late.backfilled, true);
  assert.strictEqual("backfilled" in now, false);
  same(now, { date: TODAY, prayer: "fajr", set: "fard" });
});

ok("rakah stays within 0..set.rakah", () => {
  const none = [];
  assert.strictEqual(A.logStepRakah(none, "dhuhr", sunnah, TODAY, -1), none);
  let events = A.logStepRakah(none, "dhuhr", sunnah, TODAY, 2);
  assert.strictEqual(events[0].rakah, 2);
  const full = A.logStepRakah(events, "dhuhr", sunnah, TODAY, 4);
  assert.strictEqual(full[0].rakah, 6);
  assert.strictEqual(A.logStepRakah(full, "dhuhr", sunnah, TODAY, 1), full);
  assert.strictEqual(A.logStepRakah(full, "dhuhr", sunnah, TODAY, -7), full);
  same(A.logStepRakah(full, "dhuhr", sunnah, TODAY, -6), []);
});

ok("rakah on yesterday is backfilled", () => {
  assert.strictEqual(A.logStepRakah([], "dhuhr", sunnah, YESTERDAY, 1)[0].backfilled, true);
});

ok("jamaah ticks onTime; onTime off clears jamaah", () => {
  let events = A.logTogglePrayer([], "isha", "fard", TODAY);
  events = A.logToggleJamaah(events, "isha", "fard", TODAY);
  same([events[0].jamaah, events[0].onTime], [true, true]);
  events = A.logToggleJamaah(events, "isha", "fard", TODAY);
  same([events[0].jamaah, events[0].onTime], [false, true]);
  events = A.logToggleJamaah(events, "isha", "fard", TODAY);
  events = A.logToggleOnTime(events, "isha", "fard", TODAY);
  same([events[0].jamaah, events[0].onTime], [false, false]);
});

ok("dua off clears long; update with no event is unchanged", () => {
  let events = A.logTogglePrayer([], "isha", "fard", TODAY);
  events = A.logToggleDua(events, "isha", "fard", TODAY);
  events = A.logUpdatePrayer(events, "isha", "fard", TODAY, e => ({ ...e, long: true }));
  events = A.logToggleDua(events, "isha", "fard", TODAY);
  same([events[0].dua, events[0].long], [false, false]);
  assert.strictEqual(A.logToggleDua(events, "fajr", "fard", TODAY), events);
});

ok("amount 0 removes the event", () => {
  let events = A.logSetTodayAmount([], "quran", 3);
  same(events[0], { date: TODAY, activity: "quran", amount: 3 });
  events = A.logSetTodayAmount(events, "quran", 5);
  assert.strictEqual(events.length, 1);
  assert.strictEqual(events[0].amount, 5);
  same(A.logSetTodayAmount(events, "quran", 0), []);
});

ok("adhkar toggles on then off", () => {
  const isMorning = e => e.activity === "adhkar" && e.time === "morning";
  let events = A.logToggleToday([], isMorning, { activity: "adhkar", time: "morning" });
  same(events[0], { date: TODAY, activity: "adhkar", time: "morning" });
  events = A.logToggleToday(events, isMorning, { activity: "adhkar", time: "morning" });
  same(events, []);
});

ok("personal dua long flag flips", () => {
  let events = A.logToggleToday([], e => e.activity === "dua", { activity: "dua" });
  events = A.logTogglePersonalLong(events);
  assert.strictEqual(events[0].long, true);
  events = A.logTogglePersonalLong(events);
  assert.strictEqual(events[0].long, false);
});

ok("ramadan toggles on then off for this year only", () => {
  const year = Number(A.RAMADAN_END.slice(0, 4));
  const other = { date: "2026-03-01", activity: "ramadan-complete", year: year - 1 };
  let events = A.logToggleRamadan([other]);
  same(events[1], { date: TODAY, activity: "ramadan-complete", year });
  events = A.logToggleRamadan(events);
  same(events, [other]);
});

ok("writers never mutate input", () => {
  let events = A.logTogglePrayer([], "dhuhr", "fard", TODAY);
  const steps = [
    ev => A.logStepRakah(ev, "dhuhr", sunnah, TODAY, 2),
    ev => A.logToggleFlag(ev, "dhuhr", "fard", TODAY, "masjid"),
    ev => A.logToggleJamaah(ev, "dhuhr", "fard", TODAY),
    ev => A.logToggleOnTime(ev, "dhuhr", "fard", TODAY),
    ev => A.logToggleDua(ev, "dhuhr", "fard", TODAY),
    ev => A.logSetTodayAmount(ev, "dua-after-prayers", 1),
    ev => A.logToggleToday(ev, e => e.activity === "dua", { activity: "dua" }),
    ev => A.logTogglePersonalLong(ev),
    ev => A.logToggleRamadan(ev),
    ev => A.logStepRakah(ev, "dhuhr", sunnah, TODAY, -1),
    ev => A.logTogglePrayer(ev, "dhuhr", "fard", TODAY),
  ];
  // Not frozen: vm code is sloppy mode, so a write to a frozen object would silently do nothing and hide the bug.
  // Compare a JSON snapshot of the input before and after each call instead.
  for (const step of steps) {
    const before = JSON.stringify(events);
    const next = step(events);
    assert.strictEqual(JSON.stringify(events), before);
    events = next;
  }
  assert.strictEqual(events.length, 2);
});
