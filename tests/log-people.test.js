// The pure People writers (js/log-people.js): events in, new events out, no DOM, no mutation.
// Run: node tests/log-people.test.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const load = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const same = (a, b) => assert.deepStrictEqual(JSON.parse(JSON.stringify(a)), b);
const ok = (name, fn) => { fn(); console.log("ok -", name); };

const TODAY = "2026-12-09", YESTERDAY = "2026-12-08";
const ctx = { console, localStorage: { getItem: () => null, setItem() {} } };
vm.createContext(ctx);
const files = ["config.js", "config-academics.js", "prayer-times.js", "scoring.js", "score-chores.js", "score-health.js",
  "score-academics.js", "score-money.js", "score-personal.js", "score-people.js", "score-levels.js",
  "storage.js", "log-people.js"];
vm.runInContext(files.map(f => load("js/" + f)).join("\n") +
  `\nfunction todayString() { return "${TODAY}"; }` +
  "\nthis.api = { logToggleContact, logToggleWished, personDue, newNames, logAddPeople, logSetRhythm, logRemovePerson, logAddDate, logRemoveDate, isDateCalled };", ctx);
const A = ctx.api;

const mom = { id: "p1", date: "2026-10-01", activity: "person", name: "Mom", group: "lahore", rhythm: "weekly" };

ok("a contact has the shape the People page saves, with the person's group copied in", () => {
  same(A.logToggleContact([mom], "Mom", "call", TODAY),
    [mom, { date: TODAY, activity: "contact", name: "Mom", group: "lahore", kind: "call" }]);
});

ok("the same contact on the same day toggles off, other kinds and days stay", () => {
  const on = A.logToggleContact([mom], "Mom", "call", TODAY);
  const withText = A.logToggleContact(on, "Mom", "text", TODAY);
  const yesterday = A.logToggleContact(withText, "Mom", "call", YESTERDAY);
  same(A.logToggleContact(yesterday, "Mom", "call", TODAY).map(e => `${e.activity}:${e.kind}:${e.date}`),
    ["person:undefined:2026-10-01", "contact:text:2026-12-09", `contact:call:${YESTERDAY}`]);
  same(A.logToggleContact(on, "Mom", "call", TODAY), [mom]);
});

ok("toggling off drops only the latest matching contact", () => {
  const dup = { date: TODAY, activity: "contact", name: "Mom", group: "lahore", kind: "call", id: "x" };
  const events = [dup, { ...dup, id: "y" }];
  same(A.logToggleContact(events, "Mom", "call", TODAY).map(e => e.id), ["x"]);
});

ok("an unknown name still logs, without a group", () => {
  same(A.logToggleContact([], "Zed", "text", TODAY), [{ date: TODAY, activity: "contact", name: "Zed", kind: "text" }]);
});

ok("wished toggles on and off for that date", () => {
  const upcoming = { label: "Ammi's birthday", on: "2026-12-12", days: 3 };
  const on = A.logToggleWished([], upcoming);
  same(on, [{ date: TODAY, activity: "wished", label: "Ammi's birthday", on: "2026-12-12" }]);
  same(A.logToggleWished(on, upcoming), []);
  same(A.logToggleWished(on, { ...upcoming, on: "2027-12-12" }).length, 2);
});

ok("personDue is true once the rhythm has passed", () => {
  const call = { date: "2026-11-01", activity: "contact", name: "Mom", group: "lahore", kind: "call" };
  assert.strictEqual(A.personDue([mom, call], mom, "2026-11-09"), true);
  assert.strictEqual(A.personDue([mom, call], mom, "2026-11-08"), false);
  assert.strictEqual(A.personDue([mom], { ...mom, rhythm: undefined }, "2027-01-01"), false);
});

ok("no mutation", () => {
  const events = [mom, { date: TODAY, activity: "contact", name: "Mom", group: "lahore", kind: "call" }];
  const before = JSON.stringify(events);
  A.logToggleContact(events, "Mom", "call", TODAY);
  A.logToggleContact(events, "Mom", "text", TODAY);
  A.logToggleWished(events, { label: "x", on: "2026-12-12" });
  assert.strictEqual(JSON.stringify(events), before);
});

ok("people are added once each, change rhythm in place, and can be removed", () => {
  const amina = { id: "a", date: TODAY, activity: "person", name: "Amina", group: "family", rhythm: "weekly" };
  same(A.newNames(" Zain \n\nzain\nAMINA\nBilal", [amina]), ["Zain", "Bilal"]);
  same(A.logAddPeople([], ["Zain"], "friends", "monthly"), [{ date: TODAY, activity: "person", name: "Zain", group: "friends", rhythm: "monthly" }]);
  same(A.logSetRhythm([amina], amina, "monthly"), [{ ...amina, rhythm: "monthly" }]);
  same(A.logRemovePerson([amina], amina), []);
});

ok("a date keeps only its month and day, and goes by its name", () => {
  const events = A.logAddDate([], "Eid lunch", "other", "2027-03-10");
  same(events, [{ date: TODAY, activity: "people-date", label: "Eid lunch", kind: "other", day: "03-10" }]);
  assert.ok(events.some(A.isDateCalled(" eid LUNCH ")));
  same(A.logRemoveDate(events, "Eid lunch"), []);
});
