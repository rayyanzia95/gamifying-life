// The study world's plan: which terms there are, which islands a term has, and where each block's tile goes.
// All pure (tests/study-world.test.js): the same saved blocks always give the same world, and a new block only ever adds
// a tile at an island's edge. Nothing here is saved; past blocks count because everything is worked out from them.
// Loaded with the Academics page. The 3D files (shapes.js, scene.js) come later, once the card is on screen.
// Needs scoring files (isStudy, nextExams), storage.js (daysBetween), config.js (ACADEMICS).

const STUDY_WORLD = {
  landmarkAt: [4, 14, 28],  // blocks for each stage of an island's landmark: 2, 7 and 14 hours
  roomyTiles: 55,           // a bigger island is drawn smaller, so it never touches its neighbours
  examSoonDays: 14,         // an exam this close raises a beacon over its island
};

// ---- Terms ----

// University terms by date: Fall Sep–Dec, Winter Jan–Apr, Spring/Summer May–Aug.
function studyTerm(date) {
  const year = date.slice(0, 4), month = Number(date.slice(5, 7));
  if (month >= 9) return { id: `${year}-3`, name: `Fall ${year}`, from: `${year}-09-01`, to: `${year}-12-31` };
  if (month >= 5) return { id: `${year}-2`, name: `Spring and Summer ${year}`, from: `${year}-05-01`, to: `${year}-08-31` };
  return { id: `${year}-1`, name: `Winter ${year}`, from: `${year}-01-01`, to: `${year}-04-30` };
}

// Every term with a study block, and the one we're in, oldest first.
function studyTerms(events, today) {
  const terms = [today, ...events.filter(isStudy).map(e => e.date)].map(studyTerm);
  return [...new Map(terms.map(term => [term.id, term])).values()].sort((a, b) => a.id.localeCompare(b.id));
}

// ---- Islands ----

const TERRAIN_OF = { phys: "glacier", cmput: "meadow", econ: "harbour", astro: "moor", study: "garden" };
const TERRAINS = ["glacier", "meadow", "harbour", "moor", "garden"];

// A small steady number from a course id: its island's shape, whatever order the courses are listed in.
const islandSeed = id => [...id].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 997, 7);

// One island per course: this term's courses, plus any past course with blocks in the term. dates are its blocks in the
// order they were done, one tile each. A course we have no terrain for takes the first one that is still free.
function worldIslands(events, term, courses, today) {
  const blocks = events.filter(e => isStudy(e) && e.date >= term.from && e.date <= term.to).toSorted((a, b) => a.date.localeCompare(b.date));
  const current = today >= term.from && today <= term.to;
  const ids = [...new Set([...(current ? courses.map(c => c.id) : []), ...blocks.map(b => b.course)])];
  const known = ids.map(id => TERRAIN_OF[id]).filter(Boolean);
  const spare = TERRAINS.filter(terrain => !known.includes(terrain));
  let next = 0;
  return ids.map((id, slot) => ({
    id, slot, seed: islandSeed(id),
    name: courses.find(c => c.id === id)?.name ?? id.toUpperCase(),
    terrain: TERRAIN_OF[id] ?? (spare.length > 0 ? spare[next++ % spare.length] : TERRAINS[slot % TERRAINS.length]),
    dates: blocks.filter(b => b.course === id).map(b => b.date),
  }));
}

const landmarkStage = blocks => STUDY_WORLD.landmarkAt.filter(at => blocks >= at).length;

// The blocks still to go to an island's next landmark stage, or null once it is complete.
function toNextLandmark(blocks) {
  const next = STUDY_WORLD.landmarkAt.find(at => blocks < at);
  return next === undefined ? null : next - blocks;
}

const blockHours = blocks => blocks * ACADEMICS.blockMinutes / 60;

// "59.5 hours in Fall 2026. ECON 101 is 3.5 hours from its next landmark."
function worldSummary(islands, term) {
  const total = islands.reduce((sum, island) => sum + island.dates.length, 0);
  if (total === 0) return `No study blocks in ${term.name} yet. The first one raises the first tile.`;
  const hours = n => `${n} hour${n === 1 ? "" : "s"}`;
  const closest = islands.filter(i => i.dates.length > 0 && toNextLandmark(i.dates.length) !== null)
    .toSorted((a, b) => toNextLandmark(a.dates.length) - toNextLandmark(b.dates.length))[0];
  return `${hours(blockHours(total))} in ${term.name}.` + (closest
    ? ` ${closest.name} is ${hours(blockHours(toNextLandmark(closest.dates.length)))} from its next landmark.` : "");
}

// ---- Tiles: a grid of hexagons, each known by two numbers (q, r) ----

const HEX_SIDES = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]]; // the neighbour across each side
const hexKey = (q, r) => `${q},${r}`;
const hexX = q => q * 1.5;
const hexZ = (q, r) => Math.sqrt(3) * (r + q / 2);

// A steady "random" number from 0 to 1 for a tile, so the land looks natural but never changes.
function hexNoise(q, r, seed) {
  const v = Math.sin(q * 127.1 + r * 311.7 + seed * 74.7) * 43758.5453;
  return v - Math.floor(v);
}

// The line a river would take across the island: for each q, its r. Tiles that land on it carry the water.
function riverLine(seed, reach = 24) {
  const line = new Map(), bend = q => -q / 2 + 1.7 + Math.sin(q * 0.8 + seed) * 0.8;
  for (const way of [1, -1]) {
    let r = 2;
    for (let q = 0; Math.abs(q) <= reach; q += way) {
      line.set(q, r);
      const other = r - way; // the two tiles that touch this one on that side
      if (Math.abs(other - bend(q + way)) < Math.abs(r - bend(q + way))) r = other;
    }
  }
  return line;
}

// The order an island's tiles appear in. Each time, the free tile at the edge with the lowest score wins: near the middle
// is low, plus a little steady noise for a natural coast. A longer list always starts with the shorter one.
function tileOrder(seed, count) {
  const river = riverLine(seed), order = [[0, 0]], used = new Set([hexKey(0, 0)]), edge = new Map();
  const [wide, deep] = seed % 2 ? [1.12, 0.9] : [0.84, 1.1];
  const score = (q, r) => Math.hypot(hexX(q) * wide, hexZ(q, r) * deep) + (river.get(q) === r ? 0.2 : hexNoise(q, r, seed) * 2.3);
  const riverWaits = (q, r) => q !== 0 && river.get(q) === r && ![q - 1, q + 1].some(n => used.has(hexKey(n, river.get(n)))); // so it never has gaps
  const reach = (q, r) => HEX_SIDES.forEach(([a, b]) => {
    const key = hexKey(q + a, r + b);
    if (!used.has(key)) edge.set(key, { q: q + a, r: r + b, score: score(q + a, r + b) });
  });
  reach(0, 0);
  while (order.length < count) {
    const best = [...edge.values()].filter(({ q, r }) => !riverWaits(q, r)).reduce((a, b) => (b.score < a.score ? b : a));
    edge.delete(hexKey(best.q, best.r));
    used.add(hexKey(best.q, best.r));
    order.push([best.q, best.r]);
    reach(best.q, best.r);
  }
  return order;
}
