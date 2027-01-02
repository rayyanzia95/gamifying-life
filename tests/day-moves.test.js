// Pulling the bar, sliding one thing, the trash, fitting in and typing (js/day-moves.js), on a stand-in page. Run: node tests/day-moves.test.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const load = f => fs.readFileSync(path.join(__dirname, "..", "js", f), "utf8");
const ok = (name, fn) => { fn(); console.log("ok -", name); };
const plain = v => JSON.parse(JSON.stringify(v));

const TODAY = "2027-01-06", files = ["config.js", "config-academics.js", "config-winter.js", "prayer-times.js", "scoring.js", "score-chores.js", "score-health.js", "score-academics.js", "score-money.js", "score-personal.js", "score-people.js", "score-levels.js", "storage.js", "sun.js", "prayer-calc.js", "streak.js", "dua.js", "quran.js", "log-deen.js", "log-health.js", "log-money.js", "log-people.js", "sleep-dial.js", "log-chores.js", "log-study.js", "log-personal.js", "schedule.js", "schedule-winter.js", "plan.js", "class-file.js", "isles/things.js", "isles/draw.js", "isles/view-day.js", "day-moves.js"];
const ctx = { console, crypto: require("crypto").webcrypto, localStorage: { getItem: () => null, setItem() {} } };
vm.createContext(ctx);
vm.runInContext(files.map(load).join("\n") + `\nfunction todayString() { return "${TODAY}"; }\nfunction nowMinutes() { return 600; }\nthis.api = { Plan, DayMoves, DayView, withIds };`, ctx);
const { Plan, DayMoves, withIds } = ctx.api;

// A page with one day on it, 1040 px wide, at 10:00 on a Wednesday with three lectures.
function page(typed = []) {
  const kit = { small: () => "" }, state = {}, said = [];
  let events = withIds(typed.map(e => ({ date: TODAY, activity: "plan", ...e }))), model;
  const draw = () => { model = { events, today: TODAY, now: 600, dayAt: TODAY, plan: Plan.day(events, TODAY, 600, state.pull, state.hold), space: { room: 1040, em: 1, measure: text => text.length * 8 }, hint: {} }; };
  draw();
  const moves = DayMoves.on({ state, get model() { return model; }, set model(next) { model = next; }, kit: () => kit, show() {}, isOpen: () => true, top() {}, draw, say: words => said.push(words), save: (step, words) => { events = withIds(step(events)); said.push(words); draw(); } });
  return { moves, state, said, get events() { return events; }, at: name => model.plan.shown.find(r => r.name === name)?.at, model: () => model };
}
const notes = { name: "Read notes", on: TODAY, at: "11:00", long: 60 };

ok("pulling the bar moves what can move, and is saved when it is let go", () => {
  const p = page([notes]);
  p.moves.hooks.move(16 * 60);
  assert.ok(p.at("Read notes") >= 16 * 60);
  assert.strictEqual(Plan.startOf(p.events, TODAY), null, "not saved while it is held");
  p.moves.hooks.done();
  assert.strictEqual(Plan.startOf(p.events, TODAY), 16 * 60);
  assert.strictEqual(p.state.pull, undefined);
  assert.strictEqual(p.said.at(-1), "Starting at 4:00");
  p.moves.putBack();
  assert.strictEqual(p.at("Read notes"), 660);
});
ok("one thing slides to another time, and a class stays", () => {
  const p = page([notes]), id = p.model().plan.shown.find(r => r.name === "Read notes").id;
  assert.ok(p.moves.hooks.pick(id).slides);
  p.moves.hooks.slide(id, 17 * 60);
  p.moves.hooks.drop(id);
  assert.strictEqual(p.at("Read notes"), 17 * 60);
  assert.match(p.said.at(-1), /^Read notes is at 5:00/);
  const lecture = p.model().plan.shown.find(r => r.kind === "class");
  assert.strictEqual(p.moves.hooks.pick(lecture.id), null);
  assert.match(p.said.at(-1), /stays at/);
});
ok("the trash removes what was typed", () => {
  const p = page([notes]);
  p.moves.hooks.toss(p.model().plan.shown.find(r => r.name === "Read notes").id);
  assert.strictEqual(p.at("Read notes"), undefined);
  assert.strictEqual(p.said.at(-1), "Read notes removed");
});
ok("a loose thing is fitted into a gap", () => {
  const p = page([{ name: "Buy binder", on: null, at: null, long: 30 }]), { id } = p.model().plan.loose.find(t => t.name === "Buy binder");
  p.moves.fitIn(id);
  assert.ok(p.at("Buy binder") >= 600);
  assert.match(p.said.at(-1), /^Buy binder is at/);
});
ok("a typed line is read, and one without a name is not saved", () => {
  const p = page();
  assert.ok(p.moves.add("Dentist 4pm for 30 min"));
  assert.strictEqual(p.at("Dentist"), 16 * 60);
  assert.ok(!p.moves.add("  "));
  assert.match(p.said.at(-1), /^Type what it is/);
  assert.strictEqual(p.events.length, 1);
});
ok("files with classes become one list, and say what couldn't be read", () => {
  const good = { name: "a.csv", text: "Course,Type,Days,Start Time,End Time,Start Date,End Date\nMATH 125,LEC,MWF,10:00 AM,10:50 AM,2027-01-04,2027-04-09" }, found = plain(DayMoves.found([good, good, { name: "b.csv", text: "nothing here" }], TODAY));
  assert.strictEqual(found.classes.length, 1, "the same file twice adds nothing");
  assert.ok(found.notes.some(n => n.startsWith("b.csv: ")));
  assert.match(plain(DayMoves.found([{ name: "c.csv", size: 3e6 }], TODAY)).notes[0], /too big/);
});
