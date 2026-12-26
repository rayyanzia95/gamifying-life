// Pure Chores writers: events in, new events out. No DOM, no saving, no mutation, so the Chores page and
// Home tick a chore and write exactly the same event. Callers save the result and redraw.
// A tick is { date, activity: "chore", chore: "dishes" }, one event per time done (see score-chores.js).
// Needs: score-chores.js (choreList, choreTarget, choreCount, choreLeftThisWeek, isChore), storage.js.

function logAddChore(events, date, choreId) {
  return [...events, { date, activity: "chore", chore: choreId }];
}

// Undo this week's latest tick of a chore. Nothing to undo returns the same array.
function logRemoveChore(events, today, choreId) {
  const week = weekStart(today);
  const last = events.findLast(e => isChore(e, choreId) && e.date >= week);
  return last ? events.filter(e => e !== last) : events;
}

// A date as a short weekday ("Fri"), to compare with a chore's `hint`.
const shortWeekday = date => new Date(date + "T12:00:00").toLocaleDateString("en-US", { weekday: "short" });

// Every chore with this week's progress: { chore, count, target, done, dueToday }. Not-done ones come first,
// the ones whose usual day is today before the rest; each group keeps its list order.
function choresThisWeek(events, today) {
  const week = weekStart(today);
  const day = shortWeekday(today);
  const rank = row => (row.done ? 2 : row.dueToday ? 0 : 1);
  return choreList(events)
    .map(chore => {
      const target = choreTarget(chore);
      const left = choreLeftThisWeek(events, chore, week);
      return { chore, target, done: left === 0, dueToday: left > 0 && chore.hint === day,
        count: Math.min(choreCount(events, chore.id, week, shiftDate(week, 7)), target) };
    })
    .sort((a, b) => rank(a) - rank(b));
}

// ---- The list of chores itself ----
// An edited list is saved as one synced config event ({ list, archived }, see choreListAll in score-chores.js). Ids never
// change on a rename, so old ticks keep scoring; putting a chore away only hides it, it never deletes history.

const CHORE_LIMITS = { xp: 500, times: 14, everyWeeks: 4 };
const CHORE_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// "Clean the car!" → "clean-the-car", then -2, -3… until no chore already uses it.
function choreIdFor(name, takenIds) {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "chore";
  const free = n => !takenIds.includes(n === 1 ? base : `${base}-${n}`);
  let n = 1;
  while (!free(n)) n += 1;
  return n === 1 ? base : `${base}-${n}`;
}

const clampWhole = (value, max) => Math.min(Math.max(Math.round(Number(value)) || 1, 1), max);

// A chore from the form's raw fields, keeping what the form doesn't edit (id, short label).
// times and everyWeeks of 1 are the default, so they are left out; so is an empty hint.
function choreFromFields(base, fields) {
  const { short, id } = base;
  return {
    id,
    name: fields.name.trim() || base.name,
    ...(short ? { short } : {}),
    xp: clampWhole(fields.xp, CHORE_LIMITS.xp),
    ...(clampWhole(fields.times, CHORE_LIMITS.times) > 1 ? { times: clampWhole(fields.times, CHORE_LIMITS.times) } : {}),
    ...(clampWhole(fields.everyWeeks, CHORE_LIMITS.everyWeeks) > 1 ? { everyWeeks: clampWhole(fields.everyWeeks, CHORE_LIMITS.everyWeeks) } : {}),
    ...(CHORE_DAYS.includes(fields.hint) ? { hint: fields.hint } : {}),
  };
}

// events with the "chores" config event set to { list, archived } (one event, later `at` wins).
function withChoresConfig(events, list, archived) {
  return withConfigEvent(events, "chores", { list, archived });
}

// The list with one chore changed. fields are as typed: { name, xp, times, everyWeeks, hint }.
function logSaveChore(events, chore, fields) {
  const edited = choreFromFields(chore, fields);
  return withChoresConfig(events, choreListAll(events).map(c => (c.id === chore.id ? edited : c)), choreArchivedIds(events));
}

function logNewChore(events, fields) {
  const all = choreListAll(events), fresh = choreFromFields({ id: choreIdFor(fields.name, all.map(c => c.id)), name: fields.name }, { xp: 10, times: 1, everyWeeks: 1, hint: "", ...fields });
  return withChoresConfig(events, [...all, fresh], choreArchivedIds(events));
}

const logArchiveChore = (events, choreId) => withChoresConfig(events, choreListAll(events), [...choreArchivedIds(events), choreId]);
const logRestoreChore = (events, choreId) => withChoresConfig(events, choreListAll(events), choreArchivedIds(events).filter(id => id !== choreId));
