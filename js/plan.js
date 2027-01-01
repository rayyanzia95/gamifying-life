// The day as it is really going. The timetable (js/schedule.js) says what was meant; this file works out what follows when you start later
// than planned, puts loose things into the gaps, and keeps what you add yourself. No DOM, no saving: events in, events or rows out (tests/plan.test.js).
//
// What is saved, all without any XP:
//   config "planDay" = { date, start, pins: { id: [at, to, nth?] }, waits: [id], going: [id], asked }   one value, about one day; tomorrow it is empty again
//     start  "I haven't started yet, I will at ...", in minutes, or null     pins   where a thing was put, or stood when it was ticked
//     waits  blocks that found no room, so they can wait until tomorrow
//     going  what was under way when the rest moved on: it keeps its place     asked  true once you said what you did yesterday
//   { date, activity: "plan", name, on, at: "16:00", long: 60, stays?, course?, days?: [1, 3], until?, skip?: [date], file?, place? }   something you typed
//     on      its day, or for one that repeats the first day it can be on; null is any day. at is null for an errand: something to do with no time yet
//     days    the weekdays it comes back on, 0 is Sunday     stays   true: the bar never moves it, like a class; false: it may, like study. Not chosen: mayMove goes by the name
//     file    true: it came from a file with your classes (js/class-file.js)     place   where it is
//   config "planOff" = [id]   blocks of the timetable you threw away, each for its own day; kept until they can't come along anymore
// What isn't done goes on to the next day by itself, and is worked out from what was ticked, so nothing more is saved: a thing you typed stands in
// the new day at its own time, or in the first gap after it; study from the timetable waits under "Not placed yet" for CARRY_DAYS. An appointment
// that has passed doesn't come along, and neither does what comes back every week anyway.
// A row is { id, at, to, name, brief, branch, kind, still, first, thing, block? }. still: it never moves. first: exam prep, kept before anything else.
// Needs storage.js, schedule.js, score-*.js, log-study.js, isles/things.js.
const Plan = (() => {
  const KEY = "planDay", OFF = "planOff", DAY_END = 22 * 60, STEP = 5, LAST = DAY_LAST - STEP, MORNING = 8 * 60, EVENING = 20 * 60, STILL = 90; // a day ends at DAY_END, unless you start late
  const PRAYER_LONG = 15, JUMUAH_LONG = 60, EXAM_LONG = 120;
  const TIGHT = 0.8, SIZES = [1, 0.8, 0.65, 0.5], SHORTEST = 15; // a gap that holds four fifths of a thing is a good gap
  const LONG = { "chore-laundry": 45, "chore-folding": 20, "chore-desk": 10, "chore-dishes": 20, "chore-dusting": 20, chore: 30, due: 60, person: 15, own: 60, errand: 30 }; // minutes, when nothing else says
  const CARRY_DAYS = 3, PEOPLE_SHOWN = 2;
  const MOVES = ["study", "chore", "msa", "own-moves", "loose"];

  const latest = now => (now >= EVENING ? 25 * 60 + 30 : 21 * 60 + 30); // the bar goes no later than this; pulled in the evening, it may go later
  const endFor = start => Math.min(LAST, Math.max(DAY_END, start + STILL)); // nothing is moved past here: 10 pm, or an hour and a half after a late start
  const roundUp = m => Math.ceil(m / STEP) * STEP, roundDown = m => Math.floor(m / STEP) * STEP;
  const byTime = (a, b) => a.at - b.at, isOwn = e => e.activity === "plan";
  const dateOf = blockId => blockId.split(".")[1]; // "b.2026-11-12.dishes", "own.2026-12-29.<event id>"
  const and = list => (list.length < 2 ? list.join("") : `${list.slice(0, -1).join(", ")} and ${list.at(-1)}`);

  // "ECON Chapters 1–2: videos parts 3–4 + practice" is "ECON Chapters 1–2" beside a pill. One word alone says too little, so it keeps what follows.
  function brief(name) {
    const [, head, rest] = /^(.+?): (.+)$/.exec(name) ?? [null, name, ""], short = head.includes(" ") || !rest ? head : `${head} ${rest.replace(/^this week.s /, "")}`;
    return short.replace(/ \(.*?\)/g, "").replace(/( \+ |, ).*$/, "");
  }

  // ---- What is saved about today ----

  function saved(events, today) {
    const value = configValue(events, KEY, null), blank = { date: today, start: null, pins: {}, waits: [], going: [], asked: false };
    return value?.date === today ? { ...blank, ...value } : blank;
  }
  // Every change goes through here, so what has to wait is worked out from the day as it now stands.
  function write(events, today, now, change) {
    const next = { ...saved(events, today), ...change }, list = withConfigEvent(events, KEY, next), { rows, shown } = day(list, today, now);
    const waits = rows.filter(r => r.block && !shown.some(s => s.id === r.id)).map(r => r.id);
    return withConfigEvent(events, KEY, { ...next, waits });
  }

  // ---- Loose things: still to do, with no time ----

  const blockThing = (block, date, today) => ({ id: block.id, branch: block.branch ?? (block.kind === "chore" ? "chores" : block.course === "msa" ? "deen" : "academics"), name: Isles.curly(block.title.replace(/ \(.*$/, "")), icon: block.kind === "chore" ? "dishes" : block.kind === "msa" ? "friend" : block.kind === "own" ? "journal" : Isles.courseIcon(block.course), of: 1, note: "", step: list => logToggleBlock(list, today, block) });
  const errandId = id => `own.any.${id}`, errandThing = (e, events) => ({ id: errandId(e.id), branch: "personal", name: e.name, icon: "journal", of: 1, done: plannedTicks(events).has(errandId(e.id)) ? 1 : 0, note: "", own: e.id, step: list => logToggleBlock(list, todayString(), { id: errandId(e.id), kind: "own" }) });
  // A block by its id, from the timetable or from what you typed.
  function blockBy(events, id) {
    if (!id.startsWith("own.")) return scheduleFor(dateOf(id)).find(b => b.id === id);
    const e = events.find(e => isOwn(e) && id.endsWith(`.${e.id}`));
    return e?.at && ownBlock(e, dateOf(id));
  }
  const tickDays = events => new Map(events.filter(e => e.block).map(e => [e.block, e.date]));
  const offIds = events => configValue(events, OFF, []);
  const PREP = /midterm|final|exam|quiz/i;
  // Study from the last few days that isn't done, or was done today, yesterday's first. Not what is on again today, and not for an exam that has been.
  function undone(events, today) {
    const done = tickDays(events), off = new Set(offIds(events)), seen = new Set(scheduleFor(today).map(b => b.title)), over = [];
    for (let back = 1; back <= CARRY_DAYS; back++) for (const b of scheduleFor(shiftDate(today, -back))) {
      const sat = deadlinesBetween(shiftDate(today, -back), today).some(d => d.kind === "exam" && d.course === b.course && (PREP.test(b.title) || /final/i.test(d.title)));
      if (!["study", "msa"].includes(b.kind) || seen.has(b.title) || off.has(b.id) || sat || (done.get(b.id) ?? today) !== today) continue;
      seen.add(b.title);
      over.push(b.id);
    }
    return over;
  }

  // { list, find }: what there is to fit in today, the most pressing first, and any one of them by id, also once it is done.
  function loose(events, today, now, waits, over) { // over: the ids of what you typed for an earlier day and has no room today
    const ticked = plannedTicks(events), titles = scheduleFor(today).filter(b => b.kind === "chore").map(b => b.title.toLowerCase());
    const old = [...new Set([...over, ...undone(events, today), ...waits])].map(id => { const block = blockBy(events, id); return block && { ...blockThing(block, dateOf(id), today), done: ticked.has(id) ? 1 : 0, long: toMinutes(block.to) - toMinutes(block.from), note: waits.includes(id) ? "can wait until tomorrow" : `from ${dayLabel(dateOf(id), { weekday: "long" })}`, waits: waits.includes(id), ...(id.startsWith("own.") ? { own: events.find(e => isOwn(e) && id.endsWith(`.${e.id}`)).id } : {}) }; }).filter(Boolean);
    const errands = events.filter(e => isOwn(e) && !e.at && (!e.on || e.on <= today)).map(e => ({ ...errandThing(e, events), long: e.long ?? LONG.errand }));
    const due = Isles.comingUp(events, today, 3).next.filter(g => g.date > today).flatMap(g => g.things.filter(t => !t.exam).map(t => ({ ...t, name: `${courseShort(t.deadline.course)} ${t.name}`, long: LONG.due, note: `due ${daysBetween(today, g.date) === 1 ? "tomorrow" : dayLabel(g.date, { weekday: "long" })}` })));
    // Once a day is enough for a chore put in the day, also for one that is wanted three times a week.
    const chores = Isles.thingsOn("chores", events, today, now).map(t => { const did = t.on(events, today), id = t.id.slice("chore-".length); return { ...t, more: undefined, full: Isles.isFull(t), of: 1, done: did ? 1 : 0, long: LONG[t.id] ?? LONG.chore, note: t.dueToday ? "today" : t.note, step: list => (did ? logRemoveChore(list, today, id) : logAddChore(list, today, id)) }; });
    const people = Isles.thingsOn("people", events, today, now).filter(t => t.person).map(t => ({ ...t, long: LONG.person })), open = t => !t.done;
    const list = [...old.filter(t => open(t) && t.own), ...errands.filter(open), ...old.filter(t => open(t) && !t.own), ...due.filter(open), ...chores.filter(t => open(t) && t.dueToday && !t.full), ...people.filter(t => open(t) && t.due).slice(0, PEOPLE_SHOWN), ...chores.filter(t => open(t) && !t.dueToday && !t.full)];
    const all = new Map([...old, ...errands, ...due, ...chores, ...people].map(t => [t.id, t]));
    return { list: list.filter(t => t.branch !== "chores" || /^(b|own)\./.test(t.id) || !titles.some(title => title.includes(t.name.toLowerCase().replace(/^clean /, "").slice(0, 4)))), find: id => all.get(id) };
  }

  // ---- The day ----

  // { rows, shown, start, prayers, due, loose, placed, moved }. rows: as meant, or as put by hand. shown: what follows from the bar. moved: something was slid to another time.
  // While the bar is pulled, start is where it is now; while one thing is slid, hold is { id, at }. A row that slides may be given another time.
  function day(events, date, now, start, hold) {
    const today = todayString(), live = date === today, state = live ? saved(events, today) : { start: null, pins: {}, waits: [], going: [] }, all = Isles.dayRows(events, date, now);
    const prayers = all.filter(r => r.kind === "prayer");
    const breaks = scheduleFor(date).filter(b => b.kind === "break").map(b => ({ at: toMinutes(b.from), to: toMinutes(b.to) })); // food and Jumu'ah: not drawn, but nothing is moved into them
    const busy = [...breaks, ...prayers.map(p => ({ at: p.at, to: p.at + (p.part === 1 && shortWeekday(date) === "Fri" ? JUMUAH_LONG : PRAYER_LONG) }))];
    const pinOf = (id, long) => (hold?.id === id ? [hold.at, hold.at + long, Infinity] : state.pins[id]);
    const every = all.filter(r => !["prayer", "due"].includes(r.kind) && r.at < Isles.NO_TIME).map(r => {
      const id = r.thing?.id ?? `${r.kind}-${r.at}`, pin = r.block && pinOf(id, (r.to ?? r.at) - r.at), may = MOVES.includes(r.kind), done = r.thing && Isles.isFull(r.thing);
      return { ...r, id, brief: brief(r.name), at: pin ? pin[0] : r.at, to: pin ? pin[1] : r.to ?? r.at + EXAM_LONG, open: !r.to, still: !may || Boolean(done), hand: (may && !done && pin?.[2]) || 0, bin: r.own ? (r.repeats ? "skip" : "remove") : may && !done && date >= today ? "off" : null, // where the trash takes it
        slides: Boolean(date >= today && r.thing && !done && ((live && may) || (r.own && !r.repeats))), first: ["study", "own-moves"].includes(r.kind) && /midterm|final|exam/i.test(r.name) };
    }), { plain, over } = settle(every, busy, r => state.pins[r.id]);
    const free = live ? loose(events, today, now, state.waits, over) : { list: [], find: () => null };
    const put = Object.entries(state.pins).filter(([id]) => !plain.some(r => r.id === id)).map(([id, was]) => { const thing = free.find(id), [at, to, hand] = pinOf(id, was[1] - was[0]), done = thing && Isles.isFull(thing); return thing && { id, at, to, hand: (!done && hand) || 0, bin: thing.own ? "remove" : "out", slides: !done, name: thing.name, brief: brief(thing.name), branch: thing.branch, kind: "loose", note: "", still: done, first: false, thing }; }).filter(Boolean);
    const rows = makeRoom([...plain, ...put], busy, live ? roundUp(now) : MORNING).sort(byTime);
    const bar = start === undefined ? state.start : start, shown = (bar === null ? rows : follow(rows, busy, bar, start === undefined ? state.going : [])).map(r => (live && r.thing ? { ...r, thing: stepAt(r, now) } : r));
    const placed = new Set(shown.map(r => r.id));
    return { live, rows, shown, busy, start: bar, prayers, due: all.filter(r => r.kind === "due"), loose: free.list.filter(t => !placed.has(t.id)), placed: put.filter(r => placed.has(r.id) && !r.still), moved: rows.some(r => r.hand && r.kind !== "loose") };
  }

  // What came over from an earlier day keeps its time if nothing is there, or takes the first gap after it, or the first in the day. over: no room at all.
  function settle(rows, busy, isPut) {
    const loose = rows.filter(r => r.from && !r.still && !isPut(r)), over = [];
    let plain = rows.filter(r => !loose.includes(r));
    for (const r of loose) {
      const long = r.to - r.at, fits = at => gaps(plain, busy, at, Math.max(DAY_END, r.to)).find(([a, b]) => b - a >= long), free = !plain.some(o => o.at < r.to && o.to > r.at), slot = free ? [r.at] : fits(r.at) ?? fits(MORNING);
      if (slot) plain = [...plain, { ...r, at: slot[0], to: slot[0] + long }]; else over.push(r.id);
    }
    return { plain, over };
  }

  // What was slid to a time has that time; what it landed on and can move goes to the first gap after. hand: how manieth it was slid, so the last one wins.
  // A class from a file does the same to what was not slid there on purpose.
  function makeRoom(rows, busy, earliest) {
    const under = rows.filter(r => !r.still && rows.some(h => (h.hand > (r.hand || 0) || (h.file && !r.hand)) && h.at < r.to && h.to > r.at));
    let plan = rows.filter(r => !under.includes(r));
    for (const r of under) {
      const long = r.to - r.at, fits = at => gaps(plan, busy, at, endFor(r.at)).find(([a, b]) => b - a >= long), slot = fits(r.at) ?? fits(Math.min(r.at, earliest));
      plan = [...plan, slot ? { ...r, at: slot[0], to: slot[0] + long } : r];
    }
    return plan;
  }

  // Free time from `at` until `end`, as [from, to] pairs.
  function gaps(rows, busy, at, end) {
    const out = [];
    for (const b of [...rows, ...busy].sort(byTime)) {
      if (b.to <= at) continue;
      if (b.at > at) out.push([at, roundDown(b.at)]);
      at = Math.max(at, roundUp(b.to));
    }
    return (at < end ? [...out, [at, end]] : out).filter(([a, b]) => b > a);
  }
  // Each thing keeps its own time if it can, or goes to the first gap after the bar. null when one of them has nowhere to go.
  function place(set, moving, busy, start, size) {
    let plan = set;
    for (const r of moving) {
      const whole = r.to - r.at, long = r.first ? whole : Math.max(Math.min(SHORTEST, whole), roundDown(whole * size));
      const slot = gaps(plan, busy, Math.max(start, r.at), endFor(start)).find(([a, b]) => b - a >= long * TIGHT);
      if (!slot) return null;
      plan = [...plan, { ...r, at: slot[0], to: Math.min(slot[1], slot[0] + long) }];
    }
    return plan;
  }
  const pick = (list, n) => (n === 0 ? [[]] : list.flatMap((r, i) => pick(list.slice(i + 1), n - 1).map(rest => [r, ...rest])));
  // Everything, if it fits; if not, a bit shorter; if not, as few as possible wait. Exam prep is never made shorter, and waits last of all.
  function follow(rows, busy, start, going) {
    const set = rows.filter(r => r.still || going.includes(r.id) || (r.hand && r.at >= start)), moving = rows.filter(r => !set.includes(r)), can = moving.filter(r => !r.first);
    for (let n = 0; n <= can.length; n++) for (const size of SIZES) for (const out of pick(can, n)) {
      const plan = place(set, moving.filter(r => !out.includes(r)), busy, start, size);
      if (plan) return plan.sort(byTime);
    }
    return set;
  }
  // A tick keeps a thing where it stands, and counts the minutes it really has there.
  function stepAt(row, now) {
    const { thing, id, at, to, block } = row, today = todayString();
    if (thing.sheet || !MOVES.includes(row.kind)) return thing;
    const tick = block ? list => logToggleBlock(list, today, { ...block, from: minutesToHhmm(at), to: minutesToHhmm(to) }) : thing.step;
    return { ...thing, step: list => { const next = tick(list), { pins } = saved(next, today), { [id]: was, ...rest } = pins; return Isles.isFull(thing) ? (block && was && !was[2] ? write(next, today, now, { pins: rest }) : next) : at === toMinutes(block?.from ?? "00:00") && !was ? next : write(next, today, now, { pins: { ...pins, [id]: [at, to, ...(was?.[2] ? [was[2]] : [])] } }); } };
  }

  // One or two sentences about what the bar did. Nothing here is ever a reproach.
  function story({ rows, shown, start }) {
    if (start === null) return "";
    const was = new Map(rows.map(r => [r.id, r])), long = r => r.to - r.at, names = list => and(list.map(r => r.brief));
    const next = shown.find(r => !r.still && r.at >= start), moved = shown.filter(r => r.at !== was.get(r.id).at), shorter = shown.filter(r => long(r) < long(was.get(r.id))), waits = rows.filter(r => !shown.some(s => s.id === r.id));
    const set = shown.filter(r => ["class", "exam", "own"].includes(r.kind) && r.at > start), fixed = set[0], every = moved.length > 2 && moved.length === shown.filter(r => !r.still).length, same = shorter.length > 0 && names(shorter) === names(moved);
    return [
      !moved.length && !waits.length && `Nothing needs to move${next ? `, ${next.brief} is at ${clockOf(next.at)}` : ""}.${next ? "" : ` What you fit in goes after ${clockOf(start)}.`}`,
      every ? `Everything moved${set.length > 2 ? ", except what has a set time" : fixed ? `, except ${and(set.map(r => `${r.brief} at ${clockOf(r.at)}`))}` : ""}.` : moved.length && `${names(moved)} moved${same ? ", and got a little shorter" : ""}.`,
      shorter.length && (every || !same) && `${names(shorter)} got a little shorter.`,
      waits.length && `${names(waits)} can wait until tomorrow.`,
      fixed && !every && (moved.length || waits.length) && `${fixed.brief} is still at ${clockOf(fixed.at)}.`,
    ].filter(Boolean).join(" ");
  }
  const clockOf = m => clock12(m).slice(0, -3);

  // ---- Changes ----

  const late = ({ live, shown }, now) => (live ? shown.filter(r => !r.still && r.at < now) : []); // meant to have begun by now, not ticked
  const startOf = (events, today) => saved(events, today).start;
  const startAt = (events, today, now, start) => write(events, today, now, { start, going: [] });
  // What has had its time and isn't ticked, so the app can ask: from today, and until you have answered once also what came along from yesterday.
  // [{ id, name, branch, note, today, step }]. What has a set time isn't asked about, since it can't be done later anyway, and neither are prayers.
  function passed(events, today, now) {
    const { shown, loose: list } = day(events, today, now), { asked } = saved(events, today), before = shiftDate(today, -1), times = (at, to) => `${clockOf(at)} to ${clockOf(to)}`;
    const old = asked ? [] : [...shown.filter(r => r.from && !r.still).map(r => ({ id: r.id, name: r.name, branch: r.branch, from: r.from })), ...list.filter(t => /^(own|b)\.\d/.test(t.id) && !t.waits && (t.own || dateOf(t.id) === before)).map(t => ({ id: t.id, name: t.name, branch: t.branch, from: dateOf(t.id) }))];
    return [
      ...old.map(({ id, name, branch, from }) => { const block = blockBy(events, id); return { id, name, branch, note: `${from === before ? "Yesterday" : dayLabel(from, { weekday: "long" })}, ${times(toMinutes(block.from), toMinutes(block.to))}`, today: false, step: list => logToggleBlock(list, before, block) }; }),
      ...shown.filter(r => !r.still && r.to <= now && !old.some(o => o.id === r.id)).map(r => ({ id: r.id, name: r.name, branch: r.branch, note: times(r.at, r.to), today: true, step: r.thing.step })),
    ];
  }
  // did: the ids of what you did. It is ticked, and if anything is left whose time has passed, the rest of the day moves on from now. What is under way stays.
  function catchUp(events, today, now, did) {
    const list = passed(events, today, now), ticked = list.filter(p => did.includes(p.id)).reduce((next, p) => p.step(next), events), { shown } = day(ticked, today, now);
    if (!shown.some(r => !r.still && r.to <= now)) return write(ticked, today, now, { asked: true });
    const was = saved(ticked, today), under = shown.filter(r => !r.still && r.at < now && r.to > now), nth = 1 + Math.max(0, ...Object.values(was.pins).map(pin => pin[2] ?? 0));
    return write(ticked, today, now, { asked: true, start: Math.min(LAST, Math.max(was.start ?? 0, roundUp(now))), going: under.map(r => r.id), pins: { ...was.pins, ...Object.fromEntries(under.map(r => [r.id, [r.at, r.to, nth]])) } });
  }
  // Where a loose thing would go: the first gap that holds it, or null.
  function gapFor(events, today, now, id) {
    const { shown, busy, start, loose: list } = day(events, today, now), thing = list.find(t => t.id === id), from = Math.max(roundUp(now), start ?? 0), slot = thing && gaps(shown, busy, from, endFor(from)).find(([a, b]) => b - a >= thing.long);
    return slot ? [slot[0], slot[0] + thing.long] : null;
  }
  const put = (events, today, now, id, slot) => write(events, today, now, { pins: { ...saved(events, today).pins, [id]: slot } });
  // One thing gets another time. Today that is only for today; a thing of your own that is fixed, or on a day to come, simply has its time changed.
  function move(events, today, now, date, id, at) {
    const row = day(events, date, now).rows.find(r => r.id === id), nth = 1 + Math.max(0, ...Object.values(saved(events, today).pins).map(pin => pin[2] ?? 0));
    return date === today && (MOVES.includes(row.kind) || row.kind === "loose") ? put(events, today, now, id, [at, at + row.to - row.at, nth]) : editOwn(events, row.own, { at: dayHhmm(at) });
  }
  const slidTo = (events, today, id) => { const pin = saved(events, today).pins[id]; return pin ? dayHhmm(pin[0]) : null; }; // "18:30", when today it stands somewhere else than its own time
  // Everything back to its own time. What was fitted in stays where it was put.
  function putBack(events, today, now) {
    const loose = new Set(day(events, today, now).rows.filter(r => r.kind === "loose" || r.still).map(r => r.id));
    return write(events, today, now, { start: null, going: [], pins: Object.fromEntries(Object.entries(saved(events, today).pins).filter(([id, pin]) => !pin[2] || loose.has(id))) });
  }
  function takeOut(events, today, now, id) {
    const { [id]: _was, ...pins } = saved(events, today).pins;
    return write(events, today, now, { pins });
  }

  // Into the trash. What you typed is gone, one that comes back every week is skipped this once, a block of the timetable is off that day, and what was fitted in goes back to the list.
  function bin(events, today, now, date, id) {
    const row = day(events, date, now).rows.find(r => r.id === id), named = dayLabel(date, { weekday: "long" }), then = date === today ? "today" : `on ${named}`;
    if (row.bin === "remove") return { events: removeOwn(events, row.own ?? row.thing.own), words: `${row.brief} removed` };
    if (row.bin === "skip") return { events: skipOwn(events, row.own, date), words: `No ${row.brief} this ${named}` };
    if (row.bin === "out") return { events: takeOut(events, today, now, id), words: `${row.brief} is back on the list` };
    return { events: turnOff(events, today, id), words: `${row.brief} is off ${then}` };
  }
  function turnOff(events, today, id) {
    const old = shiftDate(today, -CARRY_DAYS - 1);
    return withConfigEvent(events, OFF, [...offIds(events).filter(was => dateOf(was) > old), id]);
  }
  const binWords = { remove: "Remove it", skip: "Skip it this once", off: "Not that day", out: "Back to the list" };

  // ---- Things you add yourself ----

  // The day something is on. Not done, it goes on to the next day, until it is.
  const dayOf = (events, e, ticks = tickDays(events)) => (e.at && e.on < todayString() && !e.days?.length && mayMove(e) ? ticks.get(ownBlock(e, e.on).id) ?? todayString() : e.on);
  // What you typed that is on this day, each with the block a tick is saved under.
  function ownOn(events, date) {
    const ticks = tickDays(events), once = e => dayOf(events, e, ticks);
    const isOn = e => (e.days?.length ? e.on <= date && (!e.until || date <= e.until) && e.days.includes(dayOfWeek(date)) && !e.skip?.includes(date) : once(e) === date);
    return events.filter(e => isOwn(e) && e.at && isOn(e)).map(e => ({ event: e, block: ownBlock(e, e.days?.length ? date : e.on), branch: ownBranch(e), from: !e.days?.length && e.on < date ? e.on : null, attend: Boolean(e.days?.length && !mayMove(e)) })); // attend: a class that comes back every week isn't something to tick
  }
  const ownBranch = e => (e.course ? "academics" : "personal");
  function ownBlock(e, date) { // 1 am is the end of its day, so a block can run from "23:30" to "25:00"
    const from = dayMinutes(e.at), to = Math.min(DAY_LAST, from + e.long);
    return { id: `own.${date}.${e.id}`, from: minutesToHhmm(from), to: minutesToHhmm(to), kind: e.course ? "study" : "own", course: e.course, title: e.name, branch: ownBranch(e) };
  }
  const addOwn = (events, today, thing) => [...events, { date: today, activity: "plan", ...thing }];
  const editOwn = (events, id, change) => events.map(e => (e.id === id ? { ...e, ...change } : e));
  const skipOwn = (events, id, date) => events.map(e => (e.id === id ? { ...e, skip: [...(e.skip ?? []), date] } : e));
  // Study that was ticked keeps its XP when the plan behind it goes.
  const removeOwn = (events, id) => events.filter(e => e.id !== id && !(e.activity === "planned" && e.block?.startsWith("own.") && e.block.endsWith(`.${id}`)));

  const WEEKDAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"], MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
  const MONTH = "(jan|feb|mar|apr|may|june?|july?|aug|sept?|oct|nov|dec)[a-z]*", DAY_NAME = "(?:sun|mon|tue|tues|wed|wednes|thu|thur|thurs|fri|sat|satur)(?:day)?s?";
  const STUDY = /\b(study|studying|read|reading|review|revise|revision|homework|assignment|practice|prep)\b/i, CAN_WAIT = /\b(gym|workout|clean|cleaning|laundry|errands?|journal)\b/i;
  const FIXED = /\b(lectures?|class|classes|labs?|seminar|tutorial|exam|midterm|quiz|test|final|office hours|dentist|doctor|dr|clinic|hospital|appointment|appt|haircut|barber|meet|meeting|interview|shift|work(?! on)|flight|airport|bus|train|party|wedding|nikah|funeral|janazah|halaqa|jumu.?ah?|taraweeh|iftar|suhoor|pick ?up|drop ?off|game|match|concert|movie|reservation|event|msa|with)\b/i;
  // May the bar move it? What you chose, or else by its name: study and chores do, what has a place to be or comes back every week doesn't, and anything else you typed does.
  const mayMove = e => (e.stays !== undefined ? !e.stays : STUDY.test(e.name) || CAN_WAIT.test(e.name) || !(e.days?.length || FIXED.test(e.name)));
  // Study for one of the term's courses earns like any study; "Study Skills" is a course too, so the word study alone names none.
  const courseOf = name => (STUDY.test(name) && name.split(" ").filter(word => !/^study/i.test(word)).map(word => courseIdFromText(word) ?? ACADEMICS.courses.find(c => word.toLowerCase().startsWith(c.id))?.id).find(Boolean)) || undefined; // "physics" is phys
  // "Dentist Tue 4pm", "MATH 125 lecture Mon Wed Fri 10 to 10:50am until Apr 9", "study phys tomorrow 2pm for 90 min", "buy milk"
  // → { name, on, at, long, course?, days?, until? }. A time with no day is on `day`, the one you are looking at; neither is an errand. Two days or more, or "every", comes back each week.
  function read(text, today, now, day = today) {
    let rest = ` ${text.replace(/[\s,]+/g, " ")} `, on = null, at = null, long = null, until = null, days = null;
    const take = (what, use) => { const m = rest.match(what); if (m && use(m) !== false) rest = rest.replace(m[0], " "); };
    const ahead = n => shiftDate(today, n), two = n => String(n).padStart(2, "0");
    const monthDay = (month, n) => { const at = y => `${y}-${two(MONTHS.indexOf(month.slice(0, 3).toLowerCase()) + 1)}-${two(n)}`, year = Number(today.slice(0, 4)), date = at(year) < today ? at(year + 1) : at(year); return isRealDate(date) ? date : null; };
    const clockTime = (hour, minute, half) => { const h = Number(hour), m = Number(minute ?? 0); return m > 59 || h > 23 || (half && (h < 1 || h > 12)) ? null : (half ? (h % 12) + (/p/i.test(half) ? 12 : 0) : h > 0 && h < 8 ? h + 12 : h) * 60 + m; }; // "at 3" is the afternoon
    take(new RegExp(` (?:until|till) ${MONTH} (\\d{1,2})(?:st|nd|rd|th)? `, "i"), m => { until = monthDay(m[1], m[2]); return until !== null; });
    take(/ (?:from )?(\d{1,2})(?::(\d\d))? ?([ap]m)? ?(?:-|–|to) ?(\d{1,2})(?::(\d\d))? ?([ap]m)? /i, m => { // "10 to 10:50am", "11:30-1pm"
      if (!m[2] && !m[3] && !m[5] && !m[6]) return false;
      const late = !m[3] && /a/i.test(m[6] ?? "") && Number(m[4]) % 12 < DAY_TURNS / 60 && Number(m[1]) > 6 && Number(m[1]) < 12; // "10 to 1am" is tonight
      let end = clockTime(m[4], m[5], m[6]); const same = clockTime(m[1], m[2], late ? "pm" : m[3] ?? m[6]);
      if (end !== null && end <= DAY_TURNS && same >= 12 * 60) end += MINUTES_PER_DAY;
      const start = same !== null && end !== null && same >= end && !m[3] ? same - 12 * 60 : same;
      if (start === null || end === null || start < 0 || end <= start) return false;
      at = start; long = end - start;
    });
    take(/ (?:for )?(\d+(?:\.\d+)?) ?(min|mins|minutes?|h|hrs?|hours?) /i, m => { long = Math.min(12 * 60, Math.max(STEP, roundUp(Number(m[1]) * (/^h/i.test(m[2]) ? 60 : 1)))); });
    take(/ (?:every day|everyday|daily) /i, () => { days = [0, 1, 2, 3, 4, 5, 6]; });
    take(/ (today|tonight) /i, () => { on = today; });
    take(/ (?:tomorrow|tmrw|tmr) /i, () => { on = ahead(1); });
    take(new RegExp(` (?:on )?${MONTH} (\\d{1,2})(?:st|nd|rd|th)? `, "i"), m => { const date = monthDay(m[1], m[2]); if (!date) return false; on = date; });
    take(new RegExp(` (?:on )?(\\d{1,2})(?:st|nd|rd|th)? ${MONTH} `, "i"), m => { const date = monthDay(m[2], m[1]); if (!date) return false; on = date; });
    if (at === null) take(/ (?:at )?(\d{1,2})(?::(\d\d))? ?([ap])\.?m\.? /i, m => { at = clockTime(m[1], m[2], m[3]); return at !== null; });
    if (at === null) take(/ (?:at (\d{1,2})(?::(\d\d))?|(\d{1,2}):(\d\d)) /i, m => { at = clockTime(m[1] ?? m[3], m[2] ?? m[4]); return at !== null; });
    take(new RegExp(` ((?:on |next |every )?)(${DAY_NAME}(?:(?: and | & | )${DAY_NAME})*) `, "i"), m => {
      const named = m[2].toLowerCase().split(/ and | & | /).map(d => WEEKDAYS.indexOf(d.slice(0, 3)));
      if (/every/i.test(m[1]) || named.length > 1) { days = [...new Set(named)].sort(); return; }
      const n = (named[0] - dayOfWeek(today) + 7) % 7;
      on = ahead(n === 0 && at !== null && dayMinutes(minutesToHhmm(at)) < now ? 7 : n);
    });
    if (at === null) days = null; // nothing comes back without a time to come back at
    const said = rest.trim(), name = said && (said[0].toUpperCase() + said.slice(1)).slice(0, 40);
    const course = courseOf(name), next = at !== null && day === today && now >= MINUTES_PER_DAY && at >= DAY_TURNS ? ahead(1) : day, when = on ?? (at === null && day === today ? null : next); // after midnight, "gym 9am" is the morning to come
    return { name, on: at === null && when === today ? null : when, at: at === null ? null : minutesToHhmm(at), long: long ?? (at === null ? LONG.errand : LONG.own), ...(course ? { course } : {}), ...(days ? { days } : {}), ...(days && until ? { until } : {}) };
  }

  return { DAY_END, latest, endFor, mayMove, OWN_LONG: LONG.own, roundUp, isOwn, ownOn, dayOf, brief, day, story, late, startAt, startOf, passed, catchUp, gapFor, put, move, slidTo, putBack, takeOut, bin, binWords, turnOff, offIds, addOwn, editOwn, skipOwn, removeOwn, courseOf, read };
})();
