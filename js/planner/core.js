// The Planner page: date and text helpers, and the list the course files (data/courses/) fill in.
// Loaded first of js/planner/; every other file there uses these. Dates are "YYYY-MM-DD", times minutes after midnight.

// ---------- helpers ----------
const pad = n => String(n).padStart(2, "0");
const P = s => new Date(s + "T12:00:00");
const add = shiftDate; // storage.js
const dow = dayOfWeek; // schedule.js: 0 = Sunday … 6 = Saturday
const hm = m => `${Math.floor(m / 60) % 12 || 12}:${pad(m % 60)}`;
const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 90);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fmtD = (s, o) => P(s).toLocaleDateString("en-CA", o);
const $ = id => document.getElementById(id);
let TODAY = todayString(); // storage.js: a day goes on until 3 am

// ---------- the courses ----------
const COURSES = [], COURSE = {}; // in the order the files load; key → course
const COURSE_DEFAULTS = {
  plan: { cards: [], must: [], check: [] },
  lessons: [], lessonGroups: [],
  guide: { info: "", unit: "sections", sections: [] },
  practice: { note: "", sets: [], questions: [] },
  exams: [], review: { topics: {}, miss: {} }, grade: null,
};
// A course file holds lessons and practice. Its name, classes and deadlines are in js/config-winter.js, because every page needs those.
function addCourse(c) {
  const basics = WINTER.courses.find(x => x.id === c.key);
  if (!basics) throw new Error(`addCourse: ${c.key} is not in WINTER.courses (js/config-winter.js)`);
  if (COURSE[c.key]) throw new Error(`addCourse: duplicate course ${c.key}`);
  const inner = ["plan", "guide", "practice", "review"].map(part => [part, { ...COURSE_DEFAULTS[part], ...c[part] }]);
  COURSE[c.key] = { ...COURSE_DEFAULTS, ...c, ...Object.fromEntries(inner), code: basics.name, name: basics.full };
  COURSES.push(COURSE[c.key]);
}
// Short builder for practice-exam questions: topic, question, code (or ""), options, answer index, why.
const XQ = (t, q, c, o, a, w) => ({ t, q, c, o, a, w });

// What something can be for besides a course. A deadline's own (uni, msa) come from ACADEMICS.others.
const OTHER_CATS = { chore: "Chores", ...ACADEMICS.others };
const catName = k => ACADEMICS.terms.flatMap(t => t.courses).find(c => c.id === k)?.name ?? OTHER_CATS[k] ?? OTHER_CATS.none;

// Each tab's file pushes its click and input handlers here; app.js runs them, and the first one to return true wins.
const CLICK_HANDLERS = [], INPUT_HANDLERS = [];
