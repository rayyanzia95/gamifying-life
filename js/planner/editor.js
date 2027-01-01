// The dialog behind + Add, the pencil, and a double click in Week. What it saves is worked out in days.js.

let cur = null; // the row being changed, or null for a new one
const toHM = m => m == null ? "" : pad(Math.floor(m / 60) % 24) + ":" + pad(m % 60);
const fromHM = v => { if (!v) return null; const [h, m] = v.split(":").map(Number); return h * 60 + m; };
const everyWeek = () => Boolean(cur?.repeats && $("f-every").value === "all");

function fillCourseSelect(deadline, keep) {
  const cats = [...ACADEMICS.courses.map(c => c.id), ...Object.keys(ACADEMICS.others)].filter(k => deadline || k !== "uni");
  $("f-c").innerHTML = [...new Set([...cats, ...(keep ? [keep] : [])])].map(k => `<option value="${k}">${esc(catName(k))}</option>`).join("");
  $("f-c").value = keep ?? cats[0];
}
function showFields() {
  const isDeadline = $("f-type").value === "deadline";
  $("f-blk").hidden = isDeadline; $("f-dl").hidden = !isDeadline; $("f-rep").hidden = !cur?.repeats; $("f-date").disabled = everyWeek();
}
function editorSays(text) { $("f-msg").textContent = text; }
function openEd(eid, preset) {
  cur = eid ? ALL[eid] : null;
  if (eid && !cur) return;
  const x = cur, type = x ? (x.type === "deadline" ? "deadline" : x.k === "fixed" ? "fixed" : "task") : preset || "task";
  $("edh").textContent = x ? "Edit" : "Add to your planner";
  [...$("f-type").options].forEach(o => { o.disabled = !!x && (o.value === "cal" || (o.value === "deadline") !== (type === "deadline")); });
  $("f-type").value = type; fillCourseSelect(type === "deadline", x?.c);
  $("f-t").value = x ? x.t : ""; $("f-date").value = x ? x.date : sel;
  $("f-s").value = x && type !== "deadline" ? toHM(x.s) : ""; $("f-e").value = x && type !== "deadline" ? toHM(x.e) : "";
  $("f-time").value = x && type === "deadline" ? x.time : ""; $("f-kind").value = x && type === "deadline" ? x.kind : "assignment";
  $("f-d").value = x ? (type === "deadline" ? x.note : x.own || x.k === "fixed" ? x.d : "") : "";
  $("f-every").value = "one"; $("f-del").hidden = !x; $("f-del").textContent = "Delete"; $("f-del").dataset.arm = "";
  editorSays(""); showFields(); $("ed").showModal(); setTimeout(() => $("f-t").focus(), 30);
}
// Saves with an Undo, closes, and shows the day it is on.
function commitEd(change, words, date) {
  const undo = commitWithUndo(change);
  $("ed").close(); sel = date; month = sel.slice(0, 7);
  render(); showUndo(words, undo, render);
}
$("f-type").addEventListener("change", () => { if ($("f-type").value === "cal") return; fillCourseSelect($("f-type").value === "deadline", cur?.c); showFields(); });
$("f-every").addEventListener("change", showFields);
$("f-cancel").addEventListener("click", () => $("ed").close());
$("edf").addEventListener("submit", e => {
  e.preventDefault();
  const type = $("f-type").value, t = $("f-t").value.trim(), c = $("f-c").value, date = $("f-date").value, x = cur;
  if (!t) return editorSays("Give it a title.");
  if (!date) return editorSays("Pick a date.");
  if (type === "deadline") return commitEd(list => saveDeadline(list, x, { date, time: $("f-time").value.trim() || "Any time", c, kind: $("f-kind").value, t, note: $("f-d").value.trim() }), x ? "Deadline saved" : "Deadline added", date);
  const from = $("f-s").value, to = $("f-e").value, long = from && to ? dayMinutes(to) - dayMinutes(from) : x?.own && x.s != null && x.e != null ? x.e - x.s : Plan.OWN_LONG, every = everyWeek();
  if (long <= 0) return editorSays("The end must be after the start.");
  if (!from && type === "fixed") return editorSays("Give it a start time.");
  if (!from && ACADEMICS.courses.some(k => k.id === c)) return editorSays("Give study a start time, so it can earn XP.");
  if (!from && every) return editorSays("Something that comes back every week needs a start time.");
  commitEd(list => saveBlock(list, x, { type, date, at: from || null, long, c, t, d: $("f-d").value.trim() }, every), x ? "Saved" : "Added", every ? x.date : date);
});
$("f-del").addEventListener("click", () => {
  const b = $("f-del"), x = cur;
  if (x.type === "deadline" && done[x.id]) return editorSays("This one is ticked and has earned its XP. Untick it first to delete it.");
  if (!b.dataset.arm) { b.dataset.arm = "1"; b.textContent = "Click again to delete"; return; }
  const every = everyWeek();
  commitEd(list => (x.type === "deadline" ? removeDeadline(list, x) : removeBlock(list, x, every)), `${x.t} ${x.own || x.type === "deadline" ? "deleted" : "is off that day"}`, x.date);
});
document.addEventListener("dblclick", e => { const b = e.target.closest(".blk[data-eid]"); if (b) { e.preventDefault(); openEd(b.dataset.eid); } });
