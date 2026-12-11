// Tests for the Big sky's numbers (js/city/sky-data.js): the week strip's 7 days and the cluster layout.
// Run: node tests/city-sky.test.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const load = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const ok = (name, fn) => { fn(); console.log("ok -", name); };

const ctx = { console, BRANCHES: [], localStorage: { getItem: () => null, setItem() {} } };
vm.createContext(ctx);
const files = ["storage.js", "history.js", "city/stars-data.js", "city/sky-data.js"];
vm.runInContext(files.map(f => load("js/" + f)).join("\n") + "\nthis.api={citySkyWeek,citySkyLayout,citySkyFigure,cityConstellation,HISTORY};", ctx);
const { citySkyWeek, citySkyLayout, citySkyFigure, cityConstellation } = ctx.api;
const plain = v => JSON.parse(JSON.stringify(v));

const TODAY = "2026-12-11";
ok("the week is the 7 days ending today, oldest first", () => {
  const week = citySkyWeek({}, TODAY);
  assert.deepEqual(week.map(d => d.date), ["2026-12-05", "2026-12-06", "2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11"]);
  assert.deepEqual(week.map(d => d.label), ["S", "S", "M", "T", "W", "T", "F"]);
  assert.deepEqual(week.map(d => d.today), [false, false, false, false, false, false, true]);
});

ok("the week crosses a month and a year", () =>
  assert.deepEqual(citySkyWeek({}, "2027-01-02").map(d => d.date), ["2026-12-27", "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02"]));

ok("a day's XP adds every branch, other days are ignored", () => {
  const week = citySkyWeek({ "2026-12-11": { deen: 100, health: 50 }, "2026-12-10": { money: 30 }, "2026-11-01": { deen: 999 } }, TODAY);
  assert.deepEqual(week.map(d => d.xp), [0, 0, 0, 0, 0, 30, 150]);
});

ok("shade 0 for nothing, 4 for the best day, in between by share of the best", () => {
  const week = citySkyWeek({ "2026-12-11": { deen: 100 }, "2026-12-10": { deen: 60 }, "2026-12-09": { deen: 30 }, "2026-12-08": { deen: 1 } }, TODAY);
  assert.deepEqual(week.map(d => d.shade), [0, 0, 0, 1, 2, 3, 4]);
});

ok("a week with nothing logged is all shade 0", () =>
  assert.ok(citySkyWeek({}, TODAY).every(d => d.shade === 0 && d.xp === 0)));

const items = ["deen", "chores", "health", "academics", "money", "personal", "people"].map((id, i) => ({ id, level: i + 1, lit: 0.4 }));
const ratios = items.map(item => { const f = citySkyFigure(cityConstellation(item, 7)); return f.h / f.w; });
const card = { desktop: { w: 130, h: 46 }, phone: { w: 74, h: 22 } };
const stages = {
  "1440x900": { w: 720, h: 780, inset: { top: 112, right: 12, bottom: 90, left: 12 }, avoid: [{ x: 520, y: 560, w: 190, h: 220 }], card: card.desktop },
  "1280x800": { w: 580, h: 690, inset: { top: 112, right: 12, bottom: 90, left: 12 }, avoid: [{ x: 380, y: 470, w: 190, h: 220 }], card: card.desktop },
  "375x812": { w: 359, h: 260, inset: { top: 48, right: 12, bottom: 64, left: 12 }, avoid: [], card: card.phone },
};
const touches = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

Object.entries(stages).forEach(([name, stage]) => {
  const slots = citySkyLayout({ count: 7, ...stage, ratios });
  ok(`${name}: seven clusters, none touching each other or the cards of another`, () => {
    assert.equal(slots.length, 7);
    slots.forEach((a, i) => slots.slice(i + 1).forEach(b => assert.ok(!touches(a.rect, b.rect), `${i} overlaps`)));
  });
  ok(`${name}: everything stays in the stage, inside the insets, and clear of the HUD`, () => {
    slots.forEach(({ rect }) => {
      assert.ok(rect.x >= stage.inset.left && rect.x + rect.w <= stage.w - stage.inset.right);
      assert.ok(rect.y >= stage.inset.top && rect.y + rect.h <= stage.h - stage.inset.bottom, `${rect.y + rect.h} vs ${stage.h - stage.inset.bottom}`);
      stage.avoid.forEach(a => assert.ok(!touches(rect, a)));
    });
  });
  ok(`${name}: clusters are big enough to read and the card sits under its figure`, () => {
    slots.forEach(s => { assert.ok(s.figW >= 40); assert.ok(s.cardY > s.y + s.figH / 2 - 0.001); assert.ok(s.depth >= 0 && s.depth <= 1); });
  });
});

ok("the same stage gives the same layout, another seed another one", () => {
  const stage = { count: 7, ...stages["1440x900"], ratios };
  assert.deepEqual(plain(citySkyLayout(stage)), plain(citySkyLayout(stage)));
  assert.notDeepEqual(plain(citySkyLayout(stage)), plain(citySkyLayout({ ...stage, seed: 99 })));
});

ok("a figure's box is measured from its stars", () => {
  const f = citySkyFigure({ stars: [{ x: -2, y: 1 }, { x: 4, y: -1 }] });
  assert.deepEqual(plain(f), { cx: 1, cy: 0, w: 6, h: 2 });
});
