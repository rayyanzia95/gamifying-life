// Pure Health writers: events in, new events out. No DOM, no saving, no mutation, so the Health page and
// Home can both log sleep, meals, water, creatine and sessions and write exactly the same events.
// Callers save the result (commitWithUndo / saveEvents) and redraw. When nothing would change they return
// the same array (===), so a caller can skip the toast.
// Needs: score-health.js (isSleep, isDiet, isExercise), storage.js (backfillFields, weekStart).

const sleepOn = (events, date) => events.find(e => isSleep(e) && e.date === date);
const dietOn = (events, date) => events.find(e => isDiet(e) && e.date === date);

// Merge changes into that date's sleep event (new one if the night wasn't logged yet).
// A change of undefined clears that field when the event is saved.
function logSaveSleep(events, date, changes) {
  const updated = { ...(sleepOn(events, date) ?? { date, activity: "sleep" }), ...changes };
  return [...events.filter(e => !(isSleep(e) && e.date === date)), updated];
}

// Remove that night entirely. No such night: unchanged.
function logClearSleep(events, date) {
  return sleepOn(events, date) ? events.filter(e => !(isSleep(e) && e.date === date)) : events;
}

// Merge changes into that date's diet event. A new day for a past date gets the backfill marker.
function logSaveDiet(events, date, changes) {
  const day = dietOn(events, date);
  const base = day ?? { date, activity: "diet", ...backfillFields(date) };
  return [...events.filter(e => !(isDiet(e) && e.date === date)), { ...base, ...changes }];
}

// Water glasses stepped by delta, never below 0. Already at the floor: unchanged.
function logStepWater(events, date, delta) {
  const glasses = dietOn(events, date)?.water ?? 0;
  const next = Math.max(glasses + delta, 0);
  return next === glasses ? events : logSaveDiet(events, date, { water: next });
}

const logAddSession = (events, date) => [...events, { date, activity: "exercise" }];

// Take back this week's latest session (findLast searches from the end). None this week: unchanged.
function logRemoveSession(events, today) {
  const week = weekStart(today);
  const last = events.findLast(e => isExercise(e) && e.date >= week && e.date <= today);
  return last ? events.filter(e => e !== last) : events;
}
