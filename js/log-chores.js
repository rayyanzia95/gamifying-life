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
