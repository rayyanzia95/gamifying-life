// The day tile: a ten-fold star, after Lahore's glazed kashi tiles, with a piece for each thing in the day. A piece is clay
// until its thing is logged, then it is glazed in its branch's colour. Five big petals are the five prayers.
// dayPieces() reads a day from the saved events (pure); dayTileSvg() draws it (a string, no DOM). Tests: tests/day-tile.test.js
// Needs the scoring files (isRevision comes from quran.js, isContact from score-people.js), config.js. Styles: css/day-tile.css.

// The pieces, going round from the top. petal: ten long pieces, a prayer and then what follows it. dart: ten small ones
// round the edge. Inside each prayer's petal are two glints for its extras.
const TILE_PETALS = ["fajr", "quran", "dhuhr", "study", "asr", "workout", "maghrib", "people", "isha", "journal"];
const TILE_DARTS = ["tahajjud", "adhkar-morning", "breakfast", "lunch", "water", "adhkar-evening", "chores", "dinner", "reading", "money"];

const TILE_BRANCH = {
  quran: "deen", study: "academics", workout: "health", people: "people", journal: "personal", tahajjud: "deen", "adhkar-morning": "deen",
  "adhkar-evening": "deen", breakfast: "health", lunch: "health", dinner: "health", water: "health", chores: "chores", reading: "personal", money: "money",
};
const TILE_NAMES = {
  quran: "Quran", study: "Study", workout: "Workout", people: "People", journal: "Journal", tahajjud: "Tahajjud", "adhkar-morning": "Morning adhkar",
  "adhkar-evening": "Evening adhkar", breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner", water: "Water", chores: "Chores", reading: "Reading", money: "Money",
};

// How much of each piece is glazed on a date, 0 to 1. Quran, study, water and reading fill in parts; the rest are yes or no.
function dayPieces(events, date) {
  const day = events.filter(e => e.date === date);
  const has = test => (day.some(test) ? 1 : 0);
  const share = (amount, goal) => Math.min(amount / goal, 1);
  const diet = day.find(isDiet) ?? {};
  const amount = {
    quran: share(day.filter(isRevision).reduce((sum, e) => sum + e.amount, 0), QURAN.dailyTarget),
    study: share(day.filter(isStudy).length, ACADEMICS.blocksPerDay),
    workout: has(isExercise), people: has(isContact), journal: has(e => e.activity === "journal"),
    "adhkar-morning": has(e => isAdhkar(e, "morning")), "adhkar-evening": has(e => isAdhkar(e, "evening")),
    breakfast: diet.breakfast ? 1 : 0, lunch: diet.lunch ? 1 : 0, dinner: diet.dinner ? 1 : 0, water: share(diet.water ?? 0, DIET.water.glasses),
    chores: has(e => e.activity === "chore"), reading: has(isRead), money: has(e => e.activity === "spend" || e.activity === "no-spend" || e.activity === "deposit"),
  };
  for (const prayer of PRAYERS) amount[prayer.id] = has(e => e.prayer === prayer.id && e.set === mainSet(prayer).id);
  const extras = id => {
    const fard = day.find(e => e.prayer === id && e.set === mainSet(PRAYERS.find(p => p.id === id)).id);
    return [Boolean(fard?.onTime), Boolean(fard?.jamaah || fard?.masjid)];
  };
  const piece = id => ({ id, branch: TILE_BRANCH[id] ?? "deen", name: TILE_NAMES[id] ?? PRAYERS.find(p => p.id === id).name, share: amount[id] });
  const petals = TILE_PETALS.map((id, i) => ({ ...piece(id), extras: i % 2 === 0 ? extras(id) : null }));
  return { petals, darts: TILE_DARTS.map(piece), allFive: petals.filter(p => p.extras).every(p => p.share === 1) };
}

// "3 of 5 prayers, 6 of 15 other things": what the picture shows, in words.
function dayTileSays({ petals, darts }) {
  const prayers = petals.filter(p => p.extras), others = [...petals.filter(p => !p.extras), ...darts];
  const done = list => list.filter(p => p.share > 0).length;
  return `${done(prayers)} of ${prayers.length} prayers, ${done(others)} of ${others.length} other things`;
}

// ---- Geometry: everything sits on ten directions, 36 degrees apart, in a square from -100 to 100 ----

const TILE_STAR = { hollow: 15, point: 25, kite: 38, shoulder: 63, tip: 83, dart: 92, half: 9.8 }; // distances from the middle; half a petal's width in degrees

const tilePoint = (radius, degrees) => {
  const angle = (degrees - 90) * Math.PI / 180;
  return `${(Math.cos(angle) * radius).toFixed(2)},${(Math.sin(angle) * radius).toFixed(2)}`;
};
const tileShape = points => points.map(([radius, degrees]) => tilePoint(radius, degrees)).join(" ");

const petalPoints = at => [[TILE_STAR.point, at], [TILE_STAR.kite, at + 18], [TILE_STAR.shoulder, at + TILE_STAR.half], [TILE_STAR.tip, at], [TILE_STAR.shoulder, at - TILE_STAR.half], [TILE_STAR.kite, at - 18]];
const kitePoints = at => [[TILE_STAR.hollow, at], [TILE_STAR.point, at + 18], [TILE_STAR.kite, at], [TILE_STAR.point, at - 18]];
const dartPoints = at => [[TILE_STAR.kite, at], [TILE_STAR.shoulder, at + 18 - TILE_STAR.half], [TILE_STAR.dart, at], [TILE_STAR.shoulder, at - 18 + TILE_STAR.half]];
const starPoints = () => Array.from({ length: 20 }, (_, i) => [i % 2 ? TILE_STAR.hollow : TILE_STAR.point, i * 18]);
const rimPoints = at => [[TILE_STAR.tip, at], [TILE_STAR.shoulder, at + TILE_STAR.half], [TILE_STAR.dart, at + 18], [99, at + 9], [99, at - 9], [TILE_STAR.dart, at - 18], [TILE_STAR.shoulder, at - TILE_STAR.half]];

// The corners: a quarter of an eight-pointed star and the pieces round it. Four tiles side by side make it whole, so a wall
// of days reads as one pattern. Only cobalt, never a branch colour: these pieces mean nothing.
const cornerShapes = (() => {
  const from = (radius, degrees) => { const a = degrees * Math.PI / 180; return [100 - Math.cos(a) * radius, 100 - Math.sin(a) * radius]; };
  const shape = points => points.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(" ");
  const star = [[100, 100], from(22, 0), from(12, 22.5), from(22, 45), from(12, 67.5), from(22, 90)];
  const kites = [22.5, 67.5].map(at => [from(12, at), from(22, at + 22.5), from(35, at), from(22, at - 22.5)]);
  return [{ kind: "dt-corner-star", points: shape(star) }, ...kites.map(points => ({ kind: "dt-corner", points: shape(points) }))];
})();
const cornersSvg = [[1, 1], [-1, 1], [1, -1], [-1, -1]]
  .map(([x, y]) => `<g transform="scale(${x} ${y})">${cornerShapes.map(({ kind, points }) => `<polygon class="${kind}" points="${points}"/>`).join("")}</g>`).join("");

// No two hand-cut pieces take the glaze quite the same: a small steady difference per place.
const glazeTone = i => (Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1).toFixed(2);

let tileCount = 0; // gives each drawing its own ids

// options: label (words for screen readers; null when the page says it already), fresh (id of the piece just logged: it plays
// its glaze), simple (small sizes: no glints, no sheen).
function dayTileSvg(pieces, { label = dayTileSays(pieces), fresh = null, simple = false } = {}) {
  const id = `tile${tileCount++}`;
  const draw = (piece, points, i) => {
    const shape = tileShape(points), clip = `${id}-${piece.id}`;
    const glaze = piece.share <= 0 ? "" : piece.share >= 1
      ? `<polygon class="dt-glaze" points="${shape}"/>${simple ? "" : `<polygon class="dt-shine" points="${shape}" fill="url(#${id}-shine)"/>`}`
      : `<clipPath id="${clip}"><circle r="${(points[0][0] + (Math.max(...points.map(p => p[0])) - points[0][0]) * piece.share).toFixed(1)}"/></clipPath><polygon class="dt-glaze" clip-path="url(#${clip})" points="${shape}"/>`; // partly done: glazed from the middle out
    return `<g class="dt-piece${piece.share >= 1 ? " done" : ""}${piece.id === fresh ? " fresh" : ""}" data-piece="${piece.id}" style="--c: var(--${piece.branch}); --tone: ${glazeTone(i)}">
      <polygon class="dt-clay" points="${shape}"/>${glaze}</g>`;
  };
  const petals = pieces.petals.map((piece, i) => draw(piece, petalPoints(i * 36), i)).join("");
  const darts = pieces.darts.map((piece, i) => draw(piece, dartPoints(i * 36 + 18), i + 20)).join("");
  // Two kites beside each prayer hold its extras: on time, and with others or at the masjid.
  const glints = pieces.petals.flatMap((piece, i) => (piece.extras ?? []).map((on, side) => `<polygon class="dt-glint${on ? " on" : ""}" points="${tileShape(kitePoints(i * 36 + (side ? 18 : -18)))}"/>`)).join("");
  const rim = Array.from({ length: 10 }, (_, i) => `<polygon class="dt-rim" points="${tileShape(rimPoints(i * 36))}"/>`).join("");
  return `<svg class="day-tile${pieces.allFive ? " all-five" : ""}${simple ? " is-simple" : ""}" viewBox="-100 -100 200 200" ${label === null ? 'aria-hidden="true"' : `role="img" aria-label="${label}"`} focusable="false">
    ${simple ? "" : `<defs><linearGradient id="${id}-shine" x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.3"/><stop offset="0.42" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#021033" stop-opacity="0.22"/></linearGradient></defs>`}
    <rect class="dt-ground" x="-100" y="-100" width="200" height="200"/>${cornersSvg}${rim}${darts}${petals}${glints}
    <polygon class="dt-star" points="${tileShape(starPoints())}"/></svg>`;
}
