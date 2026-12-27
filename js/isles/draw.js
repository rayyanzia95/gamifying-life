// What the new looks are made of. Every thing to do is an object: a paper lantern hung on a cord that lights when it is done, or a
// tile that is given away as land and leaves its place open. This file turns descriptions into HTML and keeps no state.
// IslesDraw.kit(look) returns the drawing tools for "lantern" or "tile"; js/isles/views.js builds the screens from them.
// Names typed in by hand (people, books, goals) always go through esc().
const IslesDraw = (() => {
  // One stroke, 24 by 24, all drawn for this app.
  const ICON = {
    prayer: '<path d="M5 21V11.5C5 7.5 9 6 12 3c3 3 7 4.5 7 8.5V21M9.2 21v-5.2a2.8 2.8 0 0 1 5.6 0V21M3 21h18"/>',
    beads: '<circle cx="12" cy="10" r="6.6" stroke-width="3.1" stroke-dasharray="0.01 4.137"/><path d="M12 17.5V22"/>',
    quran: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5v13"/>',
    onTime: '<circle cx="12" cy="12" r="8.6"/><path d="M12 7v5.2l3.6 2"/>',
    jamaah: '<circle cx="8.2" cy="8.4" r="2.9"/><circle cx="16.6" cy="9.4" r="2.3"/><path d="M2.8 20c0-4.2 2-6.4 5.4-6.4s5.4 2.2 5.4 6.4M15.2 14.4c3.8-.8 6 1.4 6 5.6"/>',
    masjid: '<path d="M3.5 21v-7c0-3.4 3.4-4.2 5.4-7.2 2 3 5.4 3.8 5.4 7.2v7M18 21V8.6L19.6 5l1.6 3.6V21M2 21h20.4"/>',
    sunnah: '<path d="M6 3.5h12v17H6zM9.2 17v-5a2.8 2.8 0 0 1 5.6 0v5"/>',
    water: '<path d="M6 4h12l-1.6 16.5H7.6zM6.9 11.5c1.7-1.2 3.4 1.2 5.1 0s3.4-1.2 5.1 0"/>',
    workout: '<path d="M8 12h8M5.2 7.5v9M8 5.5v13M16 5.5v13M18.8 7.5v9M2.7 10.5v3M21.3 10.5v3"/>',
    breakfast: '<path d="M4.5 10h12v4.5a5.5 5.5 0 0 1-5.5 5.5h-1a5.5 5.5 0 0 1-5.5-5.5zM16.5 11.5h1.2a2.4 2.4 0 0 1 0 4.8h-1.4M8.5 3.5v3M12.5 3.5v3"/>',
    lunch: '<path d="M3.5 11h17c0 3.8-2.3 7-5.5 8.5H9C5.8 18 3.5 14.8 3.5 11zM13.5 11l4.5-7"/>',
    dinner: '<path d="M7 11v10M4.3 3v4.8a2.7 2.7 0 0 0 5.4 0V3M7 3v5M17.5 21V3c-2.6 1.6-3.7 5-3.7 9.5h3.7"/>',
    creatine: '<path d="M4.5 4h15v4h-15zM5.8 8h12.4v12.5H5.8zM9 14h6"/>',
    phys: '<ellipse cx="12" cy="12" rx="9.5" ry="3.9" transform="rotate(45 12 12)"/><ellipse cx="12" cy="12" rx="9.5" ry="3.9" transform="rotate(-45 12 12)"/><circle cx="12" cy="12" r="0.7"/>',
    cmput: '<path d="M7.5 7l-5 5 5 5M16.5 7l5 5-5 5M13.7 5l-3.4 14"/>',
    astro: '<circle cx="12" cy="12" r="5"/><path d="M7.6 14.3C4.4 16.7 2.5 18.7 3 19.5c.8 1.3 6-1 11.5-5s9.3-8.2 8.5-9.5c-.5-.8-3.2-.2-6.8 1.5"/>',
    econ: '<path d="M4 4v16h16M7.5 15.5l3.8-5 3.2 2.5 5-7"/>',
    study: '<path d="M4 20l1-4.5L16 4.5 19.5 8l-11 11zM13.5 7l3.5 3.5"/>',
    spending: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9.5 8h5M9.5 12h5"/>',
    saving: '<ellipse cx="12" cy="6" rx="7.2" ry="2.8"/><path d="M4.8 6v6c0 1.5 3.2 2.8 7.2 2.8s7.2-1.3 7.2-2.8V6M4.8 12v6c0 1.5 3.2 2.8 7.2 2.8s7.2-1.3 7.2-2.8v-6"/>',
    food: '<path d="M3.5 11h17c0 3.8-2.3 7-5.5 8.5H9C5.8 18 3.5 14.8 3.5 11zM13.5 11l4.5-7"/>',
    groceries: '<path d="M3 9.5h18L19 20H5zM7.5 9.5l3-6M16.5 9.5l-3-6M9.5 13v3.5M14.5 13v3.5"/>',
    none: '<circle cx="12" cy="12" r="8.6"/><path d="M6 18L18 6"/>',
    transport: '<path d="M4 17V6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5V17zM4 12h16M7 17v3M17 17v3M7.5 14.6h.01M16.5 14.6h.01"/>',
    fun: '<path d="M3.5 8.5h17v3a2 2 0 0 0 0 4v3h-17v-3a2 2 0 0 0 0-4zM14 8.5v10"/>',
    other: '<path d="M4 4h7l9 9-7 7-9-9zM8 8h.01"/>',
    dishes: '<circle cx="12" cy="12" r="8.8"/><circle cx="12" cy="12" r="4.8"/>',
    laundry: '<path d="M8.5 4L3 7l2 4.2 2.5-1V20h9v-9.8l2.5 1L21 7l-5.5-3a3.5 3.5 0 0 1-7 0z"/>',
    family: '<path d="M6 3.5h3L10.5 8l-2 1.5a12 12 0 0 0 6 6l1.5-2 4.5 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4 5.7a2 2 0 0 1 2-2.2z"/>',
    friend: '<path d="M4 5h16v11h-8.5L7 20v-4H4z"/>',
    visit: '<path d="M3.5 11.5L12 4l8.5 7.5M6 9.6V20h12V9.6M10 20v-5.6h4V20"/>',
    gift: '<path d="M4 9.5h16V13H4zM5.5 13v7.5h13V13M12 9.5v11M12 9.5c-3 0-5.6-1.4-4.8-3.6S11.6 5 12 9.5c.4-4.5 4-5.8 4.8-3.6S15 9.5 12 9.5z"/>',
    trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10.3 11v5.5M13.7 11v5.5"/>',
    journal: '<path d="M6 3h8.5L19 7.5V21H6zM9.5 12h6M9.5 16h6"/>',
    read: '<path d="M6 3.5h12.5v17H6a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2zM4 18.5a2 2 0 0 1 2-2h12.5M12 3.5v6l2-1.5 2 1.5v-6"/>',
    alone: '<path d="M12 21v-9.5M12 17l3.2-2.6M12 14.8a5.8 5.8 0 1 1 0-11.6 5.8 5.8 0 0 1 0 11.6z"/>',
    hands: '<path d="M11 21V9.5L8.7 4.7a1.5 1.5 0 0 0-2.8 1.1L7 10l-3 3.5V21M13 21V9.5l2.3-4.8a1.5 1.5 0 0 1 2.8 1.1L17 10l3 3.5V21"/>',
    moon: '<path d="M19.8 14.6A8.2 8.2 0 1 1 9.9 4.1a6.6 6.6 0 0 0 9.9 10.5z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    crash: '<path d="M13 2.5L5 13.5h6l-1 8 8.5-11.5h-6z"/>', mock: '<path d="M5.5 3h13v18h-13zM8.5 8.5l1.3 1.3 2.2-2.4M8.5 14.5l1.3 1.3 2.2-2.4M14.5 9h1.5M14.5 15h1.5"/>', visual: '<path d="M3.5 5h17v14h-17zM3.5 16l5-5 4 4 3-3 5 5"/>',
    lab: '<path d="M9.5 3v6.5L4.5 19a1.4 1.4 0 0 0 1.3 2h12.4a1.4 1.4 0 0 0 1.3-2l-5-9.5V3M8 3h8M7.2 14.5h9.6"/>', cheat: '<path d="M4 5h16v14H4zM7.5 9.5h9M7.5 14.5h5"/>', plan: '<path d="M4 6h2M4 12h2M4 18h2M9.5 6H20M9.5 12H20M9.5 18H16"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', back: '<path d="M14.5 5.5L8 12l6.5 6.5"/>',
  };
  Object.assign(ICON, { practice: ICON.study, guide: ICON.quran, notes: ICON.journal }); // kinds of study guide that look like something above
  const BRANCH_ICON = { deen: "prayer", health: "workout", academics: "quran", money: "saving", people: "family", chores: "laundry", personal: "read" };
  const icon = (id, size = 24) => `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${ICON[id]}</svg>`;
  const esc = text => String(text).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

  let ids = 0; // clip paths need a name of their own
  // Every branch has its own lantern shape (body, ribs), so colour is never the only sign.
  const SHAPE = {
    deen: ["M28 15h14l13 16v26L42 73H28L15 57V31z", "M28 15L26 31v26l2 16M42 15l2 16v26l-2 16M15 31h40M15 57h40"],
    health: ["M22 15h26c10 7 16 17 16 29s-6 22-16 29H22C12 66 6 56 6 44s6-22 16-29z", "M28 15c-6 8-9 18-9 29s3 21 9 29M42 15c6 8 9 18 9 29s-3 21-9 29"],
    academics: ["M15 16h40v56H15z", "M15 30h40M15 58h40M28 16v56M42 16v56"],
    money: ["M20 15h30l11 29-11 29H20L9 44z", "M9 44h52M28 15l-5 29 5 29M42 15l5 29-5 29"],
    people: ["M27 15h16c2 13 19 17 19 35 0 12-9 20-19 23H27C17 70 8 62 8 50c0-18 17-22 19-35z", "M31 15c0 14-9 20-9 35 0 10 4 18 9 23M39 15c0 14 9 20 9 35 0 10-4 18-9 23"],
    chores: ["M17 15h36q8 7 0 14.5q8 7 0 14.5q8 7 0 14.5q8 7 0 14.5H17q-8-7 0-14.5q-8-7 0-14.5q-8-7 0-14.5q-8-7 0-14.5z", "M17 29.5h36M17 44h36M17 58.5h36"],
    personal: ["M11 16h48L48 73H22z", "M27 16l3 57M43 16l-3 57"],
  };
  // level: 0 dark, 1 lit, between = lit that far up.
  function paper(branch, level) {
    const [body, ribs] = SHAPE[branch], key = `p${ids++}`, top = 73 - 58 * level;
    const light = level ? `<clipPath id="${key}"><rect x="0" y="${top.toFixed(1)}" width="70" height="${(76 - top).toFixed(1)}"/></clipPath><path class="lit" d="${body}" clip-path="url(#${key})"/>` : "";
    return `<svg class="paper" viewBox="0 0 70 86" aria-hidden="true"><path class="cord" d="M35 0v12M35 76v10"/><path class="body" d="${body}"/>${light}<path class="ribs" d="${ribs}"/><path class="cap" d="M22 11h26v5H22zM22 72h26v5H22z"/></svg>`;
  }
  const TOP = "25,1 75,1 99,43.3 75,85.6 25,85.6 1,43.3";
  function plot(level) {
    const key = `t${ids++}`, top = 85.6 - 84.6 * level;
    const fill = level > 0 && level < 1 ? `<clipPath id="${key}"><rect x="0" y="${top.toFixed(1)}" width="100" height="90"/></clipPath><polygon class="fill" points="${TOP}" clip-path="url(#${key})"/>` : "";
    return `<svg class="land" viewBox="0 0 100 101" aria-hidden="true"><path class="cliff" d="M1 43.3V56l24 43.5h50L99 56V43.3z"/><path class="edge" d="M1 43.3v6.5l24 42.5h50l24-42.5v-6.5z"/><polygon class="top" points="${TOP}"/>${fill}</svg>`;
  }
  const HEX = '<svg class="hex" viewBox="0 0 100 87" aria-hidden="true"><polygon points="25,3 75,3 97,43.5 75,84 25,84 3,43.5"/></svg>';
  const MINI = '<svg class="mini" viewBox="0 0 16 22" aria-hidden="true"><path class="cap" d="M8 0v3M5 3.5h6M5 18.5h6M8 19v3"/><path class="body" d="M5 4.5h6c2.3 1.6 3.5 4 3.5 6.5S13.3 15.9 11 17.5H5C2.7 15.9 1.5 13.5 1.5 11S2.7 6.1 5 4.5z"/></svg>';

  function kit(look) {
    const tile = look === "tile", bead = tile ? HEX : MINI;

    // One object. o: { attrs, branch, level 0..1, icon, name, full? (when name is a short form), note?, shine?, gold?, css?, tag? }; place: inline custom properties that say where it hangs.
    function object(o, place = "") {
      const { attrs = "", branch, level = 0, name, full = name, note = "", shine = 1, gold = false, css = "", tag = "button" } = o;
      const state = level >= 1 ? "lit" : level > 0 ? "part" : "", open = `<${tag} ${tag === "button" ? 'type="button" ' : ""}${attrs} data-land="${branch}"`;
      const words = `<b ${full.split(" ").some(word => word.length > 9) ? 'class="long"' : ""}>${esc(name)}</b>${note ? `<small>${esc(note).replace(" this week", '<span class="week"> this week</span>')}</small>` : ""}`;
      return tile
        ? `${open} class="piece ${state} ${css}" style="${place}--shine: ${shine};">${plot(level >= 1 ? 0 : level)}<span class="face">${o.icon ? icon(o.icon) : ""}${words}</span></${tag}>`
        : `${open} class="lantern ${state} ${gold ? "gold" : ""} ${css}" style="${place}--shine: ${shine};"><span class="hang">${paper(branch, level)}${o.icon ? icon(o.icon) : ""}</span>${words}</${tag}>`;
    }

    // The same object small, on the planner's cord. Lit, it shows a tick, or keeps its own icon (own: true).
    const small = (branch, level, name, own = false) => `<span class="on-cord">${tile ? plot(level >= 1 ? 0 : level) : paper(branch, level)}${icon(level >= 1 && !own ? "check" : name, tile ? 20 : 17)}</span>`;

    // ---- Arrangements: a sagging string of lanterns, or tiles in a honeycomb ----

    const ROPE = '<svg class="rope" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M-1 1Q50 37 101 1"/></svg>';
    const string = list => `<div class="string" data-count="${list.length}">${ROPE}${list.map((draw, i) => { const x = (i + 0.5) / list.length; return draw(`--drop: ${(1 + 72 * x * (1 - x)).toFixed(1)}px; --late: ${(i * -0.9).toFixed(1)}s; `); }).join("")}</div>`;
    const spot = ([x, y]) => `--x: ${x}; --y: ${y}; z-index: ${10 - Math.round(y * 4)}; `;
    const honeycomb = (list, spots, css, tall) => `<div class="fan ${css}" style="--tall: ${tall ?? 0.99 + Math.max(...spots.slice(0, list.length).map(s => s[1]))}">${list.map((draw, i) => draw(spot(spots[i]))).join("")}</div>`;
    // Two to six choices, close to the thumb.
    const CHOICES = {
      1: [[0, 0]],
      2: [[-0.375, 0], [0.375, 0.433]], 3: [[-0.75, 0], [0, 0.433], [0.75, 0]], 4: [[0, 0], [-0.75, 0.433], [0.75, 0.433], [0, 0.866]],
      5: [[-0.75, 0.866], [0.75, 0.866], [0, 0.433], [-0.75, 0], [0.75, 0]], 6: [[-0.75, 0.866], [0, 1.299], [0.75, 0.866], [-0.75, 0], [0, 0.433], [0.75, 0]],
    };
    const rows = list => (list.length > 5 ? [list.slice(0, Math.ceil(list.length / 2)), list.slice(Math.ceil(list.length / 2))] : [list]);
    const choices = list => (tile ? honeycomb(list, CHOICES[list.length], "pick") : rows(list).map(string).join(""));

    return { look, tile, bead, blank: plot(0), object, small, string, rows, spot, honeycomb, choices };
  }

  return { kit, icon, esc, paper, HEX, BRANCH_ICON };
})();
