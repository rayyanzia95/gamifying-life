// Home's Health card (js/home-health.js): only the pure count line is tested; the drawing needs a DOM.
// Run: node tests/home-health.test.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const load = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const ok = (name, fn) => { fn(); console.log("ok -", name); };

const ctx = { console, localStorage: { getItem: () => null, setItem() {} }, registerHomeCard() {} };
vm.createContext(ctx);
const files = ["config.js", "score-health.js", "home-health.js"];
vm.runInContext(files.map(f => load("js/" + f)).join("\n") + "\nthis.mealsLogged = mealsLogged;", ctx);

const TODAY = "2026-12-09";
ok("no diet event: 0 of 3 meals", () => {
  assert.deepStrictEqual({ ...ctx.mealsLogged([], TODAY) }, { logged: 0, total: 3 });
});
ok("counts only today's rated meals", () => {
  const events = [{ date: TODAY, activity: "diet", breakfast: "healthy", lunch: undefined, dinner: "junk" },
    { date: "2026-12-08", activity: "diet", breakfast: "okay", lunch: "okay", dinner: "okay" }];
  assert.strictEqual(ctx.mealsLogged(events, TODAY).logged, 2);
});
