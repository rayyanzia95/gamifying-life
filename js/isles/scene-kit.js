// What every place's picture is built from (js/isles/scenes.js, scene-study.js, scene-house.js): layers, far to near, and the things seen in more than one.
// A picture is a stack of drawings 390 wide. layer(p, ...) says how near one is, 0 far to 1 near: as you look around (js/isles/sky.js) near
// ones slide further. Colours come from the sky of the prayer you are in (--night, --k1 far to --k4 near, in css/places.css).
const SceneKit = (() => {
  const TALL = 360, f1 = v => v.toFixed(1);
  // A steady "random" number from 0 to 1, so a picture is the same every time it is drawn.
  const noise = k => { const v = Math.sin(k * 127.1 + 3.7) * 43758.5; return v - Math.floor(v); };
  // up: how far a layer has slid down, for the climb. tall: the picture's height, when it isn't the usual one.
  const layer = (p, body, { up = 0, css = "", tall = TALL } = {}) => `<svg class="layer ${css}" viewBox="0 0 390 ${tall}" preserveAspectRatio="xMidYMid slice" style="--p: ${p}; --up: ${f1(up)}px" aria-hidden="true">${body}</svg>`;
  const stage = (body, label, { css = "", tall = TALL } = {}) => `<div class="stage ${css}" style="aspect-ratio: 390 / ${tall}">${label ? `<p class="sr">${label}</p>` : ""}${body}</div>`;
  const stars = (n = 66, h = 210, tall) => layer(0.06, `<g fill="#f3efe6">${Array.from({ length: n }, (_, k) => `<circle cx="${f1(-20 + noise(k + 1) * 430)}" cy="${f1(noise(k + 40) * h)}" r="${f1(0.5 + noise(k + 90) ** 3 * 1.3)}" opacity="${(0.25 + noise(k + 60) * 0.5).toFixed(2)}"/>`).join("")}</g>`, { tall });

  // A line of hills, or of sharp mountains, from edge to edge. y: its foot, a: how high it goes, step: how wide each one is.
  const heights = (y, a, seed, step, sharp) => { const at = []; for (let x = -60, i = 0; x <= 450 + step; x += step, i++) at.push([x, y - (sharp && i % 2 ? a : a * 0.25) * (0.45 + noise(seed + i) * 0.75)]); return at; };
  function ridge(y, a, seed, step, sharp) {
    const at = heights(y, a, seed, step, sharp);
    return `M-60 800V${f1(at[0][1])}${at.slice(1).map(([x, v], i) => (sharp ? `L${f1(x)} ${f1(v)}` : `C${f1(at[i][0] + step / 2)} ${f1(at[i][1])} ${f1(x - step / 2)} ${f1(v)} ${f1(x)} ${f1(v)}`)).join("")}V800Z`;
  }
  // Snow on the peaks of a sharp ridge (same numbers as the ridge), and the shaded side of each.
  function caps(y, a, seed, step, tall) {
    const at = heights(y, a, seed, step, true);
    return at.map(([x, v], i) => {
      if (i % 2 === 0 || !at[i + 1]) return "";
      const [lx, ly] = at[i - 1], [rx, ry] = at[i + 1], l = tall / (ly - v), r = tall * 0.8 / (ry - v);
      if (l > 0.8) return "";
      const left = [x + (lx - x) * l, v + tall], right = [x + (rx - x) * r, v + tall * 0.8], p = (px, py) => `${f1(px)} ${f1(py)}`;
      return `<path d="M${p(x, v)}L${p(...left)}l6-7 5 8 ${f1(x - left[0] - 9)}-8z" fill="#f3efe6" opacity=".5"/><path d="M${p(x, v)}L${p(rx, ry)}L${p(x + step * 0.16, Math.max(ly, ry))}z" fill="#04060f" opacity=".16"/><path d="M${p(x, v)}L${p(...right)}l-6-4-4 6z" fill="#f3efe6" opacity=".28"/>`;
    }).join("");
  }
  const pine = (x, y, h) => `<path d="M${x} ${y - h}l${h * 0.16} ${h * 0.34}h-${h * 0.08}l${h * 0.17} ${h * 0.32}h-${h * 0.09}l${h * 0.17} ${h * 0.34}h-${h * 0.66}l${h * 0.17}-${h * 0.34}h-${h * 0.09}l${h * 0.17}-${h * 0.32}h-${h * 0.08}z"/>`;
  const lights = (list, w = 4, h = 5) => `<path d="${list.map(([x, y]) => `M${x} ${y}h${w}v${h}h-${w}z`).join("")}" fill="#ffd98a" opacity=".6"/>`;

  // Indoors: a wall with a window, and a table. glass is what is seen through it. The branch's own lantern hangs there, lit as far as today's.
  function room(glass, wood) {
    const panes = Array.from({ length: 24 }, (_, k) => `<circle cx="${f1(46 + noise(k + 3) * 196)}" cy="${f1(noise(k + 23) * 110)}" r="${f1(0.5 + noise(k + 9) * 0.8)}" opacity=".6"/>`).join("");
    return layer(0.1, `<defs><linearGradient id="pane" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--deepest)"/><stop offset="1" stop-color="var(--k1)"/></linearGradient><clipPath id="hole"><path d="M44 -10h200v170H44z"/></clipPath><linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="color-mix(in oklab, ${wood} 45%, var(--deepest))"/><stop offset="1" stop-color="color-mix(in oklab, ${wood} 82%, var(--deepest))"/></linearGradient></defs><path d="M-60 -10h510v230H-60z" fill="var(--wallpaper)"/><path d="M44 -10h200v170H44z" fill="url(#pane)"/><g clip-path="url(#hole)"><g fill="#f3efe6">${panes}</g>${glass}</g>`)
      + layer(0.2, `<path d="M36 -10h12v170H36zM240 -10h12v170h-12zM139 -10h8v170h-8zM36 74h212v7H36z" fill="var(--k3)"/><path d="M26 158h236l8 12H18z" fill="var(--k3)"/><path d="M26 158h236" stroke="var(--k1)" stroke-width="2"/>`)
      + layer(0.4, `<path d="M-90 206H480V400H-90z" fill="url(#wood)"/><path d="M-90 206H480" stroke="#fff" stroke-opacity=".16" stroke-width="2"/><path d="M150 208L40 400M195 208V400M240 208L350 400M100 208L-90 380M290 208L480 380" stroke="#04060f" stroke-opacity=".16" stroke-width="1.6"/>`);
  }
  const VIEW = '<path d="M20 160V120l30-26 26 20 34-44 40 46 28-20 40 32 40-22v54z" fill="var(--k2)"/><path d="M20 165V140q60-16 110-4t130-6v35z" fill="var(--k3)"/>';
  const lantern = (branch, lit, x, width) => `<div class="layer hanging" style="--p: 0.9; left: ${x}%; width: ${width}px; --lit: ${lit.toFixed(2)}" data-land="${branch}"><i></i>${IslesDraw.paper(branch, lit)}</div>`;

  // Something that has just been added comes down into its place.
  const fall = yes => (yes ? 'class="fall"' : "");
  const sparkle = (x, y, s) => `<path d="M${x} ${y - s}q${s * 0.16} ${s * 0.84} ${s} ${s}q-${s * 0.84} ${s * 0.16}-${s} ${s}q-${s * 0.16}-${s * 0.84}-${s}-${s}q${s * 0.84}-${s * 0.16} ${s}-${s}z" fill="#fff6dc"/>`;

  return { TALL, f1, noise, layer, stage, stars, ridge, caps, pine, lights, room, VIEW, lantern, fall, sparkle };
})();
