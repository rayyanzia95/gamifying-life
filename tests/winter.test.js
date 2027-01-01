// Winter 2027: courses by term, the timetable, breaks, class files and changed deadlines. Run: node tests/winter.test.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const load = f => fs.readFileSync(path.join(__dirname, "..", "js", f), "utf8");
const ok = (name, fn) => { fn(); console.log("ok -", name); };
const plain = v => JSON.parse(JSON.stringify(v));

const files = ["config.js", "config-academics.js", "config-winter.js", "prayer-times.js", "scoring.js", "score-chores.js", "score-health.js", "score-academics.js", "score-money.js", "score-personal.js", "score-people.js", "score-levels.js", "storage.js", "sun.js", "prayer-calc.js", "streak.js", "dua.js", "quran.js", "log-deen.js", "log-health.js", "log-money.js", "log-people.js", "sleep-dial.js", "log-chores.js", "log-study.js", "log-personal.js", "schedule.js", "schedule-winter.js", "plan.js", "isles/things.js"];
const ctx = { console, crypto: require("crypto").webcrypto, TODAY: "2027-01-04", localStorage: { getItem: () => null, setItem() {} }, window: { dispatchEvent() {} }, Event: class {} };
vm.createContext(ctx);
vm.runInContext(files.map(load).join("\n") + "\nfunction todayString() { return TODAY; }\nthis.api = { ACADEMICS, DEADLINES, termOn, courseShort, courseIdFromText, deadlineId, applyImportedDeadlines, scheduleFor, Plan, Isles, xpByBranch, logToggleBlock, logToggleDeadline, plannedTicks, withConfigEvent, scoreEvent };", ctx);
const A = ctx.api, on = (today, fn) => { ctx.TODAY = today; try { return fn(); } finally { ctx.TODAY = "2027-01-04"; } };
const titles = date => plain(A.scheduleFor(date)).map(b => `${b.from} ${b.title}`);

ok("the courses are the term's you are in, and old ones keep their names", () => {
  assert.deepStrictEqual(plain(A.ACADEMICS.courses).map(c => c.id), ["stat252", "engl103", "ns", "cmput201"]);
  assert.deepStrictEqual(on("2026-11-12", () => plain(A.ACADEMICS.courses).map(c => c.id)), ["phys", "cmput", "econ", "astro", "study"]);
  assert.strictEqual(A.courseShort("phys"), "PHYS");
  assert.strictEqual(A.courseShort("stat252"), "STAT");
  assert.strictEqual(A.courseIdFromText("CMPUT 201"), "cmput201");
  assert.strictEqual(on("2026-11-12", () => A.courseIdFromText("CMPUT 175")), "cmput");
});
ok("Monday has the three lectures, Thursday the lab", () => {
  assert.deepStrictEqual(titles("2027-01-04"), ["12:00 STAT 252 lecture (CCIS E1-60)", "13:00 CMPUT 201 lecture (NRE 1-001)", "14:00 ENGL 103 lecture (Tory T 1-119)", "21:00 Dishes"]);
  assert.deepStrictEqual(titles("2027-01-07"), ["14:00 CMPUT 201 lab (UCOMM 2-086)", "21:00 Dishes"]);
});
ok("no classes in reading week, on the holidays, before the term or after the last class", () => {
  for (const date of ["2027-02-15", "2027-02-19", "2027-03-26", "2027-03-29", "2027-04-12", "2027-01-01"]) assert.ok(!plain(A.scheduleFor(date)).some(b => b.kind === "class"), date);
  assert.ok(plain(A.scheduleFor("2027-04-09")).some(b => b.kind === "class"));
  assert.deepStrictEqual(titles("2027-05-03"), []);
});
ok("a class keeps the id the Winter planner gave it, so its calendar event stays the same one", () => {
  assert.strictEqual(A.scheduleFor("2027-01-04")[0].id, "b.2027-01-04.stat-252-lecture");
});
ok("Fall's days are still what they were", () => assert.ok(titles("2026-12-22").some(t => t.includes("PHYS 124 Final Exam"))));
ok("a class that also came from a CSV file is there once", () => {
  const csv = [{ id: "c1", date: "2027-01-01", activity: "plan", name: "STAT 252 lecture", on: "2027-01-04", at: "12:00", long: 50, days: [1, 3, 5], until: "2027-04-09", stays: true, file: true, place: "CCIS E1-60" }];
  const rows = plain(A.Isles.dayRows(csv, "2027-01-04", 600).filter(r => /STAT/.test(r.name)).map(r => r.own ?? "timetable"));
  assert.deepStrictEqual(rows, ["c1"]);
});
ok("study for a winter course earns XP when ticked", () => {
  const events = A.Plan.addOwn([], "2027-01-04", { id: "s1", name: "Study STAT", on: "2027-01-04", at: "10:00", long: 60, course: "stat252" });
  const block = A.Plan.ownOn(events, "2027-01-04")[0].block, done = A.logToggleBlock(events, "2027-01-04", block);
  assert.strictEqual(A.xpByBranch(done).academics, 20);
});
ok("a changed deadline keeps its tick, and a removed one goes", () => {
  const row = A.DEADLINES.find(d => d.id === "add-drop"), id = A.deadlineId(row), ticked = A.logToggleDeadline([], id, "2027-01-04");
  const moved = A.withConfigEvent(ticked, "deadlineEdits", { [id]: { date: "2027-01-18", title: "Last day to drop" } });
  A.applyImportedDeadlines(moved);
  const now = A.DEADLINES.find(d => A.deadlineId(d) === id);
  assert.strictEqual(now.date, "2027-01-18");
  assert.strictEqual(now.title, "Last day to drop");
  assert.ok(A.scoreEvent(ticked[0], ticked));
  A.applyImportedDeadlines(A.withConfigEvent([], "deadlineEdits", { [id]: { off: true } }));
  assert.ok(!A.DEADLINES.some(d => A.deadlineId(d) === id));
  A.applyImportedDeadlines([]);
  assert.strictEqual(A.DEADLINES.find(d => A.deadlineId(d) === id).date, "2027-01-15");
});
ok("an added exam keeps its time, its note and its id when it is renamed", () => {
  A.applyImportedDeadlines([{ id: "e1", date: "2027-01-04", activity: "deadline-import", course: "stat252", title: "Midterm (moved)", due: "2027-02-24", kind: "exam", hp: 10, time: "12:00 p.m.", note: "CCIS", key: "stat252-midterm" }]);
  const row = A.DEADLINES.find(d => d.imported === "e1");
  assert.deepStrictEqual([A.deadlineId(row), row.time, row.note, row.hp], ["stat252-midterm", "12:00 p.m.", "CCIS", 10]);
  A.applyImportedDeadlines([]);
});
ok("in January nothing from Fall is still open", () => assert.deepStrictEqual(plain(A.Isles.comingUp([], "2027-01-04").open), []));
ok("a timetable block can be taken off its day", () => {
  const events = A.Plan.turnOff([], "2027-01-04", "b.2027-01-06.stat-252-lecture");
  assert.ok(!A.Isles.dayRows(events, "2027-01-06", 600).some(r => /STAT/.test(r.name)));
  assert.ok(A.Isles.dayRows(events, "2027-01-08", 600).some(r => /STAT/.test(r.name)));
});
