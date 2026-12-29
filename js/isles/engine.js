// The seven islands in 3D, one per branch, for the new looks. Grown from js/study-world/scene.js: five skies that follow the
// prayers, city buildings as landmarks, and framing that leaves room for the controls. Draws only while on screen; a phone rests.
// IslandWorld.create(stage, options) returns { screen, setLayout, show, setSky, flyTo, overview, setInset, resize, wake, flash, add, glow }.
// Fetched with three.js by js/isles/app.js. Needs study-world/plan.js + shapes.js and js/isles/land.js.

const IslandWorld = (() => {
  const { linear, at, ROCK, MATERIAL, Paint, TERRAIN, LANDMARK, beamMaterial } = StudyShapes;

  const BASE = -0.34;               // the bottom of a tile's own body; the island's underside starts here
  const RISE_S = 0.9, GROW_S = 1.3; // a new tile coming up; a landmark's new stage
  const PHONE_REST_MS = 20 * 1000;
  // Where islands sit: [x, height, z], in a ring around Deen. A phone gets more room between the rows, for the names.
  const WIDE = { deen: [0, 1.6, 0], academics: [-16.5, 0.2, 3], health: [16, -0.4, 3.5], personal: [-10.5, 3.8, -14], money: [10.5, 3.4, -13.5], people: [-8.5, -3.6, 17], chores: [9, -3.8, 17] };
  const TALL = { deen: [0, 1.4, 0], academics: [-14.6, -0.4, 1.5], health: [14.6, 0.2, 1.5], personal: [-8.2, 2.6, -17.5], money: [8, 2.2, -17.5], people: [-7.6, -2.4, 19], chores: [7.6, -2.8, 19] };

  // A tall free space gets two staggered columns, so each island is bigger.
  const TOWER = { personal: [-7.2, 3.4, -25], money: [7.4, 3, -20], deen: [-4.4, 1.4, -6.5], health: [8.2, 0.2, 2.5], academics: [-7.4, -0.6, 12], people: [7.4, -2.6, 20.5], chores: [-6.2, -3.4, 28] };
  // A low, very wide one gets two staggered rows.
  const ROWS = { personal: [-17.5, 3, -10], deen: [0, 2, -9], money: [17.5, 2.8, -10], academics: [-26.5, -0.6, 8], people: [-9, -2.6, 11], chores: [8.5, -2.8, 11], health: [26, -0.8, 8] };
  const LAYOUTS = { wide: WIDE, tall: TALL, tower: TOWER, rows: ROWS };

  // One sky per prayer. We look down on the islands, so top is the horizon and low is the depth under them. Also how bright the clouds are, and where the light comes from.
  const SKIES = {
    fajr: { top: "#64648f", low: "#2f3d6e", cloud: "#d9a3a6", light: "#f0c3a4", day: 0.1, hemi: ["#b9c4f2", "#8d7fa6", 0.72], sun: ["#ffc9ae", 1.35], from: [30, 13, 20], rim: ["#8fa4ff", 0.9], mist: ["#e9bfc0", 0.2], exposure: 1.02, glow: 0.8 },
    dhuhr: { top: "#a9d3ec", low: "#4f93cb", cloud: "#fbfdfe", light: "#e3f1f8", day: 1, hemi: ["#e6f2ff", "#c0a89a", 0.68], sun: ["#fff4e0", 1.5], from: [8, 38, 16], rim: ["#ffd0b0", 0.5], mist: ["#ffffff", 0.18], exposure: 0.98, glow: 0.15 },
    asr: { top: "#f0cd94", low: "#6ba3c0", cloud: "#fbe6bf", light: "#f3c888", day: 0.95, hemi: ["#e4eef2", "#c4a184", 0.7], sun: ["#ffdca6", 1.8], from: [-32, 19, 14], rim: ["#ffc48c", 0.7], mist: ["#fff0d6", 0.13], exposure: 0.98, glow: 0.25 },
    maghrib: { top: "#a54d4f", low: "#4b3a6b", cloud: "#e8926a", light: "#f6b878", day: 0.3, hemi: ["#d8b2d2", "#8a5a72", 0.72], sun: ["#ff9f6a", 2], from: [-36, 9, 6], rim: ["#a98cff", 0.9], mist: ["#f0a184", 0.2], exposure: 1.02, glow: 0.75 },
    isha: { top: "#20345a", low: "#0c152c", cloud: "#33486c", light: "#4c7190", day: 0, hemi: ["#a9bde8", "#54608c", 0.66], sun: ["#dfe8ff", 1.05], from: [16, 30, -8], rim: ["#7f9cff", 1], mist: ["#7f9ad0", 0.12], exposure: 1.06, glow: 1 },
  };

  const NOISE = `
    float hash(vec3 p) { p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    float noise(vec3 x) {
      vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
                 mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
    }`;
  const PLAIN_VERTEX = "varying vec2 across; void main() { across = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";

  const easeOut = t => 1 - (1 - t) ** 4;
  const easeBoth = t => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

  // A steady stream of random numbers from one seed, so a tile's trees stand in the same places every time.
  function stream(seed) {
    let state = Math.imul(seed, 2654435761) >>> 0;
    return () => {
      state = (state + 0x6D2B79F5) | 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const hexSteps = (q, r) => Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));

  function softDot() {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const g = canvas.getContext("2d"), fade = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    fade.addColorStop(0, "#fff");
    fade.addColorStop(0.25, "rgb(255 255 255 / 0.5)");
    fade.addColorStop(1, "rgb(255 255 255 / 0)");
    g.fillStyle = fade;
    g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(canvas);
  }

  function create(stage, { over, phone, calm, onLost, onPick, onMoved, onFrame }) {
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true"); // the text under it and the course steppers say the same
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false; // refreshed when something moves, not every frame
    canvas.addEventListener("webglcontextlost", event => { event.preventDefault(); running = false; onLost(); });

    const labels = document.createElement("div");
    labels.className = "sw-labels";
    stage.replaceChildren(canvas, labels);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(27, 1, 1, 420);
    const hand = IslesCamera.create({
      camera, stage, over, calm, size: () => size, wake: () => wake(),
      places: () => [...islands.values()].map(island => island.group.position),
      under: (x, y) => hitAt(x, y)?.point,
      homeAway: () => { const { position, target } = home(); return position.distanceTo(target); },
      onMove: () => { trip = null; atHome = false; byHand = true; onMoved(); },
      onTap(x, y, event) {
        if (event.target.closest(".sw-label")) return; // its own click does it
        const name = document.elementsFromPoint(event.clientX, event.clientY).map(el => el.closest(".sw-label")).find(Boolean);
        const id = !name && hitAt(x, y)?.object.userData.tile.island.plan.id;
        if (name) name.click(); else if (id && id !== focus) onPick(id);
      },
    });

    const water = { value: 0 }; // seconds, shared by every moving surface
    const moves = [];           // running animations: { start, seconds, step(0..1) }
    const islands = new Map();  // id -> Island
    const dot = softDot();
    let sky = SKIES.asr, inset = { top: 0, right: 0, bottom: 0, left: 0 }, rect = [0, 0], focus = null, now = 0, running = false, onScreen = false, covered = false, awakeUntil = 0, trip = null, atHome = true, byHand = false, before = 0, frames = 0, size = { w: 1, h: 1 };
    let stones = null, tall = false, layout = "wide";

    // ---- Light and sky ----

    const hemi = new THREE.HemisphereLight(), sun = new THREE.DirectionalLight(), rim = new THREE.DirectionalLight();
    rim.position.set(18, 6, -30);
    sun.castShadow = true;
    sun.shadow.mapSize.setScalar(phone ? 1024 : 2048);
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.04;
    Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 130 });
    scene.add(hemi, sun, rim);

    // The clouds are slow to work out, so they are painted once into a cube around the world, then just looked at.
    const skyMaterial = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false,
      uniforms: { top: { value: new THREE.Color() }, low: { value: new THREE.Color() }, cloud: { value: new THREE.Color() }, light: { value: new THREE.Color() }, day: { value: 0 } },
      vertexShader: "varying vec3 way; void main() { way = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `varying vec3 way; uniform vec3 top, low, cloud, light; uniform float day; ${NOISE}
        float layers(vec3 p) { float size = 0.5, sum = 0.0; for (int i = 0; i < 5; i++) { sum += size * noise(p); p = p * 2.03 + 7.1; size *= 0.5; } return sum; }
        void main() {
          vec3 v = normalize(way);
          vec3 color = mix(low, top, smoothstep(0.12, 0.46, v.y * 0.5 + 0.5));
          vec3 q = v * vec3(2.2, 3.4, 2.2);
          float drift = layers(q + layers(q * 1.6 + 3.0) * 1.7);
          color = mix(color, cloud, smoothstep(0.4, 0.7, drift) * mix(0.85, 0.75, day));
          color = mix(color, light, smoothstep(0.52, 0.85, layers(q * 1.3 + drift * 2.0 + 9.0)) * mix(0.7, 0.8, day));
          gl_FragColor = vec4(color, 1.0);
        }`,
    });
    const skyScene = new THREE.Scene();
    skyScene.add(new THREE.Mesh(new THREE.SphereGeometry(200, 40, 24), skyMaterial));
    const skyCube = new THREE.WebGLCubeRenderTarget(phone ? 512 : 1024, { encoding: THREE.sRGBEncoding });
    const skyCamera = new THREE.CubeCamera(1, 400, skyCube);
    scene.background = skyCube.texture;

    const stars = new THREE.Group();
    for (const [count, pixels, opacity, seed] of [[700, 2.2, 0.75, 1], [110, 5.5, 0.95, 2]]) {
      const random = stream(seed), points = [];
      for (let i = 0; i < count; i++) {
        const y = random() * 2 - 1, angle = random() * Math.PI * 2, flat = Math.sqrt(1 - y * y);
        points.push(Math.cos(angle) * flat * 180, y * 180, Math.sin(angle) * flat * 180);
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
      stars.add(new THREE.Points(geometry, new THREE.PointsMaterial({ map: dot, size: pixels * renderer.getPixelRatio(), sizeAttenuation: false, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending })));
    }
    scene.add(stars);

    const mist = Array.from({ length: 16 }, (_, i) => {
      const random = stream(i + 40), puff = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, transparent: true, depthWrite: false }));
      puff.position.set((random() - 0.5) * 62, -10 - random() * 7, (random() - 0.5) * 66);
      puff.scale.set(20 + random() * 16, 6 + random() * 4, 1);
      puff.userData.x = puff.position.x;
      scene.add(puff);
      return puff;
    });

    function glow(color, width, opacity) {
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color, transparent: true, opacity: opacity * sky.glow, depthWrite: false, blending: THREE.AdditiveBlending }));
      sprite.userData.glow = opacity;
      sprite.scale.setScalar(width);
      return sprite;
    }

    const blend = (a, b, t) => (typeof a === "number" ? a + (b - a) * t : Array.isArray(a) ? a.map((v, i) => blend(v, b[i], t)) : "#" + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString());

    function paintSky(next) {
      sky = next;
      for (const name of ["top", "low", "cloud", "light"]) skyMaterial.uniforms[name].value.set(sky[name]);
      skyMaterial.uniforms.day.value = sky.day;
      skyCamera.update(renderer, skyScene);
      hemi.color.copy(linear(sky.hemi[0]));
      hemi.groundColor.copy(linear(sky.hemi[1]));
      hemi.intensity = sky.hemi[2];
      sun.color.copy(linear(sky.sun[0]));
      sun.intensity = sky.sun[1];
      sun.position.set(...sky.from);
      rim.color.copy(linear(sky.rim[0]));
      rim.intensity = sky.rim[1];
      mist.forEach(puff => { puff.material.color.set(sky.mist[0]); puff.material.opacity = sky.mist[1]; });
      stars.visible = sky.day < 0.2;
      renderer.toneMappingExposure = sky.exposure;
      beaconMaterial.uniforms.strength.value = sky.day > 0.5 ? 1.5 : 1;
      islands.forEach(island => island.group.traverse(part => { if (part.userData.glow) part.material.opacity = part.userData.glow * sky.glow; }));
      renderer.shadowMap.needsUpdate = true;
    }

    // The light walks from one prayer to the next.
    let skyTurn = 0;
    function setSky(name, animate) {
      const from = sky, to = SKIES[name], turn = ++skyTurn; // only the newest change paints
      stage.dataset.sky = to.day > 0.5 ? "day" : "night";
      if (!animate || calm) paintSky(to);
      else move(1.1, t => turn === skyTurn && paintSky(t === 1 ? to : Object.fromEntries(Object.keys(to).map(key => [key, blend(from[key], to[key], easeBoth(t))]))));
      wake();
    }

    // ---- Water ----

    const waterMaterial = ([deep, foam]) => new THREE.ShaderMaterial({
      transparent: true, side: THREE.DoubleSide, depthWrite: false,
      uniforms: { time: water, deep: { value: new THREE.Color(deep) }, foam: { value: new THREE.Color(foam) } },
      vertexShader: "attribute float drop; varying vec2 across; varying float fallen; void main() { across = uv; fallen = drop; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform float time; uniform vec3 deep, foam; varying vec2 across; varying float fallen; ${NOISE}
        void main() {
          float falling = step(0.01, fallen), edge = abs(across.x - 0.5) * 2.0;
          float streak = noise(vec3(across.x * mix(5.0, 11.0, falling), across.y * mix(1.9, 0.55, falling) - time * mix(0.9, 1.5, falling), 2.0));
          float white = smoothstep(0.52, 0.72, streak) * mix(0.5, 0.95, fallen) + smoothstep(0.72, 0.98, edge) * 0.75;
          float shown = (1.0 - smoothstep(0.35, 1.0, fallen)) * mix(1.0, 0.88, falling) * (1.0 - smoothstep(0.9, 1.0, edge) * fallen);
          gl_FragColor = vec4(mix(deep, foam, clamp(white + fallen * 0.25, 0.0, 1.0)), shown);
        }`,
    });

    // A strip along the points. drop(i) goes from 0 (river) to 1 (the bottom of a waterfall, where it fades out).
    function ribbon(points, width, drop, material, startLength = 0) {
      const positions = [], uvs = [], drops = [], faces = [];
      let length = startLength;
      points.forEach((point, i) => {
        const before = points[Math.max(0, i - 1)], after = points[Math.min(points.length - 1, i + 1)];
        const dx = after.x - before.x, dz = after.z - before.z, n = Math.hypot(dx, dz) || 1;
        if (i > 0) length += point.distanceTo(points[i - 1]);
        for (const side of [-1, 1]) {
          positions.push(point.x - dz / n * side * width / 2, point.y, point.z + dx / n * side * width / 2);
          uvs.push(side / 2 + 0.5, length);
          drops.push(drop(i));
        }
        if (i > 0) { const j = i * 2; faces.push(j - 2, j - 1, j, j - 1, j + 1, j); }
      });
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
      geometry.setAttribute("drop", new THREE.Float32BufferAttribute(drops, 1));
      geometry.setIndex(faces);
      return new THREE.Mesh(geometry, material);
    }

    const beaconMaterial = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { time: water, strength: { value: 1 } },
      vertexShader: PLAIN_VERTEX,
      fragmentShader: "uniform float time, strength; varying vec2 across; void main() { gl_FragColor = vec4(1.0, 0.84, 0.56, pow(1.0 - across.y, 1.6) * (0.26 + 0.05 * sin(time * 1.8)) * strength); }",
    });

    const drop = part => part.traverse(o => o.geometry?.dispose()); // free its memory on the graphics card

    // ---- One island ----

    class Island {
      constructor(plan) {
        this.plan = plan;
        this.look = TERRAIN[plan.terrain];
        this.river = riverLine(plan.seed);
        this.water = waterMaterial(this.look.water);
        this.tiles = [];
        this.shown = 0;
        this.stage = -1;
        this.height = 1.5;
        this.place = LAYOUTS[layout][plan.id];
        this.group = new THREE.Group();
        this.group.position.set(...this.place);
        this.beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 26, 20, 1, true).translate(0, 13, 0), beaconMaterial);
        this.beacon.visible = false;
        this.group.add(this.beacon);
        scene.add(this.group);
        this.label = document.createElement("button");
        this.label.type = "button";
        this.label.className = "sw-label";
        this.label.addEventListener("click", () => onPick(plan.id));
        labels.append(this.label);
      }

      onRiver(q, r) { return this.river.get(q) === r; }

      groundAt(q, r) {
        if (hexSteps(q, r) < 2) return 0.5; // the square the building stands on
        if (this.onRiver(q, r)) return 0.02;
        if (HEX_SIDES.some(([a, b]) => this.onRiver(q + a, r + b))) return 0.16;
        const hill = Math.max(0, 1 - Math.hypot(hexX(q), hexZ(q, r)) / 6.5);
        return 0.16 + Math.round(hexNoise(q, r, this.plan.seed + 9) * 2.4 * (0.45 + hill)) * 0.27; // steps, like terraces
      }

      // Tile i, made the first time it is needed. Tile 0 holds the landmark, so it stays bare.
      tile(i) {
        if (this.tiles[i]) return this.tiles[i];
        const [q, r] = this.order[i], y = this.groundAt(q, r), solid = new Paint(), lit = new Paint();
        const random = stream(q * 71 + r * 131 + this.plan.seed * 977 + 50000), hex = Math.PI / 6;
        const square = hexSteps(q, r) < 2;
        const ground = square && this.look.square ? linear(this.look.square) : linear(this.look.top[Math.floor(random() * 3)]).lerp(linear(this.look.top[0]), random() * 0.5);
        solid.post(ground, 0, y - 0.06, 0, 0.955, 1, 0.06, 6, hex);
        solid.post(this.look.edge, 0, y - 0.2, 0, 1, 0.985, 0.14, 6, hex);
        solid.post("#cfc7e8", 0, BASE, 0, 0.985, 0.985, y - 0.2 - BASE, 6, hex);
        const group = new THREE.Group();
        if (this.onRiver(q, r)) group.add(this.riverPiece(q, r, y, solid, random));
        else if (!square) this.look.decor(solid, lit, y, random, random());
        const body = solid.mesh(MATERIAL.solid);
        body.userData.tile = { island: this, i };
        group.add(body);
        if (!lit.empty) group.add(lit.mesh(MATERIAL.lit, false));
        group.position.set(hexX(q), 0, hexZ(q, r));
        group.visible = false;
        this.group.add(group);
        this.tiles[i] = { group, body, y };
        return this.tiles[i];
      }

      riverPiece(q, r, y, solid, random) {
        const middleOfSide = (dq, dr) => at(hexX(dq) / 2, y + 0.03, hexZ(dq, dr) / 2);
        const from = middleOfSide(-1, this.river.get(q - 1) - r), to = middleOfSide(1, this.river.get(q + 1) - r);
        const points = Array.from({ length: 11 }, (_, i) => { const t = i / 10; return at((1 - t) ** 2 * from.x + t * t * to.x, y + 0.03, (1 - t) ** 2 * from.z + t * t * to.z); });
        for (let i = 0; i < 3; i++) {
          const near = points[2 + i * 3];
          solid.put(ROCK, "#cfc8e2", [near.x, y + 0.03, near.z + (random() < 0.5 ? -0.62 : 0.62)], [0.1 + random() * 0.07, 0.08, 0.1], [0, random() * 3, 0]);
        }
        return ribbon(points, 0.98, () => 0, this.water, q * 1.73 + 40);
      }

      // Tile 0 is the land the course starts on, so an island with no blocks yet is still there.
      show(blocks, animate) {
        const count = blocks;
        if (count === this.shown) return false;
        if (!this.order || this.order.length < count) this.order = tileOrder(this.plan.seed, Math.max(count, this.plan.tiles + 12));
        for (let i = 0; i < Math.max(count, this.shown); i++) {
          const { group } = this.tile(i), on = i < count, rising = on && !group.visible && animate && !calm;
          group.position.y = 0;
          group.scale.setScalar(1);
          group.visible = on;
          if (!rising) continue;
          group.position.y = -3.4;
          move(RISE_S, t => { group.position.y = (easeOut(t) - 1) * 3.4; group.scale.setScalar(0.5 + easeOut(t) * 0.5); });
        }
        this.shown = count;
        this.group.scale.setScalar(Math.min(1, Math.sqrt(STUDY_WORLD.roomyTiles / count)));
        this.north = Math.max(...this.order.slice(0, count).map(([q, r]) => -hexZ(q, r)));
        this.drawUnderside();
        this.drawLandmark(this.plan.tier, animate);
        return true;
      }

      // The rock under the island: deepest in the middle, one surface shared by neighbouring tiles, with vines and falls.
      drawUnderside() {
        if (this.under) { this.group.remove(this.under); drop(this.under); }
        this.under = new THREE.Group();
        this.group.add(this.under);
        const tiles = new Map(this.order.slice(0, this.shown).map(([q, r]) => [hexKey(q, r), [q, r]]));
        const inland = stepsFromCoast(tiles), seed = this.plan.seed, rock = new Paint(), lit = new Paint();
        const depth = (q, r) => 1.5 + inland.get(hexKey(q, r)) * 1.55 + hexNoise(q, r, seed + 3) * 1.7;
        const cornerDepth = (q, r, side) => { // the average of the (up to three) tiles that meet there
          const meeting = [[0, 0], HEX_SIDES[side], HEX_SIDES[(side + 5) % 6]].map(([a, b]) => [q + a, r + b]).filter(tile => tiles.has(hexKey(...tile)));
          return meeting.reduce((sum, tile) => sum + depth(...tile), 0) / 3 * (meeting.length < 3 ? 0.95 : 1);
        };
        const pale = linear("#f1edff"), deep = linear("#8f7fd0"), shade = d => pale.clone().lerp(deep, Math.min(1, Math.max(0, (d - 0.6) / 6.5)));
        for (const [q, r] of tiles.values()) {
          const x = hexX(q), z = hexZ(q, r), random = stream(q * 37 + r * 91 + seed * 13 + 90000), bottom = depth(q, r) * 1.12;
          const corners = [0, 1, 2, 3, 4, 5].map(side => ({ x: x + Math.cos(side * Math.PI / 3) * 0.985, z: z + Math.sin(side * Math.PI / 3) * 0.985, depth: cornerDepth(q, r, side) }));
          for (let side = 0; side < 6; side++) {
            const a = corners[side], b = corners[(side + 1) % 6], [dq, dr] = HEX_SIDES[side];
            rock.triangle([x, -bottom, z], [a.x, -a.depth, a.z], [b.x, -b.depth, b.z], shade(bottom), shade(a.depth), shade(b.depth));
            if (tiles.has(hexKey(q + dq, r + dr))) continue;
            const out = { x: (a.x + b.x) / 2 - x, z: (a.z + b.z) / 2 - z };
            cliff(rock, a, b, out, shade);
            const falls = this.onRiver(q, r) && Math.abs(dq) === 1 && this.river.get(q + dq) === r + dr;
            if (falls) this.under.add(...this.waterfall(x, z, out));
            else if (random() < 0.4) hangVine(this.look.vineGlows ? lit : rock, this.look, x + out.x * 1.05 + (random() - 0.5) * 0.4, z + out.z * 1.05 + (random() - 0.5) * 0.4, random);
          }
          if (inland.get(hexKey(q, r)) > 0 && random() < 0.5) rock.put(new THREE.ConeGeometry(0.36, 1.5 + random() * 1.4, 6), shade(4.6), [x, -bottom - 0.35, z], 1, [Math.PI, random() * 3, 0]);
          if (random() < 0.16) rock.put(ROCK, shade(2.8), [x + (random() - 0.5) * 3, -bottom - 1.6 - random() * 2.2, z + (random() - 0.5) * 3], [0.12 + random() * 0.2, 0.16 + random() * 0.22, 0.14], [random(), random() * 3, 0]);
        }
        this.under.add(rock.mesh(MATERIAL.under));
        if (!lit.empty) this.under.add(lit.mesh(MATERIAL.lit, false));
      }

      waterfall(x, z, out) {
        const n = Math.hypot(out.x, out.z), way = { x: out.x / n, z: out.z / n };
        const points = [[-0.02, 0], [0.12, -0.03], [0.24, -0.16], [0.33, -0.5], [0.4, -1.3], [0.44, -2.6], [0.47, -4.4], [0.5, -6.4]]
          .map(([forward, down]) => at(x + out.x + way.x * forward, 0.05 + down, z + out.z + way.z * forward));
        const spray = glow(this.look.water[1], 2.6, 0.3);
        spray.position.set(points[6].x, -4.6, points[6].z);
        return [ribbon(points, 0.98, i => i / 7, this.water), spray];
      }

      drawLandmark(stageNumber, animate) {
        if (stageNumber === this.stage) return;
        this.stage = stageNumber;
        if (this.landmark) { this.group.remove(this.landmark); drop(this.landmark); this.landmark = null; }
        this.height = 1.4;
        if (stageNumber === 0) return;
        const group = this.landmark = new THREE.Group(), solid = new Paint(), lit = new Paint();
        this.height = 0.6 + LANDMARK[this.plan.terrain](solid, lit, group, stageNumber);
        group.add(solid.mesh(MATERIAL.solid));
        if (!lit.empty) group.add(lit.mesh(MATERIAL.lit, false));
        const halo = glow(this.look.glow, 4.2, 0.15);
        halo.position.y = this.height * 0.65;
        group.add(halo);
        group.position.y = 0.5;
        this.group.add(group);
        if (animate && !calm) move(GROW_S, t => { const e = easeOut(t); group.scale.set(0.6 + e * 0.4, 0.05 + e * 0.95, 0.6 + e * 0.4); });
      }

      setLabel() {
        const name = document.createElement("b"), level = document.createElement("span");
        name.textContent = this.plan.name;
        level.textContent = `Level ${this.plan.level}`;
        this.label.replaceChildren(name, level);
      }

      remove() {
        scene.remove(this.group);
        drop(this.group);
        this.water.dispose();
        this.label.remove();
      }
    }

    // How many tiles in from the coast each tile is: 0 at the edge.
    function stepsFromCoast(tiles) {
      const steps = new Map();
      let ring = [...tiles.values()].filter(([q, r]) => HEX_SIDES.some(([a, b]) => !tiles.has(hexKey(q + a, r + b))));
      for (let step = 0; ring.length > 0; step++) {
        ring.forEach(([q, r]) => steps.set(hexKey(q, r), step));
        const next = new Map();
        for (const [q, r] of ring) for (const [a, b] of HEX_SIDES) {
          const key = hexKey(q + a, r + b);
          if (tiles.has(key) && !steps.has(key)) next.set(key, tiles.get(key));
        }
        ring = [...next.values()];
      }
      return steps;
    }

    // The outside wall under one side of a tile, bulging a little halfway down.
    function cliff(rock, a, b, out, shade) {
      const row = down => [a, b].map(corner => {
        const bulge = Math.sin(down * Math.PI) * 0.1;
        return [corner.x + out.x * bulge, BASE + (-corner.depth - BASE) * down, corner.z + out.z * bulge];
      });
      for (let i = 0; i < 3; i++) {
        const [p, q] = row(i / 3), [s, t] = row((i + 1) / 3), tone = point => shade(-point[1]);
        rock.triangle(p, q, s, tone(p), tone(q), tone(s));
        rock.triangle(q, t, s, tone(q), tone(t), tone(s));
      }
    }

    function hangVine(paint, look, x, z, random) {
      const links = 3 + Math.floor(random() * 6), phase = random() * 6;
      for (let i = 0; i < links; i++) {
        paint.box(i % 3 ? look.vine : look.edge, x + Math.sin(i * 1.3 + phase) * 0.04, -0.63 - i * 0.26, z, 0.025, 0.27, 0.025);
        if (i % 2) paint.ball(look.vine, x + (random() - 0.5) * 0.14, -0.45 - i * 0.26, z + (random() - 0.5) * 0.1, 0.06 + random() * 0.035);
      }
    }

    // ---- Between the islands: stepping stones, birds and a balloon ----

    // Each island joins the nearest one already joined, so there is a way to every one.
    function pairs(list) {
      const joined = list.slice(0, 1), links = [];
      const gap = (a, b) => Math.hypot(...a.place.map((v, i) => v - b.place[i]));
      while (joined.length < list.length) {
        const options = joined.flatMap(a => list.filter(b => !joined.includes(b)).map(b => [a, b]));
        const best = options.reduce((x, y) => (gap(...y) < gap(...x) ? y : x));
        links.push(best);
        joined.push(best[1]);
      }
      return links;
    }

    function drawStones() {
      if (stones) { scene.remove(stones); drop(stones); }
      const solid = new Paint(), lit = new Paint();
      pairs([...islands.values()].filter(island => island.shown >= 6)).forEach(([a, b], k) => {
        const shore = island => island.order.slice(0, island.shown).filter(([q, r]) => !island.onRiver(q, r))
          .map(([q, r]) => at(hexX(q), 0, hexZ(q, r)).multiplyScalar(island.group.scale.x).add(at(...island.place)));
        let from, to, gap = Infinity;
        const there = shore(b);
        for (const p of shore(a)) for (const q of there) { const d = Math.hypot(p.x - q.x, p.z - q.z); if (d < gap) { gap = d; from = p; to = q; } }
        const count = Math.max(3, Math.round(from.distanceTo(to) / 0.82));
        for (let i = 1; i < count; i++) {
          const t = i / count, p = from.clone().lerp(to, t), width = 0.3 + hexNoise(i, k, 5) * 0.12;
          if (Math.min(Math.hypot(p.x - from.x, p.z - from.z), Math.hypot(p.x - to.x, p.z - to.z)) < 1.05) continue; // not on the land itself
          p.y -= Math.sin(t * Math.PI) * 0.7;
          solid.post("#e8e2fa", p.x, p.y - 0.08, p.z, width, width * 0.9, 0.12, 6, i);
          solid.put(new THREE.ConeGeometry(width * 0.85, 0.55, 6), "#8d80c2", [p.x, p.y - 0.28, p.z], 1, [Math.PI, i, 0]);
          if (i % 2 === 0) continue;
          solid.post("#6d62a0", p.x + width * 0.6, p.y - 0.05, p.z, 0.02, 0.02, 0.3, 4);
          lit.ball("#ffe0a0", p.x + width * 0.6, p.y + 0.29, p.z, 0.06);
        }
      });
      stones = new THREE.Group();
      if (!solid.empty) stones.add(solid.mesh(MATERIAL.solid));
      if (!lit.empty) stones.add(lit.mesh(MATERIAL.lit, false));
      scene.add(stones);
    }

    const balloon = (() => {
      const solid = new Paint(), lit = new Paint();
      for (let i = 0; i < 10; i++) solid.put(new THREE.SphereGeometry(0.72, 2, 9, i * Math.PI / 5, Math.PI / 5), i % 2 ? "#fff3df" : "#e8735c", [0, 1.3, 0], [1, 1.12, 1]);
      solid.box("#8f6040", 0, 0, 0, 0.3, 0.22, 0.3);
      for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) solid.box("#6b4a3a", x * 0.13, 0.2, z * 0.13, 0.015, 0.5, 0.015);
      lit.cone("#ffd27a", 0, 0.32, 0, 0.05, 0.16, 5);
      const group = new THREE.Group();
      group.add(solid.mesh(MATERIAL.solid), lit.mesh(MATERIAL.lit, false));
      scene.add(group);
      return group;
    })();

    const birds = Array.from({ length: 5 }, (_, i) => {
      const bird = new THREE.Group(), color = new THREE.MeshBasicMaterial({ color: 0xf4efff, side: THREE.DoubleSide });
      for (const side of [-1, 1]) {
        const wing = new THREE.BufferGeometry();
        wing.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0.09, 0, 0, -0.07, side * 0.34, 0, -0.05], 3));
        const mesh = new THREE.Mesh(wing, color);
        mesh.userData.side = side;
        bird.add(mesh);
      }
      bird.userData.lag = i * 0.17 + (i % 2) * 0.05;
      bird.userData.out = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.55;
      scene.add(bird);
      return bird;
    });

    function moveLife(t) {
      balloon.position.set(Math.sin(t * 0.045 + 1) * 11 - 3, 6.4 + Math.sin(t * 0.32) * 0.35, Math.cos(t * 0.06 + 1) * 7 + 1);
      balloon.rotation.y = t * 0.08;
      for (const bird of birds) {
        const { lag, out } = bird.userData, angle = t * 0.16 - lag * 0.4, radius = 13 + out;
        bird.position.set(Math.cos(angle) * radius, 5.2 + Math.sin(t * 0.4 + lag * 3) * 0.6 + Math.abs(out) * 0.2, Math.sin(angle) * radius * 0.75 - 1);
        bird.rotation.y = -angle;
        const glide = Math.max(0, Math.sin(t * 0.5 + lag * 2)); // flap, then glide
        for (const wing of bird.children) wing.rotation.z = wing.userData.side * (0.12 + Math.sin(t * 9 + lag * 8) * 0.55 * glide);
      }
    }

    // ---- What to show ----

    // plans: [{ id, name, level, tier, terrain, seed, tiles }]
    function show(plans, animate) {
      let changed = false;
      for (const plan of plans) {
        const island = islands.get(plan.id) ?? new Island(plan);
        islands.set(plan.id, island);
        island.plan = plan;
        changed = island.show(plan.tiles, animate) || changed;
        island.setLabel();
      }
      if (changed) drawStones();
      renderer.shadowMap.needsUpdate = true;
      if (atHome && !trip) placeAtHome();
      wake();
    }

    // A soft column of light over an island that just grew.
    function flash(id) {
      const { beacon } = islands.get(id);
      if (calm) return;
      beacon.visible = true;
      move(1.7, t => { const w = Math.sin(Math.min(1, t * 1.15) * Math.PI) * 2.6; beacon.scale.set(w || 0.001, 1, w || 0.001); beacon.visible = t < 0.86; });
    }

    // ---- Camera ----

    // The camera place that fits these islands into the part of the stage the panel leaves free.
    const probe = new THREE.PerspectiveCamera(27, 1, 1, 420);
    function framing(list, way) {
      const free = { w: size.w - inset.left - inset.right, h: size.h - inset.top - inset.bottom };
      probe.aspect = size.w / size.h;
      probe.updateProjectionMatrix();
      const target = list.reduce((sum, island) => sum.add(at(...island.place)), at(0, 0, 0)).divideScalar(list.length), up = at(0, 0, 0), right = at(0, 0, 0), slope = Math.tan(probe.fov * Math.PI / 360);
      const points = list.flatMap(island => {
        const size = island.group.scale.x, land = island.order.slice(0, island.shown).map(([q, r]) => at(hexX(q), 0, hexZ(q, r)));
        const most = pick => Math.max(...land.map(pick)) + 1, [e, w, s] = [most(p => p.x), most(p => -p.x), most(p => p.z)];
        return [[-w, 0, 0], [e, 0, 0], [0, -2, s], [0, island.height + 1.1, -island.north * 0.4]].map(([a, b, c]) => at(...island.place).add(at(a, b, c).multiplyScalar(size)));
      });
      let distance = 70;
      for (let i = 0; i < 16; i++) {
        probe.position.copy(way).normalize().multiplyScalar(distance).add(target);
        probe.lookAt(target);
        probe.updateMatrixWorld();
        const seen = points.map(p => p.clone().project(probe)), xs = seen.map(p => p.x), ys = seen.map(p => p.y);
        const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
        right.setFromMatrixColumn(probe.matrixWorld, 0);
        up.setFromMatrixColumn(probe.matrixWorld, 1);
        target.addScaledVector(right, (x0 + x1) / 2 * distance * slope * probe.aspect).addScaledVector(up, (y0 + y1) / 2 * distance * slope);
        distance *= Math.max((x1 - x0) / (2 * free.w / size.w), (y1 - y0) / (2 * free.h / size.h));
      }
      return { target, position: way.clone().normalize().multiplyScalar(distance).add(target), rect: [size.w / 2 - (inset.left + free.w / 2), size.h / 2 - (inset.top + free.h / 2)] };
    }

    const home = () => framing([...islands.values()], tall ? at(0.05, 0.68, 0.76) : at(0.08, 0.54, 0.85));
    const close = id => framing([islands.get(id)], tall ? at(0.16, 0.62, 0.78) : at(0.22, 0.5, 0.82));

    function setRect([x, y]) {
      rect = [x, y];
      camera.aspect = size.w / size.h;
      camera.setViewOffset(size.w, size.h, x, y, size.w, size.h);
      camera.updateProjectionMatrix();
    }

    function place(to) {
      hand.target.copy(to.target);
      camera.position.copy(to.position);
      setRect(to.rect);
    }

    function placeAtHome() {
      if (islands.size > 0) place(home());
    }

    // The panel changed size: free is what it covers on each side, in pixels.
    function setInset(next) {
      inset = next;
    }

    function travel(to) {
      wake(3000);
      hand.stop();
      byHand = false;
      if (calm) return place(to);
      trip = { start: now, fromTarget: hand.target.clone(), fromPosition: camera.position.clone(), fromRect: rect, ...to };
      return undefined;
    }

    function flyTo(id) {
      if (!islands.has(id)) return;
      atHome = false;
      focus = id;
      travel(close(id));
    }

    function overview() {
      atHome = true;
      focus = null;
      travel(home());
    }

    // Which layout to use: "wide", "tall", "tower" or "rows".
    function setLayout(name) {
      if (name === layout) return;
      layout = name;
      for (const island of islands.values()) { island.place = LAYOUTS[layout][island.plan.id]; island.group.position.set(...island.place); }
      if (islands.size > 0) drawStones();
      renderer.shadowMap.needsUpdate = true;
    }

    // Where a point on an island is on the screen, in pixels.
    function screen(id, [x, y, z]) {
      const { group } = islands.get(id);
      return toScreen(at(x, y, z).multiplyScalar(group.scale.x).add(group.position));
    }

    function resize() {
      const w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h) return;
      size = { w, h };
      renderer.setSize(w, h, false);
      tall = h > w;
      setRect(rect);
      trip = null;
      if (atHome) placeAtHome(); else if (focus && !byHand) place(close(focus));
      wake();
    }

    // ---- Tapping an island goes there; js/isles/camera.js does the rest ----

    canvas.style.touchAction = labels.style.touchAction = "none";
    const ray = new THREE.Raycaster(), pointer = new THREE.Vector2();
    function hitAt(x, y) {
      ray.setFromCamera(pointer.set(x / size.w * 2 - 1, 1 - y / size.h * 2), camera);
      return ray.intersectObjects([...islands.values()].flatMap(island => island.tiles.slice(0, island.shown).map(tile => tile.body)))[0];
    }
    canvas.addEventListener("pointermove", event => {
      if (event.pointerType !== "mouse") return;
      const box = canvas.getBoundingClientRect();
      canvas.style.cursor = event.buttons ? "grabbing" : hitAt(event.clientX - box.left, event.clientY - box.top) ? "pointer" : "grab";
    });

    // ---- Drawing ----

    function move(seconds, step) {
      step(0);
      moves.push({ start: now, seconds, step });
    }

    function wake(ms = calm ? 800 : phone ? PHONE_REST_MS : Infinity) {
      awakeUntil = Math.max(awakeUntil === Infinity ? 0 : awakeUntil, performance.now() + ms);
      if (running || !onScreen || covered) return;
      running = true;
      requestAnimationFrame(frame);
    }

    function frame(ms) {
      if (!running) return;
      now = ms / 1000;
      const t = calm ? 0 : now;
      water.value = t % 1000;
      for (let i = moves.length - 1; i >= 0; i--) {
        const done = Math.min(1, Math.max(0, (now - moves[i].start) / moves[i].seconds));
        moves[i].step(done);
        if (done === 1) moves.splice(i, 1);
      }
      for (const island of islands.values()) {
        island.group.position.y = island.place[1] + (calm ? 0 : Math.sin(t * 0.5 + island.plan.seed) * 0.1);
        island.landmark?.traverse(part => {
          if (part.userData.spinY) part.rotation.y = t * part.userData.spinY;
          if (part.userData.spinZ) part.rotation.z = t * part.userData.spinZ;
        });
      }
      mist.forEach((puff, i) => { puff.position.x = puff.userData.x + Math.sin(t * 0.05 + i) * 4; });
      moveLife(t);
      if (trip) {
        const done = Math.min(1, (now - trip.start) / 1.5), e = easeBoth(done);
        hand.target.lerpVectors(trip.fromTarget, trip.target, e);
        camera.position.lerpVectors(trip.fromPosition, trip.position, e);
        setRect(trip.rect.map((v, i) => trip.fromRect[i] + (v - trip.fromRect[i]) * e));
        if (done === 1) trip = null;
      }
      const settling = hand.step(Math.min(0.05, Math.max(0, now - before)));
      before = now;
      stars.position.copy(camera.position);
      if (moves.length > 0 || ++frames % 4 === 0) renderer.shadowMap.needsUpdate = true;
      renderer.render(scene, camera);
      placeLabels();
      onFrame?.();
      running = onScreen && !covered && !document.hidden && (moves.length > 0 || Boolean(trip) || settling || performance.now() < awakeUntil);
      if (running) requestAnimationFrame(frame);
    }

    const spot = at(0, 0, 0);
    const toScreen = point => { point.project(camera); return [(point.x + 1) / 2 * size.w, (1 - point.y) / 2 * size.h]; };

    function placeLabels() {
      for (const island of islands.values()) {
        spot.set(0, island.height + 1.1, -island.north * 0.4).multiplyScalar(island.group.scale.x).add(island.group.position);
        const [x, y] = toScreen(spot);
        island.label.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
      }
    }

    new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; if (onScreen) wake(); }).observe(stage);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) wake(); });
    new ResizeObserver(resize).observe(stage);
    resize();
    paintSky(sky);
    const add = (id, thing) => { islands.get(id).group.add(thing); renderer.shadowMap.needsUpdate = true; };
    const cover = yes => { if (covered !== yes) { covered = yes; if (!yes) wake(); } }; // under a page that hides it, nothing needs drawing
    return { cover, screen, setLayout, show, setSky, flyTo, overview, setInset, resize, wake, flash, add, glow };
  }

  return { create };
})();
