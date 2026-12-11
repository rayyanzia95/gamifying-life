// Pure Study (Academics) writers: events in, new events out. No DOM, no saving, no mutation, so the
// Academics page, the Planner and Home tick study blocks and deadlines with exactly the same events.
// A block is { date, activity: "study", course }; a deadline tick is { date, activity: "deadline", deadline: id }.
// Needs: score-academics.js (isStudy, isDeadlineTick), storage.js (todayString).

// One 30-minute block for a course.
function logAddBlock(events, date, courseId) {
  return [...events, { date, activity: "study", course: courseId }];
}

// Undo today's latest block for this course. None today returns the same array.
function logRemoveBlock(events, today, courseId) {
  const last = events.findLast(e => isStudy(e) && e.course === courseId && e.date === today);
  return last ? events.filter(e => e !== last) : events;
}

// Tick: add an event dated today. Untick: remove every tick for that deadline.
function logToggleDeadline(events, id, today = todayString()) {
  const matches = e => isDeadlineTick(e) && e.deadline === id;
  return events.some(matches)
    ? events.filter(e => !matches(e))
    : [...events, { date: today, activity: "deadline", deadline: id }];
}
