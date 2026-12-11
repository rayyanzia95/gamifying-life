// The 3D city for City → Home (js/city-home.js loads three.js, then the building files, then this).
// One building per CITY_PLOT cell, plus whatever the city builder's state says is built (bridges, stairs, docks...:
// js/city/build/, drawn through CityBuildKit), an orthographic camera with limited orbit and zoom, today's XP as the glow
// material's brightness (dim 0.15 to full 1.0), small HTML tags over the buildings, drawn at every frame while the view
// moves (drag, wheel, settling, a tween), 30 fps when idle, and paused when the page is hidden or the city is off screen.
// The wheel and a pinch zoom toward the pointer, and a right or shift drag (two fingers on touch) slides the zoomed view. On phones and under reduced motion it is "still": no orbit controls, and a frame is
// drawn only when something changes (mount, resize, scrolling into view, a level-up build), so nothing loops. The scene is built once and kept; a redraw of Home only re-attaches it.

const CityScene = (() => {
  const GLOW_MIN = 0.15; // windows of a branch with nothing done today
  const GLOW_NEUTRAL = 0.6; // the strength Gemini's windows and lamps are made at; a lit share scales around it
  const FRAME_MS = 1000 / 30; // the idle loop (water, boats, lamps); a moving view is drawn at every frame
  const FRAME_SLACK = 2;      // ms: a 60 or 120 Hz tick that lands just short of FRAME_MS still draws, so the pace doesn't jitter
  const ACTIVE_MS = 700;      // how long after the last wheel or touch move the view counts as moving (zoom easing, damping)
  const BUILDING_SCALE = 1.8; // Gemini's buildings are about one 2-unit tile wide; a pad is two tiles
  const PALETTES = {
    money: { main: "#ffd700", accent: "#ff8c00", dark: "#b8860b", light: "#fffacd", glow: "#ffee00" },
    health: { main: "#ff4500", accent: "#ff6347", dark: "#8b0000", light: "#ffe4e1", glow: "#ff7f50" },
    deen: { main: "#2e8b57", accent: "#3cb371", dark: "#006400", light: "#f0fff0", glow: "#00ff7f" },
    academics: { main: "#4169e1", accent: "#1e90ff", dark: "#00008b", light: "#e6e6fa", glow: "#00bfff" },
    chores: { main: "#8b4513", accent: "#cd853f", dark: "#5c4033", light: "#f5deb3", glow: "#ffa500" },
    personal: { main: "#9acd32", accent: "#adff2f", dark: "#556b2f", light: "#f5f5dc", glow: "#adff2f" },
    people: { main: "#db7093", accent: "#ffb6c1", dark: "#c71585", light: "#fff0f5", glow: "#ff69b4" },
    park: { main: "#228B22", accent: "#FF69B4", dark: "#556B2F", light: "#D2B48C", glow: "#7CFC00" },
    pool: { main: "#00CED1", accent: "#FF4500", dark: "#008B8B", light: "#E0FFFF", glow: "#00FFFF" },
  };

  // The two cameras. at: where it looks from (it always looks at TARGET); polar: orbit limits in turns of PI; fillW / fillH: the
  // most of the stage's width / height the plot may take; low: where the plot's middle sits, as a share of the stage height from
  // the bottom; zoom: the wheel and pinch limits. "stars" (City + stars) is a lower camera with the city in the bottom of the
  // frame and a sky above it; "city" is the high one, which build mode needs to reach every slot.
  const VIEWS = {
    city: { at: [50, 50, 50], polar: [0.18, 0.42], fillW: 0.94, fillH: 0.9, low: 0.5, zoom: [0.8, 2.6] },
    stars: { at: [42, 36, 72.7], polar: [0.3, 0.47], fillW: 0.97, fillH: 0.6, low: 0.39, zoom: [0.9, 1.8] },
  };
  const TARGET = [0, 2.5, 0]; // a little up, so the tall towers keep their tops in frame
  const PLOT_TOP = 8;         // the height above the ground that the fit leaves room for (towers and their tags)
  const GROUND_Y = 1.5;       // the height of the land's back edge: where the sky meets it
  const TWEEN_MS = 600;       // the camera's move between the two views (build mode on / off)

  const NO_OFFSET = { x: 0, y: 0 }; // how far the zoomed view has slid off the plot's middle, in the camera's own units

  let s = null; // everything three.js made, once

  // Any CSS colour (the app's are var()s and colour-mix) to a hex three.js understands, via a 1px canvas.
  function cssColor(expr, host) {
    const probe = document.createElement("i");
    probe.style.color = expr;
    host.append(probe);
    const resolved = getComputedStyle(probe).color;
    probe.remove();
    const px = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    px.fillStyle = resolved;
    px.fillRect(0, 0, 1, 1);
    const [r, g, b] = px.getImageData(0, 0, 1, 1).data;
    return (r << 16) | (g << 8) | b;
  }

  // Stand a model on its pad (position from CITY_PLOT and the terrain under it, turned a little).
  function place(group, id) {
    const { x, y, z, turn } = CityTerrain.pad(id);
    group.position.set(x, y + 0.02, z);
    group.rotation.y = turn;
    group.scale.setScalar(BUILDING_SCALE);
  }

  // The glowing parts (windows, lamps, glass) are the materials with an emissive colour; a branch's lit share sets
  // their brightness. Water, foam and waterfalls are shared and always on, so they stay out of it. The windows
  // material is shared by every building, so each building gets its own copy to light up on its own.
  // Also keeps moving parts (anim: float, sway, spin, shuttle...) out of the shadow map, which is drawn once per change.
  function collect(group) {
    stillShadows(group);
    const { mats } = CityUtils.setup(PALETTES.park);
    const always = [mats.water, mats.fall, mats.foam];
    const copies = new Map();
    const glow = [];
    group.traverse(o => {
      const m = o.material;
      if (!m || !m.emissive || m.emissive.getHex() === 0 || always.includes(m)) return;
      if (m === mats.win) {
        if (!copies.has(m)) copies.set(m, m.clone());
        o.material = copies.get(m);
      }
      o.userData.e0 = o.material.emissiveIntensity;
      glow.push(o);
    });
    group.userData.glow = glow;
  }

  // The shadow map isn't redrawn every frame (see dirtyShadows), so a part that moves would leave its shadow behind: it casts none.
  function stillShadows(root) {
    root.traverse(o => {
      if (!o.isMesh || !o.castShadow) return;
      for (let n = o; n && n !== root.parent; n = n.parent) if (n.userData.anim && n.userData.anim !== "flicker") { o.castShadow = false; return; }
    });
  }

  // Ask for the shadow map to be drawn again on the next frame (the scene's content changed).
  const dirtyShadows = () => { s.renderer.shadowMap.needsUpdate = true; };

  const brightness = lit => GLOW_MIN + (1 - GLOW_MIN) * Math.min(Math.max(lit, 0), 1);

  // Level-up build: the district's new tier is cut off by a flat plane that climbs in five steps (so the floors rise
  // one after another), while a copy of the old tier fades out and a ring ripples off the pad. Times are in seconds.
  const BUILD_FADE = 0.5, BUILD_RISE = 1.4, BUILD_STEPS = 5, BUILD_RING_AT = 1.9, BUILD_RING_FOR = 1.2, BUILD_END = 3.2;
  const builds = [];

  // Give every mesh in the group its own copy of its materials (the originals are shared between buildings), so
  // clipping or fading one district can't touch another. fn(material) tweaks each copy.
  function ownMaterials(group, fn) {
    group.traverse(o => {
      if (!o.material) return;
      o.material = Array.isArray(o.material) ? o.material.map(m => m.clone()) : o.material.clone();
      [].concat(o.material).forEach(fn);
    });
  }

  function startBuild(group, id, fromTier) {
    const base = group.position.y, top = group.userData.top;
    const plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), base - 1); // everything above `constant` is cut off
    ownMaterials(group, m => { m.clippingPlanes = [plane]; });
    const ghost = CityBuildings[id](fromTier, PALETTES[id]);
    place(ghost, id);
    ownMaterials(ghost, m => { m.transparent = true; });
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.9, 2.1, 64),
      new THREE.MeshBasicMaterial({ color: PALETTES[id].glow, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(group.position.x, base + 0.1, group.position.z);
    s.scene.add(ghost, ring);
    builds.push({ start: performance.now() / 1000, group, ghost, ring, plane, base, height: top - base + 1 });
  }

  // A project just placed in build mode rises the same way, with nothing to fade out first.
  function startRise(group) {
    const box = new THREE.Box3().setFromObject(group);
    const base = box.min.y;
    const plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), base - 1);
    ownMaterials(group, m => { m.clippingPlanes = [plane]; });
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.9, 2.1, 64),
      new THREE.MeshBasicMaterial({ color: 0xffd684, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2;
    box.getCenter(ring.position).setY(base + 0.15);
    s.scene.add(ring);
    builds.push({ start: performance.now() / 1000, group, ghost: new THREE.Group(), ring, plane, base, height: box.max.y - base + 1 });
  }

  function stepBuilds(t) {
    for (let i = builds.length - 1; i >= 0; i--) {
      const b = builds[i];
      const e = t - b.start;
      const fade = Math.min(Math.max(1 - e / BUILD_FADE, 0), 1);
      if (fade === 0 && b.ghost.parent) s.scene.remove(b.ghost);
      else b.ghost.traverse(o => { if (o.material) [].concat(o.material).forEach(m => { m.opacity = fade; }); });
      const rise = Math.min(Math.max((e - BUILD_FADE) / BUILD_RISE, 0), 1);
      const step = Math.ceil(rise * BUILD_STEPS) / BUILD_STEPS; // 0, then a fifth at a time
      b.plane.constant = b.base - 1 + (b.height + 1) * step;
      const ring = Math.min(Math.max((e - BUILD_RING_AT) / BUILD_RING_FOR, 0), 1);
      b.ring.material.opacity = ring > 0 && ring < 1 ? 0.7 * (1 - ring) : 0;
      b.ring.scale.setScalar(0.8 + 0.8 * ring);
      if (e < BUILD_END) continue;
      b.group.traverse(o => { if (o.material) [].concat(o.material).forEach(m => { m.clippingPlanes = null; }); });
      s.scene.remove(b.ring);
      builds.splice(i, 1);
    }
  }

  function addDistrict(item, grown = []) {
    const old = s.districts.get(item.id);
    if (old && old.tier === item.tier) { old.item = item; old.group.userData.base = brightness(item.lit); return; }
    s.tagsDirty = true; // a new tier has a new roof height
    if (old) s.scene.remove(old.group);
    const group = CityBuildings[item.id](item.tier, PALETTES[item.id]);
    place(group, item.id);
    group.userData.id = item.id;
    group.userData.base = brightness(item.lit);
    collect(group);
    group.userData.top = new THREE.Box3().setFromObject(group).max.y;
    s.scene.add(group);
    s.districts.set(item.id, { tier: item.tier, group, item });
    const up = grown.find(g => g.id === item.id);
    if (up) startBuild(group, item.id, up.from);
  }

  // The park and the pool are props, not buildings; they sit on their pads at full glow.
  function addScenery() {
    ["park", "pool"].forEach(id => {
      const group = CityProps[id](PALETTES[id]);
      place(group, id);
      group.userData.base = 0.6;
      collect(group);
      s.scene.add(group);
      s.districts.set(id, { group, item: null });
    });
  }

  function create(host) {
    const canvas = document.createElement("canvas");
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.localClippingEnabled = true; // for the level-up build's rising plane
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false; // drawn again only when the content changes (dirtyShadows)
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 300);
    camera.position.set(...VIEWS.city.at);
    const controls = new THREE.OrbitControls(camera, canvas);
    controls.target.set(...TARGET);
    controls.update();
    Object.assign(controls, { enableDamping: true, enablePan: false });
    const ground = cssColor("var(--city-ground)", host);
    const dark = cssColor("var(--bg)", host) < 0x808080;
    const hemi = new THREE.HemisphereLight(0xffffff, 0x444455, dark ? 0.45 : 0.6);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffffff, dark ? 0.75 : 0.9);
    sun.position.set(15, 30, 10);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { top: 24, bottom: -24, left: -24, right: 24, far: 120 });
    scene.add(sun);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshStandardMaterial({ color: ground }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.05; // just under the land
    floor.receiveShadow = true;
    scene.add(floor);
    CityTerrain.build(scene);
    stillShadows(scene);
    s = { canvas, renderer, scene, camera, controls, floor, hemi, mode: null, tween: null, frames: {}, frame: null, aspect: 1, px: { w: 0, h: 0 }, zoomAt: 0, districts: new Map(), tags: new Map(), visible: true, last: 0, down: null, still: false, queued: false,
      offset: NO_OFFSET, pointer: null, pan: null, touchMid: null, dragging: false, activeAt: -Infinity, settling: false, sizes: new Map(), tagKey: [], tagsDirty: true,
      placed: new Map(), roads: null, markers: null, city: null, cityDrawn: false };
    CityStars.create(scene);
    addScenery();
    watchPointer();
    watchView();
    new IntersectionObserver(([e]) => { s.visible = e.isIntersecting; wake(); }).observe(canvas);
    new ResizeObserver(fit).observe(canvas);
    new MutationObserver(() => requestAnimationFrame(() => { applyTheme(document.body); wake(); })).observe(document.documentElement, { attributeFilter: ["data-theme", "data-palette"] });
    document.addEventListener("visibilitychange", wake); // a frame skipped while the page was hidden is redrawn on return
    document.fonts?.ready.then(() => { s.sizes.clear(); s.tagsDirty = true; wake(); }); // tags measured in a fallback font are measured again
  }

  // A click (not the end of a drag). In build mode it picks a glowing slot, or a project to move or remove, and
  // hands the slot id to city-home.js; otherwise a click on a building opens its page.
  function watchPointer() {
    const ray = new THREE.Raycaster(), point = new THREE.Vector2();
    s.canvas.addEventListener("pointerdown", e => { s.down = e.button === 0 && !e.shiftKey ? [e.clientX, e.clientY] : null; }); // a right or shift press is a pan, not a click
    s.canvas.addEventListener("pointerup", e => {
      if (!s.down || Math.hypot(e.clientX - s.down[0], e.clientY - s.down[1]) > 5) return;
      const box = s.canvas.getBoundingClientRect();
      point.set(((e.clientX - box.left) / box.width) * 2 - 1, -((e.clientY - box.top) / box.height) * 2 + 1);
      if (s.city?.building) {
        const slot = (s.markers && CityBuildKit.pickSlot(s.camera, point, s.markers)) ?? CityBuildKit.pickProject(s.camera, point, s.placed);
        s.city.onSlot(slot);
        return;
      }
      const star = CityStars.pick(s.camera, box, e.clientX, e.clientY);
      if (star && s.city?.onBranch?.(star)) return;
      ray.setFromCamera(point, s.camera);
      for (const hit of ray.intersectObjects(s.scene.children, true)) {
        let o = hit.object;
        while (o && !o.userData.id) o = o.parent;
        const entry = o && s.districts.get(o.userData.id);
        if (entry?.item?.href) { if (!s.city?.onBranch?.(entry.item.id)) location.href = entry.item.href; return; }
      }
    });
  }

  // Zoom toward the pointer and slide the zoomed view. OrbitControls zooms (wheel, pinch, middle drag) and orbits as before, with its
  // own pan off; these listeners only note where the pointer is (draw() keeps that spot fixed through a zoom, see anchorZoom), slide
  // the view with a right drag, shift drag or two fingers (panBy), and say when the view is moving so frame() draws every frame.
  function watchView() {
    const canvas = s.canvas;
    const ndcOf = (x, y) => {
      const box = canvas.getBoundingClientRect();
      return { x: ((x - box.left) / box.width) * 2 - 1, y: 1 - ((y - box.top) / box.height) * 2 };
    };
    const stir = () => { s.activeAt = performance.now(); wake(); };
    const middle = ({ touches: [a, b] }) => ({ x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 });
    const release = () => { s.dragging = false; s.pan = null; };
    canvas.addEventListener("wheel", e => {
      if (s.still) return;
      s.pointer = ndcOf(e.clientX, e.clientY);
      stir();
    }, { capture: true, passive: true });
    canvas.addEventListener("pointerdown", e => {
      if (s.still) return;
      s.dragging = true;
      s.pointer = ndcOf(e.clientX, e.clientY); // a middle-button drag zooms too
      s.pan = e.button === 2 || (e.button === 0 && e.shiftKey) ? { x: e.clientX, y: e.clientY } : null;
      stir();
    }, true);
    window.addEventListener("pointermove", e => {
      if (!s.pan) return;
      panBy(e.clientX - s.pan.x, e.clientY - s.pan.y);
      s.pan = { x: e.clientX, y: e.clientY };
    });
    ["pointerup", "pointercancel", "blur"].forEach(type => window.addEventListener(type, release));
    ["touchstart", "touchmove"].forEach(type => canvas.addEventListener(type, e => {
      if (s.still || e.touches.length !== 2) { s.touchMid = null; return; }
      const mid = middle(e);
      if (s.touchMid) panBy(mid.x - s.touchMid.x, mid.y - s.touchMid.y);
      s.touchMid = mid;
      s.pointer = ndcOf(mid.x, mid.y);
      stir();
    }, { capture: true, passive: true }));
    canvas.addEventListener("touchend", () => { s.touchMid = null; }, true);
    passThroughTags(canvas);
  }

  // The tags sit over the canvas, so a wheel or mouse drag that starts on one would never reach it. Hand those to the canvas as
  // copies (OrbitControls and the listeners above take them as their own); a drag that moved more than DRAG_PX then isn't a tap,
  // so its click neither opens the branch nor follows the link. Touch is left alone: phones are still, and a tag tap stays a tap.
  const DRAG_PX = 5;
  function passThroughTags(canvas) {
    const onTag = e => !s.still && e.target.closest?.(".city-tag")?.parentElement === canvas.parentElement; // the stage can be redrawn, so ask the document
    document.addEventListener("wheel", e => {
      if (!onTag(e)) return;
      e.preventDefault();
      canvas.dispatchEvent(new WheelEvent("wheel", e));
    }, { passive: false });
    document.addEventListener("pointerdown", e => {
      s.tagDrag = null; // a drag that ended off its tag left no click behind
      if (!onTag(e) || e.pointerType === "touch") return;
      s.tagDrag = { x: e.clientX, y: e.clientY, moved: false };
      canvas.dispatchEvent(new PointerEvent("pointerdown", e));
    });
    window.addEventListener("pointermove", e => {
      const drag = s.tagDrag;
      if (drag && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > DRAG_PX) drag.moved = true;
    });
    window.addEventListener("click", e => { // window capture runs before city-home's document handler
      const moved = s.tagDrag?.moved;
      s.tagDrag = null;
      if (moved && onTag(e)) { e.preventDefault(); e.stopPropagation(); }
    }, true);
    document.addEventListener("contextmenu", e => { if (onTag(e)) e.preventDefault(); }); // a right drag pans
  }

  // Slide the zoomed view by a drag of dx, dy screen pixels: the picture follows the pointer (applyFrame keeps it inside the frame).
  function panBy(dx, dy) {
    if (!s.frame || !s.px.w) return;
    const { half } = s.frame, zoom = s.zoomAt;
    s.offset = { x: s.offset.x - dx * (2 * half * s.aspect / zoom) / s.px.w, y: s.offset.y + dy * (2 * half / zoom) / s.px.h };
    applyFrame();
    s.activeAt = performance.now();
  }

  // Keep the world point under the pointer where it is through a zoom (ortho math: the view's centre moves by the pointer's offset
  // from the zoom's own anchor times the change in visible size). The anchor is the plot's middle: x at 0, y at the frame's `low`.
  function anchorZoom() {
    if (!s.frame || s.tween || !s.pointer) return;
    const { half, low } = s.frame, gain = 1 / s.zoomAt - 1 / s.camera.zoom;
    s.offset = { x: s.offset.x + s.pointer.x * half * s.aspect * gain, y: s.offset.y + (s.pointer.y + 1 - 2 * low) * half * gain };
  }

  // The most the view may slide: it never shows more than the zoom-1 frame did, so zooming out recentres on its own.
  function clampOffset({ x, y }, { half, low }, zoom) {
    const room = Math.max(0, 1 - 1 / zoom), wide = half * s.aspect * room;
    const within = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
    return { x: within(x, -wide, wide), y: within(y, -2 * low * half * room, 2 * (1 - low) * half * room) };
  }

  // The camera for the scene: "stars" (City + stars, but not while building: the slots need the high view) or "city". The sky
  // stays in City + stars while building; only the constellations step aside. Moving the camera only when the mode changes
  // leaves a user's orbit alone on every redraw. A change tweens (jumps when still: phones and reduced motion).
  function applyMode(mode, sky, figures) {
    s.floor.visible = !sky;
    CityStars.show(sky, figures);
    if (s.mode === mode) return;
    const first = s.mode === null;
    s.mode = mode;
    if (first || s.still || !s.frame) return setView(mode);
    s.tween = { start: performance.now(), from: { at: s.camera.position.toArray(), frame: { ...s.frame }, zoom: s.camera.zoom, offset: s.offset }, to: mode };
    const polar = Object.values(VIEWS).flatMap(view => view.polar); // both views' orbit limits, so the controls don't clamp the move
    setLimits(Math.min(...polar), Math.max(...polar), VIEWS[mode].zoom);
    wake();
  }

  const setLimits = (low, high, zoom) => {
    Object.assign(s.controls, { minPolarAngle: low * Math.PI, maxPolarAngle: high * Math.PI, minZoom: zoom[0], maxZoom: zoom[1] });
  };

  // Put the camera straight on a view: where it looks from, its orbit limits and the stage fit for it.
  function setView(mode) {
    const view = VIEWS[mode];
    s.tween = null;
    s.offset = NO_OFFSET;
    s.camera.position.set(...view.at);
    s.camera.zoom = Math.min(Math.max(s.camera.zoom, view.zoom[0]), view.zoom[1]);
    setLimits(...view.polar, view.zoom);
    s.controls.update();
    s.frame = s.frames[mode] ?? s.frame;
    applyFrame();
  }

  // Light or dark: the sky, the ground and the lights follow the page's background colour.
  function applyTheme(host) {
    const dark = cssColor("var(--bg)", host) < 0x808080;
    s.floor.material.color.set(cssColor("var(--city-ground)", host));
    s.hemi.intensity = dark ? 0.45 : 0.6;
    CityStars.setTheme(dark);
    CityStars.sync(s.districts, item => cssColor(item.c, host));
  }

  // Bring the built projects, roads and build-mode markers in line with the city builder's state.
  // city: { state, running, building, slots, lit, onSlot } from city-home.js. Only what changed is touched; a project
  // added after the first draw rises into place. Each project glows like a building, by the town's average share.
  function drawCity(city) {
    s.city = city;
    const { added, removed } = CityBuildKit.sync(s.scene, city.state, s.placed, { running: city.running });
    removed.forEach(slot => s.districts.delete(`slot:${slot}`));
    added.forEach(group => {
      collect(group);
      s.districts.set(`slot:${group.userData.slot}`, { group, item: null });
      if (s.cityDrawn && !s.still) startRise(group);
    });
    s.placed.forEach(({ group }) => { group.userData.base = brightness(city.lit); });
    if (s.roads) s.scene.remove(s.roads);
    s.roads = CityBuildKit.roads(city.state);
    s.scene.add(s.roads);
    if (s.markers) s.scene.remove(s.markers);
    s.markers = city.building ? CityBuildKit.markers(city.state, city.slots ? { slots: city.slots } : {}) : null;
    if (s.markers) s.scene.add(s.markers);
    s.cityDrawn = true;
  }

  // Where a view puts the plot on a stage of this aspect (width / height): its bounds are projected into the camera's own
  // space, so the fit holds for any stage shape. half: half the visible height; cx, cy: the plot's middle in that space; low:
  // where on the stage it sits; back: the land's back edge in that space (the sky's horizon).
  function fitFor(view, aspect) {
    const eye = new THREE.Vector3(...view.at);
    const toView = new THREE.Matrix4().lookAt(eye, new THREE.Vector3(...TARGET), new THREE.Vector3(0, 1, 0)).setPosition(eye).invert();
    const [width, depth] = CityTerrain.size;
    const at = (x, y, z) => new THREE.Vector3(x * width / 2, y, z * depth / 2).applyMatrix4(toView);
    const corners = [-1, 1].flatMap(x => [-1, 1].flatMap(z => [0, PLOT_TOP].map(y => at(x, y, z))));
    const xs = corners.map(c => c.x), ys = corners.map(c => c.y);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const half = Math.max((x1 - x0) / (2 * aspect * view.fillW), (y1 - y0) / (2 * view.fillH));
    const back = Math.max(...[-1, 1].flatMap(x => [-1, 1].map(z => at(x, GROUND_Y, z).y)));
    return { half, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, low: view.low, back };
  }

  // Write the frame, the zoom and the slide offset into the camera. A zoom scales the picture about the plot's middle (anchorZoom
  // then moves that to the pointer) and the offset is clamped, so the view never leaves the zoom-1 frame; the sky's horizon follows the land.
  function applyFrame() {
    if (!s.frame) return; // before the first fit
    const { half, cx, cy, low, back } = s.frame, zoom = s.camera.zoom;
    s.offset = clampOffset(s.offset, s.frame, zoom);
    const { x, y } = s.offset, middle = cy + (0.5 - low) * 2 * half / zoom + y;
    Object.assign(s.camera, { left: cx + x - half * s.aspect, right: cx + x + half * s.aspect, top: middle + half, bottom: middle - half });
    s.camera.updateProjectionMatrix();
    s.zoomAt = zoom;
    CityStars.setHorizon(low + (back - cy - y) * zoom / (2 * half));
  }

  function fit() {
    const w = s.canvas.clientWidth, h = s.canvas.clientHeight;
    if (!w || !h) return;
    if (s.px.w !== w || s.px.h !== h) { // setSize clears the canvas, so an unchanged box is left alone
      s.renderer.setSize(w, h, false);
      s.px = { w, h };
    }
    s.aspect = w / h;
    s.frames = { city: fitFor(VIEWS.city, s.aspect), stars: fitFor(VIEWS.stars, s.aspect) };
    if (s.tween) s.tween.to = s.mode; else s.frame = s.frames[s.mode ?? "city"];
    applyFrame();
    wake();
  }

  const mix = (a, b, e) => a + (b - a) * e;
  const easeOut = p => 1 - (1 - p) ** 3;

  // One step of the camera's move between views (about TWEEN_MS, ease-out).
  function stepTween(now) {
    const { start, from, to } = s.tween, p = Math.min((now - start) / TWEEN_MS, 1), e = easeOut(p), view = VIEWS[to];
    if (p === 1) return setView(to);
    s.camera.position.set(...from.at.map((v, i) => mix(v, view.at[i], e)));
    s.camera.zoom = mix(from.zoom, Math.min(Math.max(from.zoom, view.zoom[0]), view.zoom[1]), e);
    const goal = s.frames[to];
    s.frame = Object.fromEntries(Object.entries(goal).map(([key, v]) => [key, mix(from.frame[key], v, e)]));
    s.offset = { x: mix(from.offset.x, 0, e), y: mix(from.offset.y, 0, e) };
    applyFrame();
  }

  // Ask for one frame (never two at once). Moving mode keeps asking from frame(); still mode only when told.
  function wake() {
    if (s.queued) return;
    s.queued = true;
    requestAnimationFrame(frame);
  }

  function tagFor(item) {
    let tag = s.tags.get(item.id);
    if (!tag) {
      tag = document.createElement("a");
      tag.className = "city-tag";
      tag.draggable = false; // a drag on a tag moves the city, not the link (see passThroughTags)
      s.tags.set(item.id, tag);
    }
    tag.style.setProperty("--c", item.c);
    tag.textContent = item.name;
    const level = document.createElement("span"); // phones drop it (css), the rows beside the city say it
    level.className = "lv";
    level.textContent = ` · Lv ${item.level}`;
    tag.append(level);
    tag.setAttribute("aria-label", item.label);
    tag.dataset.branch = item.id; // city-home.js sends a tap to that branch's card in the log
    if (item.href) tag.href = item.href; else tag.removeAttribute("href");
    return tag;
  }

  // Each tag sits over its building; tags that would cover one another are nudged up (lowest on screen first) until they clear.
  // anchors: [{ x, y (px, the tag's bottom middle), w, h }]. Returns the same list with the y's moved.
  const TAG_GAP = 3, TAG_TRIES = 12;
  function spreadTags(anchors, width) {
    const rect = ({ x, y, w, h }) => ({ left: x - w / 2, right: x + w / 2, top: y - h, bottom: y });
    const hits = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom + TAG_GAP && b.top < a.bottom + TAG_GAP;
    return [...anchors].sort((a, b) => b.y - a.y).reduce((placed, anchor) => {
      const x = Math.min(Math.max(anchor.x, anchor.w / 2 + 4), width - anchor.w / 2 - 4);
      let next = { ...anchor, x };
      for (let i = 0; i < TAG_TRIES && placed.some(p => hits(rect(next), rect(p))); i++) next = { ...next, y: next.y - (anchor.h + TAG_GAP) / 2 };
      return [...placed, next];
    }, []);
  }

  // A tag's size is measured once (it forces a layout) and kept; mount, resize and the fonts loading clear it. 0 is never kept.
  function tagSize(id, tag) {
    const known = s.sizes.get(id);
    if (known) return known;
    const size = { w: tag.offsetWidth, h: tag.offsetHeight };
    if (size.w && size.h) s.sizes.set(id, size);
    return size;
  }

  // Only the camera, the stage size or the buildings can move a tag; a frame where none did leaves them (and the layout) alone.
  const tagKey = () => [...s.camera.position.toArray(), s.camera.left, s.camera.right, s.camera.top, s.camera.bottom, s.camera.zoom, s.px.w, s.px.h];
  const spot = new THREE.Vector3();
  function placeTags() {
    const key = tagKey();
    if (!s.px.w || (!s.tagsDirty && key.every((v, i) => v === s.tagKey[i]))) return;
    s.tagKey = key;
    const w = s.px.w, h = s.px.h;
    const anchors = [...s.districts.values()].filter(({ item }) => item && s.tags.get(item.id)).map(({ group, item }) => {
      const tag = s.tags.get(item.id);
      spot.copy(group.position).setY(group.userData.top + 0.4).project(s.camera);
      return { id: item.id, x: ((spot.x + 1) / 2) * w, y: ((1 - spot.y) / 2) * h, ...tagSize(item.id, tag) };
    });
    s.tagsDirty = anchors.some(a => !a.w); // a tag with no size yet (not laid out) is measured again next frame
    spreadTags(anchors, w).forEach(({ id, x, y }) => {
      const tag = s.tags.get(id);
      tag.classList.add("is-placed"); // labels stay hidden until they have a position
      tag.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
    });
  }

  // The view is moving: a drag, a wheel or touch in the last ACTIVE_MS, the orbit still settling, a tween or a level-up build.
  // Those draw on every animation frame; the idle ambient loop (and the breathing build markers) stays at FRAME_MS.
  const moving = time => s.dragging || time - s.activeAt < ACTIVE_MS || s.settling || s.tween || builds.length > 0;

  function frame(time) {
    s.queued = false;
    if (!s.still || builds.length || s.markers || s.tween) wake(); // markers breathe, so build mode keeps drawing
    if (document.hidden || !s.visible || (!s.still && !moving(time) && time - s.last < FRAME_MS - FRAME_SLACK)) return;
    draw(time);
  }

  // One frame, now. mount() calls it too, so a redraw of Home never shows the canvas blank until the next throttled frame.
  function draw(time) {
    s.last = time;
    const t = time / 1000;
    if (s.tween) stepTween(time);
    CityBuildKit.tick(s.scene, t); // water, boats, flags and lamps (CityUtils.tick), plus the train, the funicular and markers
    const building = builds.length > 0;
    stepBuilds(time / 1000);
    if (building || s.still) dirtyShadows(); // a rising district's clipping changes every step (and the frame it ends on); a still frame is rare
    CityStars.tick(t, s.renderer.getPixelRatio());
    s.districts.forEach(({ group }) => {
      const factor = group.userData.base / GLOW_NEUTRAL;
      group.userData.glow.forEach(o => {
        // lamps flicker on their own (tick has just set them); the rest start from their own strength
        const strength = o.userData.anim === "flicker" ? o.material.emissiveIntensity : o.userData.e0;
        o.material.emissiveIntensity = strength * factor;
      });
    });
    s.settling = s.controls.update(); // true while the orbit or zoom is still changing (damping)
    if (s.camera.zoom !== s.zoomAt) { anchorZoom(); applyFrame(); } // a wheel or pinch: the spot under the pointer stays put
    s.renderer.render(s.scene, s.camera);
    placeTags();
  }

  // items: [{ id, name, href, level, tier, lit, c, label }]; grown: [{ id, from }] districts to rebuild; still: no controls, frames on demand.
  // city: the builder's state and build-mode flags (see drawCity). Safe to call again with fresh numbers.
  function mount(host, items, grown = [], still = false, city = null) {
    if (!s) create(host);
    s.still = still;
    s.controls.enabled = !still;
    items.forEach(item => addDistrict(item, grown));
    if (city) drawCity(city);
    const sky = city?.scene === "citystars";
    applyMode(sky && !city.building ? "stars" : "city", sky, sky && !city.building);
    applyTheme(host); // after the buildings: each constellation hangs over its own roof, and its lit stars follow the same share as the windows
    host.classList.toggle("is-building", Boolean(city?.building));
    host.classList.toggle("is-still", still);
    host.replaceChildren(s.canvas, ...items.map(tagFor));
    s.sizes.clear(); // tagFor rewrote the text
    s.tagsDirty = true;
    dirtyShadows(); // new or changed buildings, projects, theme
    fit();
    if (s.px.w && s.visible && !document.hidden) draw(performance.now());
    wake(); // fit() skips this when the box has no size yet; the data may have changed too
  }

  return { mount, cssColor }; // sky.js (the Big sky) reads the page's colours the same way
})();
