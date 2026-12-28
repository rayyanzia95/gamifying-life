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
const own = (id, more) => ({ id, date: TODAY, activity: "plan", name: "Dentist", on: TODAY, at: "16:00", long: 60, ...more });

ok("with the bar where it is, the day is the timetable's", () => {
  const day = Plan.day([], TODAY, at(8));
  assert.deepEqual(slot(day, "ECON"), [at(11), at(11, 50)]);
  assert.equal(day.start, null);
  assert.equal(Plan.story(day), "");
  assert.equal(day.shown.length, day.rows.length);
  assert.equal(day.shown.filter(r => r.kind === "class").every(r => r.still && !r.thing), true);
});

ok("pulled on, study moves around classes, prayers, food and what is ticked; nothing overlaps", () => {
  for (let start = at(8); start <= Plan.latest(at(8)); start += 5) {
    const day = Plan.day([], TODAY, at(8), start), base = new Map(day.rows.map(r => [r.id, r]));
    for (const r of day.shown) {
      const was = base.get(r.id);
      if (r.still) { assert.deepEqual([r.at, r.to], [was.at, was.to]); continue; }
      assert.ok(r.at >= start && r.at >= was.at && r.to <= Math.max(Plan.endFor(start), was.to) && r.to > r.at, `${r.name} at ${start}`);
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
  for (let start = at(8); start <= Plan.latest(at(8)); start += 30) assert.ok(!/miss|fail|late\b|behind|should/i.test(Plan.story(Plan.day([], TODAY, at(8), start))));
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
  assert.equal(Plan.gapFor([], TODAY, at(26, 53), chore.id), null);
});

ok("Jumu'ah has its hour on a Friday, also when the timetable has ended", () => {
  const friday = "2027-01-15", events = [own("s", { name: "Study", on: friday, at: "13:00", long: 60 })];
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
  const events = [own("s", { name: "Study phys", course: "phys", at: "17:00", long: 60 })], row = Plan.day(events, TODAY, at(16)).shown.find(r => r.own === "s"), done = plain(row.thing.step(events));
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
  is("Dentist Tue 4pm", { name: "Dentist", on: "2026-11-24", at: "16:00", long: 60, days: null });
  is("dentist tomorrow at 9:30 am for 45 min", { name: "Dentist", on: "2026-11-19", at: "09:30", long: 45 });
  is("nap at 3 for 20 min", { name: "Nap", on: TODAY, at: "15:00", long: 20 });
  is("buy milk", { name: "Buy milk", on: null, at: null, long: 30 });
  is("bank friday", { name: "Bank", on: "2026-11-20", at: null });
  is("bank jan 5 at 10:30", { on: "2027-01-05", at: "10:30" });
  is("bank 5 january 10:30", { on: "2027-01-05", at: "10:30" });
  is("study phys tomorrow 2pm for 90 min", { name: "Study phys", on: "2026-11-19", at: "14:00", long: 90, course: "phys" });
  is("MATH 125 lecture Mon Wed Fri 10 to 10:50am until Apr 9", { name: "MATH 125 lecture", days: [1, 3, 5], at: "10:00", long: 50, until: "2027-04-09" });
  is("lab every tuesday 2-4:50pm", { name: "Lab", days: [2], at: "14:00", long: 170 });
  is("halaqa every fri 7pm", { days: [5], at: "19:00" });
  is("gym daily 6pm", { name: "Gym", days: [0, 1, 2, 3, 4, 5, 6], at: "18:00" });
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
  is("CMPUT 175 study 8pm", { course: "cmput", at: "20:00", name: "CMPUT 175 study" });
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

ok("by its name: study, chores and most of what you type may move; what has a place to be stays", () => {
  const moves = text => Plan.mayMove(Plan.read(text, TODAY, at(9)));
  for (const text of ["lunch 4pm", "nap 3pm", "call mom 7pm", "study 5pm", "gym daily 6pm", "work on essay 5pm", "prep for final 5pm", "groceries 5pm"]) assert.ok(moves(text), text);
  for (const text of ["dentist 4pm", "MATH lecture mon wed 10am", "class 2pm", "work 5pm", "dinner with Hassan 7pm", "halaqa fri 7pm", "halaqa every fri 7pm", "chai every sunday 5pm", "doctor's appointment 3pm"]) assert.ok(!moves(text), text);
  assert.ok(!Plan.mayMove({ name: "Nap", stays: true }) && Plan.mayMove({ name: "Dentist", stays: false }));
});

ok("late in the evening the bar still goes on, and things may end after ten", () => {
  const date = "2027-01-20", day = on(date, () => Plan.day([own("n", { name: "Study", on: date, at: "22:00", long: 60 })], date, at(21, 40), at(22, 30)));
  assert.deepEqual(slot(day, "Study"), [at(22, 30), at(23, 30)]);
  assert.ok(Plan.latest(at(21, 40)) === at(25, 30) && Plan.latest(at(12)) === at(21, 30));
});

ok("on a day with nothing to move, the bar says where new things will go", () => {
  const day = "2027-01-20";
  on(day, () => {
    assert.match(Plan.story(Plan.day([], day, at(15), at(17))), /Nothing needs to move\. What you fit in goes after 5:00\./);
    const events = plain(Plan.startAt([], day, at(15), at(18)));
    assert.ok(Plan.gapFor(events, day, at(15), "chore-desk")[0] >= at(18));
  });
});

ok("what you typed and didn't do goes on to the next day by itself, and the next, until it is done", () => {
  const next = shiftDate(TODAY, 1), third = shiftDate(TODAY, 2), id = `own.${TODAY}.n`, nap = own("n", { name: "Nap", at: "21:00", long: 20 }), dentist = own("d"), club = own("w", { name: "Chai", days: [3], at: "20:00" }), all = [nap, dentist, club];
  const names = (events, date) => plain(Plan.ownOn(events, date).map(o => o.event.name));
  assert.deepEqual(names(all, TODAY), ["Nap", "Dentist", "Chai"]);
  on(next, () => {
    assert.deepEqual(names(all, next), ["Nap"]); // the dentist was yesterday, and Chai comes back next week
    assert.deepEqual(names(all, TODAY), ["Dentist", "Chai"]);
    assert.deepEqual(names(all, third), []);
  });
  on(third, () => {
    const row = Plan.day(all, third, at(12)).shown.find(r => r.own === "n");
    assert.deepEqual([row.at, row.to], [at(21, 20), at(21, 40)]); // Dishes are at nine
    assert.equal(row.note, "from Wednesday");
    const done = plain(row.thing.step(all));
    assert.equal(done.find(e => e.block === id).date, third);
    assert.ok(Isles.isFull(Plan.day(done, third, at(12)).shown.find(r => r.own === "n").thing));
    on(shiftDate(TODAY, 3), () => { assert.deepEqual(names(done, shiftDate(TODAY, 3)), []); assert.deepEqual(names(done, third), ["Nap"]); });
  });
});

ok("coming over, it takes a free place: its own time, or the first gap after it", () => {
  const day = "2027-01-20", before = "2027-01-19", events = [own("a", { name: "Dentist", on: day, at: "15:30" }), own("b", { name: "Nap", on: before, at: "15:45", long: 30 }), own("c", { name: "Lunch", on: before, at: "14:30", long: 30 }), own("x", { name: "Marathon errands", on: before, at: "09:00", long: 720 })];
  on(day, () => {
    const now = Plan.day(events, day, at(9));
    assert.deepEqual(slot(now, "Lunch"), [at(14, 30), at(15)]);
    assert.ok(slot(now, "Nap")[0] >= at(16, 30));
    assert.ok(!slot(now, "Marathon"));
    const waiting = now.loose.find(t => t.own === "x"); // no room for it: it waits in the list, nothing is lost
    assert.equal(waiting.note, "from Tuesday");
    const put = plain(Plan.put(events, day, at(9), waiting.id, [at(9), at(12)]));
    assert.deepEqual(slot(Plan.day(put, day, at(9)), "Marathon"), [at(9), at(12)]);
  });
});

ok("study from the timetable that wasn't done waits in the next day's list, but not for an exam that has been", () => {
  const loose = date => on(date, () => plain(Plan.day([], date, at(9)).loose.filter(t => t.id.startsWith("b.")).map(t => t.name))), has = (date, name) => loose(date).some(n => n.startsWith(name));
  assert.ok(has("2026-11-19", "ASTRO: this week") && has("2026-11-19", "PHYS Midterm 2 prep") && !has("2026-11-19", "Dishes"));
  assert.ok(!has("2026-11-20", "PHYS Midterm 2 prep"));
  assert.equal(new Set(loose("2026-11-19")).size, loose("2026-11-19").length);
  assert.deepEqual([loose("2026-12-23"), loose("2026-12-27")], [[], []]);
});

ok("one thing can be slid to another time: it holds that time, what was there makes room, and nothing else moves", () => {
  const events = [own("n", { name: "Nap", at: "20:00", long: 30 }), own("c", { name: "Call mom", at: "20:30", long: 20 }), own("d", { at: "21:00", long: 30 })], date = "2026-12-28", mine = events.map(e => ({ ...e, on: date }));
  on(date, () => {
    const id = `own.${date}.n`, before = Plan.day(mine, date, at(12)), held = Plan.day(mine, date, at(12), undefined, { id, at: at(20, 30) }), saved = plain(Plan.move(mine, date, at(12), date, id, at(20, 30))), day = Plan.day(saved, date, at(12));
    assert.equal(before.moved, false);
    assert.deepEqual(plain(held.shown.map(r => [r.id, r.at, r.to])), plain(day.shown.map(r => [r.id, r.at, r.to]))); // what is seen while sliding is what is saved
    assert.deepEqual([slot(day, "Nap"), slot(day, "Call mom"), slot(day, "Dentist")], [[at(20, 30), at(21)], [at(21, 30), at(21, 50)], [at(21), at(21, 30)]]);
    assert.equal(day.moved, true);
    const twice = Plan.day(plain(Plan.move(saved, date, at(12), date, `own.${date}.c`, at(20, 45))), date, at(12)); // the last one slid has its time, also over one that was slid before
    assert.deepEqual([slot(twice, "Call mom"), slot(twice, "Nap")], [[at(20, 45), at(21, 5)], [at(21, 30), at(22)]]);
    const back = Plan.day(plain(Plan.putBack(saved, date, at(12))), date, at(12));
    assert.deepEqual([back.moved, slot(back, "Nap"), slot(back, "Call mom")], [false, [at(20), at(20, 30)], [at(20, 30), at(20, 50)]]);
  });
});

ok("a slid thing keeps its time when the bar is pulled to before it, follows when the bar passes it, and stays put through a tick", () => {
  const date = "2026-12-28", id = `own.${date}.n`, mine = [own("n", { name: "Nap", on: date, at: "15:30", long: 30 })];
  on(date, () => {
    const slid = plain(Plan.move(mine, date, at(12), date, id, at(20)));
    assert.deepEqual(slot(Plan.day(slid, date, at(12), at(18)), "Nap"), [at(20), at(20, 30)]);
    assert.ok(slot(Plan.day(slid, date, at(12), at(20, 45)), "Nap")[0] >= at(20, 45));
    const step = events => plain(Plan.day(events, date, at(12)).shown.find(r => r.id === id).thing.step(events)), ticked = step(slid), un = step(ticked);
    for (const events of [ticked, un]) assert.deepEqual(slot(Plan.day(events, date, at(12)), "Nap"), [at(20), at(20, 30)]);
    assert.equal(Plan.day(ticked, date, at(12)).shown.find(r => r.id === id).slides, false);
  });
});

ok("what can be slid: study and what you typed, also on a day to come; not classes, exams, weekly things or a day gone by", () => {
  const next = shiftDate(TODAY, 1), last = shiftDate(TODAY, -1), all = [own("d"), own("n", { name: "Nap", on: next, at: "21:00", long: 20 }), own("w", { name: "Chai", days: [3], at: "20:00" }), own("p", { on: last })];
  const day = Plan.day(all, TODAY, at(8)), of = name => day.shown.find(r => r.brief.startsWith(name));
  assert.deepEqual([of("Dentist").slides, of("Chai").slides, day.shown.some(r => r.kind === "class" && r.slides), day.shown.filter(r => r.kind === "study").every(r => r.slides)], [true, false, false, true]);
  assert.equal(Plan.day(all, last, at(8)).shown.some(r => r.slides), false);
  assert.deepEqual(slot(Plan.day(plain(Plan.move(all, TODAY, at(8), TODAY, of("Dentist").id, at(20, 30))), TODAY, at(8)), "Dentist"), [at(20, 30), at(21, 30)]);
  const later = plain(Plan.move(all, TODAY, at(8), next, `own.${next}.n`, at(17)));
  assert.deepEqual(slot(Plan.day(later, next, at(8)), "Nap"), [at(17), at(17, 20)]);
  on(next, () => assert.deepEqual(slot(Plan.day(later, next, at(8)), "Nap"), [at(17), at(17, 20)]));
  assert.equal(xpByBranch(later).overall, xpByBranch(all).overall);
  const free = Plan.day([], TODAY, at(8)).loose[0].id, fitted = plain(Plan.put([], TODAY, at(8), free, [at(20), at(20, 30)])), moved = plain(Plan.move(fitted, TODAY, at(8), TODAY, free, at(21))); // what was fitted in can be slid too
  assert.equal(Plan.day(moved, TODAY, at(8)).shown.find(r => r.id === free).at, at(21));
});

ok("into the trash: what you typed is gone, a weekly thing is skipped once, study is off that day, and what was fitted in goes back to the list", () => {
  const events = [own("n", { name: "Nap", at: "21:00", long: 20 }), own("w", { name: "Chai", days: [3], at: "20:00" })], day = Plan.day(events, TODAY, at(8)), of = name => day.shown.find(r => r.brief.startsWith(name)), away = (list, row) => plain(Plan.bin(list, TODAY, at(8), TODAY, row.id)), xp = xpByBranch(events).overall;
  assert.deepEqual([of("Nap").bin, of("Chai").bin, of("PHYS Midterm 2 prep").bin, day.shown.find(r => r.kind === "class").bin], ["remove", "skip", "off", null]);
  let { events: next, words } = away(events, of("Nap"));
  assert.deepEqual([words, next.length], ["Nap removed", 1]);
  ({ events: next, words } = away(events, of("Chai")));
  assert.deepEqual([words, next.find(e => e.id === "w").skip], ["No Chai this Wednesday", [TODAY]]);
  const study = of("PHYS Midterm 2 prep");
  ({ events: next, words } = away(events, study));
  assert.match(words, /is off today$/);
  assert.equal(Plan.day(next, TODAY, at(8)).shown.some(r => r.id === study.id), false);
  assert.equal(Plan.day(next, TODAY, at(8)).loose.some(t => t.id === study.id), false);
  on(shiftDate(TODAY, 1), () => assert.equal(Plan.day(next, shiftDate(TODAY, 1), at(8)).loose.some(t => t.id === study.id), false)); // thrown away, it doesn't come along either
  assert.equal(xpByBranch(next).overall, xp);
  const free = day.loose[0].id, fitted = plain(Plan.put(events, TODAY, at(8), free, [at(21, 30), at(22)]));
  ({ events: next, words } = away(fitted, { id: free }));
  assert.match(words, /back on the list$/);
  assert.ok(Plan.day(next, TODAY, at(8)).loose.some(t => t.id === free));
});

ok("every day of the timetable still says where the trash takes each thing", () => {
  for (const date of ["2026-11-20", "2026-12-08"]) for (const r of Plan.day([], date, at(8)).shown) assert.equal(r.bin, ["study", "chore", "msa"].includes(r.kind) ? "off" : null, r.name);
});

ok("what had its time and isn't ticked is asked about; what you did is ticked, and the rest of the day moves on from now", () => {
  const date = "2026-12-28", mine = [own("a", { name: "Lunch", on: date, at: "13:00", long: 30 }), own("b", { name: "Study physics", on: date, at: "14:00", long: 60, course: "phys" }), own("c", { name: "Nap", on: date, at: "15:45", long: 30 }), own("d", { name: "Call mom", on: date, at: "16:15", long: 20 }), own("e", { on: date, at: "13:30", long: 30 })], id = k => `own.${date}.${k}`;
  on(date, () => {
    const now = at(16), list = events => plain(Plan.passed(events, date, now).map(p => p.name));
    assert.deepEqual(list(mine), ["Lunch", "Study physics"]); // not the dentist, which can't be done later, and not the nap, which is under way
    const next = plain(Plan.catchUp(mine, date, now, [id("a")])), day = Plan.day(next, date, now);
    assert.ok(Isles.isFull(day.shown.find(r => r.id === id("a")).thing));
    assert.deepEqual([slot(day, "Lunch"), slot(day, "Dentist"), slot(day, "Nap")], [[at(13), at(13, 30)], [at(13, 30), at(14)], [at(15, 45), at(16, 15)]]);
    const study = slot(day, "Study"), call = slot(day, "Call");
    assert.ok(study[0] >= now && call[0] >= now && (study[1] <= call[0] || call[1] <= study[0]));
    assert.deepEqual(list(next), []);
    assert.deepEqual(plain(Plan.passed(next, date, study[1]).map(p => p.name)).includes("Study physics"), true); // and again, once its new time has passed
    const all = plain(Plan.catchUp(mine, date, now, [id("a"), id("b")]));
    assert.equal(Plan.startOf(all, date), null); // all done: nothing moves
    assert.deepEqual(slot(Plan.day(all, date, now), "Call"), [at(16, 15), at(16, 35)]);
    const back = Plan.day(plain(Plan.putBack(next, date, now)), date, now);
    assert.deepEqual([slot(back, "Study"), slot(back, "Nap")], [[at(14), at(15)], [at(15, 45), at(16, 15)]]);
  });
});

ok("what came along from yesterday is asked about once a day, and a yes counts for yesterday", () => {
  const date = "2026-12-28", next = "2026-12-29", mine = [own("b", { name: "Study physics", on: date, at: "19:00", long: 60, course: "phys" }), own("c", { name: "Nap", on: date, at: "20:30", long: 30 })];
  on(next, () => {
    assert.deepEqual(plain(Plan.passed(mine, next, at(9)).map(p => [p.name, p.note])), [["Study physics", "Yesterday, 7:00 to 8:00"], ["Nap", "Yesterday, 8:30 to 9:00"]]);
    const after = plain(Plan.catchUp(mine, next, at(9), [`own.${date}.b`]));
    assert.equal(after.find(e => e.block === `own.${date}.b`).date, date);
    assert.ok(xpByBranch(after).academics > (xpByBranch(mine).academics ?? 0));
    assert.deepEqual([Plan.passed(after, next, at(9)).length, Plan.startOf(after, next)], [0, null]);
    assert.deepEqual(plain(Plan.day(after, next, at(9)).shown.map(r => r.brief)), ["Nap"]);
    assert.deepEqual(plain(Plan.passed(after, next, at(21, 30)).map(p => p.name)), ["Nap"]);
  });
  on("2026-11-19", () => { const names = Plan.passed([], "2026-11-19", at(7)).map(p => p.name); assert.ok(names.length > 0 && names.every(n => !/Dishes/.test(n))); });
});

ok("late in the evening, what no longer fits can wait until tomorrow", () => {
  const date = "2026-12-28", mine = ["a", "b", "c", "d"].map((k, i) => own(k, { name: `Task ${k}`, on: date, at: `${17 + i}:00`, long: 60 }));
  on(date, () => {
    const next = plain(Plan.catchUp(mine, date, at(22, 30), [])), day = Plan.day(next, date, at(22, 30));
    assert.ok(day.shown.length < 4 && day.shown.length + day.loose.filter(t => t.waits).length === 4);
    assert.equal(Plan.passed(next, date, at(22, 30)).length, 0);
  });
});

ok("the day goes on until 3 am: 1 am is the end of it, not the start", () => {
  const late = at(24, 30), read = (text, now = at(21)) => { const { name, on, at, long } = Plan.read(text, TODAY, now); return plain([name, on, at, long]); };
  assert.deepEqual(read("gym 1am"), ["Gym", TODAY, "01:00", 60]);
  assert.deepEqual(read("study 11pm to 1am"), ["Study", TODAY, "23:00", 120]);
  assert.deepEqual(read("study 10 to 1am"), ["Study", TODAY, "22:00", 180]);
  assert.deepEqual(read("lecture 10 to 10:50am"), ["Lecture", TODAY, "10:00", 50]);
  assert.deepEqual(read("gym 9am", late), ["Gym", "2026-11-19", "09:00", 60]); // typed after midnight, that is the morning to come
  assert.deepEqual(read("gym 2am", late), ["Gym", TODAY, "02:00", 60]);
  const mine = [own("a", { name: "Nap", at: "23:30", long: 90 }), own("b", { name: "Gym", at: "01:15", long: 30 })], day = Plan.day(mine, TODAY, late);
  assert.deepEqual([slot(day, "Nap"), slot(day, "Gym")], [[at(23, 30), at(25)], [at(25, 15), at(25, 45)]]);
  on("2026-12-28", () => { // a day with nothing else in it
    const gym = [own("b", { name: "Gym", on: "2026-12-28", at: "01:15", long: 30 })], later = Plan.day(plain(Plan.startAt(gym, "2026-12-28", late, at(25, 30))), "2026-12-28", late);
    assert.deepEqual(slot(later, "Gym"), [at(25, 30), at(26)]);
  });
  const moved = plain(Plan.move(mine, TODAY, late, TODAY, day.shown.find(r => r.brief === "Gym").id, at(26)));
  assert.deepEqual(slot(Plan.day(moved, TODAY, late), "Gym"), [at(26), at(26, 30)]);
  assert.equal(Plan.slidTo(moved, TODAY, `own.${TODAY}.b`), "02:00");
  const past = plain(Plan.catchUp(mine, TODAY, at(26), []));
  assert.equal(Plan.passed(past, TODAY, at(26)).length, 0);
});
