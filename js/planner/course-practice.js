/* Course tabs: Practice (show-answer questions you mark got/missed), Practice exams (timed,
   auto-marked, attempts saved) and Exam review (built from your latest attempt). Ported from Fall. */

/* ---------- Practice ----------
   practice: { note: "html", sets: [["m1", "Midterm 1"]], questions: [{ id?, x: "m1", n: 1, t: "title", b: "html", a: "html" }] } */
let pqMarks = {}, pqF = "all", pqOpen = {}, pqSetBy = {};
const pqId = (k, q) => k + "." + (q.id || (q.x || "all") + "." + q.n);
function renderPractice(k) {
  const c = COURSE[k], pr = c.practice, PQ = pr.questions, SETS = pr.sets.length ? [...pr.sets, ["all", "All"]] : [["all", "All"]];
  if (!PQ.length) { V.innerHTML = `<div class="nav"><h2>${esc(c.code)} practice</h2></div>` + todo(k, "practice questions", "practice.questions"); return; }
  const set = SETS.some(x => x[0] === pqSetBy[k]) ? pqSetBy[k] : SETS[0][0];
  const scope = PQ.filter(q => set === "all" || q.x === set);
  const list = scope.filter(q => { const m = pqMarks[pqId(k, q)]; return pqF === "all" || (pqF === "miss" ? m === "miss" : !m); });
  const got = scope.filter(q => pqMarks[pqId(k, q)] === "got").length, pc = scope.length ? Math.round(got / scope.length * 100) : 0;
  V.innerHTML = `<div class="nav"><h2>${esc(c.code)} practice</h2><span class="sub">${got} of ${scope.length} marked got it</span><span class="pbar"><i style="width:${pc}%"></i></span></div>
  <div class="pq-filters">${SETS.length > 1 ? SETS.map(([sk, l]) => `<button class="btn" data-pqset="${sk}" aria-pressed="${set === sk}">${esc(l)}</button>`).join("") : ""}<span style="width:8px"></span>${[["all", "Every question"], ["todo", "Not marked"], ["miss", "Missed only"]].map(([f, l]) => `<button class="btn" data-pqf="${f}" aria-pressed="${pqF === f}">${l}</button>`).join("")}</div>
  ${pr.note ? `<p class="pq-note">${pr.note}</p>` : ""}
  <section class="card">${list.length ? list.map(q => { const id = pqId(k, q), m = pqMarks[id]; return `<div class="pq"><div class="pq-h"><span class="pq-n">${esc((SETS.find(x => x[0] === q.x) || ["", ""])[1])} · Q${q.n}</span><span class="pq-t">${esc(q.t)}</span>${m ? `<span class="pq-pill ${m}">${m === "got" ? "Got it" : "Missed"}</span>` : ""}</div><div class="pq-b">${q.b}</div><div class="pq-acts"><button class="btn" data-pqopen="${id}" aria-expanded="${!!pqOpen[id]}">${pqOpen[id] ? "Hide answer" : "Show answer"}</button><button class="btn pq-mk got" data-pqmark="${id}" data-val="got" aria-pressed="${m === "got"}">Got it</button><button class="btn pq-mk miss" data-pqmark="${id}" data-val="miss" aria-pressed="${m === "miss"}">Missed it</button></div>${pqOpen[id] ? `<div class="pq-ans">${q.a}</div>` : ""}</div>`; }).join("") : '<div class="empty">Nothing matches this filter.</div>'}</section>`;
}
CLICK_HANDLERS.push(t => {
  const d = t.dataset;
  if (d.pqset) { pqSetBy[view.split(".")[0]] = d.pqset; render(); return true; }
  if (d.pqf) { pqF = d.pqf; render(); return true; }
  if (d.pqopen) { pqOpen[d.pqopen] = !pqOpen[d.pqopen]; render(); return true; }
  if (d.pqmark) {
    const { [d.pqmark]: was, ...rest } = pqMarks;
    pqMarks = was === d.val ? rest : { ...pqMarks, [d.pqmark]: d.val };
    save("marks", pqMarks); render(); return true;
  }
  return false;
});

/* ---------- Practice exams ----------
   exams: [{ id: "s-m1a" (unique across all courses), title, sub, min: 50, qs: [XQ(topic, q, code, options, answerIndex, why)] }]
   Saved per exam id: { att: [...], cur: in-progress attempt, last: last submitted attempt }. */
let pxSt = {}, pxOpen = {}, pxArm = false, pxTick = null;
RELOAD.push(() => { pqMarks = LS.get("marks", {}); pxSt = LS.get("exams", {}); });
const pxSave = () => save("exams", Object.fromEntries(Object.entries(pxSt).filter(([, r]) => r.cur || r.last || r.att.length))); // not the ones only looked at
const pxFind = id => { for (const c of COURSES) { const e = c.exams.find(x => x.id === id); if (e) return e; } return null; };
const pxRec = id => pxSt[id] || (pxSt[id] = { att: [], cur: null, last: null });
const pxFmt = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
const pxCode = c => c ? `<pre>${esc(c)}</pre>` : "";
const pxBand = pc => pc >= 75 ? "ok" : pc >= 60 ? "warn" : "bad";
function pxStart(id, missedOnly) {
  const e = pxFind(id), r = pxRec(id);
  let qs = e.qs.map((_, i) => i);
  if (missedOnly && r.last) qs = qs.filter(i => r.last.ans[i] !== e.qs[i].a);
  r.cur = { t0: Date.now(), ans: {}, qs, mins: Math.max(5, Math.round(e.min * qs.length / e.qs.length)) };
  pxOpen[id] = "run"; pxArm = false; pxSave(); render(); window.scrollTo(0, 0);
}
function pxSubmit(id) {
  const e = pxFind(id), r = pxRec(id), c = r.cur; if (!c) return;
  const s = c.qs.filter(i => c.ans[i] === e.qs[i].a).length, sec = (Date.now() - c.t0) / 1000;
  r.last = { ans: c.ans, qs: c.qs, s, n: c.qs.length, sec, d: TODAY };
  r.att.push({ d: TODAY, s, n: c.qs.length, sec: Math.round(sec), full: c.qs.length === e.qs.length });
  r.cur = null; pxOpen[id] = "rev"; pxArm = false; pxSave(); render(); window.scrollTo(0, 0);
}
function pxTopics(e, L) {
  const m = {};
  L.qs.forEach(i => { const t = e.qs[i].t; m[t] = m[t] || [0, 0]; m[t][1]++; if (L.ans[i] === e.qs[i].a) m[t][0]++; });
  return Object.entries(m);
}
function renderPX(k) {
  clearInterval(pxTick);
  const c = COURSE[k], list = c.exams;
  if (!list.length) { V.innerHTML = `<div class="nav"><h2>${esc(c.code)} practice exams</h2></div>` + todo(k, "practice exams", "exams"); return; }
  const run = list.find(e => pxOpen[e.id] === "run" && pxRec(e.id).cur), rev = list.find(e => pxOpen[e.id] === "rev" && pxRec(e.id).last);
  if (run) return pxRun(k, run);
  if (rev) return pxRev(k, rev);
  V.innerHTML = `<div class="nav"><h2>${esc(c.code)} practice exams</h2><span class="sub">Timed, auto-marked, every attempt saved</span></div>
  <p class="pq-note">Do these like the real thing: only what the real exam allows, timer running, no peeking at the crash course. When you submit you get your score, a topic breakdown and the reason behind every answer. Then retake just the ones you missed.</p>
  <div style="display:grid;gap:14px">${list.map(e => {
    const r = pxRec(e.id), b = r.att.filter(a => a.full).reduce((m, a) => Math.max(m, a.s), -1);
    return `<section class="card"><h3>${esc(e.title)}<span>${esc(e.sub || "")}</span></h3><div class="pg-pad" style="display:grid;gap:10px">
    <div class="px-stats"><span><b>${e.qs.length}</b> questions</span><span><b>${e.min}</b> min</span><span>Best <b>${b < 0 ? "—" : b + "/" + e.qs.length + " (" + Math.round(b / e.qs.length * 100) + "%)"}</b></span><span>Attempts <b>${r.att.length}</b></span></div>
    ${r.att.length ? `<div class="px-hist">${r.att.slice(-6).map(a => `<span title="${esc(a.d)}">${a.full ? "" : "missed-only · "}${a.s}/${a.n} · ${pxFmt(a.sec)}</span>`).join("")}</div>` : ""}
    <div class="pq-acts">${r.cur ? `<button class="btn primary" data-pxgo="${e.id}">Resume (${Object.keys(r.cur.ans).length}/${r.cur.qs.length} answered)</button>` : `<button class="btn primary" data-pxstart="${e.id}">Start exam</button>`}
    ${r.last ? `<button class="btn" data-pxrev="${e.id}">Review last attempt</button>` : ""}${r.last && r.last.s < r.last.n ? `<button class="btn" data-pxmiss="${e.id}">Retake the ${r.last.n - r.last.s} I missed</button>` : ""}</div></div></section>`;
  }).join("")}</div>`;
}
function pxRun(k, e) {
  const c = pxRec(e.id).cur, n = c.qs.length, answered = Object.keys(c.ans).length;
  V.innerHTML = `<div class="nav px-bar"><h2>${esc(e.title)}</h2><span class="sub" id="px-done">${answered} of ${n} answered</span><span class="px-timer" id="px-timer"></span><button class="btn" data-pxback="${e.id}">Pause</button></div>
  <section class="card">${c.qs.map((qi, j) => { const q = e.qs[qi]; return `<div class="pq"><div class="pq-h"><span class="pq-n">Q${j + 1}</span><span class="pq-t">${esc(q.t)}</span></div><div class="pq-b"><p>${esc(q.q)}</p>${pxCode(q.c)}</div>
    <div class="cc-opts">${q.o.map((o, oi) => `<button class="cc-opt px-opt" data-pxa="${e.id}|${qi}|${oi}" aria-pressed="${c.ans[qi] === oi}"><b>${"ABCDE"[oi]}</b>${esc(o)}</button>`).join("")}</div></div>`; }).join("")}</section>
  <div class="pq-acts" style="margin-top:14px"><button class="btn primary" id="px-sub" data-pxsub="${e.id}">${answered < n ? `Submit (${n - answered} unanswered)` : "Submit and mark"}</button></div>`;
  const tick = () => {
    const el = $("px-timer"); if (!el) { clearInterval(pxTick); return; }
    const left = c.mins * 60 - (Date.now() - c.t0) / 1000;
    el.textContent = left >= 0 ? pxFmt(left) + " left" : "Over by " + pxFmt(-left);
    el.classList.toggle("over", left < 0); el.classList.toggle("low", left >= 0 && left < 300);
  };
  tick(); pxTick = setInterval(tick, 1000);
}
function pxRev(k, e) {
  revSel[k] = e.id;   // so "Detailed review" opens this exam
  const L = pxRec(e.id).last, pc = Math.round(L.s / L.n * 100);
  V.innerHTML = `<div class="nav"><h2>${esc(e.title)}: results</h2><span class="sub">${esc(L.d)} · ${pxFmt(L.sec)} used of ${e.min} min${L.n < e.qs.length ? " · missed-only retake" : ""}</span><button class="btn" data-pxlist="${e.id}">All exams</button></div>
  <div class="pg-grid"><section class="card"><h3>Score</h3><div class="pg-pad"><div class="pg-big">${L.s}/${L.n}</div><span class="pg-band ${pxBand(pc)}">${pc}%${pc >= 75 ? " · on target" : pc >= 60 ? " · close, fix the misses" : " · redo the crash course lessons below"}</span></div></section>
  <section class="card"><h3>By topic</h3><div class="pg-pad"><div class="pg-need">${pxTopics(e, L).map(([t, [g, n]]) => `<span>${esc(t)}</span><b class="${g === n ? "" : "px-weak"}">${g}/${n}</b>`).join("")}</div></div></section></div>
  <div class="pq-acts" style="margin:14px 0">${L.s < L.n ? `<button class="btn primary" data-pxmiss="${e.id}">Retake the ${L.n - L.s} I missed</button>` : ""}<button class="btn" data-pxstart="${e.id}">Retake the whole exam</button>${L.s < L.n ? `<button class="btn" data-revgo="${k}.review">Detailed review of my mistakes</button>` : ""}</div>
  <section class="card">${L.qs.map((qi, j) => { const q = e.qs[qi], u = L.ans[qi], ok = u === q.a; return `<div class="pq"><div class="pq-h"><span class="pq-n">Q${j + 1}</span><span class="pq-t">${esc(q.t)}</span><span class="pq-pill ${ok ? "got" : "miss"}">${ok ? "Right" : u == null ? "Blank" : "Wrong"}</span></div><div class="pq-b"><p>${esc(q.q)}</p>${pxCode(q.c)}</div>
    <div class="cc-opts">${q.o.map((o, oi) => `<button class="cc-opt${oi === q.a ? " right" : oi === u ? " wrong" : ""}" disabled><b>${"ABCDE"[oi]}</b>${esc(o)}</button>`).join("")}</div><div class="cc-why${ok ? "" : " no"}">${esc(q.w)}</div></div>`; }).join("")}</section>`;
}
CLICK_HANDLERS.push(t => {
  const d = t.dataset;
  if (d.pxstart) { pxStart(d.pxstart, false); return true; }
  if (d.pxmiss) { pxStart(d.pxmiss, true); return true; }
  if (d.pxgo) { pxOpen[d.pxgo] = "run"; render(); return true; }
  if (d.pxrev) { pxOpen[d.pxrev] = "rev"; render(); window.scrollTo(0, 0); return true; }
  if (d.pxback || d.pxlist) { pxOpen[d.pxback || d.pxlist] = null; render(); return true; }
  if (d.pxa) {
    const [id, qi, oi] = d.pxa.split("|"), c = pxRec(id).cur; if (!c) return true;
    const q = +qi, o = +oi;
    if (c.ans[q] === o) delete c.ans[q]; else c.ans[q] = o;
    pxSave();
    t.parentNode.querySelectorAll(".px-opt").forEach(b => b.setAttribute("aria-pressed", String(b === t && c.ans[q] === o)));
    const n = c.qs.length, answered = Object.keys(c.ans).length;
    $("px-done").textContent = answered + " of " + n + " answered";
    $("px-sub").textContent = answered < n ? `Submit (${n - answered} unanswered)` : "Submit and mark";
    pxArm = false; return true;
  }
  if (d.pxsub) {
    const c = pxRec(d.pxsub).cur;
    if (c && Object.keys(c.ans).length < c.qs.length && !pxArm) { pxArm = true; t.textContent = "Some are blank. Click again to submit anyway"; return true; }
    pxSubmit(d.pxsub); return true;
  }
  return false;
});

/* ---------- Exam review ----------
   review: { topics: { "Topic name": { html: "what you need to know", drill: [{ q, c, o, a, w }] } },
             miss:   { "examId:questionIndex": "why the tempting wrong answer is wrong" } } */
let revSel = {}, revDrill = {};
const bars = (items, max, unit = "") => `<div class="wd-bars">${items.map(([l, v, cls]) => `<div class="wd-bar"><span>${esc(l)}</span><div><i class="${cls || ""}" style="width:${Math.max(0, Math.min(100, v / max * 100))}%"></i></div><b>${v}${unit}</b></div>`).join("")}</div>`;
function renderReview(k) {
  const c = COURSE[k], withLast = c.exams.filter(e => pxRec(e.id).last);
  if (!withLast.length) { V.innerHTML = `<div class="nav"><h2>${esc(c.code)} exam review</h2></div><section class="card"><div class="pg-pad">Take a practice exam first (Practice exams tab). This page then builds a review of the topics you missed.</div></section>`; return; }
  const id = revSel[k] && withLast.some(e => e.id === revSel[k]) ? revSel[k] : withLast.reduce((m, e) => pxRec(e.id).last.d >= pxRec(m.id).last.d ? e : m).id, e = pxFind(id), L = pxRec(id).last;
  const by = {};
  L.qs.forEach(i => { const t = e.qs[i].t; by[t] = by[t] || { g: 0, n: 0, miss: [] }; by[t].n++; if (L.ans[i] === e.qs[i].a) by[t].g++; else by[t].miss.push(i); });
  const topics = Object.entries(by).sort((a, b) => a[1].g / a[1].n - b[1].g / b[1].n || b[1].miss.length - a[1].miss.length);
  const weak = topics.filter(([, v]) => v.miss.length), solid = topics.filter(([, v]) => !v.miss.length);
  const pc = Math.round(L.s / L.n * 100), missAll = weak.reduce((a, [, v]) => a + v.miss.length, 0);
  const missRow = i => { const q = e.qs[i], u = L.ans[i], why = c.review.miss[id + ":" + i]; return `<div class="rv-miss"><div class="pq-b"><p><b>Q${L.qs.indexOf(i) + 1}.</b> ${esc(q.q)}</p>${pxCode(q.c)}</div>
      <div class="rv-ans"><div class="rv-you"><span>You picked</span>${u == null ? "(blank)" : esc(q.o[u])}</div><div class="rv-ok"><span>Correct</span>${esc(q.o[q.a])}</div></div>
      ${why ? `<div class="cc-why no"><b>Why your answer is wrong:</b> ${esc(why)}</div>` : ""}<div class="cc-why">${esc(q.w)}</div></div>`; };
  const drill = (t, T) => T.drill && T.drill.length ? `<div><div class="ll-h">Drill: new questions on exactly this</div>${T.drill.map((dq, j) => { const key = id + "|" + t + "|" + j, pick = revDrill[key]; return `<div class="rv-dq"><div class="pq-b"><p><b>${j + 1}.</b> ${esc(dq.q)}</p>${pxCode(dq.c)}</div><div class="cc-opts">${dq.o.map((o, oi) => `<button class="cc-opt${pick != null ? (oi === dq.a ? " right" : oi === pick ? " wrong" : "") : ""}" data-rvd="${esc(key)}|${oi}" ${pick != null ? "disabled" : ""}><b>${"ABCDE"[oi]}</b>${esc(o)}</button>`).join("")}</div>${pick != null ? `<div class="cc-why${pick === dq.a ? "" : " no"}">${pick === dq.a ? "Right. " : "Not quite. "}${esc(dq.w)}</div>` : ""}</div>`; }).join("")}</div>` : "";
  V.innerHTML = `<div class="nav"><h2>${esc(c.code)} exam review</h2><span class="sub">Built from your latest attempt</span></div>
  ${withLast.length > 1 ? `<div class="pq-filters">${withLast.map(x => `<button class="btn" data-revx="${k}:${x.id}" aria-pressed="${x.id === id}">${esc(x.title)}</button>`).join("")}</div>` : ""}
  <div class="pg-grid"><section class="card"><h3>${esc(e.title)}<span>${esc(L.d)} · ${pxFmt(L.sec)} of ${e.min} min</span></h3><div class="pg-pad"><div class="pg-big">${L.s}/${L.n}</div><span class="pg-band ${pxBand(pc)}">${pc}%</span>
   <p class="pq-note" style="margin:10px 0 0">${missAll} missed. ${weak.length ? `Biggest gaps, in order: <b>${weak.map(([t]) => esc(t)).join(", ")}</b>.` : "No gaps."} ${solid.length ? `Solid: ${solid.map(([t, v]) => esc(t) + " " + v.g + "/" + v.n).join(", ")}.` : ""}</p>
   <div class="pq-acts" style="margin-top:10px">${missAll ? `<button class="btn primary" data-revretake="${id}">Retake just these ${missAll}</button>` : ""}<button class="btn" data-revgo="${k}.exam">All practice exams</button></div></div></section>
  <section class="card"><h3>By topic<span>worst first</span></h3><div class="pg-pad">${bars(topics.map(([t, v]) => [t, Math.round(v.g / v.n * 100), v.g === v.n ? "u" : v.g / v.n >= 0.6 ? "e" : "t"]), 100, "%")}</div></section></div>
  ${weak.map(([t, v]) => { const T = c.review.topics[t] || {}; return `<section class="card rv-topic" style="margin-top:16px"><h3>${esc(t)}<span>${v.g}/${v.n} right · ${v.miss.length} missed</span></h3><div class="pg-pad" style="display:grid;gap:16px">
    ${T.html ? `<div class="rv-learn"><div class="ll-h">What you need to know</div>${T.html}</div>` : ""}
    <div><div class="ll-h">Your mistakes</div>${v.miss.map(missRow).join("")}</div>${drill(t, T)}</div></section>`; }).join("")}`;
}
CLICK_HANDLERS.push(t => {
  const d = t.dataset;
  if (d.revx) { const [k, id] = d.revx.split(":"); revSel[k] = id; render(); return true; }
  if (d.revretake) { pxStart(d.revretake, true); setView(view.split(".")[0] + ".exam"); return true; }
  if (d.revgo) { setView(d.revgo); return true; }
  if (d.rvd) { const p = d.rvd.split("|"), oi = +p.pop(); revDrill[p.join("|")] = oi; const y = window.scrollY; render(); window.scrollTo(0, y); return true; }
  return false;
});
