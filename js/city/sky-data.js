// What the Big sky scene (js/city/sky.js) decides in numbers: where each branch's cluster goes, and the week strip's
// seven days. Pure (no three.js, no DOM), so tests/city-sky.test.js can run it in node. Needs storage.js (shiftDate, dayLabel) and
// history.js (historyShade); citySkyLayout also needs stars-data.js (cityRandom), which comes with the 3D files. city-home.js draws the strip.

const CITY_SKY = {
  seed: 11,
  gap: [4, 10],            // clear space (px) around a cluster inside its cell: smallest on phones, largest on desktop
  cardGap: 8,              // between a cluster and its card
  depth: [0.9, 1.12],       // a cluster's width at the back of the sky, and at the front, as a share of what its cell allows
  ratio: [0.3, 0.9],       // height / width of a figure, kept inside this so a flat or tall one still fits
  cellAspect: 1.45,        // the cells (width / height) we aim for
  cols: [2, 4],            // least and most columns to try
  minFigure: 40,           // px
};

const citySkyClamp = (n, [low, high]) => Math.min(Math.max(n, low), high);
const citySkyLerp = (a, b, t) => a + (b - a) * t;

// The box around a constellation's stars: { cx, cy, w, h } in its own units.
function citySkyFigure(shape) {
  const xs = shape.stars.map(s => s.x), ys = shape.stars.map(s => s.y);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: Math.max(x1 - x0, 0.01), h: Math.max(y1 - y0, 0.01) };
}

const citySkyOverlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

// Grids of cells over the free area, the ones whose cells are closest to CITY_SKY.cellAspect first.
function citySkyGrids(count, area) {
  const [lo, hi] = CITY_SKY.cols;
  const options = [];
  for (let cols = lo; cols <= hi; cols++) {
    for (let rows = Math.ceil(count / cols); rows <= Math.ceil(count / cols) + 1; rows++) {
      const cell = { w: area.w / cols, h: area.h / rows };
      const cells = Array.from({ length: cols * rows }, (_, i) => ({ x: area.x + (i % cols) * cell.w, y: area.y + Math.floor(i / cols) * cell.h, w: cell.w, h: cell.h }));
      options.push({ cells, miss: Math.abs(Math.log(cell.w / cell.h / CITY_SKY.cellAspect)) });
    }
  }
  return options.sort((a, b) => a.miss - b.miss).map(o => o.cells);
}

// Fisher-Yates with the seeded generator: a new array.
function citySkyShuffle(list, rand) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Where each of `count` clusters sits on a stage w x h px. inset: room kept clear at the edges ({ top, right, bottom, left },
// for the HUD); avoid: rectangles { x, y, w, h } no cluster may touch (the legend); ratios: each figure's height / width;
// card: { w, h } the biggest label card. A cluster and its card live inside their own cell of a seeded grid and are jittered
// within it, so no two ever overlap. Returns one { x, y (figure centre), figW, figH, depth 0..1 (1 = near), cardX, cardY
// (the card's top centre), rect (figure + card) } per cluster, in the order given.
function citySkyLayout({ count, w, h, inset, avoid = [], ratios = [], card, seed = CITY_SKY.seed }) {
  if (count <= 0) return [];
  const rand = cityRandom(seed);
  const area = { x: inset.left, y: inset.top, w: Math.max(w - inset.left - inset.right, 1), h: Math.max(h - inset.top - inset.bottom, 1) };
  const grids = citySkyGrids(count, area);
  const free = cells => cells.filter(cell => !avoid.some(a => citySkyOverlap(cell, a)));
  const cells = grids.map(free).find(list => list.length >= count) ?? grids[0];
  const chosen = citySkyShuffle(cells.map((_, i) => i), rand).slice(0, count).sort((a, b) => a - b).map(i => cells[i]);
  return citySkyShuffle(chosen, rand).map((cell, i) => {
    const gap = citySkyClamp(cell.w * 0.07, CITY_SKY.gap);
    const availW = Math.max(cell.w - 2 * gap, 1), availH = Math.max(cell.h - 2 * gap, 1);
    const ratio = citySkyClamp(ratios[i] ?? 0.6, CITY_SKY.ratio);
    const depth = rand();
    const room = Math.min(availW, (availH - card.h - CITY_SKY.cardGap) / ratio);
    const figW = Math.max(room * citySkyLerp(...CITY_SKY.depth, depth), Math.min(CITY_SKY.minFigure, availW));
    const figH = figW * ratio;
    const rect = { w: Math.min(Math.max(figW, card.w), availW), h: figH + CITY_SKY.cardGap + card.h };
    rect.x = cell.x + gap + (availW - rect.w) / 2 + (rand() - 0.5) * (availW - rect.w) * 0.9;
    rect.y = cell.y + gap + (availH - rect.h) / 2 + (rand() - 0.5) * (availH - rect.h) * 0.9;
    return { x: rect.x + rect.w / 2, y: rect.y + figH / 2, figW, figH, depth, cardX: rect.x + rect.w / 2, cardY: rect.y + figH + CITY_SKY.cardGap, rect };
  });
}

// The week strip: the 7 days ending today, oldest first. days: xpByDay's { date: { branch: xp } }. Each day is
// { date, label (M T W...), xp (all branches), shade 0..4 against the best of the seven, today }.
function citySkyWeek(days, today) {
  const dates = Array.from({ length: 7 }, (_, i) => shiftDate(today, i - 6));
  const totals = dates.map(date => Object.values(days[date] ?? {}).reduce((sum, xp) => sum + xp, 0));
  const best = Math.max(...totals, 1);
  return dates.map((date, i) => ({
    date, label: dayLabel(date, { weekday: "narrow" }), xp: totals[i], shade: historyShade(totals[i], best), today: date === today,
  }));
}
