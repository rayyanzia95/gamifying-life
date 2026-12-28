// A day runs from 3 am to 3 am (js/storage.js). Run: node tests/day-turns.test.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
process.env.TZ = "America/Edmonton";
const load = f => fs.readFileSync(path.join(__dirname, "..", "js", f), "utf8");
const ok = (name, fn) => { fn(); console.log("ok -", name); };
let NOW = "";
class Clock extends Date { constructor(...given) { super(...(given.length ? given : [NOW])); } }
const ctx = { console, Date: Clock, localStorage: { getItem: () => null, setItem() {} } };
vm.createContext(ctx);
vm.runInContext(["config.js", "storage.js"].map(load).join("\n") + "\nthis.api = { todayString, nowMinutes, dayMinutes, dayHhmm, backfillFields, clock12 };", ctx);
const A = ctx.api, at = time => { NOW = time; return [A.todayString(), A.nowMinutes()]; };

ok("until 3 am it is still the day before, and the clock goes on counting", () => {
  assert.deepEqual(at("2026-12-28T23:59:00"), ["2026-12-28", 1439]);
  assert.deepEqual(at("2026-12-29T00:00:00"), ["2026-12-28", 1440]);
  assert.deepEqual(at("2026-12-29T02:59:59"), ["2026-12-28", 1619]);
  assert.deepEqual(at("2026-12-29T03:00:00"), ["2026-12-29", 180]);
  assert.deepEqual(at("2027-01-01T01:00:00"), ["2026-12-31", 1500]); // over a month and a year
});
ok("when the clocks change it still turns once", () => {
  assert.deepEqual(at("2027-03-14T01:30:00")[0], "2027-03-13");
  assert.deepEqual(at("2027-03-14T03:00:00")[0], "2027-03-14");
  assert.deepEqual(at("2026-11-01T01:30:00")[0], "2026-10-31");
  assert.deepEqual(at("2026-11-01T03:00:00")[0], "2026-11-01");
});
ok("what is ticked at 1 am isn't logged late", () => {
  at("2026-12-29T01:00:00");
  assert.equal(Object.keys(A.backfillFields("2026-12-28")).length, 0);
  assert.equal(A.backfillFields("2026-12-27").backfilled, true);
});
ok("a time after midnight belongs to the end of its day, and is written as a clock shows it", () => {
  assert.deepEqual(["00:00", "01:00", "02:59", "03:00", "09:00"].map(A.dayMinutes), [1440, 1500, 1619, 180, 540]);
  assert.deepEqual([1440, 1500, 540].map(A.dayHhmm), ["00:00", "01:00", "09:00"]);
  assert.equal(A.clock12(1500), "1:00 am");
});
