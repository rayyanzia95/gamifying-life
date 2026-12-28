const STORAGE_KEY = "gamifying-life-events";

// Every event carries a hidden random `id`, so sync can tell "edited" (same id, new fields)
// from "added" (new id) and "removed" (id gone). Pages never need to look at it: editing with
// { ...e, field } copies the id along. Events from before ids existed get one the first time
// they're loaded, and that's saved straight away so the id stays the same on every reload.
function withIds(events) {
  return events.map(e => (e.id ? e : { ...e, id: crypto.randomUUID() }));
}

function readStoredEvents() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function loadEvents() {
  const stored = readStoredEvents();
  const events = withIds(stored);
  if (events.some((e, i) => e !== stored[i])) localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
  return events;
}

// After saving, tell anyone listening (sync.js sends the change to the cloud). A page without
// sync.js simply has no listener; its changes still go up the next time a sync page opens.
function saveEvents(events) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(withIds(events)));
  window.dispatchEvent(new Event("events-saved"));
}

// A setting or the theme as an event, so sync carries it to the other device. One event per key:
// choosing again edits it (same id), and `at` lets the later choice win when devices disagree.
function saveSettingEvent(key, value) {
  const events = loadEvents();
  const old = events.find(e => e.activity === "setting" && e.key === key);
  const next = { ...old, date: todayString(), activity: "setting", key, value, at: Date.now() };
  saveEvents(old ? events.map(e => (e === old ? next : e)) : [...events, next]);
}

// The saved value of a config key, or `fallback` when none was ever saved.
function configValue(events, key, fallback) {
  const found = events.find(e => e.activity === "config" && e.key === key);
  return found ? found.value : fallback;
}

// Synced config (an editable list, say) as one event per key, same rules as a setting: the later `at` wins.
// { date, activity: "config", key, value, at: ms }
// Returns a new list; the caller saves it (commitWithUndo).
function withConfigEvent(events, key, value) {
  const old = events.find(e => e.activity === "config" && e.key === key);
  const next = { ...old, date: todayString(), activity: "config", key, value, at: Date.now() };
  return old ? events.map(e => (e === old ? next : e)) : [...events, next];
}

function dateString(d) {
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + month + "-" + day;
}

// A day goes on until 3 am: at 1 am on Tuesday it is still Monday, and Isha is still open.
const DAY_TURNS_HOUR = 3;

function todayString() {
  const now = new Date();
  if (now.getHours() < DAY_TURNS_HOUR) now.setDate(now.getDate() - 1);
  return dateString(now);
}

// Extra event fields for an entry made on this date: backfilled when it isn't today.
function backfillFields(date) {
  return date < todayString() ? { backfilled: true } : {};
}

// Whole days from one "YYYY-MM-DD" date to another. Uses UTC so a clock change
// can never make a day 23 or 25 hours long.
function daysBetween(from, to) {
  const toUtc = date => {
    const [year, month, day] = date.split("-").map(Number);
    return Date.UTC(year, month - 1, day);
  };
  return Math.round((toUtc(to) - toUtc(from)) / 86400000);
}

// "2026-11-10" shifted by -1 → "2026-11-09". Date handles month/year rollover.
function shiftDate(date, days) {
  const [year, month, day] = date.split("-").map(Number);
  return dateString(new Date(year, month - 1, day + days));
}

// The Sunday that starts this date's week. getDay() is 0 on Sunday.
function weekStart(date) {
  const [year, month, day] = date.split("-").map(Number);
  return shiftDate(date, -new Date(year, month - 1, day).getDay());
}

// "2026-11-10" → "Tue, Nov 10". Pass other toLocaleDateString options for
// other shapes, e.g. { month: "short", day: "numeric" } → "Nov 10".
function dayLabel(date, options = { weekday: "short", month: "short", day: "numeric" }) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", options);
}

// From today to a date: "in 5 days", "tomorrow", "today", or "3 days ago".
function countdownLabel(today, date) {
  const days = daysBetween(today, date);
  if (days === 0) return "today";
  if (days === 1) return "tomorrow";
  return days > 0 ? `in ${days} days` : `${-days} days ago`;
}

// ---- Times of day, as minutes after midnight ----

const MINUTES_PER_DAY = 24 * 60;
const DAY_TURNS = DAY_TURNS_HOUR * 60, DAY_LAST = MINUTES_PER_DAY + DAY_TURNS; // the last minute of a day: 27:00

// Minutes since the midnight todayString() began with. At 1 am that is 1500, not 60.
function nowMinutes() {
  const now = new Date(), minutes = now.getHours() * 60 + now.getMinutes();
  return minutes < DAY_TURNS ? minutes + MINUTES_PER_DAY : minutes;
}

// "01:00" belongs to the end of its day -> 1500; "09:00" -> 540. And back: 1500 -> "01:00".
const dayMinutes = hhmm => (toMinutes(hhmm) < DAY_TURNS ? toMinutes(hhmm) + MINUTES_PER_DAY : toMinutes(hhmm));
const dayHhmm = minutes => minutesToHhmm(Math.round(minutes) % MINUTES_PER_DAY);

// "22:40" -> 1360
function toMinutes(hhmm) {
  const [hours, minutes] = hhmm.split(":").map(Number);
  return hours * 60 + minutes;
}

// 1083.4 minutes -> "18:03"
function minutesToHhmm(minutes) {
  const rounded = Math.round(minutes);
  const pad = n => String(n).padStart(2, "0");
  return `${pad(Math.floor(rounded / 60))}:${pad(rounded % 60)}`;
}

// 1350 -> "10:30 pm", -90 -> "10:30 pm" too: 12 h like the phone's time pickers.
// The double % wraps negatives (bedtimes before midnight) into 0–1439.
function clock12(minutes) {
  const wrapped = ((Math.round(minutes) % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const hours = Math.floor(wrapped / 60);
  const suffix = hours < 12 ? "am" : "pm";
  return `${hours % 12 || 12}:${String(wrapped % 60).padStart(2, "0")} ${suffix}`;
}

// 95 -> "1 h 35 min"
function durationLabel(minutes) {
  const hours = Math.floor(minutes / 60);
  const rest = Math.round(minutes % 60);
  return hours > 0 ? `${hours} h ${rest} min` : `${rest} min`;
}

// Save change(events) and return an undo. change must not mutate its argument. Undo works by event id:
// whatever the change added is removed, whatever it removed or changed is put back, and everything else
// (say, events sync pulled in meanwhile) is left alone.
function commitWithUndo(change) {
  const before = loadEvents();
  const after = withIds(change(before));
  saveEvents(after);
  const was = new Map(before.map(e => [e.id, e]));
  const now = new Set(after.map(e => e.id));
  const added = after.filter(e => !was.has(e.id));
  const changed = after.filter(e => was.has(e.id) && was.get(e.id) !== e);
  const removed = before.filter(e => !now.has(e.id));
  const restore = [...removed, ...changed.map(e => was.get(e.id))];
  const gone = new Set([...added, ...changed].map(e => e.id));
  return () => saveEvents([...loadEvents().filter(e => !gone.has(e.id)), ...restore]);
}
