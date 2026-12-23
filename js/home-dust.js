// A finished chore's row turns to dust: its words become a couple of thousand specks that a breeze takes, left to right,
// while the rows under it move up. The chore is saved before any of this starts; only the picture lingers, on a canvas
// laid over the page (Home rebuilds its cards on every tap, so nothing inside a card would survive).
// Needs fx.js (motionOff). With motion off, both functions do nothing. Used by home-chores.js.

const DUST = { keep: 0.55, room: 60, lastMs: 2000 }; // share of the dots kept, space around the row in px, longest life

let rowsBefore = null; // where each row stood just before the tick: Map of data-key to its top

// One speck per kept dot of ink: where it is, its colour, and how it will fly.
function dustSpecks(pixels, width, height, density) {
  const specks = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      if (pixels[i + 3] < 120 || Math.random() > DUST.keep) continue;
      specks.push({
        x, y, color: `rgb(${pixels[i]} ${pixels[i + 1]} ${pixels[i + 2]})`,
        right: (30 + Math.random() * 120) * density, up: (14 + Math.random() * 46) * density,
        wobble: Math.random() * 6.3, wait: (x / width) * 0.42 + Math.random() * 0.16, life: 0.55 + Math.random() * 0.5,
        size: (0.7 + Math.random() * 0.9) * density,
      });
    }
  }
  return specks.sort((a, b) => a.color.localeCompare(b.color)); // same colours together: fewer switches while drawing
}

// Draw the row's tick and words onto the canvas, exactly where they are on screen.
function inkRow(g, row, left, top, density) {
  const at = el => { const r = el.getBoundingClientRect(); return { x: (r.left - left) * density, y: (r.top - top + r.height / 2) * density, r }; };
  const tick = row.querySelector(".hl-tick");
  if (tick) {
    const { x, y, r } = at(tick);
    g.fillStyle = getComputedStyle(row).getPropertyValue("--c");
    g.beginPath();
    g.arc(x + (r.width / 2) * density, y, 11 * density, 0, 7);
    g.fill();
  }
  g.textBaseline = "middle";
  row.querySelectorAll(".hl-label, .hl-note, .hl-step-value").forEach(el => {
    const style = getComputedStyle(el), { x, y } = at(el);
    g.font = `${style.fontWeight} ${parseFloat(style.fontSize) * density}px ${style.fontFamily}`;
    g.fillStyle = style.color;
    g.fillText(el.textContent, x, y);
  });
}

// Call it just before saving the tick, while the row is still on the page.
function blowAway(row) {
  if (motionOff()) return;
  rowsBefore = new Map([...row.closest(".hl-card").querySelectorAll(".hl-row, .hl-fold")].filter(el => el.offsetHeight > 0).map(el => [rowKey(el), el.getBoundingClientRect().top + scrollY]));
  const box = row.getBoundingClientRect(), density = Math.min(devicePixelRatio || 1, 2);
  const left = box.left, top = box.top - DUST.room;
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(Math.min(box.width + DUST.room, innerWidth - left) * density); // never wider than the screen, so nothing scrolls sideways
  canvas.height = Math.ceil((box.height + DUST.room * 2) * density);
  Object.assign(canvas.style, { position: "absolute", left: `${left + scrollX}px`, top: `${top + scrollY}px`,
    width: `${canvas.width / density}px`, height: `${canvas.height / density}px`, pointerEvents: "none", zIndex: 5 });
  canvas.setAttribute("aria-hidden", "true");
  const g = canvas.getContext("2d", { willReadFrequently: true });
  inkRow(g, row, left, top, density);
  const specks = dustSpecks(g.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height, density);
  document.documentElement.append(canvas); // not <body>: beside the sidebar, body starts further right than the page does
  const start = performance.now();
  const frame = now => {
    const seconds = (now - start) / 1000;
    const alive = drawDust(g, canvas, specks, seconds, density);
    if (alive && now - start < DUST.lastMs) requestAnimationFrame(frame);
    else canvas.remove();
  };
  requestAnimationFrame(frame);
}

function drawDust(g, canvas, specks, seconds, density) {
  g.clearRect(0, 0, canvas.width, canvas.height);
  let alive = false, color = "";
  for (const s of specks) {
    const t = Math.max(0, seconds - s.wait), fade = 1 - t / s.life;
    if (fade <= 0) continue;
    alive = true;
    if (s.color !== color) g.fillStyle = color = s.color;
    g.globalAlpha = fade;
    const drift = t * t * 1.3 + t * 0.3;
    g.fillRect(s.x + s.right * drift, s.y - s.up * drift + Math.sin(s.wobble + t * 7) * 5 * t * density, s.size, s.size);
  }
  return alive;
}

// A fold is known by its summary without the number ("Done ()"), a row by its button.
const rowKey = el => (el.matches(".hl-fold") ? el.querySelector("summary").textContent.replace(/\d+/, "") : el.querySelector("[data-key]")?.dataset.key);

// After the redraw: every row that moved starts where it was, waits for the dust to lift, then slides to its new place.
// A row that wasn't showing before (out of "＋ N more") fades in as the others arrive.
// (The FLIP trick: measure before, change the page, then animate a transform from the old spot, which is cheap to draw.)
function slideRows(card) {
  if (!rowsBefore || !card.isConnected) return;
  const before = rowsBefore;
  rowsBefore = null;
  card.querySelectorAll(".hl-row, .hl-fold").forEach(el => {
    if (el.offsetHeight === 0) return; // inside a closed fold
    const from = before.get(rowKey(el)), move = from - (el.getBoundingClientRect().top + scrollY);
    if (Math.abs(move) < 1) return;
    el.animate(from === undefined ? [{ opacity: 0 }, { opacity: 1 }] : [{ transform: `translateY(${move}px)` }, { transform: "none" }],
      { duration: 460, delay: from === undefined ? 520 : 380, fill: "backwards", easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
  });
}
