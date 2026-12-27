// Classes from a CSV file (js/class-file.js): every way such a file may look, what is new or changed beside what is there, and what makes room.
// Run: node tests/class-file.test.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const load = f => fs.readFileSync(path.join(__dirname, "..", "js", f), "utf8");
const ok = (name, fn) => { fn(); console.log("ok -", name); };
const files = ["config.js", "config-academics.js", "prayer-times.js", "scoring.js", "score-chores.js", "score-health.js", "score-academics.js", "score-money.js",
  "score-personal.js", "score-people.js", "score-levels.js", "storage.js", "sun.js", "prayer-calc.js", "streak.js", "dua.js", "quran.js", "log-deen.js", "log-health.js",
  "log-money.js", "log-people.js", "sleep-dial.js", "log-chores.js", "log-study.js", "log-personal.js", "schedule.js", "plan.js", "isles/things.js", "class-file.js"];
const TODAY = "2026-12-27", ctx = { console, localStorage: { getItem: () => null, setItem() {} }, TODAY }; // a Sunday, before the new term
vm.createContext(ctx);
vm.runInContext(files.map(load).join("\n") + "\nfunction todayString() { return TODAY; }\nthis.api = { ClassFile, Plan, scheduleFor };", ctx);
const { ClassFile, Plan, scheduleFor } = ctx.api, plain = v => JSON.parse(JSON.stringify(v)), at = (h, m = 0) => h * 60 + m;
const read = (text, today = TODAY) => plain(ClassFile.read(text, today)), short = text => read(text).classes.map(c => [c.name, (c.days ?? []).join(""), c.at, c.long, c.on ?? "", c.until ?? "", c.place ?? ""].join(" / "));
const own = (id, more) => ({ id, date: TODAY, activity: "plan", name: "Nap", on: "2027-01-06", at: "10:15", long: 30, ...more });

ok("a row for each class", () => {
  assert.deepEqual(short("Course,Type,Days,Start Time,End Time,Location,Start Date,End Date\nMATH 125,LEC,MWF,10:00 AM,10:50 AM,CCIS 1-440,2027-01-04,2027-04-09\nMATH 125,LAB,R,2:00 PM,4:50 PM,\"CAB 235, west\",2027-01-04,2027-04-09\n"),
    ["MATH 125 lecture / 135 / 10:00 / 50 / 2027-01-04 / 2027-04-09 / CCIS 1-440", "MATH 125 lab / 4 / 14:00 / 170 / 2027-01-04 / 2027-04-09 / CAB 235, west"]);
});

ok("the university's own way: a subject and a number, days and times in one column, the dates in another", () => {
  assert.deepEqual(short("Subject,Catalog Nbr,Section,Days & Times,Room,Meeting Dates\nCMPUT,201,LEC B1,TuTh 9:30AM - 10:50AM,ETLC E1-001,2027/01/04 - 2027/04/09\n,,,We 5:00PM - 7:50PM,CSC 1-53,2027/01/04 - 2027/04/09\n"),
    ["CMPUT 201 lecture / 24 / 09:30 / 80 / 2027-01-04 / 2027-04-09 / ETLC E1-001", "CMPUT 201 lecture / 3 / 17:00 / 170 / 2027-01-04 / 2027-04-09 / CSC 1-53"]);
});

ok("a calendar with every lesson on its own row becomes one class, with the reading week left out", () => {
  const dates = ["01/05/2027", "01/07/2027", "01/12/2027", "01/14/2027", "01/26/2027", "01/28/2027"], rows = dates.map(d => `STAT 151,${d},9:30:00 AM,${d},10:50:00 AM,CCIS L1-140`);
  const { classes } = read(`Subject,Start Date,Start Time,End Date,End Time,Location\n${rows.join("\n")}\nSTAT 151 Midterm,02/11/2027,6:00 PM,02/11/2027,7:30 PM,TBA`);
  assert.deepEqual([classes[0].days, classes[0].on, classes[0].until, classes[0].skip, classes[0].at, classes[0].long], [[2, 4], "2027-01-05", "2027-01-28", ["2027-01-19", "2027-01-21"], "09:30", 80]);
  assert.deepEqual([classes[1].name, classes[1].days, classes[1].on, classes[1].at, classes[1].long], ["STAT 151 Midterm", undefined, "2027-02-11", "18:00", 90]);
});

ok("a table with the weekdays across the top", () => {
  assert.deepEqual(short("Winter 2027,,,,,\nTime,Monday,Tuesday,Wednesday,Thursday,Friday\n9:00,PHYS 126,,PHYS 126,,PHYS 126\n10:00,,STAT 151,,STAT 151,\n11:00,,STAT 151,,STAT 151,\n1:00,,,CHEM 101 lab,,\n2:00,,,CHEM 101 lab,,\n"),
    ["PHYS 126 / 135 / 09:00 / 60 /  /  / ", "STAT 151 / 24 / 10:00 / 120 /  /  / ", "CHEM 101 lab / 3 / 13:00 / 120 /  /  / "]);
});

ok("a column for each day, with a cross or with the hours", () => {
  assert.deepEqual(short("Class;Mon;Tue;Wed;Thu;Fri;Start;End\nECON 102;x;;x;;x;13:00;13:50\n"), ["ECON 102 / 135 / 13:00 / 50 /  /  / "]);
  assert.deepEqual(short("Course\tMon\tTue\tWed\nECON 102\t1:00-1:50\t9:00-10:20\t1:00-1:50\n"), ["ECON 102 / 13 / 13:00 / 50 /  /  / ", "ECON 102 / 2 / 09:00 / 80 /  /  / "]);
});

ok("days and hours however they are written", () => {
  const days = text => read(`Course,Days,Time\nX 1,"${text}",10:00-10:50`).classes[0]?.days;
  for (const [text, want] of [["MWF", [1, 3, 5]], ["TR", [2, 4]], ["TTh", [2, 4]], ["TuTh", [2, 4]], ["MoWeFr", [1, 3, 5]], ["Mon, Wed", [1, 3]], ["Monday/Wednesday", [1, 3]], ["Tues & Thurs", [2, 4]], ["Mon-Fri", [1, 2, 3, 4, 5]], ["M W F", [1, 3, 5]], ["Saturday", [6]], ["Tuesday and Thursday", [2, 4]]]) assert.deepEqual(days(text), want, text);
  const hours = text => { const c = read(`Course,Days,Time\nX 1,M,${text}`).classes[0]; return c && [c.at, c.long]; };
  for (const [text, want] of [["10:00-10:50", ["10:00", 50]], ["10-11:20am", ["10:00", 80]], ["11:30 - 1:00", ["11:30", 90]], ["2:00-3:20", ["14:00", 80]], ["9:30 AM to 10:50 AM", ["09:30", 80]], ["1:00 – 1:50 p.m.", ["13:00", 50]], ["14:00-16:50", ["14:00", 170]], ["1400-1650", ["14:00", 170]], ["08:00-08:50", ["08:00", 50]], ["6-8:50 PM", ["18:00", 170]], ["11am-12:20pm", ["11:00", 80]]]) assert.deepEqual(hours(text), want, text);
});

ok("dates: with the year first or in words, and with the day first when only that can be", () => {
  const dates = (a, b) => { const c = read(`Course,Days,Start,End,Start Date,End Date\nX 1,M,10:00,10:50,"${a}","${b}"`).classes[0]; return [c.on, c.until]; };
  for (const [a, b] of [["2027-01-04", "2027-04-09"], ["1/4/2027", "4/9/2027"], ["Jan 4, 2027", "April 9, 2027"], ["4 Jan 2027", "9 Apr 2027"], ["Jan 4", "Apr 9"], ["Mon, Jan 4 2027", "Fri, Apr 9 2027"]]) assert.deepEqual(dates(a, b), ["2027-01-04", "2027-04-09"], a);
  assert.deepEqual(dates("04/01/2027", "23/04/2027"), ["2027-01-04", "2027-04-23"]);
});

ok("what can't be read is named, and the rest still comes in", () => {
  const { classes, skipped } = read("Course,Days,Start,End\nMATH 125,MWF,10:00,10:50\nBIOL 107,,TBA,TBA\nENGL 102,Someday,9:00,9:50\nCHEM 101,TR,11:00,10:00\n");
  assert.deepEqual(classes.map(c => c.name), ["MATH 125"]);
  assert.deepEqual(skipped.map(s => [s.row, s.name, s.why]), [[3, "BIOL 107", "no set time"], [4, "ENGL 102", "I don’t know the day “Someday”"], [5, "CHEM 101", "the end isn’t after the start"]]);
  assert.match(read("PK\x03\x04 stuff").why, /CSV/);
  for (const text of ["", "hello", "a,b,c\n1,2,3", "Course,Days,Time\n"]) assert.ok(read(text).why, text);
  assert.deepEqual([read("Course,Days,Time,Start Date,End Date\nOLD 1,M,10:00-10:50,2026-09-01,2026-12-08").classes.length, read("Course,Days,Time,Start Date,End Date\nOLD 1,M,10:00-10:50,2026-09-01,2026-12-08").over], [0, 1]);
});

const FILE = "Course,Days,Start,End,Start Date,End Date\nMATH 125,MWF,10:00,10:50,2027-01-04,2027-04-09\nSTAT 151,TR,9:30,10:50,2027-01-04,2027-04-09\n";
const putIn = (events, text, more) => plain(ClassFile.put(events, ClassFile.read(text, TODAY).classes, TODAY, more)), states = (events, text) => plain(ClassFile.match(events, ClassFile.read(text, TODAY).classes, TODAY)), on = (events, date) => plain(Plan.day(events, date, 0).shown.map(r => [r.brief, r.at]));

ok("saved, they stand on their days, and the same file again adds nothing", () => {
  const events = putIn([], FILE);
  assert.deepEqual([on(events, "2027-01-04"), on(events, "2027-01-05"), on(events, "2027-04-12")], [[["MATH 125", at(10)]], [["STAT 151", at(9, 30)]], []]);
  assert.deepEqual(states(events, FILE).list.map(i => i.state), ["same", "same"]);
  assert.deepEqual(putIn(events, FILE), events);
});

ok("a newer file changes the time in place, says what is gone, and takes it away only when asked", () => {
  const events = putIn([], FILE).map(e => (e.name === "MATH 125" ? { ...e, skip: ["2027-01-06"] } : e)), newer = "Course,Days,Start,End,Start Date,End Date\nMATH 125,MWF,11:00,11:50,2027-01-04,2027-04-09\n", { list, gone } = states(events, newer);
  assert.deepEqual([list[0].state, list[0].was.at, gone.map(e => e.name)], ["change", "10:00", ["STAT 151"]]);
  const next = putIn(events, newer);
  assert.deepEqual([next.length, next[0].id, next[0].at, next[0].skip], [2, events[0].id, "11:00", ["2027-01-06"]]);
  assert.deepEqual(putIn(events, newer, { tidyUp: true }).map(e => e.name), ["MATH 125"]);
  assert.equal(states(events, newer.replace("MATH 125", "MATH 125 lecture")).list[0].state, "change");
});

ok("dates that aren't in the file come from the question, and what you unticked stays out", () => {
  const text = "Course,Days,Time\nMATH 125,MWF,10:00-10:50\nSTAT 151,TR,9:30-10:50\n", events = putIn([], text, { from: "2027-01-04", until: "2027-04-09", without: [1] });
  assert.deepEqual(events.map(e => [e.name, e.on, e.until]), [["MATH 125", "2027-01-04", "2027-04-09"]]);
  assert.deepEqual(putIn(events, text, { from: "2027-01-04", until: "2027-04-09" }).map(e => e.name), ["MATH 125", "STAT 151"]);
  assert.deepEqual(states([own("t", { name: "MATH 125", days: [1, 3, 5], at: "10:00", long: 50, on: TODAY })], text).list.map(i => i.state), ["same", "new"]); // typed by hand before
});

ok("what can move makes room for a class, what can't is named", () => {
  const mine = [own("nap"), own("d", { name: "Dentist", on: "2027-01-05", at: "10:00", long: 60 })], next = putIn(mine, FILE);
  assert.deepEqual(on(next, "2027-01-06"), [["MATH 125", at(10)], ["Nap", at(10, 50)]]);
  assert.deepEqual(on(next, "2027-01-05"), [["STAT 151", at(9, 30)], ["Dentist", at(10)]]);
  assert.deepEqual(plain(ClassFile.around(mine, ClassFile.put(mine, ClassFile.read(FILE, TODAY).classes, TODAY), TODAY)), { moves: [{ name: "Nap", date: "2027-01-06", at: at(10, 50) }], clashes: [{ name: "Dentist", date: "2027-01-05", other: "STAT 151" }] });
  assert.equal(Plan.mayMove(next.find(e => e.file)), false);
});
