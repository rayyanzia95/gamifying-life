// Home's prayer tiles (js/home-tiles.js): which tile's extras show, each tile's state, and the wait for the next prayer.
// Only the pure functions; the drawing needs a DOM. Run: node tests/home-tiles.test.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const ok = (name, fn) => { fn(); console.log("ok -", name); };

const ctx = { console };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "js/home-tiles.js"), "utf8") + "\nthis.api = { shownTile, tileState, waitShare };", ctx);
const A = ctx.api;

const OPENS = { tahajjud: null, fajr: 457, dhuhr: 817, asr: 904, maghrib: 1039, isha: 1163 };
const rowsAt = (now, done = []) => [
  ...Object.entries(OPENS).map(([id, opensAt]) => ({ kind: "prayer", id, opensAt, prayer: { bonus: id === "tahajjud" },
    done: done.includes(id), closed: !done.includes(id) && opensAt !== null && now < opensAt })),
  { kind: "adhkar", id: "adhkar:morning", done: true },
];
const states = (now, done) => Object.fromEntries(rowsAt(now, done).filter(r => r.kind === "prayer" && !r.prayer.bonus)
  .map(r => [r.id, A.tileState(rowsAt(now, done), r, now)]));

ok("only the latest prayer to open is marked now; earlier ones stay tickable, later ones closed", () => {
  assert.deepStrictEqual(states(930, ["fajr"]), { fajr: "done", dhuhr: "open", asr: "now", maghrib: "closed", isha: "closed" });
});

ok("before Fajr everything is closed", () => {
  assert.deepStrictEqual([...new Set(Object.values(states(200)))], ["closed"]);
});

ok("extras follow the tapped tile while it is ticked, else the latest ticked one", () => {
  const rows = rowsAt(930, ["tahajjud", "fajr", "dhuhr"]);
  assert.strictEqual(A.shownTile(rows, "fajr").id, "fajr");
  assert.strictEqual(A.shownTile(rows, "asr").id, "dhuhr");
  assert.strictEqual(A.shownTile(rowsAt(930, ["tahajjud"]), null), null);
});

ok("the wait runs from the prayer before to the next one, and from midnight for Fajr", () => {
  const rows = rowsAt(904);
  const row = id => rows.find(r => r.id === id);
  assert.strictEqual(A.waitShare(rows, row("maghrib"), 904), 0);
  assert.strictEqual(A.waitShare(rows, row("maghrib"), 1039), 1);
  assert.strictEqual(A.waitShare(rows, row("fajr"), 0), 0);
});
