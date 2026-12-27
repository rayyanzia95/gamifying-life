// The facts behind Weekly review, Study guides and Rewards in the new looks (js/isles/pages.js), and their questions (js/isles/sheets.js). Run: node tests/isles-pages.test.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const load = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const ok = (name, fn) => { fn(); console.log("ok -", name); };

const TODAY = "2026-11-18"; // a Wednesday; the week began on Sunday the 15th
const page = load("islands.html"), files = [...page.matchAll(/<script src="(js\/[^"]+)"/g)].map(m => m[1]).filter(f => !/theme|settings|swipe|app\.js|sky\.js$/.test(f)); // what islands.html loads before the 3D, in its order
const ctx = { console, crypto, localStorage: { getItem: () => null, setItem() {} } };
vm.createContext(ctx);
vm.runInContext(files.filter(f => !/scene|view-places|isles\/views/.test(f)).map(load).join("\n") + `\nfunction todayString() { return "${TODAY}"; }
this.api = { Pages, Sheets, Isles, IslesDraw, STUDY_GUIDES, STUDY_GUIDE_KINDS, PERK_STARTERS, shiftDate, withIds, logReviewNote, logAddPerk, logTogglePerk, logAddBlock, logAddPeople, logToggleContact, nextExams, deadlineId, latestReviewWeek, MAX_REVIEW_NOTE };`, ctx);
const A = ctx.api, { Pages, Sheets, Isles } = A, day = n => A.shiftDate(TODAY, n), plain = v => JSON.parse(JSON.stringify(v));
const model = events => ({ events, today: TODAY, levels: Isles.levels(events) });

ok("every page works from nothing", () => {
  const w = Pages.review([], TODAY);
  assert.deepEqual([w.title, w.span, w.back, w.on, w.lead, w.note, w.streaks.length], ["This week", "November 15 to 21", null, null, "Nothing logged yet this week.", "", 0]);
  assert.ok(w.branches.length === 7 && w.branches.every(b => b.did === "" && b.more === "" && b.count === 0));
  assert.equal(Pages.study([], TODAY).exams.length, 3);
  const r = Pages.rewards([], Isles.levels([]));
  assert.deepEqual([r.ready.length, r.next.length, r.had.length, r.held, r.ideas.length], [0, 0, 0, 0, A.PERK_STARTERS.length]);
});

ok("on a Sunday the review opens on the week that just ended", () => {
  assert.equal(A.latestReviewWeek("2026-11-15"), "2026-11-08");
  assert.equal(Pages.review([], "2026-11-15").title, "Last week");
  assert.equal(A.latestReviewWeek(TODAY), "2026-11-15");
});

ok("a week says what was done, day by day, against the week before", () => {
  const fard = (date, prayer, more) => ({ date, prayer, set: "fard", ...more });
  let events = [fard(day(-1), "fajr", { onTime: true }), fard(day(-1), "isha", { masjid: true }), fard(TODAY, "fajr"), fard(day(-9), "fajr"), { date: day(-1), activity: "quran", amount: 1.5 }, { date: day(-1), activity: "journal" }];
  events = A.logAddBlock(A.logAddBlock(events, TODAY, "phys"), TODAY, "phys");
  events = A.logToggleContact(A.logAddPeople(events, ["Amina"], "family", "weekly", day(-20)), "Amina", "call", TODAY);
  const w = Pages.review(A.withIds(events), TODAY), of = id => w.branches.find(b => b.id === id);
  assert.equal(of("deen").did, "3 of 20 prayers, 1 on time. 1.5\u00a0juz of Quran");
  assert.equal(of("deen").more, "1 prayer at the masjid. Quran on 1 day");
  assert.deepEqual(plain(of("deen").active), [false, false, true, true, false, false, false]);
  assert.equal(of("academics").did, "1 hour of study");
  assert.equal(of("people").did, "Called Amina");
  assert.equal(of("personal").did, "1 journal day");
  assert.equal(w.total, w.branches.reduce((n, b) => n + b.xp, 0));
  assert.match(w.lead, /XP so far\. Deen had the most days/);
  const last = Pages.review(A.withIds(events), TODAY, day(-10));
  assert.deepEqual([last.title, last.closed, last.on], ["Last week", true, day(-3)]);
  assert.match(last.lead, /more than the week before/);
});

ok("a week that crosses a month says both", () => assert.equal(Pages.review([{ date: "2026-10-01", activity: "journal" }], TODAY, "2026-10-25").span, "October 25 to 31") || assert.equal(Pages.review([], "2026-12-02").span, "November 29 to December 5"));

ok("a note is kept with its week, changed, and removed when emptied", () => {
  const week = day(-3);
  let events = A.logReviewNote([], week, "  Sleep earlier ");
  assert.equal(Pages.review(events, TODAY).note, "Sleep earlier");
  events = A.logReviewNote(events, week, "x".repeat(900));
  assert.deepEqual([events.length, events[0].note.length], [1, A.MAX_REVIEW_NOTE]);
  assert.deepEqual(plain(Pages.review(events, TODAY, day(-10)).notes.map(n => n.span)), ["November 15 to 21"]);
  assert.equal(A.logReviewNote(events, week, " ").length, 0);
});

ok("what's ahead names the next exam", () => assert.match(Pages.review([], TODAY).due.line, /^\d+ things to hand in\. The next exam is PHYS Midterm 2, tomorrow\.$/));

ok("guides for the exam that's next, then for the one picked, then by course and kind", () => {
  const s = Pages.study([], TODAY);
  assert.deepEqual([s.exam.name, s.exam.when, s.course, s.exam.note], ["PHYS Midterm 2", "Tomorrow, 6:00 pm", "phys", ""]);
  assert.ok(s.exam.guides.length >= 4 && s.exam.guides.every(g => g.exam === s.exam.id));
  const other = Pages.study([], TODAY, { exam: s.exams[1].id });
  assert.equal(other.exam.id, s.exams[1].id);
  assert.match(other.exam.note, /^Nothing written for this one yet/);
  const labs = Pages.study([], TODAY, { course: Pages.ANY, kind: "lab" });
  assert.ok(labs.list.length && labs.list.every(g => g.kind === "lab"));
  assert.equal(Pages.study([], TODAY, { course: Pages.ANY }).list.length, A.STUDY_GUIDES.length);
  assert.equal(Pages.study([], "2027-02-01").exam, null);
});
ok("every kind of guide has a drawing", () => { for (const { id } of A.STUDY_GUIDE_KINDS) assert.ok(!A.IslesDraw.icon(id).includes("undefined"), id); });

ok("rewards stand in the order they'll come, and the ones you've had step aside", () => {
  let events = [["Far", "deen", 9], ["Near", "deen", 2], ["Any", "overall", 3]].reduce((list, [text, branch, level]) => A.logAddPerk(list, { text, branch, level }, day(-5)), []);
  const r = Pages.rewards(events, Isles.levels(events));
  assert.deepEqual(plain(r.next.map(p => [p.text, p.togo, p.where])), [["Near", 1, "Deen level 2"], ["Any", 2, "Overall level 3"], ["Far", 8, "Deen level 9"]]);
  assert.equal(r.ideas.length, 0);
  const levels = { ...Isles.levels(events), deen: { level: 4, into: 0, cost: 100 } }, near = events.find(e => e.text === "Near").id;
  assert.deepEqual(plain(Pages.rewards(events, levels).ready.map(p => p.text)), ["Near"]);
  events = A.logTogglePerk(events, near, TODAY);
  assert.deepEqual(plain(Pages.rewards(events, levels).had.map(p => [p.text, p.when])), [["Near", "November 18"]]);
  const back = Sheets.reward.clear({ events, today: TODAY, levels }, near);
  assert.equal(back.step(events).some(e => e.activity === "perk-claimed"), false);
});

ok("a reward is asked for, added, changed, and refused without words or with a level that can't be", () => {
  const ask = Sheets["new-reward"], m = model([]);
  assert.equal(ask.ask(m).fields.find(f => f.name === "level").value, 2);
  assert.deepEqual(plain(ask.follow({ levels: { ...m.levels, health: { level: 6 } } }, "branch", "health")), { level: 7 });
  assert.equal(ask.answer(m, "", { text: " ", branch: "deen", level: "4" }).field, "text");
  for (const level of ["1", "100", "", "2.5", "x"]) assert.equal(ask.answer(m, "", { text: "Rest", branch: "deen", level }).field, "level");
  const events = ask.answer(m, "", { text: "Rest", branch: "deen", level: "4" }).step([]), [{ id }] = events;
  const changed = Sheets.reward.answer(model(events), id, { text: "Rest more", branch: "overall", level: "5" }).step(events);
  assert.deepEqual([changed.length, changed[0].id, changed[0].text, changed[0].branch, changed[0].level], [1, id, "Rest more", "overall", 5]);
  assert.equal(Sheets.reward.clear(model(events), id).step(events).length, 0);
});

ok("one branch comes out as a spreadsheet file", () => {
  const { file } = Sheets.spreadsheet.answer(model([{ id: "a", date: TODAY, activity: "journal" }]), "", { branch: "personal" });
  assert.equal(file.name, `gamifying-life-personal-${TODAY}.csv`);
  assert.match(file.text, /^date,activity,xp,details\r\n2026-11-18,journal/);
});
