// The study world's plan (js/study-world/plan.js): terms, islands, and tiles that never move.
// Run: node tests/study-world.test.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const load = f => fs.readFileSync(path.join(__dirname, "..", "js", f), "utf8");
const ok = (name, fn) => { fn(); console.log("ok -", name); };

const ctx = { console, localStorage: { getItem: () => null, setItem() {} } };
vm.createContext(ctx);
vm.runInContext(["config.js", "config-academics.js", "scoring.js", "score-academics.js", "storage.js", "study-world/plan.js"].map(load).join("\n") +
  "\nthis.api = { studyTerm, studyTerms, worldIslands, tileOrder, riverLine, toNextLandmark, landmarkStage, worldSummary, courses: ACADEMICS.courses };", ctx);
const A = ctx.api, plain = v => JSON.parse(JSON.stringify(v));
const block = (date, course) => ({ date, activity: "study", course });
const TODAY = "2026-12-23", FALL = A.studyTerm(TODAY);

ok("terms by date", () => {
  assert.deepStrictEqual(["2026-09-01", "2026-12-31", "2027-01-01", "2027-04-30", "2027-05-01", "2027-08-31"].map(d => A.studyTerm(d).name),
    ["Fall 2026", "Fall 2026", "Winter 2027", "Winter 2027", "Spring and Summer 2027", "Spring and Summer 2027"]);
});
ok("the current term is there with no blocks, and past ones stay", () => {
  assert.deepStrictEqual(plain(A.studyTerms([], TODAY)).map(t => t.name), ["Fall 2026"]);
  assert.deepStrictEqual(plain(A.studyTerms([block("2026-10-02", "phys")], "2027-01-09")).map(t => t.name), ["Fall 2026", "Winter 2027"]);
});
ok("the same island gives the same tiles, and a new block never moves an old one", () => {
  for (const seed of [3, 58, 411, 902]) {
    const long = plain(A.tileOrder(seed, 160));
    for (const n of [1, 2, 9, 30, 159]) assert.deepStrictEqual(plain(A.tileOrder(seed, n)), long.slice(0, n));
    assert.strictEqual(new Set(long.map(String)).size, 160, "no tile twice");
  }
});
ok("every tile touches one already there", () => {
  const sides = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]], seen = new Set();
  plain(A.tileOrder(77, 90)).forEach(([q, r], i) => {
    if (i) assert.ok(sides.some(([a, b]) => seen.has(`${q + a},${r + b}`)));
    seen.add(`${q},${r}`);
  });
});
ok("the river is one unbroken line, on the grid and on every size of island", () => {
  for (const seed of [3, 58, 411, 902]) {
    const river = A.riverLine(seed);
    for (let q = -20; q < 20; q++) assert.ok([0, -1].includes(river.get(q + 1) - river.get(q)), `${seed} at ${q}`);
    for (const n of [12, 40, 90]) {
      const on = plain(A.tileOrder(seed, n)).filter(([q, r]) => river.get(q) === r).map(([q]) => q).sort((a, b) => a - b);
      on.forEach((q, i) => { if (i) assert.strictEqual(q, on[i - 1] + 1); });
    }
  }
});
ok("this term shows every course; a past term only those with blocks, even ones no longer listed", () => {
  const events = [block("2026-10-02", "phys"), block("2026-09-20", "phys"), block("2026-10-02", "biol"), block("2026-05-02", "phys")];
  const now = A.worldIslands(events, FALL, A.courses, TODAY);
  assert.deepStrictEqual(plain(now.map(i => [i.id, i.dates.length])), [["phys", 2], ["cmput", 0], ["econ", 0], ["astro", 0], ["study", 0], ["biol", 1]]);
  assert.deepStrictEqual(plain(now[0].dates), ["2026-09-20", "2026-10-02"], "oldest first");
  const later = A.worldIslands(events, FALL, [{ id: "stat", name: "STAT 151" }], "2027-02-01");
  assert.deepStrictEqual(plain(later.map(i => i.name)), ["PHYS", "BIOL"]);
  assert.notStrictEqual(later[0].terrain, later[1].terrain);
});
ok("an island keeps its shape when the course list changes order", () => {
  const seedOf = courses => A.worldIslands([], FALL, courses, TODAY).find(i => i.id === "econ").seed;
  assert.strictEqual(seedOf(A.courses), seedOf([...A.courses].reverse()));
});
ok("landmarks at 2, 7 and 14 hours", () => {
  assert.deepStrictEqual([0, 3, 4, 13, 14, 28, 60].map(n => A.landmarkStage(n)), [0, 0, 1, 1, 2, 3, 3]);
  assert.deepStrictEqual([0, 4, 27, 28].map(n => A.toNextLandmark(n)), [4, 10, 1, null]);
});
ok("the summary line", () => {
  assert.strictEqual(A.worldSummary(A.worldIslands([], FALL, A.courses, TODAY), FALL), "No study blocks in Fall 2026 yet. The first one raises the first tile.");
  const events = [block("2026-10-01", "econ"), block("2026-10-02", "econ"), block("2026-10-02", "phys")];
  assert.strictEqual(A.worldSummary(A.worldIslands(events, FALL, A.courses, TODAY), FALL), "1.5 hours in Fall 2026. ECON 101 is 1 hour from its next landmark.");
});
