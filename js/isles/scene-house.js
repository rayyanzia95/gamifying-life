// Chores in the Lanterns look: a house cut open, with a room for every chore. Doing one tidies its own room and puts the light on: the plates
// go from the sink to the rack, the bed is made, the wash is out on its line. A room that is waiting is only dim, never dirty.
// See scenes.js for how a picture is made; js/isles/places.js gives the rooms (js/isles/view-places.js gives their buttons).
const HouseScene = (() => {
  const { f1, layer, stage, stars, ridge, pine, lights, fall, sparkle } = SceneKit;
  const LEFT = 20, WIDE = 350, ROOF = 92, ROOM = 96, SLAB = 27, WALL = 5, BACK = 17; // BACK: how far up the back wall meets the floor
  const WOOD = "#a9754c", DARK = "#7a5136", CLOTH = "#f3efe6", LINE = "#04060f";

  const box = (x, y, w, h, fill, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${r ? ` rx="${r}"` : ""}/>`;
  const line = (d, stroke, width = 2, more = "") => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
  const under = (x, w) => `<ellipse cx="${x}" cy="-1" rx="${w}" ry="3.500" fill="${LINE}" opacity=".3"/>`;
  const legs = (...xs) => xs.map(x => box(x, -30, 4, 28, DARK)).join("");
  const shirt = (x, y, c, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-7 0l-11 6 4 10 5-2v22h18v-22l5 2 4-10-11-6q-7 5-14 0z" fill="${c}"/><path d="M0 4v32" stroke="${LINE}" stroke-opacity=".16" stroke-width="1.4"/><path d="M4 3l3 1v32H4z" fill="${LINE}" opacity=".08"/></g>`;

  // One drawing for each chore, before and after. 0,0 is the middle of the room at the front of its floor; share is how far along it is.
  const FURNITURE = {
    room: done => `${under(0, 54)}${box(-52, -46, 7, 44, DARK, 2)}${box(45, -30, 6, 28, DARK, 2)}${box(-46, -13, 92, 7, WOOD)}${box(-46, -23, 92, 11, "#e4dccb", 3)}`
      + (done ? `${box(-43, -32, 25, 11, "#fffaf0", 5)}<path d="M-19-24q32-7 65 0v14h-65z" fill="#8f9fe0"/><path d="M-19-24q6-1.500 13-2.300v16.300h-13z" fill="#dfe5fb"/>${line("M8-26v15M27-25.500v14.500", LINE, 1.2, 'opacity=".18"')}`
        : `<g transform="rotate(-20 -32 -30)">${box(-45, -35, 25, 11, "#fffaf0", 5)}</g><path d="M-10-20c-2-13 9-21 18-14 6-12 23-9 25 1 10-3 16 7 13 18l4 12c-9 6-19 1-21-7H-6z" fill="#8f9fe0"/>${line("M4-30q5 8-1 16M22-34q-5 10 3 20M36-26q-4 7 0 12", LINE, 1.5, 'opacity=".25"')}`),
    dusting: done => `${under(0, 46)}${box(-42, -24, 84, 21, WOOD, 2)}${box(-42, -24, 84, 4, "#c08e62", 2)}${line("M0-19v15", LINE, 1.4, 'opacity=".3"')}<circle cx="-5" cy="-12" r="1.500" fill="#f2c674"/><circle cx="5" cy="-12" r="1.500" fill="#f2c674"/>${box(-44, -52, 88, 4, "#c08e62")}
      ${line("M-28-54v-4M-34-54h12", DARK, 2.4)}<circle cx="-28" cy="-66" r="9" fill="#7fb8d6"/><path d="M-34-70q5-4 9-1t4 8q-7 1-9-2t-4-5z" fill="#8fc98a"/><path d="M-4-52q-6-7 1-13h6q7 6 1 13z" fill="#d98c74"/>${line("M0-65q-1-8-6-12M0-65q1-9 6-11", "#8fc98a", 2)}${box(18, -70, 6, 18, "#e3b65c")}${box(25, -67, 5, 15, "#8f9fe0")}${box(31, -72, 6, 20, "#cf8fa6")}
      ${box(-30, -41, 15, 17, DARK, 1)}${box(-28, -39, 11, 13, "#bfe0ea")}<ellipse cx="18" cy="-29" rx="11" ry="5" fill="#e8e0cf"/>`
      + (done ? sparkle(-14, -74, 5) + sparkle(41, -61, 4) + sparkle(-39, -31, 4)
        : `${line("M-43-53q5-3 10-1t11 0 12-1 11 1 12-1 11 1 12-1 6 1M-41-25q8-3 15 0t15-1 14 1 15-1 14 1 8 0", "#e2e4e8", 3, 'opacity=".55"')}<g stroke="#e8ebf0" stroke-width="1" fill="none" opacity=".6"><path d="M52-94L30-78M52-94L40-68M52-94V-66"/><path d="M39-84q2 8 13 8M34-81q4 13 18 13"/></g>`),
    desk: done => `${under(0, 48)}${legs(-43, 38)}${box(13, -31, 25, 19, WOOD, 1)}${line("M21-22h9", "#f2c674", 2)}${box(-48, -36, 96, 6, "#c08e62", 2)}${line("M36-38v-14l-13-9", "#e3b65c", 2.6)}${box(29, -39, 14, 3, "#e3b65c", 1.5)}<path d="M26-66l-13 6 5 7 12-6z" fill="#e3b65c"/>`
      + (done ? `<path d="M15-56L-8-37h32z" fill="#ffe9b0" opacity=".45"/>${box(-41, -41, 27, 5, "#5c88b8", 1)}${box(-39, -46, 23, 5, "#cf8fa6", 1)}${box(-8, -46, 9, 10, "#8fc98a", 1)}${line("M-6-46l-2-8M-3-46v-9M-1-46l3-7", CLOTH, 1.8)}`
        : `<g fill="${CLOTH}"><path d="M-44-37l22-4 3 6-24 3z"/><path d="M-30-39l20-3 6 6-23 2z" opacity=".9"/><path d="M-12-38l18 1-2 4-19-1z"/><path d="M-46-33l12-1-3 13-10-3z"/></g>${line("M-38-37l11-2M-23-39l11-1", LINE, 1.1, 'opacity=".35"')}<g transform="rotate(9 -34 -42)">${box(-45, -46, 22, 5, "#5c88b8", 1)}</g><g transform="rotate(-7 -34 -48)">${box(-43, -51, 20, 5, "#cf8fa6", 1)}</g>${box(4, -46, 9, 10, "#8fc98a", 2)}${line("M13-43q5 1 0 5", "#8fc98a", 1.8)}<path d="M-20-7l5-4 6 2 1 6-6 3-6-2z" fill="${CLOTH}"/>`),
    folding: done => `${under(0, 44)}${legs(-38, 34)}${box(-43, -34, 86, 5, "#c08e62", 2)}<path d="M-22-17h36l-4 15h-28z" fill="#c9a877"/>${line("M-20-12h32M-18-7h28", DARK, 1.2, 'opacity=".5"')}`
      + (done ? `${["#8f9fe0", "#f3efe6", "#e8a58c", "#9fc9bb"].map((c, i) => box(-36, -41 - i * 7, 32, 6.4, c, 3)).join("")}${["#e3c877", "#d9c3e6", "#f3efe6"].map((c, i) => box(6, -41 - i * 7, 30, 6.4, c, 3)).join("")}${line("M-10-38v0M-10-45v0M-10-52v0M-10-59v0M30-38v0M30-45v0M30-52v0", LINE, 2.4, 'opacity=".25"')}`
        : `<path d="M-38-34q-1-14 12-15 2-13 17-11 9-11 22-2 14-2 13 11 12 3 11 17z" fill="#e8a58c"/><path d="M-38-34q0-10 10-13 13 3 17 13z" fill="#8f9fe0"/><path d="M-12-60q11-9 25-2l2 12q-15 6-26-1z" fill="${CLOTH}"/><path d="M12-34q0-13 13-16 12 3 12 16l4 9-8 1-4-10z" fill="#9fc9bb"/><path d="M-6-34q4-11 15-11l7 11z" fill="#e3c877"/>${line("M-28-46q4 5 3 12M2-58q3 4 0 9M25-49q-3 6 0 13", LINE, 1.4, 'opacity=".25"')}`),
    ironing: done => `${under(4, 40)}${line("M-24-31L22-3M22-31L-24-3", "#aab4bd", 3)}<path d="M-46-34q4-4 12-4h78v7h-78q-10 0-12-3z" fill="#9fc3d6"/>`
      + (done ? `${line("M-14-79v-4q0-3 3-3M-26-72l12-7 12 7", CLOTH, 1.8)}${shirt(-14, -76, "#d9c3e6")}${iron(28)}` : `<path d="M-30-37q-2-9 8-9 4-8 13-4 8-6 14 2 9-1 9 6l6 10-9 3-4-6-10 8-7-4-8 6-7-5z" fill="#d9c3e6"/>${line("M-20-44l6 6-4 5M-6-48l-2 7 6 3M6-46l-4 6 5 5", LINE, 1.5, 'opacity=".3"')}${iron(32)}`),
    washroom: done => `${under(-4, 24)}${line("M29-62h17", "#e8ebf0", 2.4)}${box(-22, -81, 34, 36, "#e8ebf0", 4)}${box(-19, -78, 28, 30, done ? "#cfe9f2" : "#8ea5b0", 2)}<path d="M-9-24h9l3 22h-15z" fill="#dfe5ea"/><path d="M-28-37h47q-2 14-16 14h-15q-14 0-16-14z" fill="#f4f7f8"/>${box(-30, -39, 51, 4, "#fff", 2)}${line("M-4-39v-6q0-3 4-3h2", "#aab4bd", 2.6)}`
      + (done ? `<path d="M-19-56l20-22h7l-27 29zM-14-48l23-25v7l-16 18z" fill="#fff" opacity=".6"/>${box(31, -62, 13, 25, "#7cc0b5", 2)}${line("M31-43h13", CLOTH, 2)}${box(12, -46, 5, 8, "#e8a58c", 1.5)}${sparkle(-24, -80, 5)}${sparkle(16, -52, 3.5)}`
        : `${line("M-15-70q5 5 11 0t10 2M-13-60q6 4 10 0t9 1", "#dfe9ee", 2.4, 'opacity=".55"')}<path d="M22-4q2-10 11-8 9-3 12 8 2 4-3 4H25q-5 0-3-4z" fill="#7cc0b5"/>${line("M30-9q2 4 0 7M38-9q-2 4 1 7", LINE, 1.3, 'opacity=".25"')}<g transform="rotate(78 13 -41)">${box(11, -46, 5, 8, "#e8a58c", 1.5)}</g>`),
    laundry: done => `${under(-24, 26)}${box(-46, -50, 42, 47, "#e6ebee", 3)}${box(-8, -50, 4, 47, "#b9c4cb", 2)}${line("M-46-40h38", "#aab4bd", 1.2)}<circle cx="-14" cy="-45" r="2" fill="#aab4bd"/><circle cx="-27" cy="-22" r="13" fill="#aab4bd"/><circle cx="-27" cy="-22" r="10" fill="${done ? "#33506b" : "#2b3654"}"/>${line("M-34-26q4-5 9-4", "#fff", 1.8, 'opacity=".6"')}<path d="M7-20h36l-4 18H11z" fill="#c9a877"/>${line("M9-14h32M10-8h30", DARK, 1.2, 'opacity=".5"')}`
      + (done ? `${line("M-56-86Q0-76 56-86", CLOTH, 1.4)}${shirt(-30, -81, "#e3c877", 0.62)}<path d="M-9-79h16v24H-9z" fill="#8f9fe0"/>${line("M-9-60h16", CLOTH, 1.4)}${shirt(26, -80, "#e8a58c", 0.7)}<path d="M41-82h7v13l6 4-3 4-10-5z" fill="${CLOTH}"/>`
        : `<path d="M6-20q-3-12 8-13 5-11 15-6 11-3 12 8 6 4 3 11z" fill="#e3c877"/><path d="M6-20q0-9 8-12 9 4 10 12z" fill="#8f9fe0"/><path d="M27-20q0-9 8-13 9 3 8 13l3 8-6 1-3-9z" fill="#e8a58c"/><path d="M20-38q6-4 11 1l-3 8-9-2z" fill="${CLOTH}"/>`),
    // Six plates, however many times a week the dishes are due: they move from the sink to the rack as it gets done.
    dishes: (done, share) => {
      const clean = Math.round(share * 6);
      const dirty = Array.from({ length: 6 - clean }, (_, i) => `<ellipse cx="${-30 + (i * 7 % 5) - 2}" cy="${-38 - i * 4.4}" rx="14" ry="3.600" fill="${i % 2 ? "#dfe5ea" : "#f7f4ec"}" stroke="#8a93a0" stroke-width=".8"/>`).join("");
      const rack = Array.from({ length: clean }, (_, i) => `<ellipse cx="${13 + i * 6}" cy="-48" rx="4.500" ry="11" fill="${i % 2 ? "#dfe5ea" : "#f7f4ec"}" stroke="#8a93a0" stroke-width=".8"/>`).join("");
      return `${under(0, 52)}${box(-50, -29, 100, 27, "#5f8f86")}${line("M-17-26v21M17-26v21", LINE, 1.5, 'opacity=".25"')}${line("M-24-16v5M-10-16v5M24-16v5", "#f2c674", 2)}${dirty}${box(-53, -36, 106, 7, "#d9d2c4", 1)}${box(-47, -36, 34, 3, "#5b6670")}${line("M-6-36v-15q0-6-7-6t-7 6", "#c3cdd3", 3)}${rack}${line("M7-37h40M7-43h40M7-37v-8M47-37v-8", "#c3cdd3", 1.8)}${done ? sparkle(41, -64, 5) : ""}`;
    },
    // A chore added by hand: a note on the wall and a box of tools.
    own: done => `${under(0, 28)}<g transform="rotate(-2 0 -62)">${box(-19, -82, 38, 42, "#f7f1de", 1)}<circle cx="0" cy="-79" r="2.400" fill="#cf6b52"/>${done ? line("M-10-60l7 8 14-17", "#3d8f56", 5) : line("M-11-68h22M-11-60h22M-11-52h13", "#8a8475", 2)}</g>${line("M-13-20q0-11 13-11t13 11", DARK, 3)}${box(-26, -21, 52, 19, "#c08e62", 2)}${line("M-26-13h52", LINE, 1.3, 'opacity=".25"')}${box(-4, -16, 8, 6, "#f2c674", 1)}`,
  };
  const iron = x => `<g transform="translate(${x} -39)"><path d="M-6 0v-15q8 1 12 15z" fill="#dfe5ea"/><path d="M-8 0v-16" stroke="#6f86a0" stroke-width="3.500"/><path d="M-3-8q6-6 9 3" stroke="#6f86a0" stroke-width="3" fill="none"/></g>`;
  const PAPER = { room: "#7c86c4", dusting: "#a07a98", desk: "#6f9a86", folding: "#b0846a", ironing: "#7a93b5", washroom: "#6fa8a8", laundry: "#8b93ae", dishes: "#bd9458", own: "#98906a" };

  // Rows of three, with what is left over on the top floor under the roof.
  function plan(rooms) {
    const floors = Math.max(1, Math.ceil(rooms.length / 3)), top = rooms.length - 3 * (floors - 1), cells = [];
    rooms.forEach((room, i) => {
      const floor = i < top ? 0 : 1 + Math.floor((i - top) / 3), across = floor ? 3 : top, w = WIDE / across, x = LEFT + w * (floor ? (i - top) % 3 : i), y = ROOF + floor * (ROOM + SLAB);
      cells.push({ room, x, y, w, mid: x + w / 2, foot: y + ROOM });
    });
    return { cells, floors, foot: ROOF + floors * (ROOM + SLAB), tall: ROOF + floors * (ROOM + SLAB) + 44 };
  }

  const wall = ({ room, x, y, w, foot }) => {
    const back = foot - BACK, paper = `color-mix(in oklab, var(--night) 34%, ${PAPER[room.kind]})`, tiled = ["washroom", "dishes"].includes(room.kind);
    const marks = tiled ? `M${f1(x)} ${y + 24}h${f1(w)}M${f1(x)} ${y + 48}h${f1(w)}${Array.from({ length: Math.floor(w / 24) }, (_, i) => `M${f1(x + 12 + i * 24)} ${y}V${back}`).join("")}` : Array.from({ length: Math.floor(w / 13) }, (_, i) => `M${f1(x + 9 + i * 13)} ${y}V${back}`).join("");
    return `<path d="M${f1(x)} ${y - 4}h${f1(w)}V${foot + 4}H${f1(x)}z" fill="${paper}"/><path d="${marks}" stroke="#fff" stroke-opacity=".08" stroke-width="${tiled ? 1.4 : 4}"/><path d="M${f1(x)} ${foot + 6}V${foot}L${f1(x + 14)} ${back}H${f1(x + w - 14)}L${f1(x + w)} ${foot}v6z" fill="color-mix(in oklab, var(--night) 30%, #a87850)"/><path d="M${f1(x + 14)} ${back}H${f1(x + w - 14)}" stroke="#fff" stroke-opacity=".2" stroke-width="2"/><path d="M${f1(x)} ${y - 4}L${f1(x + 14)} ${y + 8}V${back}L${f1(x)} ${foot}zM${f1(x + w)} ${y - 4}L${f1(x + w - 14)} ${y + 8}V${back}L${f1(x + w)} ${foot}z" fill="${LINE}" opacity=".2"/><path d="M${f1(x)} ${y - 4}h${f1(w)}L${f1(x + w - 14)} ${y + 8}H${f1(x + 14)}z" fill="${LINE}" opacity=".3"/>${w > 140 ? pane(x + (room.kind === "room" ? w - 34 : 27), y + 22) : ""}`;
  };
  const pane = (x, y) => `<g transform="translate(${f1(x - 13)} ${y})">${box(0, 0, 26, 32, "var(--deepest)", 1)}${line("M13 0v32M0 16h26", "#d9d2c4", 2)}<path d="M0 0h26v32H0z" fill="none" stroke="#d9d2c4" stroke-width="3"/></g>`;
  const lamp = ({ mid, y }, lit) => `${line(`M${f1(mid)} ${y - 4}v9`, "var(--cord)", 1.6)}<path d="M${f1(mid - 8)} ${y + 11}q8-13 16 0z" fill="${lit ? "#ffd98a" : "#8a8475"}"/>${lit ? `<ellipse cx="${f1(mid)}" cy="${y + 11}" rx="6" ry="2.200" fill="#fff6dc"/>` : ""}`;

  // rooms: js/isles/places.js. button(room, style) is the room's own button, which carries its name on the floor under it.
  function house({ rooms }, { just, button }) {
    const { cells, foot, tall } = plan(rooms), share = r => Math.min(1, r.done / r.of), at = { tall }, holes = cells.map(({ x, y, w }) => `M${f1(x + WALL)} ${y + 3}V${y + ROOM}H${f1(x + w - WALL)}V${y + 3}z`).join("");
    const glow = cells.map(({ room, mid, y }) => (share(room) ? `<ellipse cx="${f1(mid)}" cy="${y + 26}" rx="74" ry="82" fill="url(#lamplight)" opacity="${share(room).toFixed(2)}"/>` : "")).join("");
    const shade = cells.map(({ room, x, y, w }) => `<path d="M${f1(x)} ${y}h${f1(w)}v${ROOM + 2}H${f1(x)}z" fill="var(--deepest)" opacity="${(0.3 * (1 - share(room))).toFixed(2)}"/>`).join("");
    const things = cells.map(({ room, mid, foot: f }) => `<g transform="translate(${f1(mid)} ${f})"><g ${fall(just === room.id)}>${FURNITURE[room.kind](share(room) >= 1, share(room))}</g></g>`).join("");
    const right = LEFT + WIDE, roof = `M${LEFT - 14} ${ROOF + 1}L195 24L${right + 14} ${ROOF + 1}z`;
    const buttons = cells.map(({ room, x, y, w }) => button(room, `left: ${(x / 3.9).toFixed(2)}%; top: ${(y / tall * 100).toFixed(2)}%; width: ${(w / 3.9).toFixed(2)}%; height: ${((ROOM + SLAB) / tall * 100).toFixed(2)}%; --floor: ${(SLAB / (ROOM + SLAB) * 100).toFixed(1)}%`)).join("");
    return stage(stars(60, 150, tall) + layer(0.14, `<path d="${ridge(tall - 150, 90, 91, 58, true)}" fill="var(--k1)"/>`, at) + layer(0.26, `<path d="${ridge(tall - 96, 46, 21, 52)}" fill="var(--k2)"/><g fill="var(--k3)">${pine(4, tall - 40, 150)}${pine(386, tall - 40, 176)}</g>${lights([[60, tall - 100], [330, tall - 104]])}`, at)
      + layer(0.42, `<defs><radialGradient id="lamplight" cx=".5" cy=".2" r=".8"><stop offset="0" stop-color="#ffd98a" stop-opacity=".62"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient><clipPath id="indoors"><path d="M${LEFT} ${ROOF}h${WIDE}V${foot}H${LEFT}z"/></clipPath></defs>${cells.map(wall).join("")}<g clip-path="url(#indoors)">${glow}</g>`, at)
      + layer(0.52, cells.map(c => lamp(c, share(c.room) > 0)).join("") + things, at)
      + layer(0.6, `${shade}<path d="M${LEFT - 5} ${ROOF - 4}H${right + 5}V${foot + 3}H${LEFT - 5}z${holes}" fill="var(--timber)" fill-rule="evenodd"/>${line(cells.map(({ x, w, foot: f }) => `M${f1(x + WALL)} ${f}h${f1(w - 2 * WALL)}`).join(""), "#fff", 1.6, 'stroke-opacity=".3"')}
        <path d="M288 74V30h22v60z" fill="var(--timber)"/><path d="M284 26h30v7h-30z" fill="var(--tiles)"/><path d="${roof}" fill="var(--tiles)"/>${line([[40, 20], [58, 42], [76, 64]].map(([y, half]) => `M${195 - half * 2.05} ${y + 6}H${195 + half * 2.05}`).join(""), LINE, 1.6, 'stroke-opacity=".22" stroke-dasharray="13 3"')}<circle cx="195" cy="66" r="11" fill="var(--deepest)" stroke="#d9d2c4" stroke-width="2.600"/>${line("M195 55v22M184 66h22", "#d9d2c4", 1.8)}${line(`M${LEFT - 14} ${ROOF + 1}L195 24L${right + 14} ${ROOF + 1}`, "var(--eave)", 6)}`, at)
      + `<div class="layer rooms" style="--p: 0.6">${buttons}</div>`
      + layer(0.95, `<path d="M-60 ${foot + 8}q120-10 255-4t255-2V800H-60z" fill="var(--k4)"/><g fill="var(--k4)">${pine(-2, tall - 8, 74)}${pine(396, tall - 6, 88)}</g>`, at), "A house cut open, with a room for every chore.", { css: "home-stage", tall });
  }
  return { house };
})();
