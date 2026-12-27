// The day as it is really going (js/plan.js): what the bar moves, what never moves, the gaps, what is saved, and reading a typed line.
// Run: node tests/plan.test.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const load = f => fs.readFileSync(path.join(__dirname, "..", "js", f), "utf8");
const ok = (name, fn) => { fn(); console.log("ok -", name); };

const files = ["config.js", "config-academics.js", "prayer-times.js", "scoring.js", "score-chores.js", "score-health.js", "score-academics.js", "score-money.js",
  "score-personal.js", "score-people.js", "score-levels.js", "storage.js", "sun.js", "prayer-calc.js", "streak.js", "dua.js", "quran.js", "log-deen.js", "log-health.js",
  "log-money.js", "log-people.js", "sleep-dial.js", "log-chores.js", "log-study.js", "log-personal.js", "schedule.js", "plan.js", "isles/things.js"];
const ctx = { console, localStorage: { getItem: () => null, setItem() {} }, TODAY: "2026-11-18" }; // a Wednesday in term
vm.createContext(ctx);
vm.runInContext(files.map(load).join("\n") + "\nfunction todayString() { return TODAY; }\nthis.api = { Plan, Isles, scheduleFor, xpByBranch, configValue, plannedTicks, shiftDate };", ctx);
const { Plan, Isles, xpByBranch, configValue, plannedTicks, shiftDate } = ctx.api;
const TODAY = "2026-11-18", at = (h, m = 0) => h * 60 + m, plain = v => JSON.parse(JSON.stringify(v));
const on = (date, fn) => { ctx.TODAY = date; try { return fn(); } finally { ctx.TODAY = TODAY; } };
const slot = (day, name) => { const r = day.shown.find(row => row.brief.startsWith(name)); return r && [r.at, r.to]; };
const own = (id, more) => ({ id, date: TODAY, activity: "plan", name: "Dentist", on: TODAY, at: "16:00", long: 60, moves: false, ...more });

ok("with the bar where it is, the day is the timetable's", () => {
  const day = Plan.day([], TODAY, at(8));
  assert.deepEqual(slot(day, "ECON"), [at(11), at(11, 50)]);
  assert.equal(day.start, null);
  assert.equal(Plan.story(day), "");
  assert.equal(day.shown.length, day.rows.length);
  assert.equal(day.shown.filter(r => r.kind === "class").every(r => r.still && !r.thing), true);
});

ok("pulled on, study moves around classes, prayers, food and what is ticked; nothing overlaps", () => {
  for (let start = at(8); start <= Plan.LATEST; start += 5) {
    const day = Plan.day([], TODAY, at(8), start), base = new Map(day.rows.map(r => [r.id, r]));
    for (const r of day.shown) {
      const was = base.get(r.id);
      if (r.still) { assert.deepEqual([r.at, r.to], [was.at, was.to]); continue; }
      assert.ok(r.at >= start && r.at >= was.at && r.to <= Math.max(Plan.DAY_END, was.to) && r.to > r.at, `${r.name} at ${start}`);
      for (const b of [...day.shown.filter(o => o !== r), ...(r.at !== was.at ? day.busy : [])]) assert.ok(r.to <= b.at || r.at >= b.to, `${r.name} over ${b.name ?? "a prayer"} from ${start}`);
    }
  }
});

ok("exam prep keeps its full length, and is still there when the rest has to wait", () => {
  const day = Plan.day([], TODAY, at(8), at(19, 40)), [from, to] = slot(day, "PHYS Midterm 2 prep");
  assert.equal(to - from, 90);
  assert.ok(day.shown.length < day.rows.length);
  assert.match(Plan.story(day), /can wait until tomorrow\.$/);
});

ok("the story says what moved and what did not, and never scolds", () => {
  const day = Plan.day([], TODAY, at(8), at(12, 40)), words = Plan.story(day);
  assert.match(words, /moved/);
  assert.match(words, /ASTRO 101 lecture/);
  for (let start = at(8); start <= Plan.LATEST; start += 30) assert.ok(!/miss|fail|late\b|behind|should/i.test(Plan.story(Plan.day([], TODAY, at(8), start))));
});

ok("saved, the bar holds for today and is gone tomorrow; what had to wait is there tomorrow", () => {
  const events = plain(Plan.startAt([], TODAY, at(20), at(20)));
  assert.equal(events.length, 1);
  assert.equal(events[0].activity, "config");
  assert.equal(Plan.day(events, TODAY, at(20)).start, at(20));
  const { waits } = configValue(events, "planDay");
  assert.ok(waits.length > 0);
  on(shiftDate(TODAY, 1), () => {
    const next = Plan.day(events, shiftDate(TODAY, 1), at(9));
    assert.equal(next.start, null);
    assert.deepEqual(plain(next.loose.filter(t => waits.includes(t.id)).map(t => t.id)), plain(waits));
    const thing = next.loose.find(t => t.id === waits[0]), done = plain(thing.step(events));
    assert.ok(plannedTicks(done).has(waits[0]));
    assert.ok(done.filter(e => e.block === waits[0]).every(e => e.date === shiftDate(TODAY, 1)));
    assert.ok(!Plan.day(done, shiftDate(TODAY, 1), at(9)).loose.some(t => t.id === waits[0]));
  });
  on(shiftDate(TODAY, 6), () => assert.ok(!Plan.day(events, shiftDate(TODAY, 6), at(9)).loose.some(t => waits.includes(t.id))));
  assert.deepEqual(plain(Plan.day(plain(Plan.startAt(events, TODAY, at(20), null)), TODAY, at(20)).shown.map(r => [r.id, r.at])), plain(Plan.day([], TODAY, at(20)).shown.map(r => [r.id, r.at])));
});

ok("a tick after moving stays where it is, counts the time it really had, and comes off again", () => {
  const events = plain(Plan.startAt([], TODAY, at(12, 40), at(12, 40))), row = Plan.day(events, TODAY, at(12, 40)).shown.find(r => r.brief.startsWith("ASTRO m")), base = Plan.day([], TODAY, at(8)).shown.find(r => r.id === row.id);
  assert.notEqual(row.at, base.at);
  const done = plain(row.thing.step(events)), again = Plan.day(done, TODAY, at(23)).shown.find(r => r.id === row.id);
  assert.deepEqual([again.at, again.to, again.still], [row.at, row.to, true]);
  assert.equal(done.filter(e => e.block === row.id).length, Math.max(1, Math.round((row.to - row.at) / 30)));
  const back = plain(again.thing.step(done));
  assert.ok(!back.some(e => e.block === row.id));
  assert.deepEqual(slot(Plan.day(plain(Plan.startAt(back, TODAY, at(12, 40), null)), TODAY, at(12, 40)), "ASTRO m"), [base.at, base.to]);
});

ok("a tick where it was planned writes just what the other pages write", () => {
  const row = Plan.day([], TODAY, at(12)).shown.find(r => r.brief.startsWith("ECON")), events = plain(row.thing.step([]));
  assert.ok(events.length > 0 && events.every(e => e.activity === "study" && e.course === "econ" && e.block === row.id));
});

ok("a loose thing goes into the first gap that holds it, can be ticked there, and can be taken out", () => {
  const day = Plan.day([], TODAY, at(12, 40)), chore = day.loose.find(t => t.id === "chore-desk"), gap = Plan.gapFor([], TODAY, at(12, 40), chore.id);
  assert.ok(gap[0] >= at(12, 40));
  const events = plain(Plan.put([], TODAY, at(12, 40), chore.id, gap)), placed = Plan.day(events, TODAY, at(12, 40));
  assert.deepEqual(plain(placed.shown.find(r => r.id === chore.id)).at, gap[0]);
  assert.ok(!placed.loose.some(t => t.id === chore.id));
  assert.ok(placed.placed.some(r => r.id === chore.id));
  const done = plain(placed.shown.find(r => r.id === chore.id).thing.step(events));
  assert.equal(done.filter(e => e.activity === "chore").length, 1);
  assert.equal(Isles.isFull(Plan.day(done, TODAY, at(12, 40)).shown.find(r => r.id === chore.id).thing), true);
  assert.ok(Plan.day(plain(Plan.takeOut(events, TODAY, at(12, 40), chore.id)), TODAY, at(12, 40)).loose.some(t => t.id === chore.id));
  assert.equal(Plan.gapFor([], TODAY, at(21, 58), chore.id), null);
});

ok("Jumu'ah has its hour on a Friday, also when the timetable has ended", () => {
  const friday = "2027-01-15", events = [own("s", { name: "Study", on: friday, at: "13:00", moves: true, long: 60 })];
  on(friday, () => {
    const dhuhr = Isles.prayerTimes(friday)[1], day = Plan.day(events, friday, at(10), Math.floor(dhuhr / 5) * 5);
    const [from] = slot(day, "Study");
    assert.ok(from >= dhuhr + 60, `${from} after ${dhuhr}`);
  });
});

ok("what you add: once, every week, until a day, and skipping one", () => {
  const lecture = own("a", { name: "MATH lecture", days: [1, 3], on: "2026-11-01", until: "2026-12-04", at: "10:00", long: 50 }), names = (events, date) => plain(Plan.ownOn(events, date).map(o => o.event.name));
  assert.deepEqual(names([lecture], "2026-11-16"), ["MATH lecture"]);
  assert.deepEqual(names([lecture], "2026-11-17"), []);
  assert.deepEqual(names([lecture], "2026-12-07"), []);
  assert.deepEqual(names(Plan.skipOwn([lecture], "a", "2026-11-16"), "2026-11-16"), []);
  const rows = Plan.day([lecture, own("b")], TODAY, at(8)).shown;
  assert.equal(rows.find(r => r.own === "a").thing, null); // a class: nothing to tick
  assert.ok(rows.find(r => r.own === "b").thing && rows.find(r => r.own === "b").still);
  assert.deepEqual(names([own("c", { at: null, on: null })], TODAY), []);
  assert.ok(Plan.day([own("c", { at: null, on: null, long: 30 })], TODAY, at(8)).loose.some(t => t.own === "c"));
  assert.ok(!Plan.day([own("c", { at: null, on: "2026-11-20", long: 30 })], TODAY, at(8)).loose.some(t => t.own === "c"));
});

ok("your own study earns like any study, and keeps it when the plan is removed", () => {
  const events = [own("s", { name: "Study phys", moves: true, course: "phys", at: "17:00", long: 60 })], row = Plan.day(events, TODAY, at(16)).shown.find(r => r.own === "s"), done = plain(row.thing.step(events));
  assert.equal(done.filter(e => e.activity === "study" && e.course === "phys").length, 2);
  const xp = xpByBranch(done).academics;
  assert.ok(xp > 0);
  assert.equal(xpByBranch(Plan.removeOwn(done, "s")).academics, xp);
  const dentist = [own("d")], ticked = plain(Plan.day(dentist, TODAY, at(16)).shown.find(r => r.own === "d").thing.step(dentist));
  assert.equal(ticked.length, 2);
  assert.equal(plain(Plan.removeOwn(ticked, "d")).length, 0);
  assert.equal(Object.values(xpByBranch(ticked)).reduce((a, b) => a + b, 0), 0);
});

ok("reads a line the way it is said", () => {
  const read = text => plain(Plan.read(text, TODAY, at(12, 40)));
  const is = (text, want) => { const got = read(text); for (const [key, value] of Object.entries(want)) assert.deepEqual(got[key] ?? null, value, `${text}: ${key} is ${JSON.stringify(got[key])}`); };
  is("Dentist Tue 4pm", { name: "Dentist", on: "2026-11-24", at: "16:00", long: 60, moves: false, days: null });
  is("dentist tomorrow at 9:30 am for 45 min", { name: "Dentist", on: "2026-11-19", at: "09:30", long: 45 });
  is("nap at 3 for 20 min", { name: "Nap", on: TODAY, at: "15:00", long: 20 });
  is("buy milk", { name: "Buy milk", on: null, at: null, long: 30 });
  is("bank friday", { name: "Bank", on: "2026-11-20", at: null });
  is("bank jan 5 at 10:30", { on: "2027-01-05", at: "10:30" });
  is("bank 5 january 10:30", { on: "2027-01-05", at: "10:30" });
  is("study phys tomorrow 2pm for 90 min", { name: "Study phys", on: "2026-11-19", at: "14:00", long: 90, moves: true, course: "phys" });
  is("MATH 125 lecture Mon Wed Fri 10 to 10:50am until Apr 9", { name: "MATH 125 lecture", days: [1, 3, 5], at: "10:00", long: 50, until: "2027-04-09", moves: false });
  is("lab every tuesday 2-4:50pm", { name: "Lab", days: [2], at: "14:00", long: 170 });
  is("halaqa every fri 7pm", { days: [5], at: "19:00" });
  is("gym daily 6pm", { name: "Gym", days: [0, 1, 2, 3, 4, 5, 6], at: "18:00", moves: true });
  is("class 11:30-1pm", { at: "11:30", long: 90 });
  is("meeting wed 9am", { on: "2026-11-25" }); // nine has gone today
  is("meeting wed 5pm", { on: TODAY });
  is("read 20 pages", { name: "Read 20 pages", at: null });
  is("call sunil sat", { name: "Call sunil", on: "2026-11-21" });
  is("feb 30 party 5pm", { at: "17:00" });
  is("4pm", { name: "" });
  is("study physics 7:30pm", { course: "phys", at: "19:30" });
  is("study economics", { course: "econ" });
  is("study history 5pm", { course: null });
  is("CMPUT 175 study 8pm", { course: "cmput", moves: true, at: "20:00", name: "CMPUT 175 study" });
});

ok("names beside a pill are short but say enough", () => {
  assert.equal(Plan.brief("ECON: this week’s lecture slides"), "ECON lecture slides");
  assert.equal(Plan.brief("ECON Chapters 1–2: videos parts 3–4 + practice questions"), "ECON Chapters 1–2");
  assert.equal(Plan.brief("Book the ECON midterm, then ECON Chapters 1–2"), "Book the ECON midterm");
  assert.equal(Plan.brief("Dishes"), "Dishes");
});

ok("every day of the timetable can be drawn, and pulled at any hour", () => {
  for (let d = "2026-10-15"; d < "2026-12-28"; d = shiftDate(d, 1)) on(d, () => {
    for (const start of [undefined, at(9), at(14), at(18), at(21, 30)]) { const day = Plan.day([], d, at(9), start); for (const r of day.shown) assert.ok(r.to > r.at && r.brief, `${d} ${r.name} ${r.at} ${r.to} ${r.brief}`); Plan.story(day); }
  });
});
