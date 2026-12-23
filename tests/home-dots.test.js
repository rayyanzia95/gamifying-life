// The week's seven dots (js/home-dots.js): what each day shows and which days are joined. Run: node tests/home-dots.test.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const load = f => fs.readFileSync(path.join(__dirname, "..", "js", f), "utf8");
const ok = (name, fn) => { fn(); console.log("ok -", name); };

const ctx = { console, localStorage: { getItem: () => null, setItem() {} } };
vm.createContext(ctx);
vm.runInContext(["config.js", "storage.js", "home-dots.js"].map(load).join("\n") + "\nthis.weekDots = weekDots;", ctx);

const TODAY = "2026-12-24"; // a Thursday; the week starts 12-20
const week = (days, options = {}) => ctx.weekDots(TODAY, { done: new Set(days.map(d => `2026-12-${d}`)), ...options });
const states = dots => Array.from(dots, d => d.state).join(" ");
const joins = dots => Array.from(dots, d => Number(d.joined)).join("");

ok("one missed day inside a streak is paused, and the line runs through it", () => {
  const dots = week([20, 22, 23], { forgives: true });
  assert.strictEqual(states(dots), "done paused done done open later later");
  assert.strictEqual(joins(dots), "0111000");
});
ok("two missed days in a row are plain, with no line", () => {
  const dots = week([20, 23], { forgives: true });
  assert.strictEqual(states(dots), "done missed missed done open later later");
  assert.strictEqual(joins(dots), "0000000");
});
ok("yesterday is paused while today is still open", () => {
  assert.strictEqual(states(week([21, 22], { forgives: true })), "missed done done paused open later later");
});
ok("a Sunday missed after a done Saturday looks back into last week", () => {
  assert.strictEqual(states(week([19, 21], { forgives: true })), "paused done missed missed open later later");
});
ok("without a streak a missed day is just missed, and nothing is joined", () => {
  const dots = week([20, 22, 23]);
  assert.strictEqual(states(dots), "done missed done done open later later");
  assert.strictEqual(joins(dots), "0000000");
});
ok("a rest day keeps the streak going, and a started day shows as some", () => {
  const dots = week([20], { forgives: true, rested: new Set(["2026-12-21", "2026-12-22"]), some: new Set(["2026-12-23", TODAY]) });
  assert.strictEqual(states(dots), "done paused paused paused some later later");
});
ok("today done is done, and is the ringed one", () => {
  const dots = week([24]);
  assert.strictEqual(dots[4].state, "done");
  assert.deepStrictEqual(Array.from(dots, d => d.today), [false, false, false, false, true, false, false]);
});
