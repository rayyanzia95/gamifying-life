// The day tile (js/day-tile.js): which pieces a day's logs glaze, and that every piece is drawn. Run: node tests/day-tile.test.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const load = f => fs.readFileSync(path.join(__dirname, "..", "js", f), "utf8");
const ok = (name, fn) => { fn(); console.log("ok -", name); };

const ctx = { console, localStorage: { getItem: () => null, setItem() {} } };
vm.createContext(ctx);
vm.runInContext(["config.js", "config-academics.js", "scoring.js", "score-chores.js", "score-health.js", "score-academics.js", "score-money.js",
  "score-personal.js", "score-people.js", "storage.js", "dua.js", "quran.js", "day-tile.js"].map(load).join("\n") + "\nthis.api = { dayPieces, dayTileSvg, dayTileSays };", ctx);
const A = ctx.api, DAY = "2026-12-22";
const on = (date, more) => ({ date, ...more });
const pieces = events => { const { petals, darts } = A.dayPieces(events, DAY); return Object.fromEntries([...petals, ...darts].map(p => [p.id, p.share])); };
const fard = (id, more = {}) => on(DAY, { prayer: id, set: "fard", ...more });

ok("an empty day is all clay, and still a whole tile", () => {
  assert.ok(Object.values(pieces([])).every(share => share === 0));
  assert.strictEqual((A.dayTileSvg(A.dayPieces([], DAY)).match(/dt-clay/g)).length, 20);
});
ok("each log glazes its own piece, and only that day's logs count", () => {
  const events = [fard("asr"), on(DAY, { activity: "journal" }), on(DAY, { activity: "chore", chore: "desk" }), on(DAY, { activity: "contact", name: "Mom", kind: "call" }),
    on(DAY, { activity: "adhkar", time: "morning" }), on("2026-12-21", { activity: "exercise" })];
  const lit = Object.entries(pieces(events)).filter(([, share]) => share > 0).map(([id]) => id).sort();
  assert.deepStrictEqual(lit, ["adhkar-morning", "asr", "chores", "journal", "people"]);
});
ok("quran, study and water fill in parts and stop at full", () => {
  const some = pieces([on(DAY, { activity: "quran", amount: 0.5 }), on(DAY, { activity: "study", course: "phys" }), on(DAY, { activity: "diet", water: 2, lunch: "junk" })]);
  assert.deepStrictEqual([some.quran, some.study, some.water, some.lunch, some.dinner], [0.5, 0.25, 0.25, 1, 0]);
  assert.strictEqual(pieces([on(DAY, { activity: "quran", amount: 4 })]).quran, 1);
});
ok("the centre lights only with all five fards, and a sunnah alone is not one", () => {
  const five = ["fajr", "dhuhr", "asr", "maghrib", "isha"].map(id => fard(id));
  assert.strictEqual(A.dayPieces(five, DAY).allFive, true);
  assert.strictEqual(A.dayPieces(five.slice(1), DAY).allFive, false);
  assert.strictEqual(pieces([on(DAY, { prayer: "fajr", set: "sunnah-before" })]).fajr, 0);
});
ok("extras light a prayer's glints: on time, and jama'ah or the masjid", () => {
  const extras = id => Array.from(A.dayPieces([fard("asr", { onTime: true, jamaah: true }), fard("isha", { masjid: true })], DAY).petals.find(p => p.id === id).extras);
  assert.deepStrictEqual([extras("asr"), extras("isha"), extras("fajr")], [[true, true], [false, true], [false, false]]);
});
ok("the picture says what it shows", () => {
  assert.strictEqual(A.dayTileSays(A.dayPieces([fard("asr"), on(DAY, { activity: "journal" })], DAY)), "1 of 5 prayers, 1 of 15 other things");
});
