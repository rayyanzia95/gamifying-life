/* The dialog for events in your own Apple calendars: add, edit, delete.
   The Mac app does the change and answers through window.__plannerCalendarEdited, so nothing here is
   shown as saved until Calendar has really saved it. The rules for what gets sent are in js/calendar.js. */

let cev = null, cevBusy = false;   // the event being edited (null = a new one); waiting for the app's answer
const calendarApp = () => bridge("calendarEdit");
const cevLater = () => !!(cev && cev.repeats && $("c-later").value === "later");

/* + Add gets an extra type once the app has sent at least one calendar you can write to */
function offerCalendarType() {
  const old = $("f-type").querySelector('option[value="cal"]'), can = !!calendarApp() && CALS.some(c => c.writable);
  if (can && !old) $("f-type").insertAdjacentHTML("beforeend", '<option value="cal">Event in my Apple calendars</option>');
  if (!can && old) old.remove();
}

function openCalEd(key, preset = {}) {
  cev = key ? calEvent(key) : null;
  if (key && !cev) return;   // it changed or went away since this was drawn
  const x = cev || { title: "", place: "", allDay: false, start: sel, s: 720, end: sel, e: 780, cal: "", ...preset };
  const choices = cev ? CALS.filter(c => c.id === cev.cal) : CALS.filter(c => c.writable);
  const last = LS.get("cal-last", "");
  $("ceh").textContent = cev ? "Edit event" : "Add an event";
  $("c-cal").innerHTML = choices.map(c => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join("");
  if (!cev && choices.some(c => c.id === last)) $("c-cal").value = last;
  $("c-cal").disabled = !!cev;
  $("c-t").value = x.title; $("c-place").value = x.place; $("c-all").checked = x.allDay;
  $("c-ds").value = x.start; $("c-de").value = x.end;
  $("c-s").value = x.allDay ? "" : toHM(x.s); $("c-e").value = x.allDay ? "" : toHM(x.e);
  $("c-rep").hidden = !(cev && cev.repeats); $("c-later").value = "one";
  const guests = cev && cev.guests ? `This event has ${cev.guests} guest${cev.guests === 1 ? "" : "s"}. Calendar may tell them if you change or delete it. ` : "";
  $("c-note").textContent = guests + CAL_ZONE;
  $("c-note").hidden = !$("c-note").textContent;
  $("c-del").hidden = !cev; disarmCalDelete(); calMessage(""); showCalTimes(); calBusy(false);
  $("ce").showModal(); setTimeout(() => $("c-t").focus(), 30);
}
function showCalTimes() { $("c-s").parentElement.hidden = $("c-e").parentElement.hidden = $("c-all").checked; }
function calMessage(text) { $("c-msg").textContent = text; }
function disarmCalDelete() { $("c-del").dataset.arm = ""; $("c-del").textContent = "Delete"; }
function calBusy(on) {
  cevBusy = on;
  $("c-save").textContent = on ? "Saving…" : "Save";
  ["c-save", "c-del", "c-cancel"].forEach(id => { $(id).disabled = on; });
}
function sendCalEdit(msg) {
  const app = calendarApp(); if (!app) { calMessage("This only works in the Mac app."); return; }
  calMessage(""); calBusy(true);
  app.postMessage(JSON.stringify(msg));
}
/* The Mac app calls this when the change is saved, or with the reason it wasn't */
window.__plannerCalendarEdited = (ok, text) => {
  calBusy(false); disarmCalDelete();
  if (ok) $("ce").close(); else calMessage(text);
};

$("f-type").addEventListener("change", () => {
  if ($("f-type").value !== "cal") return;
  const day = $("f-date").value || sel, s = fromHM($("f-s").value) ?? 720, e = fromHM($("f-e").value) ?? Math.min(s + 60, 1439);
  $("ed").close();
  openCalEd(null, { title: $("f-t").value.trim(), start: day, end: day, s, e });
});
$("c-all").addEventListener("change", showCalTimes);
$("c-ds").addEventListener("change", () => { if ($("c-de").value < $("c-ds").value) $("c-de").value = $("c-ds").value; });
$("c-later").addEventListener("change", disarmCalDelete);
$("c-cancel").addEventListener("click", () => $("ce").close());
$("ce").addEventListener("cancel", e => { if (cevBusy) e.preventDefault(); });   // Esc while saving
$("cef").addEventListener("submit", e => {
  e.preventDefault(); if (cevBusy) return;
  const allDay = $("c-all").checked;
  const f = { title: $("c-t").value.trim(), place: $("c-place").value.trim(), allDay,
    start: $("c-ds").value, s: allDay ? null : fromHM($("c-s").value), end: $("c-de").value, e: allDay ? null : fromHM($("c-e").value) };
  const problem = f.title ? checkTimes(f) : "Give it a title.";
  if (problem) return calMessage(problem);
  const patch = eventPatch(cev, f);
  if (!Object.keys(patch).length) return $("ce").close();
  if (cev) return sendCalEdit({ op: "change", id: cev.id, at: cev.at, later: cevLater(), patch });
  save("cal-last", $("c-cal").value);
  sel = f.start; month = sel.slice(0, 7);
  sendCalEdit({ op: "add", cal: $("c-cal").value, later: false, patch });
});
$("c-del").addEventListener("click", () => {
  const b = $("c-del"); if (!cev || cevBusy) return;
  if (!b.dataset.arm) { b.dataset.arm = "1"; b.textContent = cevLater() ? "Click again: deletes this and all later ones" : "Click again to delete"; return; }
  sendCalEdit({ op: "delete", id: cev.id, at: cev.at, later: cevLater() });
});
CLICK_HANDLERS.push(t => { if (!t.dataset.cev) return false; openCalEd(t.dataset.cev); return true; });
