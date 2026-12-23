// Home's five prayer tiles (top of the Deen card). A ticked tile fills with the colour of the sky at that prayer; its
// small dots are its extras, and tapping it shows them underneath. A prayer still to open is locked, as everywhere else.
// Rows come from deenRows() and the taps and pills from home-deen.js, so the tiles save exactly what the old rows saved.
// The first three functions are pure (tests/home-tiles.test.js). Styles: css/home-tiles.css.

const TILE_FILL_MS = 750; // same as the tile-fill animation in home-tiles.css

let homeTileOpen = null;                 // the prayer whose extras are showing, once one has been tapped
let homeTileFilled = { id: null, at: 0 }; // the tile ticked last and when: its fill plays from there

const isFardRow = row => row.kind === "prayer" && !row.prayer.bonus;

// The prayer whose extras show: the tapped one while it is ticked, else the latest ticked one, else none.
function shownTile(rows, openId) {
  const done = rows.filter(row => isFardRow(row) && row.done);
  return done.find(row => row.id === openId) ?? done.at(-1) ?? null;
}

// "done"; "closed" (not open yet); "now" (the latest one to open, waiting for its tick); "open" (an earlier one, still tickable).
function tileState(rows, row, now) {
  if (row.done) return "done";
  if (row.closed) return "closed";
  const latest = rows.filter(r => isFardRow(r) && r.opensAt <= now).reduce((a, b) => (a && a.opensAt > b.opensAt ? a : b), null);
  return latest?.id === row.id ? "now" : "open";
}

// How much of the wait for the next prayer has passed, 0 to 1, counted from the prayer before it (or midnight).
function waitShare(rows, row, now) {
  const before = rows.filter(r => isFardRow(r) && r.opensAt < row.opensAt).map(r => r.opensAt);
  const from = Math.max(0, ...before);
  return Math.min(Math.max((now - from) / (row.opensAt - from), 0), 1);
}

// Where the sun is at each prayer, over a horizon line (60 x 52).
const TILE_ART = {
  fajr: `<path d="M8 40h44M18 40a12 12 0 0 1 24 0M30 22v-5M17 27l-3.500-3.500M43 27l3.500-3.500"/>`,
  dhuhr: `<path d="M8 44h44M30 5V2M30 34v-3M17 18h-3M46 18h-3M21 9l-2-2M39 9l2-2M21 27l-2 2M39 27l2 2"/><circle cx="30" cy="18" r="8"/>`,
  asr: `<path d="M8 44h44M40 13v-3M27 26h-3M31 17l-2-2M49 17l2-2M31 35l-2 2"/><circle cx="40" cy="26" r="8"/>`,
  maghrib: `<path d="M8 36h44M21 36a9 9 0 0 1 18 0M16 42h28M22 48h16"/>`,
  isha: `<path d="M35 9a15 15 0 1 0 9 24A13 13 0 0 1 35 9zM47 10v6M44 13h6M16 9v4M14 11h4"/>`,
};

function tapTile(row) {
  homeTileOpen = row.id;
  if (row.done) return drawHomeLog(); // already ticked: only show its extras
  if (!row.closed) homeTileFilled = { id: row.id, at: performance.now() };
  homeTogglePrayer(row, row.main.id); // a closed one answers "opens at 5:19 pm"
}

const TILE_SAYS = { done: "prayed", closed: "not open yet", now: "open now", open: "not ticked" };

function prayerTile(events, rows, row, today, now, shownId) {
  const state = tileState(rows, row, now);
  const tile = homeButton(`hl-tile is-${state}`, "", () => tapTile(row), `tick-${row.id}`);
  tile.dataset.prayer = row.id;
  tile.setAttribute("aria-pressed", String(row.done));
  if (state === "closed") tile.setAttribute("aria-disabled", "true");
  tile.setAttribute("aria-label", `${row.label}, ${row.time}, ${TILE_SAYS[state]}`);
  if (row.id === shownId) tile.setAttribute("aria-expanded", "true");
  tile.innerHTML = `<span class="hl-tile-sky"></span><span class="hl-tile-time">${row.time}</span>
    <svg viewBox="0 0 60 52" aria-hidden="true" focusable="false">${TILE_ART[row.id]}</svg><span class="hl-tile-name">${row.label}</span>`;
  if (row.done) {
    const dots = fardPills(events, row, today).map(pill => `<i class="${pill.on ? "on" : ""}"></i>`).join("");
    tile.insertAdjacentHTML("beforeend", `<span class="hl-tile-dots">${dots}</span>`);
  } else if (row.next) {
    tile.insertAdjacentHTML("beforeend", `<span class="hl-tile-wait"><i style="transform: scaleX(${waitShare(rows, row, now).toFixed(3)})"></i></span>`);
  }
  // Home rebuilds this card on every tap, so a CSS transition would never run. The new tile plays a one-off animation
  // instead, started in the past by however long ago the tap was, so a second redraw carries on rather than restarts.
  const since = performance.now() - homeTileFilled.at;
  if (row.done && homeTileFilled.id === row.id && since < TILE_FILL_MS) {
    tile.classList.add("is-filling");
    tile.style.setProperty("--since", `${-Math.round(since)}ms`);
  }
  return tile;
}

// The open tile's extras, with a small notch pointing at it.
function tileExtras(events, row, today, index) {
  const box = document.createElement("div");
  box.className = "hl-extras";
  box.style.setProperty("--at", index);
  const untick = { key: `${row.id}-untick`, label: "Untick", on: false, tap: () => homeTogglePrayer(row, row.main.id) };
  box.append(homeText("hl-extras-title", `${row.label} extras`), pillGroup([...fardPills(events, row, today), untick], pill => pill.tap()));
  return box;
}

// Everything that goes at the top of the Deen card: the tiles, then the open tile's extras.
function prayerTiles(events, rows, today, now) {
  const fards = rows.filter(isFardRow);
  const shown = shownTile(rows, homeTileOpen);
  const strip = document.createElement("div");
  strip.className = "hl-tiles";
  strip.append(...fards.map(row => prayerTile(events, rows, row, today, now, shown?.id)));
  return shown ? [strip, tileExtras(events, shown, today, fards.indexOf(shown))] : [strip];
}
