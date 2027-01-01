// What the Planner saves. Everything is an event in Gamifying Life's list (js/storage.js), so it syncs to the phone by itself.
// Ticks are the app's own events (js/log-*.js). Quiz answers, practice marks, exam attempts and grades are config events, one for each
// answer ("planner.cc.<question>"), so an answer given on the phone and one on the Mac never overwrite each other.

const ON_THIS_DEVICE = new Set(["view", "cal-off", "cal-last"]); // where you were, and this Mac's calendars: not synced
const deviceKey = k => `gamifying-life-planner-${k}`, mapPrefix = k => `planner.${k}.`;
let EV = loadEvents(); // the events as last read; build() (days.js) reads them again

const LS = {
  get(k, fallback) {
    if (ON_THIS_DEVICE.has(k)) { try { return JSON.parse(localStorage.getItem(deviceKey(k))) ?? fallback; } catch { return fallback; } }
    const start = mapPrefix(k);
    return JSON.parse(JSON.stringify(Object.fromEntries(EV.filter(e => e.activity === "config" && e.key.startsWith(start)).map(e => [e.key.slice(start.length), e.value])))); // a copy: a practice exam is changed in place, and save() compares
  },
};
// Saves what changed in a map since it was read, and leaves the rest as it is now.
function save(k, value) {
  if (ON_THIS_DEVICE.has(k)) { try { localStorage.setItem(deviceKey(k), JSON.stringify(value)); } catch { /* private browsing: lasts until reload */ } return; }
  const was = LS.get(k), start = mapPrefix(k), gone = new Set(Object.keys(was).filter(name => !(name in value)).map(name => start + name));
  const changed = Object.entries(value).filter(([name, v]) => JSON.stringify(v) !== JSON.stringify(was[name]));
  const kept = loadEvents().filter(e => !(e.activity === "config" && gone.has(e.key)));
  saveEvents(changed.reduce((list, [name, v]) => withConfigEvent(list, start + name, v), kept));
  EV = loadEvents();
}
// Each tab reads its maps again before a draw, since a sync may have brought something new.
const RELOAD = [];
