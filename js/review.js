// The weekly review's numbers and its note, shared by review.html and the review page in the new looks (js/isles/pages.js).
// Pure: events in, answers or new events out. A week runs Sunday to Saturday and is known by its Sunday.
// The note is one event per week: { date: <that Sunday>, activity: "review", note }. It earns no XP and syncs like any other event.
// Needs history.js (xpByDay), score-chores.js, score-money.js, storage.js.

const MAX_REVIEW_NOTE = 400;

// On a Sunday, the week that just ended. Any other day, this week so far.
function latestReviewWeek(today) {
  const thisWeek = weekStart(today);
  return today === thisWeek ? shiftDate(thisWeek, -7) : thisWeek;
}

const daysOfWeek = week => Array.from({ length: 7 }, (_, d) => shiftDate(week, d));

// XP per branch for a week, from the days up to today: { deen: 640, ... } plus weekly bonuses where one was earned.
function reviewWeekXp(events, week) {
  const end = shiftDate(week, 6);
  const days = xpByDay(events, week, end);
  const totals = Object.fromEntries(BRANCHES.map(b => [b.id, 0]));
  Object.values(days).forEach(day => Object.entries(day).forEach(([branch, xp]) => { if (branch in totals) totals[branch] += xp; }));
  if (choreWeekFull(events, week)) totals[CHORES.branch] += CHORES.weekBonus;
  if (week < weekStart(todayString())) totals[MONEY.branch] += moneyWeek(events, week).banked; // paid when the week closes
  return totals;
}

// How many of the week's days (so far) each branch earned anything on.
function reviewActiveDays(events, week) {
  const days = xpByDay(events, week, shiftDate(week, 6));
  return Object.fromEntries(BRANCHES.map(b => [b.id, daysOfWeek(week).filter(d => (days[d]?.[b.id] || 0) > 0).length]));
}

// ---- The note ----

const isReviewNote = event => event.activity === "review";
const reviewNote = (events, week) => events.find(e => isReviewNote(e) && e.date === week)?.note ?? "";
const otherReviewNotes = (events, week) => events.filter(e => isReviewNote(e) && e.note && e.date !== week).sort((a, b) => b.date.localeCompare(a.date));

// Keep, change or (with no text) remove the note of a week.
function logReviewNote(events, week, text) {
  const note = text.trim().slice(0, MAX_REVIEW_NOTE), old = events.find(e => isReviewNote(e) && e.date === week);
  if (!note) return events.filter(e => e !== old);
  return old ? events.map(e => (e === old ? { ...e, note } : e)) : [...events, { date: week, activity: "review", note }];
}
