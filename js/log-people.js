// Pure People writers: events in, new events out. No DOM, no saving, no mutation, so the People page and
// Home can both log calls, texts, visits and wishes and write exactly the same events.
// Callers save the result (commitWithUndo / saveEvents) and redraw. Event shapes: see score-people.js.
// Needs: score-people.js (isContact, isWished, isDue, peopleList), storage.js (todayString).

const KIND_VERBS = { call: "called", text: "texted", visit: "visited" };

// The kinds a person can be logged with: visits only for groups you visit (PEOPLE.groups[].visits).
function personKinds(person) {
  const group = PEOPLE.groups.find(g => g.id === person.group);
  return PEOPLE.kinds.filter(kind => kind.id !== "visit" || group?.visits);
}

// One tap logs a call/text/visit; tapping it again takes the latest one back. The person's group is
// copied in (so a call home still counts after the person is removed).
function logToggleContact(events, personName, kind, date) {
  const matches = e => isContact(e) && e.date === date && e.name === personName && e.kind === kind;
  const last = events.findLastIndex(matches);
  if (last !== -1) return events.filter((_, i) => i !== last);
  const group = peopleList(events).find(p => p.name === personName)?.group;
  return [...events, { date, activity: "contact", name: personName, group, kind }];
}

// "Wished / gift done" for one upcoming date (from upcomingDates): on if not yet, off if it is.
function logToggleWished(events, upcoming, today = todayString()) {
  const matches = e => isWished(e) && e.label === upcoming.label && e.on === upcoming.on;
  return events.some(matches)
    ? events.filter(e => !matches(e))
    : [...events, { date: today, activity: "wished", label: upcoming.label, on: upcoming.on }];
}

// The rule behind the quiet "due" tag: their rhythm has passed since the last contact (isDue).
const personDue = (events, person, today) => isDue(person, events, today);

// ---- The people and the dates themselves ----

const MAX_NAME_LENGTH = 40;
const sameName = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

// Names to add from a box with one name per line: trimmed, no blanks, no repeats, none already listed.
function newNames(text, existing) {
  const lines = text.split("\n").map(l => l.trim().slice(0, MAX_NAME_LENGTH)).filter(Boolean);
  return lines.filter((n, i) => !existing.some(p => sameName(p.name, n)) &&
    lines.findIndex(m => sameName(m, n)) === i);
}

const logAddPeople = (events, names, group, rhythm, date = todayString()) =>
  [...events, ...names.map(name => ({ date, activity: "person", name, group, rhythm }))];

// Editing replaces the event but keeps its id (and date), so the change syncs as one person.
const logSetRhythm = (events, person, rhythm) => events.map(e => (e.id === person.id ? { ...e, rhythm } : e));

// Removing hides them; their past calls and texts keep their XP.
const logRemovePerson = (events, person) => events.filter(e => e.id !== person.id);

const isDateCalled = label => e => e.activity === "people-date" && sameName(e.label, label);

// day is "2026-12-04" from a date picker; only the month and day are kept, so it comes round every year.
const logAddDate = (events, label, kind, day, date = todayString()) =>
  [...events, { date, activity: "people-date", label, kind, day: day.slice(5) }];

const logRemoveDate = (events, label) => events.filter(e => !(e.activity === "people-date" && e.label === label));
