// The Planner's data side: js/planner/core.js, store.js, days.js and calendar.js on Gamifying Life's events. Run: node tests/planner-pages.test.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const load = f => fs.readFileSync(path.join(__dirname, "..", "js", f), "utf8");
const ok = (name, fn) => { fn(); console.log("ok -", name); };
const plain = v => JSON.parse(JSON.stringify(v));

const files = ["config.js", "config-academics.js", "config-winter.js", "prayer-times.js", "scoring.js", "score-chores.js", "score-health.js", "score-academics.js", "score-money.js", "score-personal.js", "score-people.js", "score-levels.js", "storage.js", "sun.js", "prayer-calc.js", "streak.js", "dua.js", "quran.js", "log-deen.js", "log-health.js", "log-money.js", "log-people.js", "sleep-dial.js", "log-chores.js", "log-study.js", "log-personal.js", "schedule.js", "schedule-winter.js", "plan.js", "isles/things.js", "planner/core.js", "planner/store.js", "planner/days.js", "planner/calendar.js"];
// A fresh planner on 2027-01-06 at 10:00 (a Wednesday with three lectures), with these events saved.
function planner(events = [], today = "2027-01-06", now = 600) {
  const disk = { "gamifying-life-events": JSON.stringify(events) };
  const ctx = { console, crypto: require("crypto").webcrypto, TODAY_IS: today, NOW_IS: now, document: { getElementById: () => null }, setTimeout, clearTimeout, window: { dispatchEvent() {} }, Event: class {},
    localStorage: { getItem: k => disk[k] ?? null, setItem: (k, v) => { disk[k] = String(v); }, removeItem: k => { delete disk[k]; } } };
  vm.createContext(ctx);
  vm.runInContext(files.map(load).join("\n").replace("let TODAY = todayString();", "function todayString() { return TODAY_IS; }\nfunction nowMinutes() { return NOW_IS; }\nlet TODAY = todayString();") +
    "\nfunction render() { build(); }\nbuild();\nthis.api = { LS, save, day, anytime, toggle, saveDeadline, removeDeadline, saveBlock, removeBlock, clashes, notPlaced, calendarItems, xpByBranch, loadEvents, saveEvents, build, Plan, find: id => ALL[id], isDone: id => Boolean(done[id]), deadlines: () => DL, commit: f => { saveEvents(f(loadEvents())); build(); } };", ctx);
  return ctx.api;
}
const block = (A, date, name) => A.day(date).b.find(x => x.t.includes(name));
const study = { type: "task", date: "2027-01-06", at: "10:00", long: 60, c: "stat252", t: "Notes", d: "" };

ok("Today has the prayers, the classes and the chores in order", () => {
  const rows = plain(planner().day("2027-01-06").b);
  assert.deepStrictEqual(rows.filter(x => x.k === "fixed").map(x => [x.t, x.c, x.d]), [["STAT 252 lecture", "stat252", "CCIS E1-60"], ["CMPUT 201 lecture", "cmput201", "NRE 1-001"], ["ENGL 103 lecture", "engl103", "Tory T 1-119"]]);
  assert.strictEqual(rows.filter(x => x.pray).length, 5);
  assert.deepStrictEqual(rows.map(x => x.s), rows.map(x => x.s).toSorted((a, b) => a - b));
});
ok("a prayer ticks into Deen, and one whose time hasn't come can't be ticked", () => {
  const A = planner(), fajr = block(A, "2027-01-06", "Fajr"), isha = block(A, "2027-01-06", "Isha");
  A.toggle(isha.id);
  assert.strictEqual(A.loadEvents().length, 0);
  A.toggle(fajr.id);
  assert.ok(A.xpByBranch(A.loadEvents()).deen > 0);
  assert.ok(A.isDone(block(A, "2027-01-06", "Fajr").id));
});
ok("an added study block earns 10 XP a half hour, and unticking takes it back", () => {
  const A = planner();
  A.commit(list => A.saveBlock(list, null, study));
  const tick = () => A.toggle(block(A, "2027-01-06", "Notes").id);
  tick();
  assert.strictEqual(A.xpByBranch(A.loadEvents()).academics, 20);
  tick();
  assert.ok(!A.xpByBranch(A.loadEvents()).academics);
});
ok("moving a ticked block to another day keeps its tick and doesn't pay twice", () => {
  const A = planner();
  A.commit(list => A.saveBlock(list, null, study));
  A.toggle(block(A, "2027-01-06", "Notes").id);
  A.commit(list => A.saveBlock(list, block(A, "2027-01-06", "Notes"), { ...study, date: "2027-01-07" }));
  assert.ok(A.isDone(block(A, "2027-01-07", "Notes").id));
  assert.ok(!block(A, "2027-01-06", "Notes"));
  assert.strictEqual(A.xpByBranch(A.loadEvents()).academics, 20);
});
ok("changing one class changes that day only, and deleting takes off that day only", () => {
  const A = planner();
  A.commit(list => A.saveBlock(list, block(A, "2027-01-06", "STAT"), { type: "fixed", date: "2027-01-06", at: "15:00", long: 50, c: "stat252", t: "STAT 252 lecture", d: "Moved room" }));
  assert.deepStrictEqual(plain(A.day("2027-01-06").b.filter(x => /STAT/.test(x.t)).map(x => [x.s, x.k, x.d])), [[900, "fixed", "Moved room"]]);
  A.commit(list => A.removeBlock(list, block(A, "2027-01-08", "STAT")));
  assert.ok(!block(A, "2027-01-08", "STAT"));
  assert.ok(block(A, "2027-01-11", "STAT"));
});
ok("a weekly thing can be changed or taken off once, or every week", () => {
  const A = planner([{ id: "gym", date: "2027-01-04", activity: "plan", name: "Gym", on: "2027-01-04", at: "17:00", long: 60, days: [1, 3], stays: true }]);
  A.commit(list => A.saveBlock(list, block(A, "2027-01-06", "Gym"), { type: "fixed", date: "2027-01-06", at: "18:00", long: 60, c: "none", t: "Gym", d: "" }));
  assert.deepStrictEqual(["2027-01-06", "2027-01-11"].map(d => block(A, d, "Gym").s), [1080, 1020]);
  A.commit(list => A.saveBlock(list, block(A, "2027-01-11", "Gym"), { type: "fixed", date: "2027-01-11", at: "07:30", long: 60, c: "none", t: "Gym", d: "" }, true));
  assert.strictEqual(block(A, "2027-01-13", "Gym").s, 450);
  A.commit(list => A.removeBlock(list, block(A, "2027-01-13", "Gym"), true));
  assert.ok(!block(A, "2027-01-18", "Gym"));
});
ok("something with no time waits until it is ticked", () => {
  const A = planner();
  A.commit(list => A.saveBlock(list, null, { type: "task", date: "2027-01-06", at: null, long: 30, c: "none", t: "Buy binder", d: "" }));
  const binder = () => A.notPlaced().find(x => x.t === "Buy binder"), x = binder();
  A.toggle(x.id);
  assert.ok(!binder());
  A.commit(list => A.saveBlock(list, null, { type: "task", date: "2027-01-08", at: null, long: 30, c: "none", t: "Return books", d: "" }));
  assert.deepStrictEqual(plain(A.anytime("2027-01-08").map(x => x.t)), ["Return books"]);
});
ok("an added exam is a boss, and two quizzes with one name are two", () => {
  const A = planner(), quiz = { date: "2027-01-20", time: "Any time", c: "stat252", kind: "quiz", t: "Quiz", note: "" };
  A.commit(list => A.saveDeadline(list, null, { ...quiz, kind: "exam", t: "Midterm", date: "2027-02-24", time: "12:00 p.m." }));
  assert.strictEqual(A.deadlines().find(x => x.t === "Midterm").hp, 10);
  assert.strictEqual(block(A, "2027-02-24", "Midterm").s, 720);
  A.commit(list => A.saveDeadline(A.saveDeadline(list, null, quiz), null, { ...quiz, date: "2027-01-27" }));
  const two = A.deadlines().filter(x => x.t === "Quiz");
  A.toggle(two[0].id);
  assert.deepStrictEqual(plain(two.map(x => A.isDone(x.id))), [true, false]);
});
ok("a deadline keeps its tick when it is renamed, and a ticked one can't be deleted", () => {
  const A = planner(), fees = () => A.deadlines().find(x => x.id === "fees");
  A.toggle("fees");
  A.commit(list => A.saveDeadline(list, fees(), { date: "2027-01-28", time: "Any time", c: "uni", kind: "task", t: "Pay fees", note: "" }));
  assert.ok(A.isDone("fees"));
  assert.strictEqual(fees().t, "Pay fees");
  A.commit(list => A.removeDeadline(list, fees()));
  assert.ok(fees());
  A.toggle("fees");
  A.commit(list => A.removeDeadline(list, fees()));
  assert.ok(!fees());
});
ok("answers are saved one by one, so two devices don't overwrite each other", () => {
  const A = planner();
  A.save("cc", { "s1.0": 2 });
  A.saveEvents([...A.loadEvents(), { id: "phone", date: "2027-01-06", activity: "config", key: "planner.cc.s1.1", value: 0, at: 1 }]); // came in from the phone
  A.save("cc", { "s1.0": 2, "s2.0": 1 });
  assert.deepStrictEqual(plain(A.LS.get("cc", {})), { "s1.0": 2, "s1.1": 0, "s2.0": 1 });
  A.save("cc", { "s1.1": 0, "s2.0": 1 });
  assert.deepStrictEqual(plain(A.LS.get("cc", {})), { "s1.1": 0, "s2.0": 1 });
});
ok("a practice exam changed in place is saved", () => {
  const A = planner();
  A.save("exams", { e1: { att: [], cur: { ans: {} } } });
  const mine = A.LS.get("exams", {});
  mine.e1.cur.ans[0] = 3;
  A.save("exams", mine);
  A.build();
  assert.strictEqual(A.LS.get("exams", {}).e1.cur.ans[0], 3);
});
ok("the calendar gets classes, what was added and deadlines, under the keys the old planner used", () => {
  const A = planner();
  A.commit(list => A.saveBlock(list, null, study));
  const items = plain(A.calendarItems()), keys = items.map(i => i.key);
  assert.ok(keys.includes("b.2027-01-06.stat-252-lecture") && keys.includes("d.none.add-drop"));
  assert.deepStrictEqual(items.find(i => i.key === "b.2027-01-06.stat-252-lecture"), { key: "b.2027-01-06.stat-252-lecture", title: "STAT 252 lecture", day: "2027-01-06", s: 720, e: 770, place: "CCIS E1-60", notes: "" });
  assert.ok(items.some(i => i.title === "Notes"));
  assert.ok(!items.some(i => /Dishes|Fajr/.test(i.title)));
  assert.strictEqual(new Set(keys).size, keys.length);
});
ok("in January Fall's deadlines aren't listed, but its days can still be opened", () => {
  const A = planner();
  assert.ok(A.deadlines().every(x => x.date >= "2027-01-01"));
  assert.ok(A.day("2026-12-22").b.some(x => /PHYS/.test(x.t)));
});
ok("a prayer that opens during a class, or just before one, gets a line; study doesn't count", () => {
  const A = planner(), said = plain(A.clashes("2027-01-06"));
  assert.strictEqual(said.length, 1);
  assert.match(said[0], /^Dhuhr opens (at 1:\d\d|\d+ min before)/);
  A.commit(list => A.saveBlock(list, null, { ...study, at: "15:45", long: 120 }));
  assert.strictEqual(A.clashes("2027-01-06").length, 1);
  assert.deepStrictEqual(plain(A.clashes("2027-01-09")), [], "Saturday has no classes");
});
ok("Not placed yet holds what has no time: yours first, each with its length", () => {
  const A = planner([], "2027-01-06");
  A.commit(list => A.saveBlock(list, null, { type: "task", date: "2027-01-06", at: null, long: 30, c: "none", t: "Buy binder", d: "" }));
  const [first, ...rest] = plain(A.notPlaced());
  assert.deepStrictEqual([first.t, first.long], ["Buy binder", 30]);
  assert.ok(rest.every(x => x.long > 0));
});
ok("someone to call can't be ticked here, because the app asks how you spoke", () => {
  const A = planner([{ id: "p1", date: "2026-10-01", activity: "person", name: "Zain", group: "lahore", rhythm: "weekly" }]), zain = A.notPlaced().find(x => x.t === "Zain");
  assert.ok(zain, "a person who is due is on the list");
  assert.strictEqual(zain.id, null);
  assert.strictEqual(zain.page, "people.html");
});
