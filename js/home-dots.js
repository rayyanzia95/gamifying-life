// Seven small dots on a Home row: this week, Sunday first, today ringed. Filled = done, a coloured ring = some of it,
// dashed = a missed day the streak forgave, plain = nothing. A line joins days the streak runs through.
// A missed day is only an empty dot: nothing red, nothing lost.
// weekDots() is pure (tests/home-dots.test.js). Needs storage.js (weekStart, shiftDate), streak.js (restedDays),
// home-log.js (homeText), config.js. Styles: css/home-tiles.css.

// done, some: Sets of dates. forgives: does this habit keep a streak that one missed day only pauses? rested: rest days spent on it.
// Returns seven { date, state, today, joined }; state is "done", "some", "paused", "missed", "open" (today, not done yet) or "later".
function weekDots(today, { done, some = new Set(), rested = new Set(), forgives = false }) {
  const kept = date => done.has(date) || rested.has(date);
  // One missed day with the streak alive on both sides of it. Yesterday counts while today can still be done.
  const pausedOn = date => forgives && date < today && !done.has(date)
    && (rested.has(date) || (kept(shiftDate(date, -1)) && (kept(shiftDate(date, 1)) || shiftDate(date, 1) === today)));
  const stateOf = date => {
    if (date > today) return "later";
    if (done.has(date)) return "done";
    if (pausedOn(date)) return "paused";
    if (some.has(date)) return "some";
    return date === today ? "open" : "missed";
  };
  const alive = state => state === "done" || state === "paused";
  const states = Array.from({ length: 7 }, (_, i) => shiftDate(weekStart(today), i)).map(date => ({ date, state: stateOf(date), today: date === today }));
  return states.map((day, i) => ({ ...day, joined: forgives && i > 0 && alive(day.state) && alive(states[i - 1].state) }));
}

const DOT_SAYS = { done: "done", some: "started", paused: "paused, the streak keeps going", missed: "not logged", open: "still open", later: "to come" };

function dotsEl(name, days) {
  const row = document.createElement("span");
  row.className = "hl-dots";
  row.setAttribute("role", "img");
  row.setAttribute("aria-label", `${name} this week: ${days.filter(day => day.state === "done").length} done`);
  for (const day of days) {
    const dot = document.createElement("i");
    dot.className = `is-${day.state}` + (day.today ? " now" : "") + (day.joined ? " joined" : "");
    dot.title = `${new Date(day.date + "T12:00:00").toLocaleDateString("en-US", { weekday: "long" })}: ${DOT_SAYS[day.state]}`;
    row.append(dot);
  }
  return row;
}

const datesOf = events => new Set(events.map(e => e.date));

const quranDots = events => dotsEl("Quran", weekDots(todayString(),
  { done: datesOf(events.filter(e => isRevision(e) && e.amount > 0)), rested: restedDays(events, "quran"), forgives: true }));

const journalDots = events => dotsEl("Journal", weekDots(todayString(),
  { done: datesOf(events.filter(e => e.activity === "journal")), rested: restedDays(events, "journal"), forgives: true }));

// Workouts have a weekly goal, not a daily streak, so there is nothing to pause or join.
const workoutDots = events => dotsEl("Workouts", weekDots(todayString(), { done: datesOf(events.filter(isExercise)) }));

// A study day counts once it reaches the daily goal, as in the Academics streak; fewer blocks show as started.
function studyDots(events) {
  const perDay = Map.groupBy ? Map.groupBy(events.filter(isStudy), e => e.date) : events.filter(isStudy)
    .reduce((days, e) => new Map([...days, [e.date, [...(days.get(e.date) ?? []), e]]]), new Map());
  const full = [...perDay].filter(([, blocks]) => blocks.length >= ACADEMICS.blocksPerDay).map(([date]) => date);
  return dotsEl("Study", weekDots(todayString(), { done: new Set(full), some: new Set(perDay.keys()), rested: restedDays(events, "study"), forgives: true }));
}

// Put dots on a row that already exists, just after its label and note.
function withDots(row, dots) {
  const after = row.querySelector(".hl-note") ?? row.querySelector(".hl-label");
  after.after(dots);
  return row;
}
