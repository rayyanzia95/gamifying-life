/* Course tabs: Crash course (lessons with checks) and Study guide (topic-by-topic notes).
   Same layout as the Fall planner. Lesson and section fields hold HTML written by you or Claude
   (trusted content, not escaped); titles are escaped. Every lesson field except id and t is optional. */

/* ---------- Crash course ---------- */
let ccAns = {}, ccSelBy = {}, ccStep = {};
const ccScore = l => {
  let a = 0, c = 0;
  (l.checks || []).forEach((q, i) => { const v = ccAns[l.id + "." + i]; if (v != null) { a++; if (v === q.a) c++; } });
  return { a, c, t: (l.checks || []).length };
};
const ccGroups = c => c.lessonGroups.length ? c.lessonGroups : [["", "Lessons"]];
const ccInGroup = (c, g) => c.lessonGroups.length ? c.lessons.filter(x => x.ex === g) : c.lessons;
const sec = (label, body) => `<div class="cc-sec"><div class="cc-lbl">${label}</div>${body}</div>`;

function ccCheck(l, q, qi) {
  const key = l.id + "." + qi, v = ccAns[key];
  const opts = q.opts.map((o, oi) => {
    const cls = v == null ? "" : oi === q.a ? " right" : oi === v ? " wrong" : "";
    return `<button class="cc-opt${cls}" data-ccq="${key}" data-cco="${oi}"${v != null ? " disabled" : ""}><b>${"ABCDE"[oi]}</b> ${o}</button>`;
  }).join("");
  const why = v == null ? "" : `<div class="cc-why ${v === q.a ? "ok" : "no"}"><b>${v === q.a ? "Correct." : "Not quite. The answer is " + "ABCDE"[q.a] + "."}</b> ${q.why || ""}</div>`;
  return `<div class="cc-q"><div class="cc-qt"><span class="pq-n">Check ${qi + 1}</span> ${q.q}</div><div class="cc-opts">${opts}</div>${why}</div>`;
}
function ccGuided(l) {
  const g = l.guided, st = ccStep[l.id] || 0;
  return sec("Try it with me", `<div class="pq-b">${g.q}</div>
    <ol class="cc-steps">${g.steps.slice(0, st).map(s => `<li>${s}</li>`).join("")}</ol>
    ${st > g.steps.length ? `<div class="cc-why ok"><b>Answer:</b> ${g.ans}</div>` : ""}
    <div class="pq-acts">${st <= g.steps.length ? `<button class="btn" data-ccstep="${l.id}">${st === 0 ? "Show step 1" : st < g.steps.length ? "Show step " + (st + 1) : "Show the answer"}</button>` : ""}${st > 0 ? `<button class="btn" data-ccreset="${l.id}">Start over</button>` : ""}</div>
    ${st === 0 ? `<p class="pq-note" style="margin:8px 0 0">Try it on paper first, then reveal one step at a time to check your thinking.</p>` : ""}`);
}
function ccLesson(l, c) {
  const ul = xs => `<ul class="cc-ul">${xs.map(x => `<li>${x}</li>`).join("")}</ul>`, sc = ccScore(l);
  return [
    l.plain && sec("The big idea, in plain words", `<div class="pq-b"><p>${l.plain}</p></div>`),
    l.sym && sec(esc(l.symTitle || "What the symbols mean"), `<div class="pq-tw"><table class="pq-tbl"><thead><tr>${(l.symHead || ["Symbol", "What it means", "Units"]).map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${l.sym.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2] || ""}</td></tr>`).join("")}</tbody></table></div>`),
    l.formulas && sec("The formulas, one at a time", `<div class="fc-grid">${l.formulas.map(f => `<div class="fc"><div class="fc-f">${f.f}</div>${f.say ? `<div class="fc-say">${f.say}</div>` : ""}<div class="fc-n">${f.name}${f.sheet == null ? "" : f.sheet ? `<span class="fc-tag">on the sheet</span>` : `<span class="fc-tag no">memorize</span>`}</div>${f.letters ? `<div class="fc-r"><b>Letters</b> ${f.letters}</div>` : ""}${f.use ? `<div class="fc-r"><b>Use it when</b> ${f.use}</div>` : ""}${f.ex ? `<div class="fc-r fc-ex"><b>Example</b> ${f.ex}</div>` : ""}</div>`).join("")}</div>`),
    ...(l.deep || []).map(d => sec("Explained slowly: " + esc(d.title), `<div class="pq-b cc-deep">${d.body}</div>`)),
    l.learn && sec("Learn it (short summary)", ul(l.learn)),
    l.vids && sec("Watch (videos)", `<ul class="cc-ul">${l.vids.map(([t, u, n]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>${n ? ` <span class="fig-cap">· ${esc(n)}</span>` : ""}</li>`).join("")}</ul>`),
    ...(l.figs || []).map(f => sec("Diagram: " + esc(f.title), `<div class="fig">${f.svg}</div>${f.cap ? `<p class="fig-cap">${f.cap}</p>` : ""}`)),
    l.shown && sec("Worked example: " + esc(l.shown.title), `<div class="pq-b">${l.shown.body}</div>`),
    ...(l.more || []).map(m => sec("Worked example: " + esc(m.title), `<div class="pq-b">${m.body}</div>`)),
    ...(l.qtypes || []).map((q, qi) => sec(`Question type ${qi + 1}: ${esc(q.title)}`, `<div class="pq-b"><p><b>How to spot it:</b> ${q.spot}</p><p style="margin-top:6px"><b>Method</b></p><ol class="cc-steps">${q.steps.map(s => `<li>${s}</li>`).join("")}</ol><details class="qt-ex"><summary><b>Worked example</b> (try it first, then open): ${q.ex.q}</summary><ol class="cc-steps">${q.ex.work.map(s => `<li>${s}</li>`).join("")}</ol><div class="cc-why ok"><b>Answer:</b> ${q.ex.ans}</div></details></div>`)),
    l.guided && ccGuided(l),
    l.checks && l.checks.length && sec(`Check yourself<span class="cc-sc">${sc.a ? sc.c + " of " + sc.t + " right" : ""}</span>`, l.checks.map((q, qi) => ccCheck(l, q, qi)).join("") + (sc.a ? `<div class="pq-acts"><button class="btn" data-ccclear="${l.id}">Clear my answers for this lesson</button></div>` : "")),
    l.links && sec("Read more (other sources)", `<ul class="cc-ul">${l.links.map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("")}</ul>`),
    l.traps && sec("Exam traps", ul(l.traps)),
    l.sheet && sec(esc(c.recapTitle || "Copy onto your cheat sheet"), `<div class="cc-sheet">${esc(l.sheet).replace(/&lt;(\/?)sub&gt;/g, "<$1sub>")}</div>`),
  ].filter(Boolean).join("");
}
function renderCC(k) {
  const c = COURSE[k], CC = c.lessons, GR = ccGroups(c);
  if (!CC.length) { V.innerHTML = `<div class="nav"><h2>${esc(c.code)} crash course</h2></div>` + todo(k, "lessons", "lessons"); return; }
  let ccSel = ccSelBy[k];
  if (!ccSel || !CC.some(l => l.id === ccSel)) { const firstOpen = CC.find(l => ccScore(l).a < ccScore(l).t); ccSel = ccSelBy[k] = (firstOpen || CC[0]).id; }
  const ordered = GR.flatMap(g => ccInGroup(c, g[0])), i = ordered.findIndex(l => l.id === ccSel), l = ordered[i];
  const tot = CC.reduce((s, x) => { const q = ccScore(x); s.c += q.c; s.t += q.t; return s; }, { c: 0, t: 0 });
  const chip = x => { const q = ccScore(x); return `<button class="cc-chip${x.id === ccSel ? " sel" : ""}" data-cc="${x.id}"><span>${esc(x.t)}</span><small>${q.a ? q.c + "/" + q.t + " right" : q.t + " checks"}</small></button>`; };
  V.innerHTML = `<div class="nav"><h2>${esc(c.code)} crash course</h2><span class="sub">${tot.c} of ${tot.t} checks right</span><span class="pbar"><i style="width:${tot.t ? Math.round(tot.c / tot.t * 100) : 0}%"></i></span></div>
  <div class="cc-wrap c-${k}">
    <nav class="cc-nav" aria-label="Lessons">${GR.map(([g, lab]) => `<div class="cc-grp">${esc(lab)}</div>` + ccInGroup(c, g).map(chip).join("")).join("")}</nav>
    <article class="cc-main">
      <section class="card"><h3>${i + 1}. ${esc(l.t)}<span>${esc((GR.find(g => g[0] === (l.ex || "")) || ["", ""])[1])}</span></h3>${ccLesson(l, c)}</section>
      <div class="cc-pn">${i > 0 ? `<button class="btn" data-cc="${ordered[i - 1].id}">← ${esc(ordered[i - 1].t)}</button>` : "<span></span>"}${i < ordered.length - 1 ? `<button class="btn" data-cc="${ordered[i + 1].id}">${esc(ordered[i + 1].t)} →</button>` : ""}</div>
    </article>
  </div>`;
}
CLICK_HANDLERS.push(t => {
  const d = t.dataset;
  if (d.cc) { ccSelBy[view.split(".")[0]] = d.cc; render(); window.scrollTo(0, 0); return true; }
  if (d.ccq) { if (ccAns[d.ccq] == null) { ccAns = { ...ccAns, [d.ccq]: +d.cco }; save("cc", ccAns); render(); } return true; }
  if (d.ccstep) { ccStep[d.ccstep] = (ccStep[d.ccstep] || 0) + 1; render(); return true; }
  if (d.ccreset) { ccStep[d.ccreset] = 0; render(); return true; }
  if (d.ccclear) { ccAns = Object.fromEntries(Object.entries(ccAns).filter(([k]) => !k.startsWith(d.ccclear + "."))); save("cc", ccAns); render(); return true; }
  return false;
});

/* ---------- Study guide ----------
   guide: { info: "html shown above the first section", infoTitle, unit: "chapters",
            sections: [{ id, ch, t, intro, secs: [[heading, html]], memo: [], ex: [{ q, a }], traps: [] }] } */
let sgSel = {}, sgDone = {};
RELOAD.push(() => { ccAns = LS.get("cc", {}); sgDone = LS.get("sg", {}); });
function renderSG(k) {
  const c = COURSE[k], G = c.guide.sections;
  if (!G.length) { V.innerHTML = `<div class="nav"><h2>${esc(c.code)} study guide</h2></div>` + todo(k, "study guide sections", "guide.sections"); return; }
  let id = sgSel[k]; if (!id || !G.some(g => g.id === id)) id = sgSel[k] = G[0].id;
  const i = G.findIndex(g => g.id === id), g = G[i], n = G.filter(x => sgDone[k + "." + x.id]).length, dn = !!sgDone[k + "." + g.id];
  const secs = g.secs || [], ex = g.ex || [], memo = g.memo || [], traps = g.traps || [];
  const label = x => (x.ch ? esc(x.ch) + " · " : "") + esc(x.t);
  V.innerHTML = `<div class="nav"><h2>${esc(c.code)} study guide</h2><span class="sub">${n} of ${G.length} ${esc(c.guide.unit)} studied</span><span class="pbar"><i style="width:${Math.round(n / G.length * 100)}%"></i></span></div>
  <div class="cc-wrap c-${k}"><nav class="cc-nav" aria-label="Study guide sections">${G.map(x => `<button class="cc-chip${x.id === id ? " sel" : ""}" data-sgc="${x.id}"><span>${label(x)}</span><small>${sgDone[k + "." + x.id] ? "✓ studied" : (x.secs || []).length + " topics · " + (x.ex || []).length + " worked examples"}</small></button>`).join("")}</nav>
  <article class="cc-main">
  ${i === 0 && c.guide.info ? `<section class="card"><h3>${esc(c.guide.infoTitle || "The exam at a glance")}</h3><div class="cc-sec"><div class="pq-b sg-b">${c.guide.info}</div></div></section>` : ""}
  <section class="card"><h3>${label(g)}<span>${i + 1} of ${G.length}</span></h3>${g.intro ? `<div class="cc-sec"><div class="pq-b sg-b"><p>${g.intro}</p></div></div>` : ""}
  ${secs.map(s => `<div class="cc-sec"><div class="cc-lbl">${s[0]}</div><div class="pq-b sg-b">${s[1]}</div></div>`).join("")}
  ${memo.length ? `<div class="cc-sec"><div class="cc-lbl">Formula sheet vs memorize</div><ul class="cc-ul">${memo.map(m => `<li>${m}</li>`).join("")}</ul></div>` : ""}</section>
  ${ex.length ? `<section class="card"><h3>Exam-style worked examples<span>try on paper first, then open</span></h3>${ex.map((e, j) => `<div class="cc-sec"><div class="pq-b sg-b"><p><b>${j + 1}.</b> ${e.q}</p></div><details class="sg-ans"><summary>Show the worked answer</summary><div class="pq-b sg-b">${e.a}</div></details></div>`).join("")}</section>` : ""}
  ${traps.length ? `<section class="card"><h3>Traps</h3><div class="cc-sec"><ul class="cc-ul">${traps.map(t => `<li>${t}</li>`).join("")}</ul></div></section>` : ""}
  <div class="cc-pn">${i > 0 ? `<button class="btn" data-sgc="${G[i - 1].id}">← ${esc(G[i - 1].ch || G[i - 1].t)}</button>` : "<span></span>"}<button class="btn" data-sgdone="${k}.${g.id}" aria-pressed="${dn}">${dn ? "✓ Studied" : "Mark as studied"}</button>${i < G.length - 1 ? `<button class="btn" data-sgc="${G[i + 1].id}">${esc(G[i + 1].ch || G[i + 1].t)} →</button>` : "<span></span>"}</div>
  </article></div>`;
}
CLICK_HANDLERS.push(t => {
  const d = t.dataset;
  if (d.sgc) { sgSel[view.split(".")[0]] = d.sgc; render(); window.scrollTo(0, 0); return true; }
  if (d.sgdone) { const { [d.sgdone]: was, ...rest } = sgDone; sgDone = was ? rest : { ...sgDone, [d.sgdone]: true }; save("sg", sgDone); render(); return true; }
  return false;
});
