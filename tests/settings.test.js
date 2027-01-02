// Tests for saved-setting migration in js/settings.js. Run: node tests/settings.test.js
// settings.js is loaded in a vm with a fake localStorage, cut off before applyAppearance (the rest needs a browser).
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const load = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const settingsSrc = load("js/settings.js");
const logic = settingsSrc.slice(0, settingsSrc.indexOf("function applyAppearance"));
const ok = (name, fn) => { fn(); console.log("ok -", name); };

function settingsWith(saved) {
  const ctx = { localStorage: { getItem: () => JSON.stringify(saved) } };
  vm.createContext(ctx);
  vm.runInContext(load("js/config.js") + logic + "\nthis.api={loadSettings,EXPERIMENTAL_LAYOUTS,branchHue,pageInLook,classicPage};", ctx);
  return ctx.api;
}

for (const old of ["glow", "toast", "ringburst", "lockon", "unfurl"]) {
  ok(`retired level-up "${old}" reads as ring`, () => assert.equal(settingsWith({ levelUp: old }).loadSettings().levelUp, "ring"));
}
ok("kept level-up effects stay", () => {
  for (const kept of ["none", "ring", "burst", "banner", "hud", "rpg"]) assert.equal(settingsWith({ levelUp: kept }).loadSettings().levelUp, kept);
});
ok("a parked layout is honoured", () => assert.equal(settingsWith({ layout: "orrery" }).loadSettings().layout, "orrery"));
ok("an unknown layout falls back to the default", () => assert.equal(settingsWith({ layout: "nope" }).loadSettings().layout, "classic"));
ok("the home scene defaults to City + stars", () => assert.equal(settingsWith({}).loadSettings().cityScene, "citystars"));
ok("a saved home scene is honoured", () => assert.equal(settingsWith({ cityScene: "sky" }).loadSettings().cityScene, "sky"));
ok("an unknown home scene falls back to the default", () => assert.equal(settingsWith({ cityScene: "nope" }).loadSettings().cityScene, "citystars"));
ok("a retired palette still maps", () => assert.equal(settingsWith({ paletteDark: "candle" }).loadSettings().paletteDark, "amber"));
ok("parked layouts are listed", () => assert.deepEqual([...settingsWith({}).EXPERIMENTAL_LAYOUTS], ["orrery", "wheel", "codex"]));

ok("a page lives on the islands in Lanterns and Tiles, and stays itself in Classic", () => {
  assert.equal(settingsWith({ look: "tile" }).pageInLook("deen.html"), "islands.html#deen");
  assert.equal(settingsWith({}).pageInLook("review.html"), "islands.html#review");
  assert.equal(settingsWith({}).pageInLook("appearance.html"), "appearance.html");
  assert.equal(settingsWith({}).pageInLook("planner.html"), "islands.html#planner");
  assert.equal(settingsWith({ look: "classic" }).pageInLook("planner.html"), "planner.html");
  assert.equal(settingsWith({ look: "classic" }).pageInLook("deen.html"), "deen.html");
});
ok("an islands link has a classic page, or Home", () => {
  const { classicPage } = settingsWith({});
  assert.deepEqual(["#deen", "#planner", "#rewards", "#home", "#more", ""].map(classicPage), ["deen.html", "planner.html", "rewards.html", "index.html", "index.html", "index.html"]);
});

ok("branch colours default to the palette's own", () => {
  const api = settingsWith({}), s = api.loadSettings();
  assert.equal(s.branchSet, "palette");
  assert.equal(s.hueDeen, "set");
  assert.equal(api.branchHue(s, "deen"), null);
});
ok("an unknown branch set or hue is rejected", () => {
  const s = settingsWith({ branchSet: "neon", hueMoney: "999" }).loadSettings();
  assert.equal(s.branchSet, "palette");
  assert.equal(s.hueMoney, "set");
});
ok("a set recolours every branch", () => {
  const api = settingsWith({ branchSet: "ocean" }), s = api.loadSettings();
  assert.deepEqual(["deen", "health", "academics", "money", "people", "personal", "chores"].map(id => api.branchHue(s, id)),
    [215, 240, 265, 130, 280, 300, 230]);
});
ok("a branch's own hue beats the set, which beats the palette", () => {
  const api = settingsWith({ branchSet: "ocean", hueDeen: "300" }), s = api.loadSettings();
  assert.equal(api.branchHue(s, "deen"), 300);
  assert.equal(api.branchHue(s, "health"), 240);
  assert.equal(api.branchHue(settingsWith({ hueDeen: "300" }).loadSettings(), "deen"), 300);
  assert.equal(api.branchHue(settingsWith({ hueDeen: "300" }).loadSettings(), "health"), null);
});
