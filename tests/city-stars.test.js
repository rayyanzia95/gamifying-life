// Tests for the constellation shapes (js/city/stars-data.js). Run: node tests/city-stars.test.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const ctx = {}; vm.createContext(ctx);
const src = fs.readFileSync(path.join(__dirname, "..", "js/city/stars-data.js"), "utf8");
vm.runInContext(src + "\nthis.api={cityConstellation,cityLineLit};", ctx);
const { cityConstellation, cityLineLit } = ctx.api;
const ok = (name, fn) => { fn(); console.log("ok -", name); };
const item = (level, lit, id = "deen") => ({ id, level, tier: 1, lit });
const round = v => JSON.parse(JSON.stringify(v)); // objects made inside the vm have another Object prototype

ok("the same item and seed give the same figure", () =>
  assert.deepEqual(round(cityConstellation(item(3, 0.5), 7)), round(cityConstellation(item(3, 0.5), 7))));

ok("another seed or another branch gives another shape", () => {
  const a = cityConstellation(item(3, 0), 7).stars.map(s => s.y);
  assert.notDeepEqual(a, cityConstellation(item(3, 0), 8).stars.map(s => s.y));
  assert.notDeepEqual(a, cityConstellation(item(3, 0, "money"), 7).stars.map(s => s.y));
});

ok("star count is 4 + level, kept between 5 and 9", () =>
  assert.deepEqual([1, 2, 3, 5, 6, 9, 40].map(l => cityConstellation(item(l, 0), 1).stars.length), [5, 6, 7, 9, 9, 9, 9]));

ok("a level-up keeps the stars it had", () => {
  const low = cityConstellation(item(2, 0), 1).stars, high = cityConstellation(item(4, 0), 1).stars;
  assert.deepEqual(round(high.slice(0, low.length).map(({ x, y, z }) => ({ x, y, z }))), round(low.map(({ x, y, z }) => ({ x, y, z }))));
});

ok("share 0 lights none, share 1 lights all, in between rounds", () => {
  assert.equal(cityConstellation(item(5, 0), 1).stars.filter(s => s.lit).length, 0);
  assert.equal(cityConstellation(item(5, 1), 1).stars.filter(s => s.lit).length, 9);
  assert.equal(cityConstellation(item(1, 0.5), 1).stars.filter(s => s.lit).length, 3); // round(0.5 * 5)
  assert.equal(cityConstellation(item(5, 7), 1).stars.filter(s => s.lit).length, 9); // clamped
});

ok("lines join neighbours, and shine only when both ends do", () => {
  const c = cityConstellation(item(5, 0.5), 1); // 9 stars, 5 lit (round(4.5) = 5)
  assert.equal(c.lines.length, c.stars.length - 1);
  const lit = c.lines.filter(l => cityLineLit(c, l));
  assert.equal(lit.length, 4);
  c.lines.forEach(([i, j]) => assert.equal(cityLineLit(c, [i, j]), c.stars[i].lit && c.stars[j].lit));
  assert.equal(cityConstellation(item(5, 0), 1).lines.filter(l => cityLineLit(cityConstellation(item(5, 0), 1), l)).length, 0);
});

ok("the figure stays about the same size and centred", () => {
  const stars = cityConstellation(item(5, 0), 3).stars;
  const xs = stars.map(s => s.x);
  assert.ok(Math.max(...xs) - Math.min(...xs) <= 7.3);
  assert.ok(Math.abs(Math.max(...xs) + Math.min(...xs)) < 0.01);
});
