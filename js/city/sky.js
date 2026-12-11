// The Big sky scene (Home → City layout → data-scene="sky"): a full-stage 3D star sky with one cluster per branch (the same
// constellations as City + stars, from stars-data.js, just bigger), a glass card by each (ring, level, today), a slow drift
// and a little parallax towards the pointer, and a shooting star once the five prayers are done. CitySky replaces CityScene
// on this page (one WebGL canvas), and reuses the gradient, the far starfield and the star materials of stars.js.
// Where the clusters go is decided in px by citySkyLayout (sky-data.js), then lifted into the 3D sky at the depth each was given.
// Like scene.js: 30 fps, paused when the page is hidden or the stage is off screen; "still" (phones, reduced motion) draws
// one frame when something changes and never loops. Needs three.js, stars.js, scene.js (cssColor), sky-data.js.

const CitySky = (() => {
  const FOV = 45;
  const DEPTH = { near: 46, far: 74 };   // how far from the camera a near and a far cluster sit
  const FRAME_MS = 1000 / 30;
  const SEED = 7;                        // the same figures as City + stars
  const DRIFT_PX = 6, POINTER_PX = 8, EASE = 0.06; // sway and pointer parallax, in px at mid depth
  const EDGE = 12, HUD_GAP = 10;         // room kept at the stage edge and around the HUD panels
  const GLOW = { share: 0.22, range: [20, 46] }, DOT = { share: 0.09, range: [9, 17] }; // star sizes follow the cluster's width
  const NEBULA = { dark: 0.3, light: 0.34, lit: 0.14, wide: 1.7, tall: 2.6 }; // the glow behind a cluster: opacity (more when lit), and its size against the figure
  const STARFIELD = { count: 520, low: -1, high: 1, skew: 1, fade: [-1.1, -0.85] };
  const SHOOT = { first: 1200, every: 20000, lasts: 1.6, depth: 90, from: [0.3, 0.1], to: [0.92, 0.44], length: 0.2, parts: 10, strands: [-1, 0, 1] }; // strands: px offsets, so the line is thicker than 1px
  const THEMES = {
    dark: { top: 0x03050f, mid: 0x0a1330, glow: 0x24386a, far: 0.85, tint: 1, trail: 0xffffff },
    light: { top: 0xa9c3ea, mid: 0xd4dff2, glow: 0xfbe4d0, far: 0, tint: CityStars.lightTint, trail: 0xb77a1c }, // a pale dawn
  };

  let s = null; // everything three.js made, once

  const wpp = (distance, height) => (2 * Math.tan((FOV * Math.PI) / 360) * distance) / height; // world units per px
  const sized = (width, { share, range: [low, high] }) => Math.min(Math.max(width * share, low), high);

  function makeTrail() {
    const n = SHOOT.parts * 2 * SHOOT.strands.length;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(new Array(n * 3).fill(0), 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(new Array(n * 3).fill(1), 3));
    geo.setAttribute("aAlpha", new THREE.Float32BufferAttribute(new Array(n).fill(0), 1));
    const trail = new THREE.LineSegments(geo, CityStars.lineMaterial());
    trail.frustumCulled = false;
    trail.visible = false;
    trail.renderOrder = 3;
    return trail;
  }

  // A soft round glow, white to clear, that a sprite tints with a branch's colour.
  function makeGlowMap() {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext("2d"), glow = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    [[0, 1], [0.35, 0.45], [0.7, 0.1], [1, 0]].forEach(([at, alpha]) => glow.addColorStop(at, `rgba(255,255,255,${alpha})`));
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(canvas);
  }

  // One faint glow sprite behind each cluster, in its branch colour, a little stronger the more of today is lit.
  function drawNebulae(slots) {
    s.nebulae.children.forEach(sprite => sprite.material.dispose());
    s.nebulae.clear();
    const blending = s.dark ? THREE.AdditiveBlending : THREE.NormalBlending;
    slots.forEach(({ slot, centre, k, item, colour }) => {
      const material = new THREE.SpriteMaterial({ map: s.glowMap, color: colour, transparent: true, depthWrite: false, blending,
        opacity: (s.dark ? NEBULA.dark : NEBULA.light) + NEBULA.lit * Math.min(item.lit, 1) });
      const sprite = new THREE.Sprite(material);
      const wide = slot.figW * k * NEBULA.wide;
      sprite.position.set(centre[0], centre[1], -slot.d);
      sprite.scale.set(wide, Math.max(slot.figH * k * NEBULA.tall, wide * 0.55), 1);
      sprite.renderOrder = -50;
      s.nebulae.add(sprite);
    });
  }

  function create() {
    const canvas = document.createElement("canvas");
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 300);
    const sky = CityStars.makeSky();
    sky.material.uniforms.uHorizon.value = 0; // the gradient fills the whole stage, glow along the bottom
    const far = CityStars.makeFarStars(STARFIELD);
    const stars = new THREE.Points(new THREE.BufferGeometry(), CityStars.starMaterial());
    const lines = new THREE.LineSegments(new THREE.BufferGeometry(), CityStars.lineMaterial());
    const trail = makeTrail();
    stars.frustumCulled = lines.frustumCulled = false;
    stars.renderOrder = 2;
    lines.renderOrder = 1;
    const nebulae = new THREE.Group();
    scene.add(sky, far, nebulae, lines, stars, trail);
    s = { canvas, renderer, scene, camera, sky, far, nebulae, stars, lines, trail, dark: true, px: { w: 0, h: 0 }, glowMap: makeGlowMap(), host: null, items: [], shapes: [], figures: [], cards: new Map(),
      size: { w: 0, h: 0 }, pointer: { x: 0, y: 0 }, eased: { x: 0, y: 0 }, shootAt: null, opts: {}, still: false, visible: true, queued: false, last: 0, down: null };
    watchPointer();
    new IntersectionObserver(([e]) => { s.visible = e.isIntersecting; wake(); }).observe(canvas);
    new ResizeObserver(fit).observe(canvas);
    new MutationObserver(() => requestAnimationFrame(() => { applyTheme(); build(); wake(); })).observe(document.documentElement, { attributeFilter: ["data-theme", "data-palette"] });
    document.addEventListener("visibilitychange", wake); // a frame skipped while the page was hidden is redrawn on return
  }

  // A tap on a cluster goes to that branch's card in the log (or its page, when it has no card today); the pointer steers the parallax.
  function watchPointer() {
    const box = () => s.canvas.getBoundingClientRect();
    const near = e => CityStars.nearest(s.figures, s.camera, box(), e.clientX, e.clientY);
    s.canvas.addEventListener("pointerdown", e => { s.down = [e.clientX, e.clientY]; });
    s.canvas.addEventListener("pointerup", e => {
      if (!s.down || Math.hypot(e.clientX - s.down[0], e.clientY - s.down[1]) > 5) return;
      const id = near(e), item = s.items.find(it => it.id === id);
      if (item && !s.opts.onBranch?.(id)) location.href = item.href;
    });
    s.canvas.addEventListener("pointermove", e => {
      const b = box();
      s.pointer = { x: ((e.clientX - b.left) / b.width) * 2 - 1, y: ((e.clientY - b.top) / b.height) * 2 - 1 };
      s.canvas.style.cursor = near(e) ? "pointer" : "";
    });
    s.canvas.addEventListener("pointerleave", () => { s.pointer = { x: 0, y: 0 }; s.canvas.style.cursor = ""; });
  }

  // Dark deep space or a pale dawn, following the page's background colour.
  function applyTheme() {
    s.dark = CityScene.cssColor("var(--bg)", s.host) < 0x808080;
    const t = THEMES[s.dark ? "dark" : "light"], u = s.sky.material.uniforms;
    u.uTop.value.set(t.top); u.uMid.value.set(t.mid); u.uGlow.value.set(t.glow); u.uBelow.value.set(t.mid);
    s.far.material.uniforms.uAlpha.value = t.far;
    const blend = s.dark ? THREE.AdditiveBlending : THREE.NormalBlending;
    [s.lines, s.trail].forEach(o => { o.material.blending = blend; });
    CityStars.starLook(s.stars.material, s.dark);
    const colour = new THREE.Color(t.trail), at = s.trail.geometry.attributes.color;
    for (let i = 0; i < at.count; i++) at.setXYZ(i, colour.r, colour.g, colour.b);
    at.needsUpdate = true;
  }

  const rectOf = (el, box) => { const r = el.getBoundingClientRect(); return { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height }; };

  // Room the HUD panels take: the top row and the week strip are kept clear across the whole width, the legend is an
  // obstacle of its own. Panels that are not showing (the legend on phones) have no boxes.
  function reserved(w, h) {
    const box = s.host.getBoundingClientRect();
    const panels = [...s.host.parentElement.querySelectorAll(".city-hud")].filter(el => el.getClientRects().length);
    const rects = panels.map(el => ({ el, r: rectOf(el, box) }));
    const top = Math.max(EDGE, ...rects.filter(({ r }) => r.y < h / 2).map(({ r }) => r.y + r.h + HUD_GAP));
    const strip = rects.filter(({ el }) => el.classList.contains("city-hud-wk")).map(({ r }) => h - r.y + HUD_GAP);
    const avoid = rects.filter(({ el, r }) => r.y >= h / 2 && !el.classList.contains("city-hud-wk"))
      .map(({ r }) => ({ x: r.x - HUD_GAP, y: r.y - HUD_GAP, w: r.w + 2 * HUD_GAP, h: r.h + 2 * HUD_GAP }));
    return { inset: { top, right: EDGE, left: EDGE, bottom: Math.max(EDGE, ...strip) }, avoid };
  }

  // The biggest card, by its own size: the layout leaves room for it under every cluster.
  const cardSize = () => [...s.cards.values()].reduce((m, el) => ({ w: Math.max(m.w, el.offsetWidth), h: Math.max(m.h, el.offsetHeight) }), { w: 0, h: 0 });

  // Lay the clusters out in px, lift each into the sky at its depth, and write the stars and lines.
  function build() {
    const { w, h } = s.size;
    if (!w || !h || !s.items.length) return;
    const boxes = s.shapes.map(citySkyFigure);
    const { inset, avoid } = reserved(w, h);
    const slots = citySkyLayout({ count: s.items.length, w, h, inset, avoid, card: cardSize(), ratios: boxes.map(b => b.h / b.w) });
    const scale = s.dark ? 1 : THEMES.light.tint;
    const glows = [];
    s.figures = slots.map((slot, i) => {
      const { id } = s.items[i], shape = s.shapes[i], box = boxes[i];
      const d = DEPTH.far + (DEPTH.near - DEPTH.far) * slot.depth, k = wpp(d, h);
      const unit = (slot.figW * k) / box.w;                 // world units per unit of the figure
      const centre = [(slot.x - w / 2) * k, (h / 2 - slot.y) * k];
      const world = shape.stars.map(star => [centre[0] + (star.x - box.cx) * unit, centre[1] + (star.y - box.cy) * unit, -d + star.z * unit]);
      const colour = new THREE.Color(CityScene.cssColor(s.items[i].c, s.host)).multiplyScalar(scale);
      glows.push({ slot: { ...slot, d }, centre, k, item: s.items[i], colour });
      return { id, shape, world, colour, glow: sized(slot.figW, GLOW), dot: sized(slot.figW, DOT), item: s.items[i],
        anchor: [centre[0], centre[1] - (slot.figH * k) / 2, -d] };
    });
    CityStars.fillFigures(s.stars, s.lines, s.figures, s.dark);
    drawNebulae(glows);
  }

  function fit() {
    const w = s.canvas.clientWidth, h = s.canvas.clientHeight;
    if (!w || !h) return;
    s.size = { w, h };
    if (s.px.w !== w || s.px.h !== h) { // setSize clears the canvas, so an unchanged box is left alone
      s.renderer.setSize(w, h, false);
      s.px = { w, h };
    }
    s.camera.aspect = w / h;
    s.camera.updateProjectionMatrix();
    build();
    wake();
  }

  // Ask for one frame (never two at once). Moving mode keeps asking from frame(); still mode only when told.
  function wake() {
    if (s.queued) return;
    s.queued = true;
    requestAnimationFrame(frame);
  }

  function cardFor(item) {
    const pct = cityPercent(item.lit);
    const card = Object.assign(document.createElement("a"), { className: "sky-card", href: item.href });
    card.style.setProperty("--c", item.c);
    card.dataset.branch = item.id; // city-home.js sends a tap to that branch's card in the log
    card.setAttribute("aria-label", item.label);
    card.innerHTML = `<svg class="sky-ring" viewBox="0 0 36 36" aria-hidden="true"><circle class="sky-ring-bg" cx="18" cy="18" r="14"/>
      <circle class="sky-ring-fg" cx="18" cy="18" r="14" pathLength="100" stroke-dasharray="${pct} 100" transform="rotate(-90 18 18)"/></svg>
      <span class="sky-text"><strong></strong><span class="sky-meta">Lv ${Number(item.level)} · ${pct}% today</span></span>`;
    card.querySelector("strong").textContent = item.name;
    return card;
  }

  // A card hangs under its cluster (so it follows the parallax), and stays inside the stage.
  const spot = new THREE.Vector3();
  function placeCards() {
    const { w, h } = s.size;
    s.figures.forEach(({ id, anchor }) => {
      const card = s.cards.get(id);
      if (!card) return;
      spot.set(...anchor).project(s.camera);
      const cw = card.offsetWidth, ch = card.offsetHeight;
      const x = Math.min(Math.max(((spot.x + 1) / 2) * w, cw / 2 + 4), w - cw / 2 - 4);
      const y = Math.min(Math.max(((1 - spot.y) / 2) * h + CITY_SKY.cardGap, 4), h - ch - 4);
      card.classList.add("is-placed"); // hidden until it has a position
      card.style.transform = `translate(${x}px, ${y}px) translate(-50%, 0)`;
    });
  }

  // A slow sway plus an eased lean towards the pointer: the camera slides sideways, so near clusters move more than far ones.
  function moveCamera(t) {
    const k = wpp((DEPTH.near + DEPTH.far) / 2, s.size.h);
    const lean = s.still ? { x: 0, y: 0 } : s.pointer;
    s.eased = { x: s.eased.x + (lean.x - s.eased.x) * EASE, y: s.eased.y + (lean.y - s.eased.y) * EASE };
    const sway = s.still ? [0, 0] : [Math.sin(t * 0.11) * DRIFT_PX, Math.cos(t * 0.083) * DRIFT_PX * 0.6];
    s.camera.position.set((sway[0] + s.eased.x * POINTER_PX) * k, (sway[1] - s.eased.y * POINTER_PX) * k, 0);
  }

  // One shooting star across the sky, only while all five prayers are done, first soon after, then every SHOOT.every ms.
  function shootingStar(now) {
    const { w, h } = s.size;
    if (s.still || !s.opts.shooting || !w) { s.shootAt = null; s.trail.visible = false; return; }
    s.shootAt ??= now + SHOOT.first;
    const e = (now - s.shootAt) / 1000;
    if (e > SHOOT.lasts) s.shootAt = now + SHOOT.every;
    s.trail.visible = e >= 0 && e <= SHOOT.lasts;
    if (!s.trail.visible) return;
    const p = e / SHOOT.lasts, k = wpp(SHOOT.depth, h), fade = Math.sin(Math.PI * p);
    const head = [SHOOT.from[0] + (SHOOT.to[0] - SHOOT.from[0]) * p, SHOOT.from[1] + (SHOOT.to[1] - SHOOT.from[1]) * p];
    const dir = [(SHOOT.to[0] - SHOOT.from[0]) * w, (SHOOT.to[1] - SHOOT.from[1]) * h], len = Math.hypot(...dir);
    const px = i => [head[0] * w - (dir[0] / len) * SHOOT.length * w * (i / SHOOT.parts), head[1] * h - (dir[1] / len) * SHOOT.length * w * (i / SHOOT.parts)];
    const pos = s.trail.geometry.attributes.position, alpha = s.trail.geometry.attributes.aAlpha;
    const across = [-dir[1] / len, dir[0] / len]; // a unit step sideways, for the strands
    SHOOT.strands.forEach((offset, strand) => {
      for (let i = 0; i < SHOOT.parts; i++) {
        [i, i + 1].forEach((j, side) => {
          const [x, y] = px(j), at = (strand * SHOOT.parts + i) * 2 + side;
          pos.setXYZ(at, (x + across[0] * offset - w / 2) * k, (h / 2 - y - across[1] * offset) * k, -SHOOT.depth);
          alpha.setX(at, fade * (1 - j / SHOOT.parts) * (offset === 0 ? 1 : 0.45));
        });
      }
    });
    pos.needsUpdate = alpha.needsUpdate = true;
  }

  function frame(time) {
    s.queued = false;
    if (!s.still) wake();
    if (document.hidden || !s.visible || (!s.still && time - s.last < FRAME_MS)) return;
    draw(time);
  }

  // One frame, now. mount() calls it too, so a redraw of Home never shows the canvas blank until the next throttled frame.
  function draw(time) {
    s.last = time;
    const t = time / 1000, pixelRatio = s.renderer.getPixelRatio();
    moveCamera(t);
    shootingStar(time);
    [s.far, s.stars].forEach(o => { o.material.uniforms.uTime.value = t; o.material.uniforms.uPx.value = pixelRatio; });
    s.renderer.render(s.scene, s.camera);
    placeCards();
  }

  // items: [{ id, name, href, level, lit, c, label }] as for CityScene.mount; still: no loop, frames on demand.
  // opts: { onBranch(id) -> true when it showed that branch's card, shooting: all five prayers are done }. Safe to call again.
  function mount(host, items, still = false, opts = {}) {
    if (!s) create();
    Object.assign(s, { host, items, opts, still, shapes: items.map(item => cityConstellation(item, SEED)), cards: new Map(items.map(item => [item.id, cardFor(item)])) });
    host.replaceChildren(s.canvas, ...s.cards.values());
    host.classList.toggle("is-still", still);
    applyTheme();
    s.size = { w: 0, h: 0 };
    fit();
    if (s.size.w && s.visible && !document.hidden) draw(performance.now());
    wake(); // fit() skips this when the box has no size yet; the data may have changed too
  }

  return { mount };
})();
