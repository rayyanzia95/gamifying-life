// Academics in the Lanterns look: a desk where the next exam is the closest pile of books, and the term's own island, a tile for every
// block studied. See scenes.js for how a picture is made; js/isles/places.js works out the piles and the tiles.
const StudyScene = (() => {
  const { f1, noise, layer, stage, room, VIEW, lantern, fall } = SceneKit;

  // ---- The desk ----

  const COVER = [["#dcebfa", "#a9c4e2"], ["#8db6e0", "#5c88b8"], ["#f3efe6", "#c9bfa8"], ["#6f9fd2", "#456f9f"], ["#c4d3e6", "#8ea4c0"]];
  // Where each pile stands: middle, foot, size, nearness. The outline above it is how many books its exam needs.
  const SPOTS = [[88, 342, 1.08, 1.05], [222, 296, 0.82, 0.72], [322, 252, 0.62, 0.5]];
  function pile({ id, done: n, of, exam }, just, [x, base, s, p]) {
    const h = 15.5 * s, dx = 20 * s, dy = 11 * s, books = Array.from({ length: n }, (_, i) => { const w = (76 + i * 37 % 20) * s, x1 = x - w / 2 + (i * 53 % 9 - 4) * s, y = base - (i + 1) * h, [c, d] = COVER[(i * 3) % 5];
      return `<g ${fall(just === id && i === n - 1)}><path d="M${f1(x1)} ${f1(y)}l${f1(dx)}-${f1(dy)}h${f1(w)}l-${f1(dx)} ${f1(dy)}z" fill="${c}"/><path d="M${f1(x1)} ${f1(y)}l${f1(dx)}-${f1(dy)}h${f1(w)}l-${f1(dx)} ${f1(dy)}z" fill="#04060f" opacity="${i === n - 1 ? 0 : .35}"/><path d="M${f1(x1 + w)} ${f1(y)}l${f1(dx)}-${f1(dy)}v${f1(h)}l-${f1(dx)} ${f1(dy)}z" fill="#d8ceb8"/><path d="M${f1(x1 + w)} ${f1(y + h * .35)}l${f1(dx)}-${f1(dy)}M${f1(x1 + w)} ${f1(y + h * .65)}l${f1(dx)}-${f1(dy)}" stroke="#9c9179" stroke-width="${f1(s)}"/><path d="M${f1(x1)} ${f1(y)}h${f1(w)}v${f1(h)}h-${f1(w)}z" fill="${d}"/><path d="M${f1(x1)} ${f1(y)}h${f1(w)}v${f1(h * .3)}h-${f1(w)}z" fill="${c}" opacity=".75"/><path d="M${f1(x1 + 9 * s)} ${f1(y)}v${f1(h)}M${f1(x1 + w - 9 * s)} ${f1(y)}v${f1(h)}" stroke="#14202b" stroke-opacity=".4" stroke-width="${f1(2 * s)}"/></g>`; }).join("");
    const w = 86 * s, y = base - of * h, x1 = x - w / 2, face = `M${f1(x1)} ${f1(y)}l${f1(dx)}-${f1(dy)}h${f1(w)}l-${f1(dx)} ${f1(dy)}z`;
    const goal = !exam ? "" : `<path d="${face}" fill="${n >= of ? "rgb(255 217 138 / .55)" : "none"}" stroke="var(--gold)" stroke-width="1.6" stroke-dasharray="4 4"/>${n >= of ? "" : `<path d="M${f1(x1)} ${f1(y)}V${f1(base)}M${f1(x1 + w + dx)} ${f1(y - dy)}V${f1(base - dy)}" stroke="var(--gold)" stroke-width="1" stroke-dasharray="1 6" opacity=".6"/>`}`;
    return layer(p, `<g class="tap" data-tap="${id}"><ellipse cx="${f1(x + 14 * s)}" cy="${f1(base)}" rx="${f1(66 * s)}" ry="${f1(10 * s)}" fill="#04060f" opacity=".45"/>${books}${goal}<rect x="${f1(x1 - 6)}" y="${f1(y - 14)}" width="${f1(w + dx + 12)}" height="${f1(of * h + 24)}" fill="transparent"/></g>`);
  }
  const desk = ({ piles }, { just, lit }) => stage(room(VIEW, "#6b4a34") + lantern("academics", lit, 82, 54) + piles.map((p, i) => pile(p, just, SPOTS[i])).reverse().join(""), `A desk with ${piles.length} piles of books. ${piles.map(p => `${p.name}, ${p.done}${p.exam ? ` of ${p.of}` : ""}`).join(". ")}.`);

  // ---- The island ----

  // What a course's land looks like: top and side colours, how high it stands, and what grows on it. x, y is the middle of a tile.
  const KINDS = {
    peaks: { top: "#dcebfa", side: "#7d9dc4", high: 12, grow: (x, y, h) => { const p = 26 + h % 14; return `<path d="M${x - 15} ${y + 5}L${x - 2} ${y - p}L${x + 4} ${y + 9}Z" fill="#fff"/><path d="M${x - 2} ${y - p}L${x + 17} ${y + 4}L${x + 4} ${y + 9}Z" fill="#a9c4e2"/>`; } },
    pines: { top: "#5fbf97", side: "#2a6f60", high: 6, grow: (x, y) => [[-9, 2], [7, -3], [3, 8]].map(([a, b]) => `<path d="M${x + a - 7} ${y + b}l7-21l7 21z" fill="#1f5f4c"/><path d="M${x + a} ${y + b - 21}l7 21h-5z" fill="#04060f" opacity=".25"/>`).join("") },
    "autumn trees": { top: "#e59a55", side: "#8f4a34", high: 4, grow: (x, y) => [[-8, 0], [8, 3]].map(([a, b]) => `<path d="M${x + a - 1.5} ${y + b}v-9a8 9 0 1 1 3 0v9z" fill="#b8432f"/><path d="M${x + a - 4} ${y + b - 20}a5 5 0 0 1 5-3" stroke="#ffc3a0" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/>`).join("") },
    lakes: { top: "#c9bb6a", side: "#73673a", high: 0, grow: (x, y) => `<path d="M${x - 17} ${y - 2}q9-7 17 0t17 0v6q-9 7-17 0t-17 0z" fill="#56a5cf"/><path d="M${x - 10} ${y + 1}h9" stroke="#fff" stroke-opacity=".6" stroke-width="1.6" stroke-linecap="round"/>` },
    gardens: { top: "#a5cf8a", side: "#527f4c", high: 3, grow: (x, y) => [[-11, 3], [0, -4], [10, 4], [-2, 7]].map(([a, b], i) => `<path d="M${x + a} ${y + b}v-7" stroke="#3f6b3c" stroke-width="1.8"/><circle cx="${x + a}" cy="${y + b - 9}" r="3.8" fill="${i % 2 ? "#fff1f5" : "#e58fb0"}"/>`).join("") },
    dunes: { top: "#ecd3a0", side: "#a27d4b", high: 2, grow: (x, y) => `<path d="M${x - 17} ${y + 5}q9-17 18-13 9 3 16 13z" fill="#dcb877"/><path d="M${x + 1} ${y - 8}q9 3 16 13H${x + 4}q3-7-3-13z" fill="#b98f55"/>` },
    heather: { top: "#a994cf", side: "#5e4a8c", high: 5, grow: (x, y) => [[-9, 2], [4, 6], [8, -3]].map(([a, b]) => `<path d="M${x + a - 6} ${y + b}a6 7 0 0 1 12 0z" fill="#7257a8"/>`).join("") },
  };
  const KIND_OF = { phys: "peaks", cmput: "pines", econ: "autumn trees", astro: "lakes", study: "gardens" };
  // Which way from the middle each course's land grows, in the order the courses are listed.
  const TOWARD = [[-1, -9], [8, -2], [-9, 4], [2, 8], [-9, -3], [9, 5], [6, -8], [-4, 10]];
  // A course we have no land for takes the first kind that is still free.
  function landsOf(courses) {
    const taken = courses.map(c => KIND_OF[c.id]).filter(Boolean), free = Object.keys(KINDS).filter(k => !taken.includes(k));
    let next = 0;
    return courses.map(({ id }, i) => { const kind = KIND_OF[id] ?? (free.length ? free[next++ % free.length] : Object.keys(KINDS)[i % 7]); return { ...KINDS[kind], kind, at: TOWARD[i % TOWARD.length] }; });
  }

  const R = 29, SQ = .6, NEAR = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]], cellAt = (q, z) => [280 + R * 1.732 * (q + z / 2), 196 + R * 1.5 * z * SQ];
  const corner = (x, y, i, s = 1) => { const a = Math.PI / 3 * i - Math.PI / 2; return `${f1(x + R * s * Math.cos(a))} ${f1(y + R * s * SQ * Math.sin(a))}`; };
  // Each block takes the free place closest to its course's side, so the land grows outward and a new block never moves an old one.
  function land(log, kinds) {
    const used = new Map(), free = new Set(["0,0"]);
    log.forEach((c, n) => { let best = null, least = 1e9; free.forEach(k => { const [q, z] = k.split(",").map(Number), a = kinds[c].at, x = q + z / 2 - a[0] * .62, y = z - a[1] * .62, d = x * x + y * y * 1.1 + (q * q + z * z + q * z) * .75 + ((q * 7 + z * 13) & 3) * .9; if (d < least) { least = d; best = k; } }); free.delete(best); used.set(best, { c, n }); const [q, z] = best.split(",").map(Number); NEAR.forEach(([i, j]) => { const k = `${q + i},${z + j}`; if (!used.has(k)) free.add(k); }); });
    return [...used].map(([k, v]) => { const [q, z] = k.split(",").map(Number), [x, y] = cellAt(q, z); return { ...v, x, y, h: Math.abs(q * 31 + z * 17) }; }).sort((a, b) => a.y - b.y || a.x - b.x);
  }
  // { words, picture, lands }. shown is how many blocks there were by the day looked at, old how many of those to leave pale.
  function island({ tiles: log, courses, shown, old }, added) {
    const kinds = landsOf(courses);
    const cells = land(log, kinds), last = shown - 1, hours = shown * ACADEMICS.blockMinutes / 60;
    const seen = cells.filter(t => t.n < shown), rocks = seen.map(t => { const d = 34 + (t.h * 7) % 34; return `<path d="M${corner(t.x, t.y + 8, 4)}L${corner(t.x, t.y + 8, 3)}L${corner(t.x, t.y + 8, 2)}L${f1(t.x + 8)} ${f1(t.y + d)}L${f1(t.x - 5)} ${f1(t.y + d + 14)}Z" fill="${t.h % 2 ? "var(--under-a)" : "var(--under-b)"}"/>`; }).join("");
    const tiles = seen.map(t => { const { top: fill, side: dark, high, grow } = kinds[t.c], x = t.x, y = t.y - (high + (t.h % 3) * 3); let on = "";
      if (t.h % 5 < 3) on = grow(x, y, t.h);
      return `<g ${added && t.n === last ? 'class="fall"' : t.n < old ? 'opacity=".3"' : ""}><path d="M${[2, 3, 4].map(i => corner(x, y, i)).join("L")}L${[4, 3, 2].map(i => corner(x, t.y + 9, i)).join("L")}Z" fill="${dark}"/><path d="M${[0, 1, 2, 3, 4, 5].map(i => corner(x, y, i)).join("L")}Z" fill="${fill}" stroke="${dark}" stroke-width=".8"/>${on}</g>`; }).join("");
    if (!cells.length) return { words: say("The first half hour you study raises the first tile. Each course has its own land."), picture: "", lands: "" };
    // The picture is as big as the whole term's land, so it holds still while the land grows, but never so close that the first few tiles look huge.
    const xs = cells.map(t => t.x), ys = cells.map(t => t.y), mid = (Math.min(...xs) + Math.max(...xs)) / 2, w = Math.max(360, Math.max(...xs) - Math.min(...xs) + 90), top = Math.min(...ys) - 66, h = Math.max(230, Math.max(...ys) + 92 - top);
    const box = `viewBox="${f1(mid - w / 2)} ${f1(top)} ${f1(w)} ${f1(h)}" preserveAspectRatio="xMidYMid meet" aria-hidden="true"`;
    const sky = `<g fill="#f3efe6">${Array.from({ length: 40 }, (_, k) => `<circle cx="${f1(mid - w / 2 + noise(k + 5) * w)}" cy="${f1(top + noise(k + 45) * h)}" r="${f1((0.5 + noise(k + 65) * 0.6) * w / 390)}" opacity=".5"/>`).join("")}</g>`;
    const list = courses.map((c, i) => ({ ...c, ...kinds[i] })).filter(c => c.hours).map(c => `<li><svg viewBox="0 0 30 30" aria-hidden="true"><path d="M2 9v8l13 8 13-8V9z" fill="${c.side}"/><path d="M15 1l13 8-13 8L2 9z" fill="${c.top}"/></svg><b>${IslesDraw.esc(c.name)}</b><span>${c.kind}</span><span>${c.hours} h</span></li>`).join("");
    return { words: say(`${hours} hour${hours === 1 ? "" : "s"} so far. Every half hour adds a tile, and each course has its own land.`), lands: `<ul class="lands">${list}</ul>`,
      picture: `<div class="stage study" style="aspect-ratio: ${f1(w)} / ${f1(h)}"><svg class="layer" ${box} style="--p: 0.1">${sky}</svg><svg class="layer" ${box} style="--p: 0.42">${rocks}</svg><svg class="layer" ${box} style="--p: 0.62">${tiles}</svg></div>` };
  }
  const say = words => `<p class="say">${words}</p>`;

  return { desk, island };
})();
