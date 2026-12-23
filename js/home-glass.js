// The water glass in Home's Health card. Tap it (or "Pour a glass") for one more; the − takes one back. The number, the
// marks and the water all show the same day.water the Health page uses.
// The water's surface is a row of small springs: a pour pushes the middle ones down, each pulls on its neighbours, and
// the wave spreads and dies out. The drawing loop stops as soon as the water is still, so an idle Home costs nothing.
// Home rebuilds its cards on every tap, so the canvas is made once and moved into each new card, waves and all.
// Needs home-log.js (homeButton, homeText), fx.js (motionOff), config.js (DIET). Styles: css/home-tiles.css.

const GLASS = {
  width: 150, height: 196, top: 20, bottom: 184, // the glass in canvas units
  columns: 44,           // springs across the surface
  pull: 620, home: 34, drag: 2.8, maxWave: 11,
  pourMs: 620, stillBelow: 70, // the loop sleeps under this much movement
  mostPoured: 12,        // the picture tops out a little over the goal; the number keeps counting
};

const homeGlass = (() => {
  const { width: W, height: H, top: TOP, bottom: BOTTOM, columns: N } = GLASS;
  const MIDDLE = W / 2;
  const wave = new Float32Array(N), speed = new Float32Array(N);
  let canvas = null, g = null, level = 0, target = 0, pourUntil = 0, frame = 0, last = 0, drops = [], bubbles = [], placed = false;

  const halfWidth = y => 44 + (BOTTOM - y) / (BOTTOM - TOP) * 17; // a little wider at the top
  const markHeight = glasses => BOTTOM - 6 - Math.min(glasses / DIET.water.glasses, 1.08) * 138;
  const waveAt = x => wave[Math.max(0, Math.min(N - 1, Math.round((x - 12) / 126 * (N - 1))))];

  function make() {
    canvas = document.createElement("canvas");
    canvas.className = "hl-glass";
    canvas.setAttribute("aria-hidden", "true"); // the buttons beside it say and do the same
    const density = Math.min(devicePixelRatio || 1, 2);
    canvas.width = W * density;
    canvas.height = H * density;
    g = canvas.getContext("2d");
    g.scale(density, density);
    canvas.addEventListener("pointermove", event => { // a mouse passing over ripples the water
      if (event.pointerType !== "mouse" || motionOff() || level < 1) return;
      const column = (event.offsetX / canvas.clientWidth * W - 30) / 90 * N;
      push(column, Math.max(-14, Math.min(14, event.movementY * 3 + event.movementX)), 9);
      wake();
    });
  }

  function push(column, force, spread) {
    for (let i = 0; i < N; i++) speed[i] += force * Math.exp(-((i - column) ** 2) / spread);
  }

  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  }

  // Show this many glasses. The first time, and with motion off, it is simply full to there.
  function show(glasses) {
    if (!canvas) make();
    const before = target;
    target = Math.min(glasses, GLASS.mostPoured);
    if (!placed || motionOff()) {
      placed = true;
      level = target;
      pourUntil = 0;
      drops = [];
      bubbles = [];
      wave.fill(0);
      speed.fill(0);
    } else if (target > before) {
      pourUntil = performance.now() + GLASS.pourMs;
      wake();
    } else if (target < before) {
      for (let i = 0; i < N; i++) speed[i] += (i / N - 0.5) * 90;
      wake();
    }
    requestAnimationFrame(() => { if (!frame) paint(0, false); }); // once it is in the page, so it reads the palette's colours
    return canvas;
  }

  function step(now) {
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    const pouring = now < pourUntil;
    level += (target - level) * Math.min(1, dt * (pouring ? 2.6 : 5));
    if (pouring) splash(now, dt);
    const energy = spring(dt);
    const surface = markHeight(level);
    drops = drops.map(d => ({ ...d, vy: d.vy + 520 * dt, x: d.x + d.vx * dt, y: d.y + d.vy * dt })).filter(d => d.y < surface + 2);
    bubbles = bubbles.map(b => ({ ...b, y: b.y - (26 + b.r * 12) * dt })).filter(b => b.y > surface + 2);
    const busy = canvas.isConnected && (pouring || energy > GLASS.stillBelow || drops.length || bubbles.length || Math.abs(target - level) > 0.01);
    if (!busy) level = target;
    paint(now, pouring);
    frame = busy ? requestAnimationFrame(step) : 0;
  }

  function splash(now, dt) {
    push(N / 2, (Math.random() * 260 + 120) * dt * (Math.sin(now / 60) + 0.4), 5);
    const surface = markHeight(level);
    if (Math.random() < 0.5) drops = [...drops, { x: MIDDLE, y: surface, vx: (Math.random() - 0.5) * 90, vy: -60 - Math.random() * 90 }];
    if (Math.random() < 0.6) bubbles = [...bubbles, { x: MIDDLE + (Math.random() - 0.5) * 26, y: surface + 20 + Math.random() * 55, r: 0.8 + Math.random() * 2 }];
  }

  // Three small steps per frame keep the springs steady. Returns how much the water is still moving.
  function spring(dt) {
    const h = dt / 3;
    let energy = 0;
    for (let round = 0; round < 3; round++) {
      const force = wave.map((y, i) => ((wave[i - 1] ?? y) + (wave[i + 1] ?? y) - 2 * y) * GLASS.pull - y * GLASS.home);
      for (let i = 0; i < N; i++) {
        speed[i] = (speed[i] + force[i] * h) * (1 - GLASS.drag * h);
        wave[i] = Math.max(-GLASS.maxWave, Math.min(GLASS.maxWave, wave[i] + speed[i] * h));
        energy += Math.abs(speed[i]) + Math.abs(wave[i]);
      }
    }
    return energy;
  }

  function wall() {
    const t = halfWidth(TOP), b = halfWidth(BOTTOM);
    g.beginPath();
    g.moveTo(MIDDLE - t, TOP);
    g.lineTo(MIDDLE - b, BOTTOM - 8);
    g.quadraticCurveTo(MIDDLE - b + 1, BOTTOM, MIDDLE - b + 10, BOTTOM);
    g.lineTo(MIDDLE + b - 10, BOTTOM);
    g.quadraticCurveTo(MIDDLE + b - 1, BOTTOM, MIDDLE + b, BOTTOM - 8);
    g.lineTo(MIDDLE + t, TOP);
  }

  function water(surface, offset, mirrored, fill) {
    g.beginPath();
    g.moveTo(0, H);
    for (let x = 0; x <= W; x += 3) g.lineTo(x, surface + offset + waveAt(mirrored ? W - x : x));
    g.lineTo(W, H);
    g.closePath();
    g.fillStyle = fill;
    g.fill();
  }

  function ice(surface) {
    for (const [x, size, turn] of [[56, 15, 0.22], [91, 13, -0.3]]) {
      g.save();
      g.translate(x, surface + 5 + waveAt(x));
      g.rotate(turn + (waveAt(x + 8) - waveAt(x - 8)) / 16);
      g.beginPath();
      g.rect(-size / 2 - 2, -size / 2, size + 4, size);
      g.lineJoin = "round";
      g.fillStyle = "rgb(255 255 255 / 0.34)";
      g.fill();
      g.strokeStyle = "rgb(255 255 255 / 0.75)";
      g.lineWidth = 1.6;
      g.stroke();
      g.restore();
    }
  }

  function stream(now, surface) {
    const shine = g.createLinearGradient(68, 0, 82, 0);
    shine.addColorStop(0, "#9ed4fa");
    shine.addColorStop(0.5, "#e3f4ff");
    shine.addColorStop(1, "#6fb6ea");
    g.fillStyle = shine;
    g.beginPath();
    g.moveTo(70, 0);
    for (let y = 0; y <= surface + 8; y += 6) g.lineTo(70.5 + Math.sin(y / 13 - now / 70) * 1.3, y);
    for (let y = surface + 8; y >= 0; y -= 6) g.lineTo(79 + Math.sin(y / 11 - now / 60) * 1.3, y);
    g.fill();
  }

  function paint(now, pouring) {
    const style = getComputedStyle(canvas);
    const light = style.colorScheme === "light", muted = style.getPropertyValue("--muted");
    const surface = markHeight(level);
    g.clearRect(0, 0, W, H);
    wall();
    g.fillStyle = light ? "rgb(60 110 160 / 0.07)" : "rgb(170 205 240 / 0.06)";
    g.fill();
    g.save();
    wall();
    g.closePath();
    g.clip();
    if (level > 0.02) {
      water(surface, -4, true, light ? "#8cc3ea" : "#2f6f9e");
      const depth = g.createLinearGradient(0, surface, 0, BOTTOM);
      depth.addColorStop(0, light ? "#58a9e2" : "#58b2ee");
      depth.addColorStop(1, light ? "#2777b8" : "#1f68a6");
      water(surface, 1, false, depth);
      if (level >= 1) ice(surface);
      g.fillStyle = "rgb(255 255 255 / 0.55)";
      for (const b of bubbles) { g.beginPath(); g.arc(b.x, b.y, b.r, 0, 7); g.fill(); }
    }
    if (pouring) stream(now, surface);
    g.restore();
    g.fillStyle = "#a9dafb";
    for (const d of drops) { g.beginPath(); g.arc(d.x, d.y, 1.7, 0, 7); g.fill(); }
    g.lineWidth = 1.5;
    for (let i = 1; i <= DIET.water.glasses; i++) { // one mark per glass
      const y = markHeight(i), x = MIDDLE + halfWidth(y);
      g.beginPath();
      g.moveTo(x - 11, y);
      g.lineTo(x - 4, y);
      g.strokeStyle = i <= target ? "rgb(255 255 255 / 0.85)" : muted;
      g.stroke();
    }
    wall();
    g.lineCap = "round";
    g.lineWidth = 2.6;
    g.strokeStyle = light ? "#7e93a6" : "#b7c6d6";
    g.stroke();
    g.beginPath(); // a long highlight down the side
    g.moveTo(27, 38);
    g.lineTo(34, 142);
    g.globalAlpha = light ? 0.7 : 0.28;
    g.lineWidth = 4;
    g.strokeStyle = "#fff";
    g.stroke();
    g.globalAlpha = 1;
  }

  return { show };
})();

// "5 more today", then that it is done, and nothing about going over.
function glassNote(glasses, goal) {
  return glasses >= goal ? "Today's water is done" : `${goal - glasses} more today`;
}

// The glass, the count and its two buttons. onStep gets +1 or -1.
function glassBlock(glasses, onStep) {
  const goal = DIET.water.glasses;
  const block = document.createElement("div");
  block.className = "hl-drink";
  const canvas = homeGlass.show(glasses);
  canvas.onclick = () => onStep(1);
  const count = document.createElement("p");
  count.className = "hl-drink-count";
  count.append(homeText("hl-drink-n", String(glasses)), ` / ${goal}`);
  const pour = homeButton("hl-btn", "Pour a glass", () => onStep(1), "more-water");
  const back = homeButton("hl-step-btn", "−", () => onStep(-1), "less-water");
  back.setAttribute("aria-label", "Take one glass back");
  back.disabled = glasses <= 0;
  const buttons = document.createElement("div");
  buttons.className = "hl-drink-buttons";
  buttons.append(pour, back);
  const side = document.createElement("div");
  side.append(count, homeText("muted hl-note", glassNote(glasses, goal)), buttons);
  block.append(canvas, side);
  return block;
}
