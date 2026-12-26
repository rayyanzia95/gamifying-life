// The sky of the Lanterns look, and the depth in every picture. Your levels are constellations, a star for each; each day you logged is a
// small star, the newest closest. Everything has a nearness p, 0 far to 1 close, and looking around (a drag, or the mouse) moves
// near things more. On a branch's place it slides that picture's layers instead (js/isles/scene-kit.js).
// create({ calm }): calm() says whether to keep still. It redraws only while something moves, and settles after a while to save the battery.
const IslesSky = (() => {
  const { noise } = SceneKit;
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)).join();

  // Ten stars to a figure: where they are, and which are joined (e). From level 11 its stars grow, one by one.
  const STARS = 10;
  const ring = (n, extra = []) => [...Array.from({ length: n }, (_, i) => [i, (i + 1) % n]), ...extra], chain = n => Array.from({ length: n - 1 }, (_, i) => [i, i + 1]);
  const FIGURE = {
    deen: { p: [[22, 76], [22, 55], [25, 39], [36, 24], [50, 6], [64, 24], [75, 39], [78, 55], [78, 76], [50, 44]], e: [...chain(9), [4, 9]] },
    health: { p: [[4, 74], [20, 48], [31, 57], [50, 16], [62, 37], [71, 28], [84, 52], [97, 74], [50, 76], [59, 5]], e: [...chain(9), [8, 0], [3, 9]] },
    academics: { p: [[50, 22], [33, 12], [8, 16], [8, 64], [33, 60], [50, 71], [67, 60], [92, 64], [92, 16], [67, 12]], e: ring(10, [[0, 5]]) },
    money: { p: [[34, 6], [35, 20], [20, 33], [20, 65], [32, 77], [68, 77], [80, 65], [80, 33], [65, 20], [66, 6]], e: ring(10) },
    people: { p: [[27, 12], [27, 34], [50, 47], [73, 34], [73, 12], [11, 50], [18, 77], [36, 77], [64, 77], [82, 77]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [1, 5], [1, 6], [1, 7], [3, 8], [3, 9]] },
    chores: { p: [[37, 9], [14, 19], [20, 42], [31, 37], [31, 77], [69, 77], [69, 37], [80, 42], [86, 19], [63, 9]], e: ring(10) },
    personal: { p: [[50, 78], [50, 56], [27, 60], [12, 41], [23, 19], [50, 6], [77, 19], [88, 41], [73, 60], [62, 38]], e: [...chain(9), [8, 1], [1, 9]] },
  };

  const star = (x, y, s) => `M${[[0, -1.7], [0.4, -0.4], [1.7, 0], [0.4, 0.4], [0, 1.7], [-0.4, 0.4], [-1.7, 0], [-0.4, -0.4]].map(([a, b]) => `${(x + a * s).toFixed(1)} ${(y + b * s).toFixed(1)}`).join("L")}Z`;
  // One branch's figure, small and still, for the top of its place.
  function figure(id, { level, into, cost }) {
    const { p, e } = FIGURE[id], round = 2 * Math.PI * 5, next = level % STARS;
    const lines = [...e].sort((a, b) => (Math.max(...a) < level) - (Math.max(...b) < level)).map(([a, b]) => `<line ${Math.max(a, b) < level ? "" : 'class="ghost"'} x1="${p[a][0]}" y1="${p[a][1]}" x2="${p[b][0]}" y2="${p[b][1]}"/>`).join("");
    const stars = p.map(([x, y], i) => (i < level ? `<path class="kept" d="${star(x, y, i < level - STARS ? 4.6 : 3.2)}"/>` : i === next ? "" : `<circle class="yet" cx="${x}" cy="${y}" r="1.3"/>`)).join(""), [x, y] = p[next];
    return `<svg class="figure" data-land="${id}" viewBox="-4 -2 108 86" aria-hidden="true">${lines}${stars}<circle class="next" cx="${x}" cy="${y}" r="5" opacity=".45"/><circle class="toward" cx="${x}" cy="${y}" r="5" stroke-dasharray="${(round * into / cost).toFixed(1)} 99" transform="rotate(-90 ${x} ${y})"/></svg>`;
  }

  function create({ calm }) {
    const V = { look: [0, 0], aim: [0, 0], zoom: 0, zoomTo: 0, at: [0, 0], days: 0, flare: 0, until: 0, id: 0, box: null };
    let grain = null, days = 0, levels = {};
    const halos = {};

    // The far band: thousands of stars too distant to count, with a darker lane through it.
    function band(w, h) {
      const c = document.createElement("canvas"), W = c.width = Math.ceil(w * 1.2), H = c.height = Math.ceil(h * 1.1), g = c.getContext("2d");
      const along = t => [W * (-.05 + 1.1 * t), H * (.86 - .8 * t) + Math.sin(t * 5) * H * .035], wide = Math.min(W * .3, 170);
      for (let i = 0; i < 26; i++) { const [x, y] = along(i / 25), r = wide * (.75 + noise(i + 3) * .6), px = x + (noise(i + 11) - .5) * wide * .5, py = y + (noise(i + 21) - .5) * wide * .5, m = g.createRadialGradient(px, py, 0, px, py, r); m.addColorStop(0, "rgba(243,239,230,.05)"); m.addColorStop(1, "rgba(243,239,230,0)"); g.fillStyle = m; g.fillRect(px - r, py - r, 2 * r, 2 * r); }
      const n = Math.min(4200, Math.round(W * H / 105));
      for (let i = 0; i < n; i++) {
        const spread = (noise(i + .3) + noise(i + .5) + noise(i + .7) - 1.5) / 1.5, [x, y] = along(noise(i + .1)), lane = Math.exp(-(((spread - .06) / .07) ** 2)) * .75, a = (.1 + noise(i + .9) * .3) * (1 - Math.abs(spread)) * (1 - lane);
        g.fillStyle = `rgba(243,239,230,${a.toFixed(3)})`; const s = noise(i + .2) > .93 ? 1.3 : .8; g.fillRect(x + spread * wide * .55, y + spread * wide * 1.25, s, s);
      }
      return c;
    }
    function halo(colour) {
      if (halos[colour]) return halos[colour];
      const c = document.createElement("canvas"), g = c.getContext("2d"), m = (c.width = c.height = 64, g.createRadialGradient(32, 32, 0, 32, 32, 32));
      m.addColorStop(0, `rgba(${rgb(colour)},.55)`); m.addColorStop(.25, `rgba(${rgb(colour)},.17)`); m.addColorStop(1, `rgba(${rgb(colour)},0)`); g.fillStyle = m; g.fillRect(0, 0, 64, 64);
      return halos[colour] = c;
    }

    // Where things sit, read from the page once after each drawing.
    function measure() {
      const root = document.querySelector(".page:has(> .heaven), .place"); if (!root) return V.box = null;
      if (root.matches(".place")) return V.box = { root, place: true, layers: [...root.querySelectorAll(".stage .layer")], w: root.clientWidth, h: root.clientHeight, figs: [] };
      const canvas = root.querySelector(".deep"), content = root.querySelector(".heaven"), o = content.getBoundingClientRect(), w = Math.round(o.width), h = Math.round(o.height), dpr = Math.min(2, devicePixelRatio || 1);
      if (!w || !h) return V.box = null;
      canvas.width = w * dpr; canvas.height = h * dpr;
      if (!grain || grain.w !== w || grain.h !== h) grain = { w, h, c: band(w, h) };
      const figs = [...root.querySelectorAll("[data-fig]")].map(el => { const r = el.getBoundingClientRect(), k = Math.min(r.width / 108, r.height / 86); return { id: el.dataset.fig, k, x: r.left - o.left + r.width / 2 - 50 * k, y: r.top - o.top + r.height / 2 - 41 * k, colour: getComputedStyle(el).getPropertyValue("--top").trim() }; });
      const words = [...root.querySelectorAll("h1, header p, .map b")].map(el => { const r = el.getBoundingClientRect(); return [r.left - o.left - 5, r.top - o.top - 2, r.right - o.left + 5, r.bottom - o.top + 2]; });
      V.box = { root, canvas, g: canvas.getContext("2d"), w, h, dpr, figs, words };
    }

    // A place in the sky, seen from where you're looking. Zoom flies toward V.at.
    function see(x, y, p) { const z = 1 + V.zoom * (.25 + p * 1.7), [cx, cy] = V.at; return [cx + (x - cx) * z + V.look[0] * p, cy + (y - cy) * z + V.look[1] * p + V.box.root.scrollTop * (1 - p) * .12, z]; }
    const point = (g, x, y, s) => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, r = i % 2 ? s * .42 : s * 1.7; g[i ? "lineTo" : "moveTo"](x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); };

    function paint() {
      const B = V.box; if (!B) return;
      if (B.place) { const y = (V.look[1] - Math.min(400, B.root.scrollTop) * .1).toFixed(2); for (const l of B.layers) { l.style.setProperty("--px", V.look[0].toFixed(2)); l.style.setProperty("--py", y); } return; }
      const { g, w, h, dpr } = B; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
      const [bx, by, bz] = see(-w * .1, -h * .05, .1); g.drawImage(grain.c, bx, by, grain.c.width * bz, grain.c.height * bz);

      // Your days: the newest is close, and each one drifts back as more arrive.
      const deep = [w * .66, h * .2];
      for (let k = 0; k < Math.ceil(V.days); k++) {
        const age = V.days - 1 - k, p = .16 + .74 * Math.exp(-Math.max(0, age) / 20), t = noise(k + 1), pull = (1 - p) * .42;
        let x = w * (.03 + t * .94), y = h * (.9 - t * .74) + (noise(k + 40) - .5) * h * .42; x += (deep[0] - x) * pull; y += (deep[1] - y) * pull;
        [x, y] = see(x, y, p);
        if (B.words.some(([a, b, c, d]) => x > a && x < c && y > b && y < d)) continue;
        const r = .55 + 1.75 * p ** 2.2, a = Math.min(1, age + 1) * (.34 + .6 * p), newest = k === days - 1 && V.flare > 0;
        if (p > .5 || newest) { const s = r * (newest ? 7 + V.flare * 16 : 6.5); g.globalAlpha = a * .7; g.drawImage(halo(newest ? "#ffd98a" : "#f3efe6"), x - s, y - s, 2 * s, 2 * s); }
        g.globalAlpha = a; g.fillStyle = newest ? "#ffd98a" : "#f3efe6"; g.beginPath(); g.arc(x, y, newest ? r + V.flare * 1.6 : r, 0, 7); g.fill();
      }
      g.globalAlpha = 1;

      // Your levels: no two stars of a figure are equally far away, so the figure turns a little as you look around.
      B.figs.forEach((f, n) => {
        const { level, into, cost } = levels[f.id], { p: P, e } = FIGURE[f.id], next = level % STARS;
        const at = P.map(([x, y], i) => { const p = i < level ? .5 + .46 * noise(n * 17 + i * 3 + 2) : .3 + .2 * noise(n * 17 + i * 3 + 2), [sx, sy, z] = see(f.x + x * f.k, f.y + y * f.k, p); return { x: sx, y: sy, p, z }; });
        const join = (a, b, on) => { const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, ga = on ? 5 + a.p * 4 : 4, gb = on ? 5 + b.p * 4 : 4; if (l < ga + gb + 2) return; const x1 = a.x + ux * ga, y1 = a.y + uy * ga, x2 = b.x - ux * gb, y2 = b.y - uy * gb;
          if (!on) { g.globalAlpha = .32; g.strokeStyle = "#dbd0b8"; g.lineWidth = .9; g.setLineDash([1.5, 4.5]); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.setLineDash([]); return; }
          const wa = .35 + a.p * .8, wb = .35 + b.p * .8; g.globalAlpha = .62; g.fillStyle = f.colour; g.beginPath(); g.moveTo(x1 - uy * wa, y1 + ux * wa); g.lineTo(x2 - uy * wb, y2 + ux * wb); g.lineTo(x2 + uy * wb, y2 - ux * wb); g.lineTo(x1 + uy * wa, y1 - ux * wa); g.fill(); };
        e.forEach(([a, b]) => join(at[a], at[b], a < level && b < level));
        at.forEach((s, i) => {
          if (i < level) { const size = (1.5 + s.p * 2.9) * Math.min(1.5, s.z) * (i < level - STARS ? 1.4 : 1), r = size * 5.6; g.globalAlpha = .35 + s.p * .6; g.drawImage(halo(f.colour), s.x - r, s.y - r, 2 * r, 2 * r); g.globalAlpha = .72 + s.p * .28; g.fillStyle = f.colour; point(g, s.x, s.y, size); if (s.p > .7) { g.globalAlpha = .9; g.fillStyle = "#fff"; g.beginPath(); g.arc(s.x, s.y, size * .34, 0, 7); g.fill(); } }
          else if (i !== next) { g.globalAlpha = .5; g.fillStyle = "#dbd0b8"; g.beginPath(); g.arc(s.x, s.y, 1.2, 0, 7); g.fill(); }
          if (i === next) { const r = i < level ? 9 : 6; g.lineCap = "round"; g.globalAlpha = 0.4; g.strokeStyle = "#ffd98a"; g.lineWidth = 1.2; g.beginPath(); g.arc(s.x, s.y, r, 0, 7); g.stroke(); g.globalAlpha = 1; g.lineWidth = 2.6; g.beginPath(); g.arc(s.x, s.y, r, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * into / cost); g.stroke(); g.lineCap = "butt"; }
        });
      });
      g.globalAlpha = 1;
      B.root.style.setProperty("--lx", V.look[0].toFixed(2)); B.root.style.setProperty("--ly", V.look[1].toFixed(2));
    }

    // Runs only while something moves. The slow drift settles after a while, to save battery.
    function step(now) {
      V.id = 0; if (!V.box?.root.isConnected || document.hidden) return;
      const left = Math.max(0, Math.min(1, (V.until - now) / 4000)), sway = calm() ? 0 : left, goal = [V.aim[0] + Math.sin(now / 3100) * 7 * sway, V.aim[1] + Math.cos(now / 4300) * 3.5 * sway];
      let busy = left > 0 && !calm();
      V.look = V.look.map((v, i) => { const d = goal[i] - v; if (Math.abs(d) > .05) busy = true; return calm() ? goal[i] : v + d * .08; });
      if (Math.abs(V.zoomTo - V.zoom) > .004) { V.zoom += (V.zoomTo - V.zoom) * .17; busy = true; } else V.zoom = V.zoomTo;
      if (V.days < days) { V.days = calm() ? days : Math.min(days, V.days + 0.02); busy = true; }
      if (V.flare > 0) { V.flare = Math.max(0, V.flare - .009); busy = true; }
      paint(); if (busy) wake();
    }
    function wake() { V.id ||= requestAnimationFrame(step); }
    const stir = () => { V.until = performance.now() + 24000; wake(); };

    let from = null, dragged = false;
    document.addEventListener("pointerdown", e => { dragged = false; from = e.target.closest?.(".heaven, .stage") ? { x: e.clientX, y: e.clientY, aim: [...V.aim] } : null; });
    document.addEventListener("pointermove", e => {
      if (!V.box?.root.isConnected) return;
      if (from) { const dx = e.clientX - from.x, dy = e.clientY - from.y; if (Math.hypot(dx, dy) > 9) dragged = true; const soft = v => 28 * Math.tanh(v / 80); V.aim = [soft(dx), soft(dy) * .5]; stir(); }
      else if (e.pointerType === "mouse") { V.aim = [(.5 - e.clientX / innerWidth) * 22, (.5 - e.clientY / innerHeight) * 12]; stir(); }
    });
    const drop = () => { if (from) { from = null; V.aim = [0, 0]; stir(); } };
    document.addEventListener("pointerup", drop); document.addEventListener("pointercancel", drop);
    document.addEventListener("click", e => { if (dragged && e.target.closest(".heaven, .stage")) { e.stopPropagation(); e.preventDefault(); } dragged = false; }, true);
    document.addEventListener("scroll", e => { if (e.target.matches?.(".page")) wake(); }, true);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) wake(); });
    document.fonts?.ready.then(() => { measure(); wake(); });

    return {
      // After every drawing of the page. arrive: it has just been opened, so the sky comes to rest from a little closer.
      show(now, arrive) {
        ({ days, levels } = now);
        measure();
        if (!V.box) return;
        if (V.days > days || !V.days) V.days = days;
        V.zoomTo = 0;
        if (arrive) V.zoom = V.box.place || calm() ? 0 : 0.55;
        if (!V.at[0]) V.at = [V.box.w / 2, V.box.h / 2];
        paint();
        stir();
      },
      // Toward one branch, then go there.
      fly(id, then) {
        const f = V.box?.figs.find(fig => fig.id === id);
        if (!f || calm()) return then();
        V.at = [f.x + 50 * f.k, f.y + 41 * f.k];
        V.zoomTo = 1.1;
        V.box.root.classList.add("flying-in");
        stir();
        setTimeout(then, 330);
      },
      // Yesterday has become a star: it shines for a moment, and the older ones drift back to make room.
      newDay() { if (calm()) return; V.flare = 1; V.days = Math.max(0, days - 1); stir(); },
    };
  }

  return { figure, create };
})();
