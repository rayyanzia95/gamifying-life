// What the Lanterns look's places show (js/isles/places.js). Run: node tests/isles-places.test.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const load = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const ok = (name, fn) => { fn(); console.log("ok -", name); };

const TODAY = "2026-11-18", AT = 15 * 60 + 41; // a Wednesday; the week began on Sunday the 15th
const ctx = { console, localStorage: { getItem: () => null, setItem() {} } };
vm.createContext(ctx);
const files = ["config.js", "config-academics.js", "prayer-times.js", "scoring.js", "score-chores.js", "score-health.js", "score-academics.js", "score-money.js",
  "score-personal.js", "score-people.js", "score-levels.js", "storage.js", "sun.js", "prayer-calc.js", "streak.js", "dua.js", "quran.js", "log-deen.js", "log-health.js",
  "log-money.js", "log-people.js", "sleep-dial.js", "log-chores.js", "log-study.js", "log-personal.js", "schedule.js", "plan.js", "study-world/plan.js", "isles/things.js", "isles/places.js"];
vm.runInContext(files.map(f => load("js/" + f)).join("\n") + `\nfunction todayString() { return "${TODAY}"; }\nthis.api = { Isles, Places, BRANCHES, shiftDate };`, ctx);
const { Isles, Places, BRANCHES, shiftDate } = ctx.api;
const plain = value => JSON.parse(JSON.stringify(value));
const place = (branch, events = [], today = TODAY) => Places.of(branch, events, today, AT);
const many = (n, make) => Array.from({ length: n }, (_, i) => make(i));

ok("every place can be drawn from nothing", () => {
  for (const { id } of BRANCHES) assert.ok(place(id), id);
  assert.deepEqual(plain(Places.sky([], TODAY, AT)), { days: 0, shown: 0, lit: { deen: 0, chores: 0, health: 0, academics: 0, money: 0, personal: 0, people: 0 } });
});

ok("the moon grows with the Quran, is full the day it is finished, and starts again after", () => {
  assert.equal(place("deen", [{ date: "2026-11-12", activity: "quran", amount: 2 }, { date: TODAY, activity: "quran", amount: 0.5 }]).juz, 2.5);
  const all = [{ date: "2026-11-12", activity: "quran", amount: 29 }, { date: TODAY, activity: "quran", amount: 1 }];
  assert.equal(place("deen", all).juz, 30);
  assert.equal(place("deen", all, "2026-11-19").juz, 0);
});

ok("a window for each fard, lit when it is prayed", () => {
  const { windows } = place("deen", [{ date: TODAY, prayer: "asr", set: "fard" }]);
  assert.deepEqual(plain(windows.map(w => w.lit)), [false, false, true, false, false]);
});

ok("a gap never lets go of a hold, and the thirteenth workout starts a new cliff", () => {
  const sessions = n => many(n, i => ({ date: shiftDate("2026-06-01", i * 9), activity: "exercise" }));
  assert.deepEqual(plain([0, 1, 12, 13, 24, 25].map(n => place("health", sessions(n)).holds)), [0, 1, 12, 1, 12, 1]);
  assert.equal(place("health", sessions(25)).climbed, 2);
});

ok("the piles are the next exams, nearest first, with a book for each block in the window", () => {
  const events = [{ date: TODAY, activity: "study", course: "phys" }, { date: "2026-11-06", activity: "study", course: "phys" }, { date: "2026-11-01", activity: "study", course: "phys" }];
  const { piles } = place("academics", events);
  assert.deepEqual(plain(piles.map(p => [p.name, p.done, p.of])), [["PHYS", 2, 10], ["ASTRO", 0, 4], ["CMPUT", 0, 10]]);
  assert.equal(piles[2].when, "from Nov 23");
  assert.equal(place("academics", piles[0].step(events)).piles[0].done, 3);
});

ok("a full pile still takes another block, and never takes one away", () => {
  const events = many(12, () => ({ date: TODAY, activity: "study", course: "phys" })), [pile] = place("academics", events).piles;
  assert.equal(pile.done, 10);
  assert.equal(pile.step(events).length, 13);
});

ok("with no exams left the piles are this week's study", () => {
  const today = "2026-12-28", { piles, exams } = place("academics", [{ date: today, activity: "study", course: "econ" }, { date: "2026-12-20", activity: "study", course: "phys" }], today);
  assert.equal(exams, 0);
  assert.deepEqual(plain(piles.map(p => [p.name, p.done])), [["ECON", 1], ["PHYS", 0], ["CMPUT", 0]]);
});

ok("the island has this term's blocks only, and a new one only adds to the end", () => {
  const events = [{ date: "2026-08-30", activity: "study", course: "phys" }, { date: "2026-10-02", activity: "study", course: "econ" }, { date: TODAY, activity: "study", course: "phys" }], { term } = place("academics", events);
  assert.deepEqual(plain(term.tiles), [2, 0]);
  assert.equal(term.courses[0].hours, 0.5);
  assert.deepEqual(plain(place("academics", [...events, { date: TODAY, activity: "study", course: "astro" }]).term.tiles), [2, 0, 3]);
});

ok("the jar fills toward the goal and the receipt is this week's", () => {
  assert.equal(place("money").goal, null);
  const events = [{ date: "2026-11-01", activity: "savings-goal", name: "Shoes", cents: 30000 }, { date: "2026-11-02", activity: "deposit", cents: 18600 }, { date: "2026-11-15", activity: "budget", cents: 10000 }, { date: "2026-11-14", activity: "spend", cents: 999, category: "fun" }, { date: TODAY, activity: "spend", cents: 1250, category: "food" }], m = place("money", events);
  assert.equal(m.share, 0.62);
  assert.deepEqual(plain(m.lines), [{ name: "Food out", cents: 1250 }]);
  assert.equal(m.left, 8750);
});

ok("people live in two houses, and a window is lit from the talk until Sunday", () => {
  const person = (name, group) => ({ id: name, date: "2026-10-01", activity: "person", name, group }), said = (name, date) => ({ date, activity: "contact", name, kind: "call" });
  const events = [person("Dadi", "lahore"), person("Zain", "friends"), person("Amina", "family"), said("Dadi", "2026-11-16"), said("Zain", "2026-11-14")];
  const { houses, lit, of } = place("people", events);
  assert.deepEqual(plain(houses.map(h => [h.name, h.windows.map(w => [w.name, w.lit])])), [["Lahore", [["Dadi", true]]], ["Here", [["Zain", false], ["Amina", false]]]]);
  assert.deepEqual([lit, of], [1, 3]);
  const crowd = many(9, i => person(`P${i}`, "friends"));
  assert.deepEqual(plain(place("people", [...crowd, said("P0", TODAY)]).houses[1].windows.map(w => w.name)), ["P1", "P2", "P3", "P4", "P5", "P6"]);
});

ok("every chore keeps its own room when others are done, and one added by hand gets one too", () => {
  const names = events => plain(place("chores", events).rooms.map(r => r.kind)), start = names([]);
  assert.deepEqual(start, ["room", "dusting", "desk", "folding", "ironing", "washroom", "laundry", "dishes"]);
  assert.deepEqual(names([{ date: TODAY, activity: "chore", chore: "desk" }]), start);
  const own = [{ date: "2026-11-01", activity: "config", key: "chores", value: { list: [{ id: "bins", name: "Bins", xp: 5 }], archived: ["ironing"] } }], { rooms } = place("chores", own);
  assert.deepEqual(plain([rooms.length, rooms.at(-1).kind, rooms.at(-1).name]), [8, "own", "Bins"]);
  const dishes = place("chores", [{ date: TODAY, activity: "chore", chore: "dishes" }]);
  assert.deepEqual([dishes.rooms.at(-1).done, dishes.rooms.at(-1).of, dishes.done], [1, 3, 0]);
});

ok("a book finished today stays open on its last page until tomorrow", () => {
  const events = [{ id: "bk", date: "2026-11-01", activity: "book", title: "Dune", pages: 400 }, { date: TODAY, activity: "read", book: "bk", page: 400 }];
  assert.equal(place("personal", events).share, 1);
  assert.equal(place("personal", events, "2026-11-19").book, null);
});

ok("the sky counts days before today with something in them, and lights today's lanterns", () => {
  const events = [{ date: "2026-11-16", prayer: "fajr", set: "fard" }, { date: "2026-11-16", activity: "journal" }, { date: "2026-11-17", activity: "person", name: "Zain", group: "friends" }, { date: TODAY, activity: "journal" }], { days, lit } = Places.sky(events, TODAY, AT);
  assert.equal(days, 1);
  assert.equal(lit.personal, 0.5);
  assert.equal(lit.deen, 0);
});

ok("what can be tapped in a picture is one of its things", () => {
  for (const branch of ["chores", "academics"]) for (const t of Places.taps(branch, [], TODAY)) assert.ok(t.id && t.branch === branch && typeof t.step === "function");
  assert.equal(Places.taps("deen", [], TODAY).length, 0);
});
