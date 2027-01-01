// Winter 2027's days, from js/config-winter.js: classes, then the study of that day (its own plan, or the week's), then the chores.
// Registered with js/schedule.js, whose scheduleFor() every page asks. Needs config-winter.js and schedule.js.

const winterBreak = date => WINTER.breaks.find(b => isBetween(date, b)) ?? null;
const isWinterClassDay = date => date >= WINTER.start && date <= WINTER.classesEnd && !winterBreak(date);

function winterDay(date) {
  if (date < WINTER.start || date > WINTER.end) return [];
  const weekday = dayOfWeek(date), today = list => list.filter(item => item.days.includes(weekday)), own = WINTER.days[date], classDay = isWinterClassDay(date);
  const classes = classDay && !own?.noClasses ? WINTER.courses.flatMap(c => today(c.classes).map(m => ({ ...lecture(m.from, m.to, `${m.title} (${m.place})`, c.id), idTitle: m.title }))) : [];
  const planned = own ? own.blocks ?? [] : classDay ? WINTER.week[weekday] ?? [] : [], chores = own?.noRoutines ? [] : today(WINTER.routines);
  return [...classes, ...[...planned, ...chores].map(b => study(b.from, b.to, b.course, b.title, b.note))];
}

TERM_DAYS.push({ from: WINTER.from, to: WINTER.end, day: winterDay });
