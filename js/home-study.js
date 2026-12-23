// Home's Study card: a 30-minute block stepper per course (total against ACADEMICS.blocksPerDay), the deadlines due
// today with a tick, and a quiet line for each exam coming within HOME_LOG.examSoonDays. It writes through the same
// pure writers as the Academics page (log-study.js) and reads the same numbers (deadlinesBetween, nextExams).
// Needs home-log.js (card + row helpers), log-study.js, score-academics.js, config.js.

const homeBlocks = (events, today, courseId) =>
  events.filter(e => isStudy(e) && e.date === today && (courseId === undefined || e.course === courseId)).length;

// Exams (not ticked yet) after today and within examSoonDays, soonest first. Ones due today are tick rows already.
const homeExamsSoon = (events, today) => nextExams(events, shiftDate(today, 1), Infinity)
  .filter(d => daysBetween(today, d.date) <= HOME_LOG.examSoonDays);

function homeCourseRow(course, events, today) {
  const count = homeBlocks(events, today, course.id);
  const onStep = delta => homeCommit(
    all => (delta > 0 ? logAddBlock(all, todayString(), course.id) : logRemoveBlock(all, todayString(), course.id)),
    `${course.short} block ${delta > 0 ? "added" : "removed"}`);
  return stepperRow(course.short, count, String(count), onStep, "", { key: `study-${course.id}` });
}

function homeDeadlineRow(deadline, events) {
  const id = deadlineId(deadline);
  const done = tickedDeadlines(events).has(id);
  const exam = deadline.kind === "exam";
  return tickRow(`${courseShort(deadline.course)} ${deadline.title}`, done, () => homeCommit(
    all => logToggleDeadline(all, id, todayString()), `${courseShort(deadline.course)} ${deadline.title} ${done ? "unticked" : "done"}`),
  { note: `· due today, ${deadline.time}`, right: exam ? homeText("hl-due", "exam") : null, key: `deadline-${id}` });
}

function homeExamRow(exam, today) {
  const row = document.createElement("div");
  row.className = "hl-row";
  row.append(homeText("hl-t", ""), homeText("hl-label", `${courseShort(exam.course)} ${exam.title}`),
    homeText("muted hl-note", countdownLabel(today, exam.date)), homeText("hl-due hl-right", "exam"));
  return row;
}

function drawHomeStudy(events) {
  const today = todayString();
  const blocks = homeBlocks(events, today);
  const card = homeCard("academics", "Study", `${blocks} / ${ACADEMICS.blocksPerDay} blocks`, { foldOnPhone: true });
  if (ACADEMICS.courses.length === 0) {
    card.append(homeText("muted hl-note", "No courses set up yet."));
  }
  const due = deadlinesBetween(today, shiftDate(today, 1));
  const week = document.createElement("div");
  week.className = "hl-row";
  week.append(homeText("hl-t", ""), homeText("hl-label", "This week"), studyDots(events));
  card.append(week, ...ACADEMICS.courses.map(course => homeCourseRow(course, events, today)),
    ...due.map(deadline => homeDeadlineRow(deadline, events)),
    ...homeExamsSoon(events, today).map(exam => homeExamRow(exam, today)));
  if (due.length === 0 && ACADEMICS.courses.length > 0) card.append(homeText("muted hl-foot", "Nothing due today."));
  return card;
}

registerHomeCard(drawHomeStudy);
