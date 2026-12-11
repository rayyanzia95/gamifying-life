// The sleep dial: a 24 h ring, midnight at the top, with a bed and a wake handle (drag, or arrow keys for
// +-5 min), the time in bed in the centre and Fajr marked on the ring. drawSleepBlock wraps it with the times,
// the "awake for Fajr" stepper and Save / Edit / Clear. The Health page and Home both use it.
// Needs: config.js (SLEEP), storage.js (toMinutes, minutesToHhmm, clock12, durationLabel, todayString),
// score-health.js (isSleep, usualBedtime, minutesInBed, minutesAsleep), log-health.js, prayer-calc.js
// (prayerOpensAt), ui.js (makeStepper). Not dial.js: that is the prayer dial and isn't loaded on Home.

const SLEEP_DIAL = { size: 230, radius: 88, track: 22, handle: 14, snap: 5, keyStep: 5 };
const SLEEP_DAY = 1440;
const SVG_NS = "http://www.w3.org/2000/svg";

// ---- Pure ----

// A point on the dial -> minutes after midnight (0..1435): midnight at the top, clockwise, snapped to 5.
function dialMinutesFromPoint(x, y, cx, cy) {
  const turns = Math.atan2(x - cx, cy - y) / (2 * Math.PI);
  const raw = Math.round(turns * SLEEP_DAY / SLEEP_DIAL.snap) * SLEEP_DIAL.snap;
  return ((raw % SLEEP_DAY) + SLEEP_DAY) % SLEEP_DAY;
}

// Minutes from bed to wake, wrapping past midnight (23:30 -> 07:00 is 450).
const minutesInBedBetween = (bed, wake) => (((wake - bed) % SLEEP_DAY) + SLEEP_DAY) % SLEEP_DAY;

const snapMinutes = minutes => ((Math.round(minutes / SLEEP_DIAL.snap) * SLEEP_DIAL.snap) % SLEEP_DAY + SLEEP_DAY) % SLEEP_DAY;

// Where the handles start: the night already saved for that date, else his usual bedtime, else the config.
// Wake is bed + SLEEP.hours when there is no saved night. Both in minutes after midnight.
function dialStart(events, date) {
  const night = events.find(e => isSleep(e) && e.date === date);
  if (night?.bed && night?.wake) return { bed: toMinutes(night.bed), wake: toMinutes(night.wake) };
  const usual = usualBedtime(events, date);
  const bed = usual === null ? toMinutes(SLEEP.bedBy) : snapMinutes(usual);
  return { bed, wake: snapMinutes(bed + SLEEP.hours * 60) };
}

// ---- The dial (SVG) ----

function svgEl(name, attrs = {}, text) {
  const el = document.createElementNS(SVG_NS, name);
  Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value));
  if (text !== undefined) el.textContent = text;
  return el;
}

const dialCentre = SLEEP_DIAL.size / 2;

function dialPoint(minutes, radius = SLEEP_DIAL.radius) {
  const angle = minutes / SLEEP_DAY * 2 * Math.PI - Math.PI / 2;
  return [dialCentre + radius * Math.cos(angle), dialCentre + radius * Math.sin(angle)];
}

function dialTicks() {
  const { radius } = SLEEP_DIAL;
  return Array.from({ length: 24 }, (_, hour) => {
    const [x1, y1] = dialPoint(hour * 60, radius - 16);
    const [x2, y2] = dialPoint(hour * 60, radius - (hour % 6 ? 20 : 24));
    return svgEl("line", { x1, y1, x2, y2, class: hour % 6 ? "sd-tick" : "sd-tick major" });
  });
}

function dialLabels() {
  return [[0, "12am"], [360, "6"], [720, "12pm"], [1080, "6"]].map(([minutes, label]) => {
    const [x, y] = dialPoint(minutes, SLEEP_DIAL.radius - 36);
    return svgEl("text", { x, y, class: "sd-label" }, label);
  });
}

function dialFajrMark(fajr) {
  const [dotX, dotY] = dialPoint(fajr, SLEEP_DIAL.radius + 5);
  const [x, y] = dialPoint(fajr, SLEEP_DIAL.radius + 19);
  return [svgEl("circle", { cx: dotX, cy: dotY, r: 3, class: "sd-fajr-dot" }),
    svgEl("text", { x, y, class: "sd-label sd-fajr" }, "Fajr")];
}

// One handle: a focusable slider. Its position is set by moveHandle.
function dialHandle(kind, icon, name) {
  const group = svgEl("g", {
    class: "sd-handle", tabindex: "0", role: "slider", "aria-label": name,
    "aria-valuemin": 0, "aria-valuemax": SLEEP_DAY - SLEEP_DIAL.snap, "aria-orientation": "horizontal",
  });
  group.dataset.handle = kind;
  group.dataset.key = `sd-${kind}`; // Home restores focus to this after a redraw
  const disc = svgEl("circle", { r: SLEEP_DIAL.handle, class: "sd-disc" });
  const glyph = svgEl("text", { class: "sd-glyph" }, icon);
  group.append(disc, glyph);
  return group;
}

function moveHandle(group, minutes, name) {
  const [x, y] = dialPoint(minutes);
  group.querySelectorAll("circle, text").forEach(el => {
    el.setAttribute(el.tagName === "circle" ? "cx" : "x", x);
    el.setAttribute(el.tagName === "circle" ? "cy" : "y", y);
  });
  group.setAttribute("aria-valuenow", minutes);
  group.setAttribute("aria-valuetext", `${name} ${clock12(minutes)}`);
}

// { bed, wake, fajr, onChange }: bed and wake in minutes, fajr in minutes or null. Drag a handle, or focus one
// and use the arrow keys. onChange({ bed, wake }) fires on every move. The dial keeps its own state, and moves
// the pieces in place, so a drag or a focused handle is never lost to a redraw.
function sleepDial({ bed, wake, fajr, onChange }) {
  let times = { bed, wake };
  const svg = svgEl("svg", {
    viewBox: `0 0 ${SLEEP_DIAL.size} ${SLEEP_DIAL.size}`, class: "sd-dial", role: "group",
    "aria-label": "Sleep dial: drag the moon and sun, or use the arrow keys",
  });
  const track = svgEl("circle", { cx: dialCentre, cy: dialCentre, r: SLEEP_DIAL.radius, class: "sd-track" });
  const arc = svgEl("path", { class: "sd-arc" });
  const bedHandle = dialHandle("bed", "🌙", "Bedtime");
  const wakeHandle = dialHandle("wake", "☀️", "Wake time");
  const total = svgEl("text", { x: dialCentre, y: dialCentre - 4, class: "sd-total" });
  const caption = svgEl("text", { x: dialCentre, y: dialCentre + 18, class: "sd-label" }, "in bed");
  svg.append(track, ...dialTicks(), ...dialLabels(), arc, ...(fajr === null ? [] : dialFajrMark(fajr)),
    bedHandle, wakeHandle, total, caption);

  const draw = () => {
    const length = minutesInBedBetween(times.bed, times.wake);
    const [x1, y1] = dialPoint(times.bed), [x2, y2] = dialPoint(times.wake);
    const { radius } = SLEEP_DIAL;
    arc.setAttribute("d", length === 0 ? "" : `M${x1} ${y1} A${radius} ${radius} 0 ${length > SLEEP_DAY / 2 ? 1 : 0} 1 ${x2} ${y2}`);
    moveHandle(bedHandle, times.bed, "Bedtime");
    moveHandle(wakeHandle, times.wake, "Wake time");
    total.textContent = durationLabel(length).replace(" min", "m").replace(" h ", "h ");
  };
  const set = (kind, minutes) => {
    times = { ...times, [kind]: minutes };
    draw();
    onChange(times);
  };

  let dragging = null;
  svg.addEventListener("pointerdown", event => {
    const handle = event.target.closest(".sd-handle");
    if (!handle) return;
    dragging = handle.dataset.handle;
    svg.classList.add("sd-dragging"); // Home skips its minute redraw while this is set
    svg.setPointerCapture(event.pointerId);
    event.preventDefault();
  });
  svg.addEventListener("pointermove", event => {
    if (!dragging) return;
    const box = svg.getBoundingClientRect(); // the SVG scales, so map the pointer back into viewBox units
    const x = (event.clientX - box.left) / box.width * SLEEP_DIAL.size;
    const y = (event.clientY - box.top) / box.height * SLEEP_DIAL.size;
    set(dragging, dialMinutesFromPoint(x, y, dialCentre, dialCentre));
  });
  const stop = () => { dragging = null; svg.classList.remove("sd-dragging"); };
  svg.addEventListener("pointerup", stop);
  svg.addEventListener("pointercancel", stop);

  const arrowSteps = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };
  svg.addEventListener("keydown", event => {
    const handle = event.target.closest(".sd-handle");
    const direction = arrowSteps[event.key];
    if (!handle || !direction) return;
    event.preventDefault();
    const kind = handle.dataset.handle;
    set(kind, snapMinutes(times[kind] + direction * SLEEP_DIAL.keyStep));
  });

  draw();
  return svg;
}

// ---- The block: dial + times + Fajr gap + Save / Edit / Clear ----

// Kept across redraws (the Health page redraws everything on every commit, and sync can redraw too), so an
// unsaved drag and an open Edit aren't lost. Both are keyed by date and dropped on Save, Cancel and Clear.
let sleepEditingDate = null; // Edit pressed on a saved night: show the dial again until Save or Cancel
let sleepDraft = null;       // { date, bed, wake, fajrGap } the user has changed but not saved

// The stored draft when it is for this date, else the fresh starting values. Pure.
const draftFor = (stored, date, fresh) => (stored?.date === date ? stored : { ...fresh, date });
const endSleepEdit = () => { sleepEditingDate = null; sleepDraft = null; };

const hhmmChanges = ({ bed, wake, fajrGap }) => ({ bed: minutesToHhmm(bed), wake: minutesToHhmm(wake), fajrGap });

const sleepButton = (text, onClick, primary = false) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = primary ? "sd-btn primary" : "sd-btn";
  button.textContent = text;
  button.addEventListener("click", onClick);
  return button;
};

const timesLine = ({ bed, wake }) => `🌙 ${clock12(bed)}  →  ☀️ ${clock12(wake)}`;

// "🌙 10:30 pm → ☀️ 6:00 am · 7 h 30 min in bed", plus "(7 h 10 min asleep)" when some of it went to Fajr.
function savedLine(night) {
  const inBed = minutesInBed(night) ?? minutesInBedBetween(toMinutes(night.bed), toMinutes(night.wake));
  const asleep = minutesAsleep(night);
  const rest = asleep === null || asleep === inBed ? "" : ` · ${durationLabel(asleep)} asleep`;
  return `${timesLine({ bed: toMinutes(night.bed), wake: toMinutes(night.wake) })} · ${durationLabel(inBed)} in bed${rest}`;
}

// commit(change, label): change(events) -> new events, like homeCommit (js/home-log.js). The Health page
// passes (change, label) => commitHealth(label, change).
function drawSleepBlock(events, container, commit) {
  const date = todayString();
  const night = events.find(e => isSleep(e) && e.date === date);
  const saved = Boolean(night?.bed && night?.wake);
  const editing = sleepEditingDate === date;
  const redraw = () => drawSleepBlock(events, container, commit);
  const save = changes => commit(all => logSaveSleep(all, date, changes), "Sleep saved");
  const folded = saved && !editing;
  if (folded) sleepDraft = null; // a night saved elsewhere (sync) wins over an old draft
  let draft = draftFor(sleepDraft, date, { ...dialStart(events, date), fajrGap: night?.fajrGap ?? 0 });
  const keepDraft = next => { draft = next; sleepDraft = next; };

  const gapSlot = document.createElement("div");
  const drawGap = () => {
    const onStep = delta => {
      keepDraft({ ...draft, fajrGap: Math.max(draft.fajrGap + delta, 0) });
      if (!saved) return drawGap();
      sleepDraft = null; // saved now, so the redraw starts from the saved night
      return save(hhmmChanges(draft));
    };
    const stepper = makeStepper("", draft.fajrGap, Infinity, onStep,
      { step: SLEEP.fajrStep, unit: "minutes", format: n => n + " min" });
    const row = document.createElement("div");
    row.className = "field";
    row.append("Awake for Fajr", stepper);
    gapSlot.replaceChildren(row);
  };
  drawGap();

  const clear = sleepButton("Clear", () => {
    endSleepEdit();
    commit(all => logClearSleep(all, date), "Sleep cleared");
  });
  const block = document.createElement("div");
  block.className = "sd-block";

  if (folded) {
    const line = document.createElement("p");
    line.className = "sd-summary";
    line.textContent = savedLine(night);
    const actions = document.createElement("div");
    actions.className = "sd-actions";
    actions.append(sleepButton("Edit", () => { sleepEditingDate = date; redraw(); }), clear);
    block.append(line, actions, gapSlot);
  } else {
    const times = document.createElement("div");
    times.className = "sd-times";
    times.textContent = timesLine(draft);
    const hint = document.createElement("div");
    hint.className = "sd-hint";
    hint.textContent = saved ? "Drag the moon and sun, then save" : "Last night · starts at your usual, drag to change";
    const dial = sleepDial({
      ...draft, fajr: prayerOpensAt("fajr", date),
      onChange: ({ bed, wake }) => { keepDraft({ ...draft, bed, wake }); times.textContent = timesLine(draft); },
    });
    const actions = document.createElement("div");
    actions.className = "sd-actions";
    actions.append(sleepButton(saved ? "Save" : "Save last night", () => {
      const changes = hhmmChanges(draft);
      endSleepEdit();
      save(changes);
    }, true));
    if (saved) actions.append(sleepButton("Cancel", () => { endSleepEdit(); redraw(); }));
    if (night) actions.append(clear);
    block.append(dial, times, hint, gapSlot, actions);
  }
  container.replaceChildren(block);
}
