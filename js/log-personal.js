// Pure Personal writers: events in, new events out. No DOM, no saving, no mutation, so the Personal page and
// Home log the journal, reading and the weekly counters (time alone, friends) with exactly the same events.
// Event shapes: see score-personal.js. Needs: score-personal.js (books, isRead, pageBefore), storage.js
// (backfillFields, shiftDate, todayString, weekStart).

// The page a book is on now (today's event included).
function currentPage(events, bookId) {
  return pageBefore(events, bookId, shiftDate(todayString(), 1));
}

function isFinished(events, book) {
  return currentPage(events, book.id) >= book.pages;
}

// The book to show at the top: the last one read that isn't finished, else the
// newest unfinished one, else null. findLast searches from the end of the array.
function currentBook(events) {
  const open = books(events).filter(b => !isFinished(events, b));
  const lastRead = events.findLast(e => isRead(e) && open.some(b => b.id === e.book));
  return open.find(b => b.id === lastRead?.book) ?? open.at(-1) ?? null;
}

// Journalled on a day (on) or not. Writing it again replaces that day's tick; a backfilled day says so.
function logToggleJournal(events, date, on) {
  const isDay = e => e.activity === "journal" && e.date === date;
  if (!on && !events.some(isDay)) return events;
  const rest = events.filter(e => !isDay(e));
  return on ? [...rest, { date, activity: "journal", ...backfillFields(date) }] : rest;
}

// Replaces today's page for this book. Typing the page it was on before today removes today's entry
// instead (0 pages read). Nothing to change returns the same array.
function logSavePage(events, today, bookId, page) {
  const isToday = e => isRead(e) && e.book === bookId && e.date === today;
  const rest = events.filter(e => !isToday(e));
  const changed = page !== pageBefore(events, bookId, today);
  if (!changed) return rest.length === events.length ? events : rest;
  return [...rest, { date: today, activity: "read", book: bookId, page }];
}

// One time alone / friends visit (any weekly counter).
function logAddWeekly(events, date, activity) {
  return [...events, { date, activity }];
}

// Undo this week's latest one of this activity. None this week returns the same array.
function logRemoveLatest(events, today, activity) {
  const week = weekStart(today);
  const last = events.findLast(e => e.activity === activity && e.date >= week);
  return last ? events.filter(e => e !== last) : events;
}

// ---- Books ----

const MAX_PAGES = 5000; // anything bigger is a typo

const logAddBook = (events, title, pages, date = todayString()) => [...events, { date, activity: "book", id: "b" + Date.now(), title, pages }];

// Only a book with no pages logged can be removed, so no reading XP is ever lost. Otherwise unchanged.
const canRemoveBook = (events, bookId) => !events.some(e => isRead(e) && e.book === bookId);
const logRemoveBook = (events, bookId) => (canRemoveBook(events, bookId) ? events.filter(e => !(e.activity === "book" && e.id === bookId)) : events);

// Pages read on each day, as a Map of date → pages.
function pagesByDay(events) {
  return events.filter(isRead).reduce((days, e) => days.set(e.date, (days.get(e.date) ?? 0) + pagesRead(e, events)), new Map());
}

// The quiet session tick: this week has one or it hasn't.
const isSessionIn = week => e => e.activity === "session" && e.date >= week;
function logToggleSession(events, today = todayString()) {
  const inWeek = isSessionIn(weekStart(today));
  return events.some(inWeek) ? events.filter(e => !inWeek(e)) : [...events, { date: today, activity: "session" }];
}
