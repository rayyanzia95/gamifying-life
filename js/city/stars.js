// The sky of the City + stars scene (js/city/scene.js drives it): a screen-space gradient behind everything, a dim
// starfield that drifts very slowly, and one constellation per branch floating over its building (shapes from
// stars-data.js). Lit stars are bright in the branch colour with a soft glow, unlit ones are dim; a line shines when both
// its stars do. Everything is three.js Points and Lines in the one shared scene and renderer. The constellations sit in
// 3D over the buildings; the gradient and the far starfield are drawn straight to the screen so they never move with the camera.

const CityStars = (() => {
  const LIFT = 8;          // the constellations float this far above the tallest roof in town, staggered a little per branch
  const STAGGER = 3;
  const TURN = Math.PI / 6;  // the default camera is turned this far from straight on (scene.js VIEW_STARS); figures face it
  const SEED = 7;
  const FAR_STARS = 360;
  const TAP_PX = 38;         // a tap this close to a star counts as a tap on its constellation
  const GLOW_PX = 36, DOT_PX = 10, FAR_PX = 3.2;
  const SKY = {
    dark: { top: 0x03050f, mid: 0x0a1330, glow: 0x24386a, below: 0x050814, far: 0.8, unlit: [0.62, 0.72, 0.92], line: 0.32 },
    light: { top: 0x6e9fe0, mid: 0xaecbef, glow: 0xf8dcc0, below: 0xe9d9c6, far: 0.0, unlit: [0.26, 0.34, 0.5], line: 0.5 },
  };
  const LIGHT_TINT = 0.78; // a lit star's colour on the light sky, so it reads against the pale blue
  const HORIZON = 0.36; // where the sky meets the ground, as a fraction of the stage height from the bottom

  let st = null;

  const rgb = hex => new THREE.Color(hex);
  const rand = (() => { let a = 12345; return () => { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return a / 4294967296; }; })();

  const GRADIENT = {
    vertexShader: "varying float vY; void main() { vY = position.y * 0.5 + 0.5; gl_Position = vec4(position.xy, 1.0, 1.0); }",
    fragmentShader: `uniform vec3 uTop, uMid, uGlow, uBelow; uniform float uHorizon; varying float vY;
      void main() {
        float up = clamp((vY - uHorizon) / (1.0 - uHorizon), 0.0, 1.0);
        vec3 sky = mix(uGlow, uMid, smoothstep(0.0, 0.35, up));
        sky = mix(sky, uTop, smoothstep(0.25, 1.0, up));
        gl_FragColor = vec4(mix(uBelow, sky, smoothstep(uHorizon - 0.08, uHorizon, vY)), 1.0);
      }`,
  };

  const DOT = `float d = length(gl_PointCoord - 0.5) * 2.0;
    float core = 1.0 - smoothstep(0.16, 0.3, d);
    float halo = pow(max(1.0 - d, 0.0), 2.4);`;

  function makeSky() {
    const mesh = new THREE.Mesh(new THREE.PlaneBufferGeometry(2, 2), new THREE.ShaderMaterial({
      ...GRADIENT, depthTest: false, depthWrite: false,
      uniforms: { uTop: { value: rgb(0) }, uMid: { value: rgb(0) }, uGlow: { value: rgb(0) }, uBelow: { value: rgb(0) }, uHorizon: { value: HORIZON } },
    }));
    mesh.renderOrder = -100;
    mesh.frustumCulled = false;
    return mesh;
  }

  // The far starfield: positions are screen coordinates (-1..1), so it stays put when the city is orbited and drifts sideways.
  // The city keeps it to the sky above the horizon; the Big sky (js/city/sky.js) fills the whole screen: low/high is the
  // band of heights, skew bunches the stars towards `low` (above 1), fade is where they dim out.
  function makeFarStars({ count = FAR_STARS, low = -0.15, high = 1.0, skew = 0.8, fade = [-0.15, 0.2] } = {}) {
    const pos = [], size = [], phase = [];
    for (let i = 0; i < count; i++) {
      pos.push(rand() * 2 - 1, low + Math.pow(rand(), skew) * (high - low), 0);
      size.push(0.5 + rand() * 0.9);
      phase.push(rand() * 6.28);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("aSize", new THREE.Float32BufferAttribute(size, 1));
    geo.setAttribute("aPhase", new THREE.Float32BufferAttribute(phase, 1));
    const points = new THREE.Points(geo, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uTime: { value: 0 }, uPx: { value: 1 }, uAlpha: { value: 0.8 }, uTint: { value: rgb(0xffffff) } },
      vertexShader: `uniform float uTime, uPx, uAlpha; attribute float aSize, aPhase; varying float vA;
        void main() {
          float x = mod(position.x + 1.0 + uTime * 0.004, 2.0) - 1.0;
          gl_Position = vec4(x, position.y, 0.999, 1.0);
          gl_PointSize = aSize * ${FAR_PX.toFixed(1)} * uPx;
          vA = uAlpha * (0.45 + 0.55 * sin(uTime * (0.6 + aPhase * 0.25) + aPhase * 7.0)) * smoothstep(${fade[0].toFixed(2)}, ${fade[1].toFixed(2)}, position.y);
        }`,
      fragmentShader: `uniform vec3 uTint; varying float vA;
        void main() { ${DOT} gl_FragColor = vec4(uTint, (core + halo * 0.5) * vA); }`,
    }));
    points.frustumCulled = false;
    return points;
  }

  const starMaterial = () => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPx: { value: 1 }, uWhite: { value: 0.75 }, uHalo: { value: 0.7 }, uInner: { value: 0 }, uUnlit: { value: 0.75 }, uScale: { value: 1 } },
    vertexShader: `uniform float uTime, uPx, uScale; attribute float aSize, aPhase, aLit; attribute vec3 color; varying vec3 vC; varying float vLit, vTw;
      void main() {
        vC = color; vLit = aLit;
        vTw = 0.82 + 0.18 * sin(uTime * (1.1 + aPhase * 0.3) + aPhase * 9.0);
        gl_PointSize = aSize * uPx * mix(1.0, uScale, aLit) * mix(1.0, vTw, aLit);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `uniform float uWhite, uHalo, uInner, uUnlit; varying vec3 vC; varying float vLit, vTw;
      void main() {
        ${DOT}
        float inner = 1.0 - smoothstep(0.06, 0.15, d); // a small white heart, for the light sky
        vec3 c = mix(vC, vec3(1.0), max(core * uWhite, inner * uInner) * vLit);
        float quiet = (1.0 - smoothstep(0.26, 0.46, d)) * uUnlit; // an unlit star: a plain dot, visible but calm
        float a = vLit > 0.5 ? clamp(core + halo * uHalo, 0.0, 1.0) * vTw : quiet;
        gl_FragColor = vec4(c, a);
      }`,
  });

  const lineMaterial = () => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: "attribute float aAlpha; attribute vec3 color; varying vec3 vC; varying float vA; void main() { vC = color; vA = aAlpha; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "varying vec3 vC; varying float vA; void main() { gl_FragColor = vec4(vC, vA); }",
  });

  function create(scene) {
    st = { sky: makeSky(), far: makeFarStars(), stars: new THREE.Points(new THREE.BufferGeometry(), starMaterial()),
      lines: new THREE.LineSegments(new THREE.BufferGeometry(), lineMaterial()), figures: [], dark: true, shown: false };
    st.stars.frustumCulled = false;
    st.lines.frustumCulled = false;
    st.stars.renderOrder = 2;
    st.lines.renderOrder = 1;
    scene.add(st.sky, st.far, st.lines, st.stars);
    show(false);
  }

  // sky: the gradient and the far starfield; figures: the constellations (hidden in build mode, where the slots need the room).
  function show(sky, figures = sky) {
    st.shown = figures;
    [st.sky, st.far].forEach(o => { o.visible = sky; });
    [st.stars, st.lines].forEach(o => { o.visible = figures; });
  }

  // Where the sky meets the land, as a share of the stage height from the bottom (scene.js moves it with the camera).
  const setHorizon = share => { st.sky.material.uniforms.uHorizon.value = share; };

  // Dark or light sky. Glow is additive on the dark sky, plain on the light one, where an additive glow would wash out.
  function setTheme(dark) {
    st.dark = dark;
    const sky = SKY[dark ? "dark" : "light"], u = st.sky.material.uniforms;
    u.uTop.value.set(sky.top); u.uMid.value.set(sky.mid); u.uGlow.value.set(sky.glow); u.uBelow.value.set(sky.below);
    st.far.material.uniforms.uAlpha.value = sky.far;
    starLook(st.stars.material, dark);
    st.lines.material.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending;
  }

  // How lit stars read: on the dark sky a white core inside a bright additive glow; on the light sky (where additive
  // light washes out) a normal-blended coloured glow round a small white heart. Shared with the Big sky (sky.js).
  function starLook(material, dark) {
    const u = material.uniforms;
    material.blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending;
    material.needsUpdate = true;
    u.uWhite.value = dark ? 0.75 : 0;
    u.uInner.value = dark ? 0 : 1;
    u.uHalo.value = dark ? 0.7 : 1.1;
    u.uScale.value = dark ? 1 : 1.35; // a lit star is larger on the light sky, where a glow carries less
    u.uUnlit.value = dark ? 0.7 : 0.8;
  }

  // World position of a figure's star: the local pattern turned to face the default camera, over the building.
  const worldStar = (base, { x, y, z }) => [
    base.x + x * Math.cos(TURN) + z * Math.sin(TURN), base.y + y, base.z - x * Math.sin(TURN) + z * Math.cos(TURN),
  ];

  // Write figures into a stars Points and a lines LineSegments. entries: [{ item, shape, world, colour, glow?, dot? }] where
  // shape is a cityConstellation, world its stars' [x, y, z] positions, colour a THREE.Color and glow/dot the point sizes in px.
  function fillFigures(stars, lines, entries, dark) {
    const unlit = SKY[dark ? "dark" : "light"];
    const pos = [], col = [], size = [], phase = [], lit = [], linePos = [], lineCol = [], lineAlpha = [];
    entries.forEach(({ item, shape, world, colour, glow = GLOW_PX, dot = DOT_PX }) => {
      shape.stars.forEach((star, i) => {
        pos.push(...world[i]);
        const c = star.lit ? colour : new THREE.Color(...unlit.unlit);
        col.push(c.r, c.g, c.b);
        size.push(star.lit ? glow : dot);
        phase.push((i * 2.4 + (cityHash(item.id) % 7)) % 6.28);
        lit.push(star.lit ? 1 : 0);
      });
      shape.lines.forEach(line => {
        const on = cityLineLit(shape, line), c = on ? colour : new THREE.Color(...unlit.unlit);
        line.forEach(i => { linePos.push(...world[i]); lineCol.push(c.r, c.g, c.b); lineAlpha.push(on ? 0.85 : unlit.line); });
      });
    });
    const fill = (geo, attrs) => {
      geo.dispose();
      const next = new THREE.BufferGeometry();
      Object.entries(attrs).forEach(([name, [data, n]]) => next.setAttribute(name, new THREE.Float32BufferAttribute(data, n)));
      return next;
    };
    stars.geometry = fill(stars.geometry, { position: [pos, 3], color: [col, 3], aSize: [size, 1], aPhase: [phase, 1], aLit: [lit, 1] });
    lines.geometry = fill(lines.geometry, { position: [linePos, 3], color: [lineCol, 3], aAlpha: [lineAlpha, 1] });
  }

  // Rebuild every constellation from the buildings now on the map (cheap: a few dozen stars). districts: the
  // scene's id -> { group, item } map; colourOf(item) gives the branch colour as a hex number.
  function sync(districts, colourOf) {
    const roof = Math.max(...[...districts.values()].filter(d => d.item).map(d => d.group.userData.top));
    const across = ({ group }) => group.position.x * Math.cos(TURN) - group.position.z * Math.sin(TURN); // left to right on screen
    const order = [...districts.values()].filter(d => d.item).sort((a, b) => across(a) - across(b));
    const entries = order.map(({ group, item }, slot) => {
      const shape = cityConstellation(item, SEED);
      const base = { x: group.position.x, y: roof + LIFT + (slot % 3) * STAGGER, z: group.position.z };
      const colour = rgb(colourOf(item)).multiplyScalar(st.dark ? 1 : LIGHT_TINT); // deeper on the light sky
      return { item, shape, colour, world: shape.stars.map(star => worldStar(base, star)) };
    });
    fillFigures(st.stars, st.lines, entries, st.dark);
    st.figures = entries.map(({ item, world }) => ({ id: item.id, world }));
  }

  function tick(t, pixelRatio) {
    [st.far, st.stars].forEach(o => { o.material.uniforms.uTime.value = t; o.material.uniforms.uPx.value = pixelRatio; });
  }

  // The figure whose star is nearest to a click (client pixels inside the canvas box), within TAP_PX, or null.
  // figures: [{ id, world: [[x, y, z]] }].
  const corner = new THREE.Vector3();
  function nearest(figures, camera, box, clientX, clientY) {
    let best = null, bestDist = TAP_PX;
    figures.forEach(({ id, world }) => world.forEach(([x, y, z]) => {
      corner.set(x, y, z).project(camera);
      const d = Math.hypot(box.left + ((corner.x + 1) / 2) * box.width - clientX, box.top + ((1 - corner.y) / 2) * box.height - clientY);
      if (d < bestDist) { best = id; bestDist = d; }
    }));
    return best;
  }

  const pick = (camera, box, clientX, clientY) => (st?.shown ? nearest(st.figures, camera, box, clientX, clientY) : null);

  return { create, show, setHorizon, setTheme, sync, tick, pick, horizon: HORIZON,
    makeSky, makeFarStars, starMaterial, lineMaterial, fillFigures, nearest, starLook, palette: SKY, lightTint: LIGHT_TINT }; // the pieces js/city/sky.js reuses
})();
