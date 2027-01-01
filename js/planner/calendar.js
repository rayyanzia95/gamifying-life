/* Apple Calendar. The Mac app (Life, in its own gamifying-life-mac folder) does the actual reading and writing; in a browser none of this runs.
   1. Sends the term to one calendar of its own.
   2. Shows the events from all your other calendars in Today, Week and Month. They are kept in memory, never saved or synced.
   3. Works out what to send when you edit one of those events (the dialog is calendar-editor.js).

   Sent:     classes, everything you add with + Add, exams and deadlines.
   Not sent: prayers, chores and study blocks from the weekly template.
   The keys are the Winter 2027 Planner app's, so the events it made are kept, not doubled. */

const bridge = name => window.webkit?.messageHandlers?.[name];

function calendarItems() {
  const days = [];
  for (let ds = R0; ds <= R1; ds = add(ds, 1)) days.push(ds);
  const blocks = days.flatMap(ds => Isles.dayRows(EV, ds, 0).filter(r => r.kind === "class" || r.own).map(r => ({
    key: r.own ? `own.${ds}.${r.own}` : r.src.id, title: r.name, day: ds, s: r.at, e: r.to, place: r.note || "", notes: "" })));
  const deadlines = DL.map(x => {
    const label = x.kind === "exam" ? "Exam: " : x.kind === "task" ? "" : "Due: ", course = COURSE[x.c] ? catName(x.c) + " " : "", time = x.time !== "Any time" ? ` (${x.time})` : "";
    return { key: `d.${x.c === "uni" ? "none" : x.c}.${x.id}`, title: label + course + x.t + time, day: x.date, s: null, e: null, place: "", notes: x.note }; // all day, because a due time is free text ("in class")
  });
  return [...blocks, ...deadlines];
}

let calendarSoon = null, calendarSent = "";
function syncCalendar() {
  if (!bridge("calendar")) return;
  clearTimeout(calendarSoon);
  calendarSoon = setTimeout(() => {
    const message = JSON.stringify({ name: WINTER.name, timeZone: WINTER.timeZone, start: R0, end: R1, items: calendarItems() });
    if (message !== calendarSent) bridge("calendar").postMessage(calendarSent = message);
  }, 400);
}

/* ---------- your other calendars ---------- */
let CALS = [], CAL_EVENTS = [], EXT = {};       // EXT: date -> blocks
let CAL_ZONE = "";                              // "Times are in … time." when this Mac is on another clock
let calOff = LS.get("cal-off", {});             // calendars you hid: { calendar id: true }

/* One event -> one block per day it touches. Times are minutes after midnight. */
function eventDays(x) {
  const out = [];
  for (let ds = x.start; ds <= x.end && out.length < 400; ds = add(ds, 1)) {
    const s = ds === x.start ? x.s : 0, e = ds === x.end ? x.e : 1440;
    if (x.allDay || (s === 0 && e === 1440)) out.push({ ds, s: null, e: null });
    else if (e > s) out.push({ ds, s, e });                 // a day it only touches at midnight is skipped
    else if (x.start === x.end) out.push({ ds, s, e: null });   // no length, like a reminder
  }
  return out;
}
function indexEvents() {
  EXT = {};
  CAL_EVENTS.forEach(x => {
    const i = CALS.findIndex(c => c.id === x.cal); if (i < 0 || calOff[x.cal]) return;
    eventDays(x).forEach(({ ds, s, e }) => (EXT[ds] = EXT[ds] || []).push({
      ext: true, id: null, k: "cal", c: "cal" + i, cev: x.can ? calKey(x) : "", a: "All day", s, e, t: x.title, d: CALS[i].name + (x.place ? " · " + x.place : ""),
    }));
  });
}
/* ---------- editing them ---------- */
/* An event's id is shared by every repeat, so the start moment (at) says which one is meant. */
const calKey = x => x.id + "|" + x.at;
const calEvent = key => CAL_EVENTS.find(x => x.can && calKey(x) === key) || null;
/* f is the dialog: { title, place, allDay, start, s, end, e }. Returns what's wrong, or "". */
function checkTimes(f) {
  if (!f.start || !f.end) return "Pick a start and end date.";
  if (!f.allDay && (f.s == null || f.e == null)) return "Pick a start and end time, or tick All day.";
  if (f.end < f.start || (!f.allDay && f.end === f.start && f.e <= f.s)) return "The end must be after the start.";
  return "";
}
/* Only what you changed, so anything else about the event in Calendar stays as it is. x = null: a new event. */
function eventPatch(x, f) {
  const out = {};
  if (!x || f.title !== x.title) out.title = f.title;
  if (!x || f.place !== x.place) out.place = f.place;
  const sameDays = x && f.allDay === x.allDay && f.start === x.start && f.end === x.end;
  if (!sameDays || (!f.allDay && (f.s !== x.s || f.e !== x.e)))
    out.when = { allDay: f.allDay, start: f.start, s: f.allDay ? 0 : f.s, end: f.end, e: f.allDay ? 0 : f.e };
  return out;
}

/* The Mac app calls this when it starts and whenever something changes in your calendars. */
window.__plannerCalendarEvents = feed => {
  CALS = feed.calendars; CAL_EVENTS = feed.events; CAL_ZONE = feed.zone || "";
  indexEvents();
  const css = $("calcss");
  if (css) css.textContent = CALS.map((c, i) => /^#[0-9a-f]{6}$/i.test(c.color) ? `.c-cal${i}{--c:${c.color}}` : "").join("");
  if (typeof offerCalendarType === "function") offerCalendarType();   // js/calendar-editor.js
  renderCalendarViews();
  return Object.keys(EXT).length;   // days with events, for the app's log
};
function renderCalendarViews() {   // leaves course tabs alone, so a practice exam in progress isn't redrawn
  if (typeof MAIN_FN !== "undefined" && MAIN_FN[view]) render();
}
/* Show/hide buttons under Week and Month */
const calendarChips = () => CALS.some(c => c.used) ? `<div class="filters calchips" role="group" aria-label="Your calendars">${CALS.map((c, i) => !c.used ? "" : `<button class="fchip c-cal${i}" data-cal="${esc(c.id)}" aria-pressed="${!calOff[c.id]}"><i></i>${esc(c.name)}</button>`).join("")}</div>` : "";
CLICK_HANDLERS.push(t => {
  const id = t.dataset.cal; if (!id) return false;
  calOff = { ...calOff, [id]: !calOff[id] };
  save("cal-off", calOff); indexEvents(); renderCalendarViews();
  return true;
});

/* The Mac app calls this with the result of every sync. */
window.__plannerCalendarStatus = (ok, text) => {
  const el = $("calsync"); if (!el) return;
  el.hidden = !text;
  el.className = "sync" + (ok ? " on" : " err");
  el.querySelector("span").textContent = text;
};
