// The day as a sky, on top of the Planner's day view: classes, study blocks and exams along the hours from Fajr to night,
// with the five prayers as lanterns on the ground (lit once ticked) and a line at now.
// The colours are worked out from how high the sun really is over Edmonton at each minute (sun.js), so December's day
// comes out short and low and June's long and high. On a Mac, moving across it moves the sun to that time.
// The first functions are pure (tests/planner-sky.test.js); then the painting on a canvas; then the cards on top of it.
// Needs schedule.js, planner-rows.js (el, isTickable), planner-page.js (shownDate, toggleBlock), sun.js, prayer-calc.js.

const SKY = {
  height: 350, ground: 282,             // canvas px: total height, and where the ground starts
  minWidth: 840, card: 132, row: 66,    // the narrowest it draws (phones scroll it); a card's width; one row of cards
  before: 50, after: 80,                // minutes shown before the first thing and after the last
  soon: 20,                             // a prayer opening this close before a class or exam is worth saying
};

const FARD_PRAYERS = PRAYERS.filter(prayer => !prayer.bonus);
const skyPrayers = date => FARD_PRAYERS.map(({ id, name }) => ({ id, name, at: prayerOpensAt(id, date) }));
const skyBlocks = date => scheduleFor(date).map(block => ({ ...block, start: toMinutes(block.from), end: toMinutes(block.to) }));

// A title that fits a small card: "PHYS final exam", "CMPUT lecture", else the title itself.
function skyTitle(block) {
  const course = ACADEMICS.courses.find(c => c.id === block.course)?.short;
  if (course && block.kind === "exam") return `${course} ${/midterm/i.test(block.title) ? "midterm" : /quiz/i.test(block.title) ? "quiz" : "final exam"}`;
  if (course && block.kind === "class") return `${course} ${/\blab\b/i.test(block.title) ? "lab" : "lecture"}`;
  return block.title;
}

// Prayers that open during a class or exam, or just before one: things you can't easily step out of.
function skyClashes(blocks, prayers) {
  return prayers.flatMap(prayer => {
    const block = blocks.find(b => (b.kind === "exam" || b.kind === "class") && prayer.at > b.start - SKY.soon && prayer.at < b.end);
    if (!block) return [];
    const text = prayer.at < block.start
      ? `opens ${block.start - prayer.at} minutes before your ${skyTitle(block)}.`
      : `opens at ${clock12(prayer.at)}, during your ${skyTitle(block)}. You're out at ${clock12(block.end)}.`;
    return [{ prayer: prayer.name, text }];
  });
}

// Which row each card goes in: the highest one with room. nowX keeps the top row clear for the "Now" label.
function skyRows(lefts, nowX = null) {
  const ends = [];
  return lefts.map(left => {
    let row = nowX !== null && nowX > left - 34 && nowX < left + SKY.card + 34 ? 1 : 0;
    while (ends[row] > left - 8) row++;
    ends[row] = left + SKY.card;
    return row;
  });
}

// How high the sun is, in degrees, at a minute of that day. Below 0 it has set.
function sunHeight(date, minutes) {
  const { noon, declination } = solarDay(date);
  const turned = toRadians((minutes - noon) / 4), lat = toRadians(LOCATION.lat);
  return toDegrees(Math.asin(Math.sin(lat) * Math.sin(declination) + Math.cos(lat) * Math.cos(declination) * Math.cos(turned)));
}

// ---- Colours: [sun's height, top of the sky, near the ground, the snow or grass] ----

const rgbOf = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const rgbText = rgb => `rgb(${rgb.map(Math.round).join(" ")})`;
const SKY_STOPS = [
  [-19, "#0a0f2c", "#1a2150", "#141b3d"], [-10, "#1a2455", "#4b4684", "#262d5c"], [-5, "#304682", "#a8688f", "#4a4a7d"],
  [-1, "#4a6ea8", "#ee9a6d", "#7d7295"], [3, "#5a92c9", "#f6cf97", "#a9b3ca"], [9, "#4f97d3", "#cfe6f2", "#cfdeea"], [60, "#3b8ad0", "#cfe8f6", "#dfeaf2"],
].map(([height, ...colors]) => [height, ...colors.map(rgbOf)]);
const GRASS = rgbOf("#6f9a62");

function skyColors(height, snowy) {
  const next = Math.max(1, SKY_STOPS.findIndex(stop => stop[0] >= height)), [low, ...from] = SKY_STOPS[next - 1], [high, ...to] = SKY_STOPS[next];
  const t = Math.min(Math.max((height - low) / (high - low), 0), 1);
  const [top, near, ground] = from.map((color, i) => blend(color, to[i], t));
  return { top, near, ground: snowy ? ground : blend(ground, GRASS, 0.55 * Math.min(Math.max((height + 8) / 14, 0.25), 1)) };
}

const isSnowy = date => ["11", "12", "01", "02", "03"].includes(date.slice(5, 7)); // Edmonton
const scatter = (i, seed) => { const v = Math.sin(i * seed + 3) * 43758.5; return v - Math.floor(v); }; // the same "random" number every time

// ---- Painting ----

function paintSky(canvas, { date, width, from, to, prayers, lit, sunAt }) {
  const density = Math.min(devicePixelRatio || 1, 2), { height: H, ground: G } = SKY;
  canvas.width = width * density;
  canvas.height = H * density;
  const g = canvas.getContext("2d");
  g.scale(density, density);
  const x = minutes => (minutes - from) / (to - from) * width;
  const strips = Array.from({ length: Math.ceil(width / 3) }, (_, i) => {
    const height = sunHeight(date, from + (i * 3) / width * (to - from));
    return { x: i * 3, height, ...skyColors(height, isSnowy(date)) };
  });
  for (const strip of strips) {
    const fade = g.createLinearGradient(0, 0, 0, G);
    fade.addColorStop(0, rgbText(strip.top));
    fade.addColorStop(0.86, rgbText(strip.near));
    g.fillStyle = fade;
    g.fillRect(strip.x, 0, 3.6, G); // a little wide, so no seams show
  }
  paintStars(g, strips, width);
  paintSun(g, { date, from, to, x, sunAt });
  paintHills(g, strips, width);
  const shade = g.createLinearGradient(0, G, 0, H); // a dark band, so the prayer names always read
  shade.addColorStop(0, "rgb(14 22 48 / 0.25)");
  shade.addColorStop(0.35, "rgb(14 22 48 / 0.82)");
  shade.addColorStop(1, "rgb(14 22 48 / 0.92)");
  g.fillStyle = shade;
  g.fillRect(0, G + 4, width, H - G);
  prayers.forEach(prayer => paintLantern(g, x(prayer.at), G + 6, lit.has(prayer.id)));
}

function paintStars(g, strips, width) {
  g.fillStyle = "#fff";
  for (let i = 0; i < 240; i++) {
    const at = scatter(i, 12.9) * width, dark = Math.min(Math.max((-8 - strips[Math.floor(at / 3)].height) / 6, 0), 1);
    if (!dark) continue;
    g.globalAlpha = dark * (0.35 + scatter(i, 7.7) * 0.65);
    g.beginPath();
    g.arc(at, scatter(i, 78.2) * SKY.ground * 0.72, 0.5 + scatter(i, 3.1) * 0.9, 0, 7);
    g.fill();
  }
  g.globalAlpha = 1;
}

// The sun's path as dots, and the sun on it at sunAt (or the moon, once the sun is down).
function paintSun(g, { date, from, to, x, sunAt }) {
  const highest = sunHeight(date, solarDay(date).noon);
  const y = minutes => SKY.ground - 22 - Math.max(-8, sunHeight(date, minutes)) * (100 / Math.max(highest, 13)); // the arc always rises about as far
  g.setLineDash([2, 7]);
  g.strokeStyle = "rgb(255 255 255 / 0.55)";
  g.lineWidth = 1.6;
  g.beginPath();
  for (let m = from; m < to; m += 5) if (sunHeight(date, m) > -3) g.lineTo(x(m), y(m));
  g.stroke();
  g.setLineDash([]);
  const height = sunHeight(date, sunAt), up = height > -1.5, low = height < 4, cx = x(sunAt), cy = up ? y(sunAt) : 74;
  const glow = g.createRadialGradient(cx, cy, 4, cx, cy, up ? 92 : 48);
  glow.addColorStop(0, up ? (low ? "rgb(255 196 120 / 0.85)" : "rgb(255 246 214 / 0.85)") : "rgb(214 222 255 / 0.4)");
  glow.addColorStop(1, "rgb(255 230 180 / 0)");
  g.fillStyle = glow;
  g.fillRect(cx - 95, cy - 95, 190, 190);
  g.fillStyle = up ? (low ? "#ffd9a0" : "#fff8e2") : "#eef1ff";
  g.beginPath();
  if (up) g.arc(cx, cy, 14, 0, 7);
  else { g.arc(cx, cy, 13, 0.6, 4.9); g.arc(cx + 6, cy - 5, 11, 4.4, 1.05, true); }
  g.fill();
}

// Three rows of hills, each nearer one darker, with pines standing on them.
function paintHills(g, strips, width) {
  const top = (x, k) => SKY.ground - [34, 17, 0][k] + Math.sin(x / [170, 118, 210][k] + k * 2) * [15, 9, 5][k] + Math.sin(x / [61, 47, 90][k] + k) * [5, 4, 2][k];
  for (let k = 0; k < 3; k++) {
    for (const strip of strips) {
      const y = top(strip.x, k);
      g.fillStyle = rgbText(blend(blend(strip.ground, strip.near, [0.55, 0.25, 0][k]), [16, 26, 58], [0.06, 0.2, 0.34][k]));
      g.fillRect(strip.x, y, 3.6, SKY.height - y);
    }
    for (let i = 0; i * 26 < width; i++) {
      const dice = scatter(i + k * 97, 91.7), x = Math.min(i * 26 + dice * 22, width - 1);
      if (dice > [0.4, 0.5, 0.3][k]) continue;
      const base = top(x, k) + 2, size = [9, 13, 18][k] * (0.8 + dice);
      g.fillStyle = rgbText(blend(strips[Math.floor(x / 3)].ground, [14, 34, 52], 0.78));
      g.beginPath();
      for (let tier = 0; tier < 3; tier++) {
        const y = base - tier * size * 0.42, half = size * (0.42 - tier * 0.1);
        g.moveTo(x - half, y);
        g.lineTo(x, y - size * 0.75);
        g.lineTo(x + half, y);
      }
      g.fill();
    }
  }
}

function paintLantern(g, x, y, lit) {
  g.strokeStyle = "#232c4c";
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(x, y + 14);
  g.lineTo(x, y - 20);
  g.stroke();
  if (lit) {
    const glow = g.createRadialGradient(x, y - 27, 1, x, y - 27, 34);
    glow.addColorStop(0, "rgb(255 214 130 / 0.85)");
    glow.addColorStop(1, "rgb(255 214 130 / 0)");
    g.fillStyle = glow;
    g.fillRect(x - 34, y - 61, 68, 68);
  }
  g.fillStyle = lit ? "#ffe3a3" : "#aeb8d2";
  g.lineWidth = 1.6;
  g.beginPath(); // a small pointed arch
  g.moveTo(x - 5, y - 20);
  g.lineTo(x - 5, y - 30);
  g.quadraticCurveTo(x - 5, y - 34, x, y - 39);
  g.quadraticCurveTo(x + 5, y - 34, x + 5, y - 30);
  g.lineTo(x + 5, y - 20);
  g.closePath();
  g.fill();
  g.stroke();
}

// ---- The card: sky, blocks, details, clashes ----

let skyPicked = null;  // the id of the block whose details show
let skyPeek = null;    // the minute under the mouse, while it moves over the sky
let skyShown = null;   // what is drawn now, for repainting and resizing
let skyFrame = 0;

const skyNow = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };

function drawDaySky(events) {
  const host = document.getElementById("day-sky");
  const date = shownDate, isToday = date === todayString();
  const blocks = skyBlocks(date), prayers = skyPrayers(date), ticked = plannedTicks(events);
  const from = Math.min(prayers[0].at, ...blocks.map(b => b.start)) - SKY.before;
  const to = Math.max(prayers.at(-1).at, ...blocks.map(b => b.end)) + SKY.after;
  const old = host.querySelector(".dsky-pan"), moved = skyShown?.date !== date, scrolled = old?.scrollLeft ?? 0;
  const width = Math.max(host.clientWidth - 2, SKY.minWidth), x = minutes => (minutes - from) / (to - from) * width;
  const lit = new Set(FARD_PRAYERS.filter(p => events.some(e => e.date === date && e.prayer === p.id && e.set === mainSet(p).id)).map(p => p.id));
  skyShown = { date, isToday, blocks, prayers, lit, from, to, width, x };

  const pan = el("div", "dsky-pan");
  pan.tabIndex = 0;
  pan.setAttribute("role", "region");
  pan.setAttribute("aria-label", "The day as a sky, from Fajr to night");
  const scene = el("div", "dsky-scene");
  scene.style.width = `${width}px`;
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  const line = el("span", "dsky-now");
  line.append(el("span"));
  scene.append(canvas, line, ...skyCards(blocks, ticked, x), ...prayers.map(prayer => skyPrayerLabel(prayer, x))); // the line goes behind the cards
  scene.addEventListener("pointermove", peekSky);
  scene.addEventListener("pointerleave", () => { skyPeek = null; repaintSky(); });
  pan.append(scene);

  const notes = skyClashes(blocks, prayers).map(clash => {
    const note = el("p", "dsky-note");
    note.append(el("b", "", clash.prayer), ` ${clash.text}`);
    return note;
  });
  host.replaceChildren(pan, skyDetails(ticked), ...notes);
  repaintSky();
  pan.scrollLeft = moved ? x(isToday ? skyNow() : (blocks[0]?.start ?? 780) + 120) - pan.clientWidth / 2 : scrolled;
}

function skyCards(blocks, ticked, x) {
  const lefts = blocks.map(block => Math.min(Math.max(x(block.start), 6), skyShown.width - SKY.card - 6));
  const rows = skyRows(lefts, skyShown.isToday ? x(skyNow()) : null);
  return blocks.flatMap((block, i) => {
    const top = 12 + rows[i] * SKY.row, course = `course-${block.course ?? "none"} plan-${block.kind}`;
    const stem = el("span", "dsky-stem");
    Object.assign(stem.style, { left: `${x(block.start) + 2}px`, top: `${top + 44}px`, height: `${Math.max(SKY.ground - top - 46, 0)}px` });
    const length = el("span", `dsky-length ${course}`);
    Object.assign(length.style, { left: `${x(block.start)}px`, width: `${Math.max(6, x(block.end) - x(block.start) - 2)}px`, top: `${SKY.ground - 5}px` });
    const card = el("button", `dsky-card ${course}${ticked.has(block.id) ? " done" : ""}`);
    card.type = "button";
    card.dataset.sky = block.id;
    card.setAttribute("aria-pressed", String(skyPicked === block.id));
    Object.assign(card.style, { left: `${lefts[i]}px`, top: `${top}px` });
    card.append(el("b", "", skyTitle(block)), el("span", "", clock12(block.start)));
    card.addEventListener("click", () => {
      skyPicked = skyPicked === block.id ? null : block.id;
      drawDaySky(loadEvents());
      document.querySelector(`[data-sky="${CSS.escape(block.id)}"]`)?.focus({ preventScroll: true });
    });
    return [stem, length, card];
  });
}

function skyPrayerLabel(prayer, x) {
  const label = el("span", "dsky-prayer");
  label.style.left = `${x(prayer.at)}px`;
  label.append(el("b", "", prayer.name), clock12(prayer.at));
  return label;
}

// Under the sky: the picked block with its tick, else what's on now and next.
function skyDetails(ticked) {
  const { blocks, isToday, date } = skyShown, box = el("div", "dsky-about"), text = el("p");
  box.setAttribute("aria-live", "polite");
  box.append(text);
  const picked = blocks.find(block => block.id === skyPicked);
  if (!picked) {
    text.append(skySummary(blocks, isToday, skyNow()));
    if (blocks.length > 0) text.append(el("small", "", "Tap a card for its details."));
    return box;
  }
  text.append(picked.title, el("small", "", [`${clock12(picked.start)} to ${clock12(picked.end)}`, picked.note].filter(Boolean).join(" · ")));
  if (!isTickable(picked)) return box;
  const done = ticked.has(picked.id), count = blockCount(picked);
  const tick = el("button", "dsky-tick", done ? "Done. Untick" : picked.kind === "study" ? `Tick, logs ${count} block${count === 1 ? "" : "s"}` : "Tick");
  tick.type = "button";
  tick.disabled = date > todayString(); // like the rows below: a day still to come can't be ticked
  tick.addEventListener("click", () => toggleBlock(date, picked));
  box.append(tick);
  return box;
}

function skySummary(blocks, isToday, now) {
  if (blocks.length === 0) return "Nothing planned.";
  if (!isToday) return `${blocks.length} thing${blocks.length === 1 ? "" : "s"} planned`;
  const current = blocks.find(b => now >= b.start && now < b.end), next = blocks.find(b => b.start > now);
  if (current) return `Now: ${skyTitle(current)}, until ${clock12(current.end)}`;
  return next ? `Free until ${clock12(next.start)}, then ${skyTitle(next)}` : "Nothing left on today's plan.";
}

// Paint again and move the line, without rebuilding the cards (the mouse moving, a minute passing).
function repaintSky() {
  const canvas = document.querySelector("#day-sky canvas");
  if (!canvas || !skyShown) return;
  const { date, isToday, from, to, x } = skyShown, now = skyNow();
  const line = document.querySelector(".dsky-now"), at = skyPeek ?? now;
  line.hidden = skyPeek === null && (!isToday || now < from || now > to);
  line.classList.toggle("peek", skyPeek !== null);
  line.style.left = `${x(at)}px`;
  line.firstElementChild.textContent = skyPeek === null ? "Now" : clock12(at);
  paintSky(canvas, { ...skyShown, sunAt: skyPeek ?? (isToday && now >= from && now <= to ? now : Math.round(solarDay(date).noon)) });
}

function peekSky(event) {
  if (event.pointerType !== "mouse" || event.target.closest(".dsky-card")) return;
  const { from, to, width } = skyShown, left = event.currentTarget.getBoundingClientRect().left;
  skyPeek = Math.round((from + (event.clientX - left) / width * (to - from)) / 5) * 5;
  if (!skyFrame) skyFrame = requestAnimationFrame(() => { skyFrame = 0; repaintSky(); });
}

if (typeof document !== "undefined") {
  setInterval(() => { if (skyPeek === null && !document.hidden) repaintSky(); }, 60 * 1000);
  let width = innerWidth;
  addEventListener("resize", () => { // only a new width: phones fire this when the address bar hides
    if (innerWidth === width) return;
    width = innerWidth;
    if (!document.getElementById("day-sky").hidden) drawDaySky(loadEvents());
  });
}
