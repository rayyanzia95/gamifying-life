// The Planner's days: what Plan.day (js/plan.js) says, in the shape the views draw, and the changes + Add and Edit make.
// No DOM (tests/planner-pages.test.js).
//
// A row is { id, eid, type: "block" | "deadline", k: "task" | "fixed" | "exam", c: course, t: title, d: note, date, s, e }.
//   id   what a tick is saved under, or null for something you only attend     eid   what Edit opens (ALL[eid])
//   own  the id of the event behind something you added     src  the timetable block behind a class or a chore     pray  a prayer

const R0 = WINTER.start, R1 = WINTER.end, inBreak = winterBreak;
let DL = [], DL_BY = {}, ALL = {}, DAYS = {}, STEPS = {}, done = {};

const deadlineRow = d => ({ id: deadlineId(d), eid: "d:" + deadlineId(d), type: "deadline", date: d.date, time: d.time || "Any time", c: d.course, kind: d.kind || "task", t: d.title, note: d.note || "", hp: d.hp, imported: d.imported, from: d });

// Reads the events again. Days are worked out when they are first asked for.
function build() {
  EV = loadEvents();
  applyImportedDeadlines(EV);
  done = Object.fromEntries([...plannedTicks(EV), ...tickedDeadlines(EV)].map(id => [id, true]));
  ALL = {}; DAYS = {}; STEPS = {}; DL_BY = {};
  const rows = DEADLINES.map(deadlineRow).sort((a, b) => a.date.localeCompare(b.date) || Isles.timeOf(a.time) - Isles.timeOf(b.time));
  rows.forEach(x => { ALL[x.eid] = x; (DL_BY[x.date] ??= []).push(x); });
  DL = rows.filter(x => x.date >= termOn(TODAY).from); // this term's; an older day still shows its own
  RELOAD.forEach(read => read());
  if (typeof syncCalendar === "function") syncCalendar(); // calendar.js
}

const KIND = { class: "fixed", exam: "exam" };
// What a row is for: a course, chores, Deen, or nothing in particular.
const rowCat = r => (r.kind === "prayer" ? "deen" : r.thing?.deadline?.course ?? r.src?.course ?? r.block?.course ?? (r.own && !r.thing ? courseIdFromText(r.name) : null) ?? (r.branch === "chores" ? "chore" : "none"));
function toRow(r, date) {
  const { thing, src } = r, pray = r.kind === "prayer", deadline = thing?.deadline, attend = r.own && !thing, c = rowCat(r);
  const id = !thing || (!thing.step && !thing.closed) ? null : pray ? `pray.${date}.${thing.id}` : thing.id; // no step: someone to call, which the People page asks more about
  if (thing && !thing.closed) STEPS[id] = thing.step;
  if (thing && Isles.isFull(thing)) done[id] = true;
  const x = { id, type: "block", k: attend || (r.own && EV.find(e => e.id === r.own)?.stays) ? "fixed" : KIND[r.kind] ?? "task", c, t: r.name, d: r.note || "", date, s: r.at ?? null, e: pray ? null : r.to ?? null, pray, closed: Boolean(thing?.closed), own: r.own, repeats: r.repeats, src: src?.id };
  const eid = deadline ? "d:" + deadlineId(deadline) : r.own ? `own:${r.own}:${date}` : src ? src.id : null; // prayers and what came over from a list have nothing to edit
  if (eid && !deadline) ALL[eid] = { ...x, eid };
  return { ...x, eid };
}

// A day's rows in time order, and its line at the top. calendar.js adds the events from your other calendars.
function day(ds) {
  const own = DAYS[ds] ??= dayOf(ds), ext = EXT[ds] || [];
  return ext.length ? { ...own, b: [...own.b, ...ext].sort((p, q) => (p.s ?? -1) - (q.s ?? -1)) } : own;
}
function dayOf(ds) {
  const { prayers, shown } = Plan.day(EV, ds, nowMinutes()), plan = WINTER.days[ds];
  const b = [...prayers, ...shown].sort((p, q) => p.at - q.at).map(r => toRow(r, ds));
  return { f: plan?.focus || inBreak(ds)?.name || "", src: plan ? "Detailed plan" : isWinterClassDay(ds) && WINTER.week[dow(ds)] ? "Weekly template" : "", b };
}
// Today's loose things, the most pressing first: what you added without a time, study from the last days that is still open, what is due soon, chores, people.
// loose: the id Fit it in takes     long: minutes     waits: found no room, so it can wait until tomorrow     page: where it is logged, when a tick says too little
function notPlaced() {
  return Plan.day(EV, TODAY, nowMinutes()).loose.map(t => ({ ...toRow({ thing: t, name: t.name, note: t.note, own: t.own, branch: t.branch, kind: "loose" }, TODAY), loose: t.id, long: t.long, waits: Boolean(t.waits), page: t.person ? "people.html" : null }));
}
// Prayers that open during something you can't step out of (a class, an exam, an appointment), or just before it.
const CLASH_SOON = 20;
function clashes(ds) {
  const { prayers, shown } = Plan.day(EV, ds, nowMinutes()), sits = shown.filter(r => ["class", "exam"].includes(r.kind) || (r.own && !Plan.mayMove(EV.find(e => e.id === r.own))));
  return prayers.flatMap(p => {
    const r = sits.find(r => p.at > r.at - CLASH_SOON && p.at < r.to);
    if (!r) return [];
    return [p.at < r.at ? `${p.name} opens ${r.at - p.at} min before ${r.brief}.` : `${p.name} opens at ${hm(p.at)}, during ${r.brief}.${r.open ? "" : ` You’re out at ${hm(r.to)}.`}`];
  });
}
// What you added without a time for another day.
function anytime(ds) {
  return EV.filter(e => Plan.isOwn(e) && !e.at && e.on === ds).map(e => toRow({ name: e.name, own: e.id, kind: "loose", thing: { id: `own.any.${e.id}`, of: 1, done: 0, closed: true } }, ds));
}

function toggle(id) {
  if (!id) return;
  const isDeadline = DEADLINES.some(d => deadlineId(d) === id), step = STEPS[id] ?? (isDeadline ? list => logToggleDeadline(list, id, TODAY) : id.startsWith("p.") ? list => logToggleBlock(list, TODAY, { id, kind: "check" }) : null); // p.: the lists on a course's Plan tab
  if (!step) return; // its time hasn't come
  saveEvents(step(loadEvents()));
  render();
}
const prog = ids => { const all = [...new Set(ids)], t = all.length, c = all.filter(i => done[i]).length; return { t, c, p: t ? Math.round(c / t * 100) : 0 }; };

// ---------- changes: events in, events out ----------

// f is { date, time, c, kind, t, note }; x the row it changes, or null for a new one. An exam gets the boss's health.
function saveDeadline(events, x, f) {
  const hp = f.kind === "exam" ? { hp: x?.hp ?? DEADLINE_IMPORT.examHp } : {}, row = { course: f.c, title: f.t, kind: f.kind, time: f.time, note: f.note, ...hp };
  if (!x) return [...events, { date: TODAY, activity: DEADLINE_IMPORT.activity, due: f.date, key: "u." + crypto.randomUUID().slice(0, 8), ...row }]; // its own key, so two of one name are two
  if (x.imported) return events.map(e => { if (e.id !== x.imported) return e; const { hp: _hp, ...rest } = e; return { ...rest, due: f.date, key: x.id, ...row }; });
  return withConfigEvent(events, "deadlineEdits", { ...configValue(events, "deadlineEdits", {}), [x.id]: { date: f.date, ...row } });
}
// A ticked deadline stays: its XP comes from it.
function removeDeadline(events, x) {
  if (tickedDeadlines(events).has(x.id)) return events;
  if (x.imported) return events.filter(e => e.id !== x.imported);
  return withConfigEvent(events, "deadlineEdits", { ...configValue(events, "deadlineEdits", {}), [x.id]: { off: true } });
}

const retag = (events, from, to) => (from && from !== to ? events.map(e => (e.block === from ? { ...e, block: to } : e)) : events); // a tick goes along with its block
// f is { type: "task" | "fixed", date, at: "10:00" | null, long, c, t, d }. every: also the other weeks of something that comes back.
function saveBlock(events, x, f, every = false) {
  const isCourse = ACADEMICS.courses.some(c => c.id === f.c);
  const thing = { name: f.t, at: f.at, long: f.long, place: f.d || undefined, stays: f.type === "fixed", course: f.type === "task" && f.at && isCourse ? f.c : undefined };
  const blockId = id => (f.at ? `own.${f.date}.${id}` : `own.any.${id}`);
  const list = x && x.date === TODAY && Plan.slidTo(events, TODAY, x.id) ? Plan.takeOut(events, TODAY, nowMinutes(), x.id) : events; // a time picked here beats where it was slid to
  if (x?.own && x.repeats && every) return Plan.editOwn(list, x.own, thing);
  if (x?.own && !x.repeats) return retag(Plan.editOwn(list, x.own, { ...thing, on: f.date }), x.id, blockId(x.own));
  const id = crypto.randomUUID(), rest = !x ? list : x.own ? Plan.skipOwn(list, x.own, x.date) : Plan.turnOff(list, TODAY, x.src);
  return retag(Plan.addOwn(rest, TODAY, { id, on: f.date, ...thing }), x?.id, blockId(id));
}
function removeBlock(events, x, every = false) {
  if (!x.own) return Plan.turnOff(events, TODAY, x.src);
  return x.repeats && !every ? Plan.skipOwn(events, x.own, x.date) : Plan.removeOwn(events, x.own);
}
