// The constellation over each branch's building (City + stars scene). Pure: no three.js, so tests/city-stars.test.js
// can run it in node. js/city/stars.js draws what this returns.
// A constellation is a small chain of stars in local space (x right, y up, a little z for depth). The same item and
// seed always give the same shape, and a higher level only adds stars at the end of the chain, so a level-up grows
// the figure instead of redrawing it. The first `lit` stars light up, so lines light up in order as the day goes.

const CITY_STARS_MIN = 5;
const CITY_STARS_MAX = 9;
const CITY_STARS_SIZE = 7.2; // the whole figure fits about this many units across

// mulberry32: a tiny seeded random number generator (same seed, same sequence).
function cityRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const cityHash = text => [...String(text)].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0, 2166136261);

const cityStarCount = level => Math.min(Math.max(4 + level, CITY_STARS_MIN), CITY_STARS_MAX);

// The longest chain, wandering left to right with a zig-zag; the figure is centred on it and scaled to fit.
function cityStarChain(id, seed) {
  const rand = cityRandom(cityHash(id) ^ Math.imul(seed >>> 0, 0x9e3779b1));
  let x = 0, y = 0, rise = rand() < 0.5 ? 1 : -1;
  const raw = Array.from({ length: CITY_STARS_MAX }, (_, i) => {
    const point = { x, y, z: (rand() - 0.5) * 0.5 };
    rise = i % 2 === 0 ? -rise : rise * (rand() < 0.35 ? -1 : 1);
    x += 0.55 + rand() * 0.55;
    y += rise * (0.25 + rand() * 0.75);
    return point;
  });
  const xs = raw.map(p => p.x), ys = raw.map(p => p.y);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const scale = CITY_STARS_SIZE / Math.max(Math.max(...xs) - Math.min(...xs), 1);
  return raw.map(p => ({ x: (p.x - cx) * scale, y: (p.y - cy) * scale, z: p.z }));
}

// item: a cityItems entry { id, level, lit (0..1 share of today), ... }. Returns { stars: [{ x, y, z, lit }], lines: [[i, j]] }.
function cityConstellation(item, seed = 1) {
  const count = cityStarCount(item.level);
  const share = Math.min(Math.max(item.lit ?? 0, 0), 1);
  const lit = Math.round(share * count);
  const stars = cityStarChain(item.id, seed).slice(0, count).map((p, i) => ({ ...p, lit: i < lit }));
  const lines = stars.slice(1).map((_, i) => [i, i + 1]);
  return { stars, lines };
}

// A line shines only when both its stars do.
const cityLineLit = (constellation, [i, j]) => constellation.stars[i].lit && constellation.stars[j].lit;
