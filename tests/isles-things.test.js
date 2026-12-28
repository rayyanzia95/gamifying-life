// The new looks' data layer (js/isles/things.js): what each thing says, and that a tap writes the same events the other pages write.
// Run: node tests/isles-things.test.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const load = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const ok = (name, fn) => { fn(); console.log("ok -", name); };

const TODAY = "2026-11-18", AT = 15 * 60 + 41; // a Wednesday in term, 3:41 pm, just after Asr
const ctx = { console, localStorage: { getItem: () => null, setItem() {} } };
vm.createContext(ctx);
const files = ["config.js", "config-academics.js", "prayer-times.js", "scoring.js", "score-chores.js", "score-health.js", "score-academics.js", "score-money.js",
  "score-personal.js", "score-people.js", "score-levels.js", "storage.js", "sun.js", "prayer-calc.js", "streak.js", "dua.js", "quran.js", "log-deen.js", "log-health.js",
  "log-money.js", "log-people.js", "sleep-dial.js", "log-chores.js", "log-study.js", "log-personal.js", "schedule.js", "plan.js", "isles/things.js"];
vm.runInContext(files.map(f => load("js/" + f)).join("\n") + `\nfunction todayString() { return "${TODAY}"; }\nthis.api = { Isles, BRANCHES, scheduleFor, scoreEvent };`, ctx);
const { Isles, BRANCHES } = ctx.api;
const things = (branch, events = []) => Isles.thingsOn(branch, events, TODAY, AT), get = (branch, id, events = []) => things(branch, events).find(t => t.id === id);
const plain = value => JSON.parse(JSON.stringify(value));
const step = (branch, id, events = []) => plain(get(branch, id, events).step(events));

ok("every branch has things, each named, iconed and countable, at most eight to an island", () => {
  for (const { id } of BRANCHES) {
    const list = things(id);
    if (id !== "people") assert.ok(list.length > 0, id); // no people saved yet
    assert.ok(list.length <= 8, id);
    for (const t of list) assert.ok(t.id && t.name && t.icon && t.of > 0 && t.done >= 0 && typeof t.on === "function" && (t.step || t.sheet), `${id} ${t.id}`);
  }
});

ok("a prayer waits for its time, ticks the fard, and a ticked one opens its extras", () => {
  assert.equal(get("deen", "maghrib").closed, true);
  assert.equal(get("deen", "asr").closed, false);
  const events = step("deen", "asr");
  assert.deepEqual(events, [{ date: TODAY, prayer: "asr", set: "fard" }]);
  assert.equal(get("deen", "asr", events).sheet, "prayer");
  assert.deepEqual(Array.from(Isles.prayerExtras(events, "asr", TODAY), e => e.id), ["onTime", "jamaah", "masjid", "sunnah-before"]);
  assert.equal(Isles.prayerExtras([], "asr", TODAY).length, 0);
  const masjid = plain(Isles.prayerExtras(events, "asr", TODAY)[2].step(events));
  assert.equal(get("deen", "asr", masjid).note, "masjid");
  assert.equal(get("deen", "asr", masjid).gold, true);
});

ok("the Dhuhr sunnah fills two rakah at a time, then empties", () => {
  let events = step("deen", "dhuhr");
  const sunnah = () => Isles.prayerExtras(events, "dhuhr", TODAY).find(e => e.id === "sunnah"), seen = [];
  for (let i = 0; i < 4; i++) { events = plain(sunnah().step(events)); seen.push(sunnah().note); }
  assert.deepEqual(seen, ["2 of 6", "4 of 6", "6 of 6", "0 of 6"]);
});

ok("Quran fills to the daily goal and then starts over", () => {
  let events = [];
  const quran = get("deen", "quran");
  for (let i = 0; i < quran.of; i++) events = step("deen", "quran", events);
  assert.ok(Isles.isFull(get("deen", "quran", events)));
  assert.deepEqual(step("deen", "quran", events), []);
});

ok("what counts goes on past its goal, and can be taken back one at a time", () => {
  let events = [];
  for (let i = 0; i < 9; i++) events = step("health", "water", events);
  assert.equal(events[0].water, 9);
  const water = Isles.thingsOn("health", events, TODAY, AT).find(t => t.id === "water"), [more, less] = water.more;
  assert.equal(more.step(events)[0].water, 10);
  assert.equal(less.step(events)[0].water, 8);
  const quran = Isles.thingsOn("deen", [{ date: TODAY, activity: "quran", amount: 1 }], TODAY, AT).find(t => t.id === "quran");
  assert.equal(quran.more[0].step([{ date: TODAY, activity: "quran", amount: 1 }])[0].amount, 1.5);
});

ok("a meal keeps its rating and a junk one still lights, softer", () => {
  const events = [{ date: TODAY, activity: "diet", breakfast: "healthy", lunch: "junk" }];
  assert.ok(Isles.isFull(get("health", "lunch", events)));
  assert.ok(get("health", "lunch", events).shine < get("health", "breakfast", events).shine);
  assert.equal(get("health", "dinner", events).sheet, "meal");
});

ok("a night saves as bed and wake, also when bed is after midnight", () => {
  const save = night => plain(Isles.saveNight(TODAY, night)([]))[0];
  assert.deepEqual([save({ bed: 22 * 60 + 40, up: 31 * 60 }).bed, save({ bed: 22 * 60 + 40, up: 31 * 60 }).wake], ["22:40", "07:00"]);
  const late = [save({ bed: 25 * 60, up: 32 * 60 })], night = Isles.night(late, TODAY);
  assert.deepEqual([late[0].bed, night.bed, night.up, night.logged], ["01:00", 25 * 60, 32 * 60, true]);
  assert.equal(Isles.night([], TODAY).logged, false);
});

ok("each part of the day starts with its prayer and has at most five things, none twice", () => {
  for (let part = 0; part < 5; part++) {
    const ids = Array.from(Isles.partOfDay(part, [], TODAY, AT), t => t.id);
    assert.equal(ids[0], ["fajr", "dhuhr", "asr", "maghrib", "isha"][part]);
    assert.ok(ids.length >= 3 && ids.length <= 5, ids.join());
    assert.equal(new Set(ids).size, ids.length);
  }
});

ok("the sun stands between the prayer that has opened and the next one", () => {
  const now = Isles.dayNow(TODAY, AT);
  assert.equal(now.part, 2);
  assert.ok(now.along > 0.5 && now.along < 0.7);
  assert.equal(Isles.dayNow(TODAY, 60).before, true);
  assert.equal(Isles.dayNow(TODAY, 23 * 60 + 59).part, 4);
  assert.ok(Isles.dayNow(TODAY, 23 * 60 + 59).along <= 1);
});

ok("a planned study block writes the Planner's own events, and unticks cleanly", () => {
  const row = Isles.dayRows([], TODAY, AT).find(r => r.kind === "study"), events = plain(row.thing.step([]));
  assert.ok(events.length > 0 && events.every(e => e.activity === "study" && e.block === row.thing.id));
  assert.deepEqual(plain(Isles.dayRows(events, TODAY, AT).find(r => r.thing?.id === row.thing.id).thing.step(events)), []);
});

ok("a day runs in order; only yesterday's prayers can still be ticked; the future waits (except deadlines)", () => {
  const rows = Isles.dayRows([], TODAY, AT);
  assert.ok(rows.every((r, i) => i === 0 || r.at >= rows[i - 1].at));
  const prayers = date => Isles.dayRows([], date, AT).filter(r => r.kind === "prayer").map(r => r.thing.closed);
  assert.ok(prayers("2026-11-17").every(c => !c));
  assert.ok(prayers("2026-11-15").every(c => c));
  assert.ok(prayers("2026-11-20").every(c => c));
  assert.ok(Isles.dayRows([], "2026-11-20", AT).every(r => !r.thing || r.thing.deadline || r.thing.closed));
});

ok("deadlines group by day, midnight ones last, and open old ones are kept apart", () => {
  const { open, next } = Isles.comingUp([], TODAY);
  assert.ok(open.every(g => g.date < TODAY) && next.every(g => g.date >= TODAY));
  assert.deepEqual([Isles.timeOf("11:00 a.m."), Isles.timeOf("12:55 p.m."), Isles.timeOf("Sun night")], [660, 775, Isles.NO_TIME]);
  assert.equal(Isles.timeWords("Sun night"), "by midnight");
  const first = next[0].things[0], ticked = plain(first.step([]));
  assert.ok(Isles.isFull(Isles.comingUp(ticked, TODAY).next[0].things[0]));
});

ok("a person stays in place when ticked, and names survive as typed", () => {
  const people = ["Amina", "Bilal <b>"].map((name, i) => ({ date: `2026-10-0${i + 1}`, activity: "person", name, group: "family", rhythm: "weekly" }));
  const order = events => things("people", events).map(t => t.name);
  assert.equal(Isles.thingsOn("people", [{ ...people[0], name: "Muhammad Abdurrahman" }], TODAY, 900)[0].label, "Muhammad A.");
  const before = order(people), after = order([...people, { date: TODAY, activity: "contact", name: before[0], group: "family", kind: "call" }]);
  assert.deepEqual(Array.from(after), Array.from(before));
});

ok("levels cover every branch and the whole", () => {
  const levels = Isles.levels([]);
  assert.equal(levels.overall.level, 1);
  assert.ok(BRANCHES.every(b => levels[b.id].cost > 0));
});
