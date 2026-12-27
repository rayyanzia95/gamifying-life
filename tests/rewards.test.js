// Tests for the Rewards page's example perks (js/perks.js). Run: node tests/rewards.test.js
// The same rules serve the Rewards page in the new looks.
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const ctx = { crypto }; vm.createContext(ctx);
const load = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
vm.runInContext(load("js/config.js") + load("js/perks.js") +
  "\nthis.api={perkStartersOpen,PERK_STARTERS,BRANCHES,perkStates,perkOrder,logAddPerk,logEditPerk,logTogglePerk,logRemovePerk,logKeepStarters};", ctx);
const A = ctx.api;
const ok = (name, fn) => { fn(); console.log("ok -", name); };

ok("open with no events", () => assert.equal(A.perkStartersOpen([]), true));
ok("open with unrelated events", () => assert.equal(A.perkStartersOpen([{ activity: "chore" }, { activity: "perk-claimed", perk: "x" }]), true));
ok("closed once there is a perk", () => assert.equal(A.perkStartersOpen([{ activity: "perk", id: "a" }]), false));
ok("closed once the ideas were dealt with", () => assert.equal(A.perkStartersOpen([{ activity: "perk-starters-done" }]), false));
ok("starters are valid perks", () => {
  const ids = ["overall", ...A.BRANCHES.map(b => b.id)];
  assert.equal(A.PERK_STARTERS.length, 5);
  for (const s of A.PERK_STARTERS) assert.ok(ids.includes(s.branch) && s.level >= 2 && s.text.length > 0 && s.text.length <= 60);
});

const plain = value => JSON.parse(JSON.stringify(value)), D = "2026-11-18";
ok("a perk is added, changed, had, not had, and removed with its claim", () => {
  let events = A.logAddPerk([], { text: "  A day off ", branch: "overall", level: 1 }, D);
  const [{ id }] = events;
  assert.deepEqual([events[0].text, events[0].level], ["A day off", 2]);
  events = A.logEditPerk(events, id, { text: "Two days off", branch: "deen", level: 4 });
  assert.deepEqual([events[0].id, events[0].text, events[0].branch, events[0].level], [id, "Two days off", "deen", 4]);
  events = A.logTogglePerk(events, id, D);
  assert.deepEqual(plain(events[1]), { date: D, activity: "perk-claimed", perk: id });
  assert.equal(A.logTogglePerk(events, id, D).length, 1);
  assert.deepEqual(plain(A.logRemovePerk(events, id)), []);
});
ok("reached ones first, then the closest, then what you've had", () => {
  let events = ["far", "had", "open", "near"].reduce((list, text, i) => A.logAddPerk(list, { text, branch: "deen", level: [9, 2, 3, 5][i] }, D), []);
  events = A.logTogglePerk(events, events.find(e => e.text === "had").id, D);
  const states = A.perkStates(events, () => ({ level: 4 })).sort(A.perkOrder);
  assert.deepEqual(plain(states.map(s => [s.perk.text, s.togo])), [["open", 0], ["near", 1], ["far", 5], ["had", 0]]);
});
ok("keeping some ideas, or none, closes the card", () => {
  for (const ideas of [[], A.PERK_STARTERS.slice(0, 2)]) {
    const events = A.logKeepStarters([], ideas, D);
    assert.equal(events.length, ideas.length + 1);
    assert.equal(A.perkStartersOpen(events), false);
  }
});
