/* Course tabs: Plan (deadlines, must-dos, "can you do it?" checklists, free cards) and Grade calculator. */

/* Shown when a course tab has no content yet: says exactly where to add it. */
const todo = (k, what, field) => `<section class="card"><div class="pg-pad todo-note">No ${what} for ${esc(COURSE[k].code)} yet. They go in <code>data/courses/${k}.js</code>, in <code>${field}</code>.</div></section>`;

/* ---------- Plan ---------- */
const planCheckId = (k, ex, t) => `p.${k}.${slug(ex).slice(0, 12)}.${slug(t)}`;
const planMustId = (k, t) => `p.${k}.must.${slug(t)}`;
const planRow = (k, id, t, d) => `<div class="row task c-${k}${done[id] ? " done" : ""}" style="grid-template-columns:22px minmax(0,1fr)"><input type="checkbox" data-id="${id}" aria-label="Done: ${esc(t)}"${done[id] ? " checked" : ""}><div><div class="tt" style="font-weight:500">${esc(t)}</div>${d ? `<div class="dd">${esc(d)}</div>` : ""}</div></div>`;

// The next exam as a boss (js/score-academics.js): every half hour studied for the course in its last two weeks takes one off.
function bossCard(k) {
  const x = DL.find(x => x.c === k && x.kind === "exam" && x.hp && x.date >= TODAY && !done[x.id]); if (!x) return "";
  const b = bossState(EV, x.from, tickedDeadlines(EV)), hits = b.hp - b.left, opens = fmtD(b.opens, { month: "short", day: "numeric" });
  return card(`Boss: ${esc(x.t)}`, `${hits} of ${b.hp} hits`, `<div class="pg-pad"><div class="hpbar c-${k}"><i style="width:${hits / b.hp * 100}%"></i></div><p class="pq-note" style="margin:10px 0 0">${TODAY < b.opens ? `Study from ${esc(opens)} on counts.` : b.left ? "Each half hour of study is one hit." : "Worn down. Tick the exam once you've written it."} Beating it gives ${ACADEMICS.boss.bonusXp} bonus XP.</p></div>`);
}

function renderPlan(k) {
  const c = COURSE[k], pl = c.plan;
  const ups = DL.filter(x => x.c === k && x.date >= TODAY), past = DL.filter(x => x.c === k && x.date < TODAY && !done[x.id]);
  const mustIds = pl.must.map(m => planMustId(k, m[0]));
  const checkIds = pl.check.flatMap(([ex, gs]) => gs.flatMap(g => g.slice(1).map(t => planCheckId(k, ex, t))));
  const pa = prog([...mustIds, ...checkIds]);
  const checks = pl.check.map(([ex, gs]) => {
    const p = prog(gs.flatMap(g => g.slice(1).map(t => planCheckId(k, ex, t))));
    return `<section class="card"><h3>Can you do it? ${esc(ex)}<span>${p.c} of ${p.t}</span></h3><div class="focus">Tick only when you can do it on paper, without notes, in under 5 minutes.</div>${gs.map(g => `<div class="cp-sub">${esc(g[0])}</div>` + g.slice(1).map(t => planRow(k, planCheckId(k, ex, t), t)).join("")).join("")}</section>`;
  }).join("");
  const empty = !pl.cards.length && !pl.must.length && !pl.check.length;
  V.innerHTML = `<div class="nav"><h2>${esc(c.code)} master plan</h2>${pa.t ? `<span class="sub">${pa.c} of ${pa.t} ticked</span><span class="pbar"><i style="width:${pa.p}%"></i></span>` : `<span class="sub">${esc(c.name)}</span>`}</div>
  <div class="cp-grid">
    <div class="cp-col">
      ${bossCard(k)}
      ${card("Coming up", ups.length, listOr(ups, x => dlRow(x, true)))}
      ${past.length ? card("Still open from earlier", past.length, past.map(x => dlRow(x, true)).join("")) : ""}
      ${pl.cards.map(x => `<section class="card"><h3>${esc(x.title)}${x.sub ? `<span>${esc(x.sub)}</span>` : ""}</h3><div class="pg-pad sg-b">${x.html}</div></section>`).join("")}
      ${pl.must.length ? `<section class="card"><h3>Must-dos</h3>${pl.must.map(m => planRow(k, planMustId(k, m[0]), m[0], m[1])).join("")}</section>` : ""}
    </div>
    <div class="cp-col">${checks}${empty ? todo(k, "plan cards, must-dos or checklists", "plan") : ""}</div>
  </div>`;
}

/* ---------- Grade: one calculator for every course, driven by grade.parts in the course file ----------
   grade: { note, parts: [{ name, weight, score?, note? }], scale?: [[minPercent, "A+"], ...] }
   schemes?: [{ name, weights: [one per part, same order] }] for "whichever scheme is higher" courses;
   parts[].weight is then only the fallback, and the best scheme for you is always the one used.
   score is your % on that part if you know it; the inputs below override it and are saved. */
let gradeIn = {};
RELOAD.push(() => { gradeIn = LS.get("grade", {}); });
const DEFAULT_TARGETS = [[50, "a pass (50%)"], [60, "60%"], [70, "70%"], [80, "80%"], [90, "90%"]];
const gradeVal = (k, i, part) => { const v = (gradeIn[k] || {})[i]; return v != null ? v : part.score ?? null; };
const gradeSchemes = g => g.schemes || [{ name: "", weights: g.parts.map(p => p.weight) }];
const partWeights = (g, i) => [...new Set(gradeSchemes(g).map(s => s.weights[i]))].join("% or ") + "%";
function schemeCalc(k, scheme) {
  const w = scheme.weights;
  let banked = 0, counted = 0;
  COURSE[k].grade.parts.forEach((p, i) => { const v = gradeVal(k, i, p); if (v != null) { banked += w[i] * v / 100; counted += w[i]; } });
  const total = w.reduce((s, x) => s + x, 0);
  return { name: scheme.name, weights: w, banked, counted, total, rest: total - counted, now: counted ? banked / counted * 100 : null };
}
/* Every scheme worked out, plus the best one for you so far (highest average). */
function gradeCalc(k) {
  const g = COURSE[k].grade, all = gradeSchemes(g).map(s => schemeCalc(k, s));
  const best = all.reduce((a, b) => (b.now ?? -1) > (a.now ?? -1) + 1e-9 ? b : a);
  const letter = pct => { const r = (g.scale || []).find(([m]) => pct >= m - 1e-9); return r ? r[1] : null; };
  return { ...best, all, letter };
}
function gradeNeed(k) {
  const g = COURSE[k].grade, r = gradeCalc(k);
  const targets = g.scale ? g.scale.slice().reverse() : DEFAULT_TARGETS;
  if (!r.rest) return `<span>Every part has a mark</span><b>${r.now.toFixed(1)}%</b>`;
  return targets.map(([m, l]) => {
    // The higher scheme counts, so the easiest scheme decides. Weights may not add up to exactly 100.
    const need = Math.min(...r.all.map(s => (m * s.total / 100 - s.banked) / s.rest * 100));
    const txt = need <= 0 ? "secured" : need > 100 ? "out of reach" : `${Math.ceil(need - 1e-9)}% average`;
    return `<span>${esc(l)}</span><b class="${need > 100 ? "px-weak" : ""}">${txt}</b>`;
  }).join("");
}
const gradePts = (k, i, r) => { const v = gradeVal(k, i, COURSE[k].grade.parts[i]); return v != null ? (r.weights[i] * v / 100).toFixed(2) : "—"; };
const gradeSchemeTxt = r => r.all.length > 1 && r.now != null ? `Using ${r.name}, the better one for you so far.` : "";
function renderGrade(k) {
  const c = COURSE[k], g = c.grade;
  if (!g || !g.parts || !g.parts.length) { V.innerHTML = `<div class="nav"><h2>${esc(c.code)} grade</h2></div>` + todo(k, "grade weights", "grade"); return; }
  const r = gradeCalc(k);
  V.innerHTML = `<div class="nav"><h2>${esc(c.code)} grade</h2><span class="sub">${r.counted} of ${r.total}% of the course has a mark</span></div>
  <div class="pg-grid">
    <section class="card"><h3>Your marks<span>type your % for each part</span></h3><div class="pg-pad"><div class="pq-tw"><table class="pq-tbl"><tr><th>Part</th><th>Weight</th><th>You (%)</th><th>Points</th></tr>${g.parts.map((p, i) => { const v = gradeVal(k, i, p); return `<tr><td>${esc(p.name)}${p.note ? `<br><small class="sub">${esc(p.note)}</small>` : ""}</td><td>${partWeights(g, i)}</td><td><input type="number" min="0" max="100" step="0.1" value="${v ?? ""}" placeholder="—" data-grade="${k}|${i}" aria-label="${esc(p.name)} percent" style="width:72px"></td><td id="gp-${i}">${gradePts(k, i, r)}</td></tr>`; }).join("")}</table></div>
    ${g.note ? `<p class="pq-note" style="margin:8px 0 0">${esc(g.note)}</p>` : ""}</div></section>
    <div style="display:grid;gap:18px">
      <section class="card"><h3>Where you stand</h3><div class="pg-pad"><div class="pg-big" id="g-now">${gradeNowTxt(k)}</div><p class="pq-note" style="margin:10px 0 0">Your average on the parts with a mark. Points banked: <b id="g-bank">${r.banked.toFixed(2)}</b> of ${r.total}. <span id="g-scheme">${esc(gradeSchemeTxt(r))}</span></p></div></section>
      <section class="card"><h3>Needed on the rest<span id="g-rest">${r.rest}% of the course left</span></h3><div class="pg-pad"><div class="pg-need" id="g-need">${gradeNeed(k)}</div></div></section>
    </div>
  </div>`;
}
const gradeNowTxt = k => { const r = gradeCalc(k); if (r.now == null) return "—"; const l = r.letter(r.now); return r.now.toFixed(1) + "%" + (l ? " · " + l : ""); };
INPUT_HANDLERS.push(i => {
  if (!i.dataset || !i.dataset.grade) return false;
  const [k, idx] = i.dataset.grade.split("|");
  const v = i.value === "" ? null : Math.max(0, Math.min(100, parseFloat(i.value)));
  gradeIn = { ...gradeIn, [k]: { ...(gradeIn[k] || {}), [idx]: Number.isNaN(v) ? null : v } };
  save("grade", gradeIn);
  const r = gradeCalc(k);
  COURSE[k].grade.parts.forEach((p, j) => { $("gp-" + j).textContent = gradePts(k, j, r); });   // the best scheme may have changed
  $("g-scheme").textContent = gradeSchemeTxt(r);
  $("g-now").textContent = gradeNowTxt(k); $("g-bank").textContent = r.banked.toFixed(2);
  $("g-rest").textContent = r.rest + "% of the course left"; $("g-need").innerHTML = gradeNeed(k);
  return true;
});
