/* The views: header exams, Today, Week, Month, Deadlines. Rows come from days.js. */

const V = $("view");
const ICON = {
  prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
};
const stepCtl = (attr, prevLbl, todayLbl, nextLbl, n) =>
  `<span class="ctl"><button class="btn" data-${attr}="-${n}" aria-label="${prevLbl}">${ICON.prev}</button><button class="btn" data-${attr}="0">${todayLbl}</button><button class="btn" data-${attr}="${n}" aria-label="${nextLbl}">${ICON.next}</button></span>`;

/* ---------- header: next exams ---------- */
// How far study has worn the boss down, as a thin line under the exam's name.
function bossBar(x) {
  if (!x.hp) return "";
  const { hp, left } = bossState(EV, x.from, tickedDeadlines(EV));
  return `<i class="hpbar" title="${hp - left} of ${hp} hits"><i style="width:${(hp - left) / hp * 100}%"></i></i>`;
}
function renderExams() {
  const next = DL.filter(x => x.kind === "exam" && x.date >= TODAY && !done[x.id]).slice(0, 3);
  $("exams").innerHTML = next.map(x => {
    const d = Math.round((P(x.date) - P(TODAY)) / 864e5), name = catName(x.c);
    return `<button class="ex c-${x.c}${d <= 1 ? " urgent" : ""}" data-go="${x.date}" aria-label="${esc(name)} ${esc(x.t)} ${d === 0 ? "today" : d === 1 ? "in 1 day" : "in " + d + " days"}"><span class="exn">${d === 0 ? "Now" : d}<small>${d === 0 ? "today" : d === 1 ? "day" : "days"}</small></span><span class="ext"><small>${esc(name.split(" ")[0])}</small>${esc(x.t)}${bossBar(x)}</span></button>`;
  }).join("");
}

/* ---------- rows ---------- */
function dlFlag(x) {
  if (done[x.id]) return "";
  if (x.date < TODAY) return '<span class="flag over">Overdue</span>';
  const d = (P(x.date) - P(TODAY)) / 864e5;
  if (d <= 2 && x.kind !== "task") return '<span class="flag soon">' + (d === 0 ? "Today" : d === 1 ? "Tomorrow" : "In 2 days") + "</span>";
  return "";
}
function dlRow(x, showDate) {
  return `<div class="row task c-${x.c}${done[x.id] ? " done" : ""}"><span class="tm">${showDate ? esc(fmtD(x.date, { weekday: "short", month: "short", day: "numeric" })) + "<br>" : ""}${esc(x.time)}</span><input type="checkbox" data-id="${x.id}" aria-label="Done: ${esc(x.t)}"${done[x.id] ? " checked" : ""}><div><div class="tt"><span class="tag">${esc(catName(x.c))}</span>${esc(x.t)}<span class="kind ${x.kind}">${x.kind}</span>${dlFlag(x)}</div>${x.note ? `<div class="dd">${esc(x.note)}</div>` : ""}</div><button class="ebtn" data-edit="${x.eid}" aria-label="Edit ${esc(x.t)}" title="Edit">${ICON.edit}</button></div>`;
}
function blkRow(x) {
  const tm = x.s == null ? esc(x.a || "Any time") : hm(x.s) + (x.e != null ? "–" + hm(x.e) : "");
  const box = x.id ? `<input type="checkbox" data-id="${x.id}" aria-label="Done: ${esc(x.t)}"${done[x.id] ? " checked" : ""}${x.closed ? " disabled" : ""}>` : '<span class="sp"></span>';
  return `<div class="row ${x.k === "exam" ? "exam task" : x.k} c-${x.c || "none"}${x.id && done[x.id] ? " done" : ""}"><span class="tm">${tm}</span>${box}<div><div class="tt">${esc(x.t)}</div>${x.d ? `<div class="dd">${esc(x.d)}</div>` : ""}</div>${!(x.ext ? x.cev : x.eid) ? "" : `<button class="ebtn" ${x.ext ? `data-cev="${esc(x.cev)}"` : `data-edit="${x.eid}"`} aria-label="Edit ${esc(x.t)}" title="Edit">${ICON.edit}</button>`}</div>`;
}
const card = (title, sub, body) => `<section class="card"><h3>${title}<span>${sub}</span></h3>${body}</section>`;
const listOr = (items, fn, empty = "Nothing due.") => items.length ? items.map(fn).join("") : `<div class="empty">${empty}</div>`;

/* ---------- Today ---------- */
function renderToday() {
  const d = day(sel), dues = DL_BY[sel] || [], isToday = sel === TODAY, loose = isToday ? [] : anytime(sel), notes = clashes(sel), xp = sel === TODAY ? BRANCHES.reduce((sum, b) => { const { core, extra } = todayXp(EV, b.id); return sum + core + extra; }, 0) : 0;
  const p = prog([...d.b.filter(x => x.id).map(x => x.id), ...dues.map(x => x.id)]);
  const upcoming = DL.filter(x => x.date > sel && x.date <= add(sel, 7));
  const overdue = DL.filter(x => x.date < TODAY && !done[x.id]);
  keepDraft(() => { V.innerHTML = `<div class="nav">${stepCtl("step", "Previous day", "Today", "Next day", 1)}<h2>${esc(fmtD(sel, { weekday: "long", month: "long", day: "numeric" }))}</h2>
    <span class="sub">${p.c} of ${p.t} done${xp ? ` · ${xp} XP` : ""}</span><span class="pbar"><i style="width:${p.p}%"></i></span><button class="btn primary addbtn" data-add="task">+ Add</button></div>
  ${hasBar(sel) ? `<section class="card daybar" aria-label="Your day by the hour"><div id="daybar"></div>${quickBox()}</section>` : ""}
  <div class="tgrid">
    <section class="card"><h3>Schedule<span>${d.src}</span></h3>${d.f ? `<div class="focus">${esc(d.f)}</div>` : ""}
      ${notes.length ? `<div class="focus clash">${notes.map(n => `<div>${esc(n)}</div>`).join("")}</div>` : ""}
      ${listOr(d.b, blkRow, "Nothing scheduled.")}</section>
    <div style="display:grid;gap:18px">
      ${isToday ? looseCard() : ""}
      ${loose.length ? card("Any time", loose.length, loose.map(blkRow).join("")) : ""}
      ${card("Due this day", dues.length, listOr(dues, x => dlRow(x, false)))}
      ${overdue.length && sel === TODAY ? card("Still open from earlier", overdue.length, overdue.map(x => dlRow(x, true)).join("")) : ""}
      ${card("Next 7 days", upcoming.length, listOr(upcoming, x => dlRow(x, true)))}
    </div>
  </div>${isToday && onIslands() ? '<p class="foot"><a href="islands.html#planner">See today in Lanterns or Tiles</a></p>' : ""}`; });
  drawBar(); // day-bar.js
}

/* Side-by-side columns for blocks that overlap: block -> { col, cols }. Takes [{ s, e }] in start order. */
function lanes(list) {
  const out = new Map(); let group = [], ends = [], until = -1;
  const close = () => { group.forEach(x => { out.get(x).cols = ends.length; }); group = []; ends = []; };
  list.forEach(x => {
    if (x.s >= until) close();
    let col = ends.findIndex(t => t <= x.s); if (col < 0) col = ends.length;
    ends[col] = x.e; out.set(x, { col, cols: 1 }); group.push(x); until = Math.max(until, x.e);
  });
  close();
  return out;
}

/* ---------- Week: 9–5 grid plus early and evening rows ---------- */
const noPrayers = ds => day(ds).b.filter(x => !x.pray); // Week and Month leave the prayers out, to stay easy to read
const H0 = 9 * 60, H1 = 17 * 60, HR = 52;
function renderWeek() {
  const mon = add(sel, -((dow(sel) + 6) % 7)), days = [...Array(7)].map((_, i) => add(mon, i));
  const sc = V.querySelector(".wscroll"), sl = sc ? sc.scrollLeft : 0;
  let gut = '<div class="gut" style="height:' + ((H1 - H0) / 60 * HR) + 'px">';
  for (let h = 10; h < 17; h++) gut += `<span style="top:${(h * 60 - H0) / 60 * HR}px">${h % 12 || 12}</span>`;
  gut += "</div>";
  const chip = (x, timed) => x.id
    ? `<button class="chip c-${x.c}${done[x.id] ? " done" : ""}" data-id="${x.id}">${timed ? hm(x.s) + " " : ""}${esc(x.t)}</button>`
    : x.cev ? `<button class="chip c-${x.c}" data-cev="${esc(x.cev)}" title="${esc(x.t + " — " + x.d)}">${timed ? hm(x.s) + " " : ""}${esc(x.t)}</button>`
    : `<span class="chip c-${x.ext ? x.c : "none"}" style="cursor:default" title="${esc(x.t + (x.d ? " — " + x.d : ""))}">${timed ? hm(x.s) + " " : ""}${esc(x.t)}</span>`;
  let html = `<div class="nav">${stepCtl("wstep", "Previous week", "This week", "Next week", 7)}<h2>Week of ${esc(fmtD(mon, { month: "short", day: "numeric" }))}</h2><span class="sub">Tap a block to tick it off<span class="mouse"> · double-click to edit</span></span><button class="btn primary addbtn" data-add="task">+ Add</button></div>
  <div class="wscroll"><div class="week" style="--hr:${HR}px"><div class="wh"></div>`;
  days.forEach(ds => {
    html += `<div class="wh${ds === TODAY ? " today" : ""}"><button class="dn" data-go="${ds}">${esc(fmtD(ds, { weekday: "short", day: "numeric" }))}</button><div class="wdue">${(DL_BY[ds] || []).map(x => `<button class="chip c-${x.c}${x.kind === "exam" ? " exam" : ""}${done[x.id] ? " done" : ""}" data-id="${x.id}" title="${esc(catName(x.c) + ": " + x.t + " (" + x.time + ")")}">${esc(x.t)}</button>`).join("")}${noPrayers(ds).filter(x => x.ext && x.s == null).map(x => chip(x, false)).join("")}</div></div>`;
  });
  const early = x => x.s != null && (x.e ?? x.s + 30) <= H0;
  if (days.some(ds => noPrayers(ds).some(early))) {
    html += '<div class="evl">Early</div>';
    days.forEach(ds => { html += `<div class="eve">${noPrayers(ds).filter(early).map(x => chip(x, true)).join("")}</div>`; });
  }
  html += gut;
  days.forEach(ds => {
    html += `<div class="col${ds === TODAY ? " today" : ""}" style="height:${(H1 - H0) / 60 * HR}px">`;
    const spots = noPrayers(ds).filter(x => x.s != null && x.s < H1)
      .map(x => ({ x, s: Math.max(x.s, H0), e: Math.min(x.e ?? x.s + 30, H1) })).filter(p => p.e > p.s);
    const lane = lanes(spots);
    spots.forEach(p => {
      const { x, s, e } = p, { col, cols } = lane.get(p);
      const side = cols > 1 ? `;left:calc(${col / cols * 100}% + 2px);right:calc(${(1 - (col + 1) / cols) * 100}% + 2px)` : "";
      const top = (s - H0) / 60 * HR, h = Math.max((e - s) / 60 * HR - 2, 14);
      const cls = x.k === "exam" ? "exam" : x.k === "task" ? "" : x.k;
      html += `<button class="blk ${cls} c-${x.c || "none"}${x.id && done[x.id] ? " done" : ""}" style="top:${top}px;height:${h}px${side}" ${x.ext ? (x.cev ? `data-cev="${esc(x.cev)}"` : "") : `data-eid="${x.eid}"`} ${x.id ? `data-id="${x.id}"` : x.cev ? "" : 'tabindex="-1"'} title="${esc(x.t + (x.d ? " — " + x.d : ""))}"><b>${x.id && done[x.id] ? "✓ " : ""}${esc(x.t)}</b>${h > 30 ? hm(x.s) + (x.e ? "–" + hm(x.e) : "") : ""}</button>`;
    });
    html += "</div>";
  });
  html += '<div class="evl">Eve</div>';
  days.forEach(ds => { html += `<div class="eve">${noPrayers(ds).filter(x => x.s != null && x.s >= H1).map(x => chip(x, true)).join("")}</div>`; });
  html += "</div></div>";
  V.innerHTML = html + legend() + calendarChips();
  const n = V.querySelector(".wscroll"), now = n.querySelector(".wh.today");
  n.scrollLeft = sc || !now ? sl : now.offsetLeft - n.querySelector(".wh").offsetWidth; // on a phone the week opens on today
}

/* ---------- Month ---------- */
function renderMonth() {
  const [y, m] = month.split("-").map(Number), first = `${month}-01`, start = add(first, -((dow(first) + 6) % 7));
  let html = `<div class="nav">${stepCtl("mstep", "Previous month", "This month", "Next month", 1)}<h2>${esc(new Date(y, m - 1, 15).toLocaleDateString("en-CA", { month: "long", year: "numeric" }))}</h2><span class="sub">Tap a day to open it</span></div><div class="mgrid">`;
  ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].forEach(d => html += `<div class="mh">${d}</div>`);
  for (let i = 0; i < 42; i++) {
    const ds = add(start, i); if (i === 35 && ds.slice(0, 7) !== month) break;
    const all = noPrayers(ds), ext = all.filter(x => x.ext), dues = [...(DL_BY[ds] || []), ...ext], p = prog(all.filter(x => x.id).map(x => x.id));
    html += `<button class="mc${ds.slice(0, 7) !== month ? " out" : ""}${ds === TODAY ? " today" : ""}" data-go="${ds}"><span class="n">${P(ds).getDate()}${p.t ? `<small>${p.c}/${p.t}</small>` : ""}</span>${dues.slice(0, 3).map(x => `<span class="mchip c-${x.c}${x.kind === "exam" ? " exam" : ""}${done[x.id] ? " done" : ""}">${esc(x.t)}</span>`).join("")}${dues.length > 3 ? `<span class="more">+${dues.length - 3} more</span>` : ""}${p.t ? `<span class="mini"><i style="width:${p.p}%"></i></span>` : ""}</button>`;
  }
  V.innerHTML = html + "</div>" + legend() + calendarChips();
}

/* ---------- Deadlines ---------- */
const filterKeys = () => [...COURSES.map(c => c.key), ...Object.keys(ACADEMICS.others)].filter(k => COURSE[k] || DL.some(x => x.c === k));
function renderDeadlines() {
  const list = DL.filter(x => filt[x.c] !== false && !(hideDone && done[x.id]));
  const p = prog(DL.map(x => x.id));
  let html = `<div class="nav"><h2>Deadlines</h2><span class="sub">${p.c} of ${p.t} done</span><span class="pbar"><i style="width:${p.p}%"></i></span><button class="btn primary addbtn" data-add="deadline">+ Add deadline</button></div>
  <div class="filters">${filterKeys().map(k => `<button class="fchip c-${k}" data-f="${k}" aria-pressed="${filt[k] !== false}"><i></i>${esc(catName(k))}</button>`).join("")}<button class="btn" id="hidedone" aria-pressed="${hideDone}">Hide done</button><button class="btn" id="jumpnow">Jump to this week</button></div>`;
  let wk = "";
  list.forEach(x => {
    const mon = add(x.date, -((dow(x.date) + 6) % 7));
    if (mon !== wk) {
      if (wk) html += "</section>";
      wk = mon; const brk = inBreak(mon);
      html += `<div class="wk" id="w${mon}"><b>Week of ${esc(fmtD(mon, { month: "short", day: "numeric" }))}</b>${brk ? " · " + esc(brk.name) : ""}</div><section class="card">`;
    }
    html += dlRow(x, true);
  });
  html += wk ? "</section>" : `<div class="empty">${DL.length ? "Nothing matches these filters." : "No deadlines yet. Add them with + Add deadline, or paste a list below."}</div>`;
  V.innerHTML = html + `<p class="foot">${esc(WINTER.notes)}</p>`;
  V.append(importFold(EV)); // deadline-import.js: paste a whole syllabus at once
}
const legend = () => `<div class="legend">${[...COURSES.map(c => c.key), "chore"].map(k => `<span class="c-${k}"><i></i>${esc(catName(k))}</span>`).join("")}</div>`;
