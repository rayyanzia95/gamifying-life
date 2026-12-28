// What a branch's own page lists below its picture (js/isles/details.js) and the questions it asks (js/isles/sheets.js). Run: node tests/isles-details.test.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const load = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const ok = (name, fn) => { fn(); console.log("ok -", name); };

const TODAY = "2026-11-18", AT = 15 * 60 + 41; // a Wednesday, just after Asr; the week began on Sunday the 15th
const ctx = { console, crypto, localStorage: { getItem: () => null, setItem() {} } };
vm.createContext(ctx);
const files = ["config.js", "config-academics.js", "prayer-times.js", "scoring.js", "score-chores.js", "score-health.js", "score-academics.js", "score-money.js",
  "score-personal.js", "score-people.js", "score-levels.js", "storage.js", "history.js", "sun.js", "prayer-calc.js", "streak.js", "dua.js", "quran.js", "log-deen.js", "log-health.js",
  "log-money.js", "log-people.js", "sleep-dial.js", "log-chores.js", "log-study.js", "log-personal.js", "schedule.js", "plan.js", "study-world/plan.js", "isles/things.js", "isles/places.js", "isles/details.js", "isles/sheets.js",
  "isles/draw.js", "isles/view-details.js", "isles/view-today.js"];
vm.runInContext(files.map(f => load("js/" + f)).join("\n") + `\nfunction todayString() { return "${TODAY}"; }\nthis.api = { TodayViews, IslesDraw, paceLabel, Isles, Places, Details, Sheets, BRANCHES, CHORES, DEADLINES, isBoss, shiftDate, withIds, books, peopleList, currentGoal, moneyWeek, weekStart, choreList, logAddPeople, logAddDate, logSaveSleep, logAddSpend, logAddDeposit, logAddBook, logSetTodayAmount, logToggleToday, isPersonalDua };`, ctx);
const A = ctx.api, { Isles, Places, Details, Sheets, BRANCHES, CHORES, shiftDate } = A;
const plain = value => JSON.parse(JSON.stringify(value));
const day = n => shiftDate(TODAY, n), model = events => ({ events: A.withIds(events), today: TODAY, date: TODAY, now: AT });
const answer = (kind, events, values, id) => Sheets[kind].answer(model(events), id, values);
const saved = (kind, events, values, id) => { const said = answer(kind, events, values, id); assert.ok(said.step, said.wrong); return A.withIds(said.step(A.withIds(events))); };

ok("everything works from nothing, for every branch", () => {
  for (const { id } of BRANCHES) {
    const { now, goal } = Details.xp(id, [], TODAY);
    assert.ok(now === 0 && goal > 0, id);
    assert.deepEqual(plain(Details.streaks(id, [])), []);
    const { weeks, active, best } = Details.twelveWeeks(id, [], TODAY);
    assert.deepEqual([weeks.length, active, best], [12, 0, null]);
    Details.today(id, [], TODAY, AT, TODAY);
  }
  assert.equal(Details.lastNight([], TODAY), null);
  assert.equal(Details.nights([], TODAY).any, false);
  assert.deepEqual(plain(Details.everyone([], TODAY)), []);
});

ok("a day's brightness follows its XP, and days to come stay out of the count", () => {
  const events = [{ date: day(-1), activity: "creatine" }, { date: TODAY, prayer: "fajr", set: "fard", onTime: true }, { date: TODAY, prayer: "dhuhr", set: "fard", onTime: true }, { date: day(-8), prayer: "fajr", set: "fard" }];
  const { weeks, active, of, now, before, best } = Details.twelveWeeks("deen", events, TODAY);
  assert.equal(active, 2);
  assert.equal(of, 11 * 7 + 4);
  assert.equal(best.date, TODAY);
  assert.ok(now > before && before > 0);
  assert.equal(weeks.at(-1)[3].shade, 4);
  assert.ok(weeks.at(-1)[4].ahead);
});

ok("prayers say how they were prayed", () => {
  const events = [{ date: TODAY, prayer: "fajr", set: "fard", onTime: true }, { date: TODAY, prayer: "dhuhr", set: "fard", masjid: true }, { date: day(-1), prayer: "isha", set: "fard" }, { date: day(-7), prayer: "isha", set: "fard" }];
  const p = Details.prayers(events, TODAY);
  assert.deepEqual([p.rows[0].marks.at(-1), p.rows[1].marks.at(-1), p.rows[4].marks.at(-2), p.rows[2].marks.at(-1)], ["onTime", "masjid", "prayed", "none"]);
  assert.deepEqual([p.of, p.prayed, p.onTime, p.masjid], [35, 3, 2, 1]);
});

ok("dua after prayers waits for a prayer, and a full one can be taken back", () => {
  const find = events => Details.today("deen", events, TODAY, AT, TODAY).flat().find(t => t.id === "after-dua");
  assert.ok(find([]).closed);
  let events = [{ date: TODAY, prayer: "fajr", set: "fard" }];
  events = find(events).step(events);
  assert.ok(Isles.isFull(find(events)));
  assert.equal(find(find(events).more[0].step(events)).done, 0);
});

ok("yesterday offers only what can still be filled in", () => {
  const names = branch => plain(Details.today(branch, [], day(-1), AT, TODAY).flat().map(t => t.name));
  assert.deepEqual(names("deen"), ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha", "Tahajjud"]);
  assert.deepEqual(names("health"), ["Breakfast", "Lunch", "Dinner", "Workout", "Water", "Creatine"]);
  assert.deepEqual(names("personal"), ["Journal"]);
  assert.deepEqual(names("money"), ["Spending"]);
  const asr = Details.today("deen", [], day(-1), AT, TODAY).flat().find(t => t.name === "Isha");
  assert.equal(asr.closed, false);
  assert.equal(asr.step([])[0].date, day(-1));
});

ok("last night's three goals, and seven nights as strands with the gap at Fajr", () => {
  const events = A.logSaveSleep([], TODAY, { bed: "22:00", wake: "08:30", fajrGap: 30 });
  const { goals, asleep } = Details.lastNight(events, TODAY);
  assert.equal(asleep, 600);
  assert.deepEqual(plain(goals.map(g => g.met)).slice(0, 2), [true, true]);
  const { list, from, to } = Details.nights(events, TODAY), night = list.at(-1);
  assert.equal(night.pieces.length, 2);
  assert.equal(night.hours, 10);
  assert.ok(from <= night.bed && to >= night.up);
  assert.equal(list[0].hours, null);
});

ok("an exam opens on its own day, and the ones behind come after", () => {
  const all = Details.exams([], TODAY), total = A.DEADLINES.filter(A.isBoss).length;
  assert.equal(all.ahead.length + all.behind.length, total);
  assert.ok(all.ahead.every(e => e.date >= TODAY) && all.behind.every(e => e.date < TODAY));
  assert.ok(all.ahead.filter(e => e.date > TODAY).every(e => e.closed));
  const { date } = all.ahead[0];
  assert.equal(Details.exams([], date).ahead[0].closed, false);
});

ok("the week against an even pace, and a month of coins", () => {
  let events = A.logAddSpend([{ date: day(-9), activity: "budget", cents: 7000 }], TODAY, 3000, "food", "Lunch");
  events = A.logAddSpend(events, day(-10), 500, "food", "");
  const w = Details.week(events, TODAY);
  assert.deepEqual([w.day, w.spent, w.under], [4, 3000, 1000]);
  const m = Details.month(events, TODAY);
  assert.deepEqual([m.days.length, m.blanks, m.spent, m.logged, m.after, m.before], [30, 0, 3500, 2, null, null]);
  assert.deepEqual(plain(m.days.filter(d => d.open).map(d => d.date)), Array.from({ length: 8 }, (_, i) => day(i - 7)));
  assert.equal(Details.month(events, TODAY, "2026-10-01").after, "2026-11-01");
});

ok("money: a goal, a budget and a spend can be set, changed and removed", () => {
  assert.equal(answer("goal", [], { name: " ", amount: "5" }).field, "name");
  assert.equal(answer("goal", [], { name: "Laptop", amount: "abc" }).field, "amount");
  let events = saved("goal", [], { name: "Laptop", amount: "900" });
  assert.equal(A.currentGoal(events).cents, 90000);
  events = saved("budget", events, { amount: "80" });
  assert.equal(A.moneyWeek(events, A.weekStart(TODAY)).budget, 8000);
  events = A.withIds(A.logAddSpend(events, TODAY, 850, "food", "Lunch"));
  const { id } = events.find(e => e.activity === "spend");
  events = saved("edit-spend", events, { amount: "9.50", note: "Dinner", category: "food" }, id);
  assert.deepEqual([Details.spendsOn(events, TODAY)[0].cents, Details.spendsOn(events, TODAY)[0].note], [950, "Dinner"]);
  const now = Details.spendsOn(events, TODAY)[0].id;
  assert.equal(Details.spendsOn(Sheets["edit-spend"].clear(model(events), now).step(events), TODAY).length, 0);
});

ok("people: add several, change how often, remove; and dates that can't be added twice", () => {
  let events = saved("people", [], { names: "Ammi\nNano\nammi", group: "lahore", rhythm: "weekly" });
  assert.equal(A.peopleList(events).length, 2);
  assert.match(answer("people", events, { names: "Ammi", group: "lahore", rhythm: "" }).wrong, /already/);
  const { id } = A.peopleList(events)[0];
  events = saved("edit-person", events, { rhythm: "monthly" }, id);
  assert.equal(A.peopleList(events).find(p => p.id === id)?.rhythm ?? A.peopleList(events).find(p => p.name === "Ammi").rhythm, "monthly");
  assert.equal(A.peopleList(Sheets["edit-person"].clear(model(events), A.peopleList(events)[0].id).step(events)).length, 1);
  events = saved("new-date", events, { label: "Ammi’s birthday", day: "2027-11-24", kind: "birthday" });
  assert.equal(answer("new-date", events, { label: "Ammi’s birthday", day: "2027-11-24", kind: "birthday" }).field, "label");
  assert.equal(answer("new-date", events, { label: "Eid", day: "", kind: "birthday" }).field, "day");
  assert.equal(Details.dates(events, TODAY)[0].near, true);
  events = Sheets.date.pick(model(events), "Ammi’s birthday").step(events);
  assert.equal(Details.dates(events, TODAY)[0].wished, true);
  assert.equal(Details.dates(Sheets.date.clear(model(events), "Ammi’s birthday").step(events), TODAY).length, 0);
});

ok("chores: add, change, put away and bring back", () => {
  const { name, ...rest } = { name: "Water the plants", times: "2", everyWeeks: "1", xp: "10", hint: "Mon" };
  let events = saved("new-chore", [], { name, ...rest });
  const made = Details.choreRows(events).list.find(c => c.name === name);
  assert.equal(made.often, "2 times a week, usually Monday");
  events = saved("chore", events, { name: "Plants", ...rest, times: "1" }, made.id);
  assert.equal(Details.choreRows(events).list.find(c => c.id === made.id).name, "Plants");
  events = Sheets.chore.clear(model(events), made.id).step(events);
  assert.deepEqual(plain(Details.choreRows(events).away.map(c => c.id)), [made.id]);
  assert.equal(Details.choreRows(Sheets.chore.pick(model(events), made.id).step(events)).away.length, 0);
});

ok("books: a page past the end is refused, and the last page puts the book on the shelf tomorrow", () => {
  assert.equal(answer("new-book", [], { title: "Dune", pages: "many" }).field, "pages");
  let events = saved("new-book", [], { title: "Dune", pages: "612" });
  const { id } = A.books(events)[0];
  assert.ok(Sheets.book.ask(model(events), id).clear);
  assert.ok(answer("book", events, { page: "700" }, id).wrong);
  assert.ok(answer("book", events, { page: "" }, id).wrong);
  events = saved("book", events, { page: "612" }, id);
  assert.equal(Sheets.book.ask(model(events), id).clear, null);
  assert.deepEqual([Details.shelf(events, TODAY).open.length, Details.shelf(events, day(1)).open.length, Details.shelf(events, day(1)).finished.length], [1, 0, 1]);
});

ok("the term's island can be looked at as it was", () => {
  const events = [{ date: "2026-10-01", activity: "study", course: "PHYS 124", blocks: 3 }, { date: "2026-11-17", activity: "study", course: "ECON 101", blocks: 2 }];
  const term = view => Places.of("academics", events, TODAY, AT, view).term;
  assert.equal(term({}).shown, term({}).tiles.length);
  assert.ok(term({ until: "2026-10-05" }).shown < term({}).shown);
  assert.equal(term({ until: "2026-10-05" }).tiles.length, term({}).tiles.length);
  assert.equal(term({ recent: true }).old, term({ until: "2026-10-05" }).shown);
});

ok("Home shows yesterday too: what can still go in for it, under its own date", () => {
  const YESTERDAY = day(-1), m = { ...model([]), date: YESTERDAY, part: 4, night: null }, all = A.TodayViews.things(m), get = id => all.find(t => t.id === id);
  for (const id of ["fajr", "isha", "tahajjud", "dinner", "workout", "water", "spending", "journal"]) assert.ok(get(id), id);
  assert.ok(!all.some(t => t.closed || ["people", "chores"].includes(t.branch) || t.id === "quran"));
  const made = [...get("isha").step([]), ...get("workout").step([]), ...get("journal").step([])];
  assert.deepEqual([...new Set(made.map(e => e.date))], [YESTERDAY]);
  assert.equal(made.find(e => e.prayer === "isha").backfilled, true);
  const both = [...made, { date: TODAY, activity: "exercise" }], less = A.TodayViews.things({ ...m, events: both }).find(t => t.id === "workout").step(both);
  assert.deepEqual(less.filter(e => e.activity === "exercise").map(e => e.date), [TODAY]); // taking it back leaves today's alone
  assert.ok(A.TodayViews.part(m).length >= 3 && A.TodayViews.part(m)[0].id === "isha");
  const help = { attrs: () => "", draw: () => () => "", dueRow: () => "", sleepCord: () => "" };
  assert.match(A.TodayViews.whole(A.IslesDraw.kit("lantern"), m, help), /All of yesterday/);
});

ok("Home lists all of today, and everything drawn there can be found again by its id", () => {
  const events = A.withIds(A.logAddSpend(A.logAddPeople([], ["Ammi"], "lahore", "weekly", TODAY), TODAY, 850, "food", "Lunch")), m = { ...model(events), night: null };
  const attrs = t => `data-log="${t.id}"`, help = { attrs, draw: (kit, t) => () => `<button ${attrs(t)}></button>`, dueRow: (kit, t) => `<li ${attrs(t)}></li>`, sleepCord: () => "" };
  for (const look of ["lantern", "tile"]) {
    const html = A.TodayViews.whole(A.IslesDraw.kit(look), m, help), drawn = [...html.matchAll(/data-log="([^"]+)"/g)].map(x => x[1]), known = new Set(A.TodayViews.things(m).map(t => t.id));
    assert.ok(drawn.length > 30, look);
    assert.deepEqual(drawn.filter(id => !known.has(id)), []);
    for (const id of ["fajr", "dinner", "spending", "person-Ammi", "journal"]) assert.ok(drawn.includes(id), id);
    assert.match(html, /edit-spend:/);
  }
});

ok("the pace to Ramadan reads as a sentence", () => {
  assert.equal(A.paceLabel(30, 44), "1 juz a day to finish");
  assert.equal(A.paceLabel(30, 90), "1 juz every 3 days to finish");
  assert.equal(A.paceLabel(30, 20), "1.5 juz a day to finish");
});
