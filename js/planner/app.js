/* The Planner page: state, header (course buttons, sub-tabs), the router and events. Loaded last of js/planner/. */

/* ---------- state ---------- */
let sel = TODAY, month = sel.slice(0, 7), filt = {}, hideDone = false;
let view = LS.get("view", "today");
let openSubj = null, lastPart = {};

const SUBJ_PARTS = [["plan", "Plan"], ["course", "Crash course"], ["guide", "Study guide"], ["practice", "Practice"], ["exam", "Practice exams"], ["review", "Exam review"], ["grade", "Grade"]];
const PART_FN = { plan: renderPlan, course: renderCC, guide: renderSG, practice: renderPractice, exam: renderPX, review: renderReview, grade: renderGrade };
const MAIN_FN = { today: renderToday, week: renderWeek, month: renderMonth, deadlines: renderDeadlines };
const validView = v => !!MAIN_FN[v] || (/^[a-z0-9]+\.[a-z]+$/.test(v) && !!COURSE[v.split(".")[0]] && !!PART_FN[v.split(".")[1]]);

{ const h = location.hash.slice(1); if (validView(h)) view = h; }
if (!validView(view)) view = "today";
if (view.includes(".")) openSubj = view.split(".")[0];

const CHEVRON = '<b><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></b>';
function renderCourseButtons() {
  $("subjbtns").outerHTML = COURSES.map(c => `<button class="subj c-${c.key}" data-subj="${c.key}" aria-expanded="false" aria-label="${esc(c.code)}"><i></i>${esc(c.code).replace(/ (\d+)$/, '<span class="num">$1</span>')}${CHEVRON}</button>`).join("");
}
function renderSubtabs() {
  const st = $("subtabs");
  document.querySelectorAll(".subj").forEach(b => { const k = b.dataset.subj; b.setAttribute("aria-expanded", String(openSubj === k)); b.classList.toggle("on", view.startsWith(k + ".")); });
  if (!openSubj) { st.hidden = true; st.innerHTML = ""; return; }
  st.hidden = false;
  st.innerHTML = `<span class="lbl">${esc(COURSE[openSubj].code)}:</span>` + SUBJ_PARTS.map(([p, l]) => `<button class="tab" role="tab" data-v="${openSubj}.${p}" aria-selected="${view === openSubj + "." + p}">${l}</button>`).join("");
}

/* ---------- "Now" / "Up next" marker on Today ---------- */
function markNow() {
  const m = nowMinutes();
  if (view !== "today" || sel !== todayString()) return;
  const crd = V.querySelector(".card"); if (!crd) return;
  crd.querySelectorAll(".nowpill").forEach(p => p.remove()); crd.querySelectorAll(".row.now").forEach(r => r.classList.remove("now"));
  const bl = day(sel).b.filter(x => x.s != null && x.e != null && x.k !== "fixed");
  let cur = bl.find(x => x.s <= m && m < x.e), lbl = "Now";
  if (!cur) { cur = bl.filter(x => x.s > m).sort((a, b) => a.s - b.s)[0]; lbl = "Up next"; }
  if (!cur) return;
  const row = crd.querySelector(`input[data-id="${CSS.escape(cur.id ?? "")}"]`)?.closest(".row");
  if (!row) return;
  if (lbl === "Now") row.classList.add("now");
  row.querySelector(".tt").insertAdjacentHTML("beforeend", `<span class="nowpill${lbl === "Now" ? "" : " nextpill"}">${lbl}</span>`);
}

/* ---------- render + routing ---------- */
// Also what sync.js calls when the other device changed something.
function render() {
  if (dayPull.held) return; // nothing is drawn again under a finger; letting go does (day-bar.js)
  build();
  document.querySelectorAll(".tabs .tab").forEach(t => t.setAttribute("aria-selected", String(t.dataset.v === view)));
  renderSubtabs(); renderExams();
  if (MAIN_FN[view]) MAIN_FN[view]();
  else { const [k, p] = view.split("."); PART_FN[p](k); }
  try { markNow(); } catch (e) { console.error(e); }
}
function setView(v) {
  if (!validView(v)) v = "today";
  view = v;
  if (v.includes(".")) { const [k, p] = v.split("."); openSubj = k; lastPart[k] = p; }
  save("view", v); history.replaceState(null, "", "#" + v); render(); window.scrollTo(0, 0);
}

/* ---------- events ---------- */
function onClick(e) {
  const s = e.target.closest(".subj");
  if (s) { const k = s.dataset.subj; if (openSubj === k) { openSubj = null; render(); } else setView(k + "." + (lastPart[k] || "plan")); return; }
  const t = e.target.closest("button"); if (!t) return;
  const d = t.dataset;
  if (t.classList.contains("tab")) return setView(d.v);
  if (d.edit) return openEd(d.edit);
  if (d.add) return openEd(null, d.add);
  if (d.go) { sel = d.go; month = sel.slice(0, 7); return setView("today"); }
  if (t.matches(".band button")) return tapBar(t, !!t.closest(".lamps"));
  if (d.id) return toggle(d.id);
  if (d.step != null) { sel = d.step === "0" ? TODAY : add(sel, +d.step); return render(); }
  if (d.wstep != null) { sel = d.wstep === "0" ? TODAY : add(sel, +d.wstep); return render(); }
  if (d.mstep != null) {
    if (d.mstep === "0") month = TODAY.slice(0, 7);
    else { const [y, m] = month.split("-").map(Number), dt = new Date(y, m - 1 + (+d.mstep), 1); month = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}`; }
    return render();
  }
  if (d.f) { filt = { ...filt, [d.f]: filt[d.f] === false }; return render(); }
  if (t.id === "hidedone") { hideDone = !hideDone; return render(); }
  if (t.id === "jumpnow") {
    const mon = add(TODAY, -((dow(TODAY) + 6) % 7)); let el = null;
    for (let i = 0; i < 70 && !el; i += 7) el = $("w" + add(mon, i));
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  for (const h of CLICK_HANDLERS) if (h(t)) return;
}

function start() {
  renderCourseButtons();
  document.addEventListener("click", onClick);
  document.addEventListener("input", e => { for (const h of INPUT_HANDLERS) if (h(e.target)) return; });
  document.addEventListener("change", e => { const i = e.target; if (i.matches('input[type=checkbox][data-id]')) toggle(i.dataset.id); });
  window.addEventListener("hashchange", () => { const h = location.hash.slice(1); if (h !== view && validView(h)) setView(h); });
  render();
  setInterval(markNow, 60000);
  // Roll over to the new day if the page is left open
  setInterval(() => { const t = todayString(); if (t !== TODAY) { if (sel === TODAY) { sel = t; month = t.slice(0, 7); } TODAY = t; render(); } }, 60000);
}
start();
