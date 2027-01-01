// Winter 2027: the courses, when they meet, what is due and the chores in the week. Loaded on every page, after config-academics.js.
// js/schedule-winter.js turns this into days; lessons and practice are in data/courses/<id>.js, which only the Planner loads.
// Times are 24-hour "HH:MM", dates "YYYY-MM-DD", days 0 = Sunday … 6 = Saturday.

const WINTER = {
  // From the Registrar's 2026-2027 schedule (checked 2026-12-22). Bear Tracks wins if they disagree.
  name: "Winter 2027",          // also the name of the calendar in Apple Calendar
  timeZone: "America/Edmonton",
  from: "2027-01-01", start: "2027-01-04", end: "2027-04-30",
  classesEnd: "2027-04-09",
  breaks: [
    { from: "2027-02-15", to: "2027-02-19", name: "Reading week" },
    { from: "2027-03-26", to: "2027-03-26", name: "Good Friday" },
    { from: "2027-03-29", to: "2027-03-29", name: "Easter Monday" },
  ],
  notes: "Reading week: Feb 15–19. No classes Good Friday (Mar 26) or Easter Monday (Mar 29). Final exams: Apr 12–24; check Bear Tracks.",

  // id is used in every saved tick and in the file name in data/courses/: never change it. ACADEMICS.courses reads id, name and short.
  courses: [
    { id: "stat252", name: "STAT 252", short: "STAT", full: "Introduction to Applied Statistics II",
      classes: [{ days: [1, 3, 5], from: "12:00", to: "12:50", title: "STAT 252 lecture", place: "CCIS E1-60" }] },
    { id: "engl103", name: "ENGL 103", short: "ENGL", full: "Case Studies in Research",
      classes: [{ days: [1, 3, 5], from: "14:00", to: "14:50", title: "ENGL 103 lecture", place: "Tory T 1-119" }] },
    { id: "ns", name: "NS 161", short: "NS", full: "Countering Stereotypes of Indigenous Peoples", classes: [] }, // online, no set time
    { id: "cmput201", name: "CMPUT 201", short: "CMPUT", full: "Practical Programming Methodology", icon: "cmput",
      classes: [{ days: [1, 3, 5], from: "13:00", to: "13:50", title: "CMPUT 201 lecture", place: "NRE 1-001" },
        { days: [4], from: "14:00", to: "16:50", title: "CMPUT 201 lab", place: "UCOMM 2-086" }] },
  ],

  // What comes back every week beside the classes. Prayers are not here: the app has their real times.
  routines: [
    { days: [5], from: "15:45", to: "17:00", course: "chore", title: "Laundry, plus flex", note: "Put a load on, then MSA or catch-up while it runs" },
    { days: [6], from: "11:45", to: "12:45", course: "chore", title: "Fold laundry + ironing" },
    { days: [0], from: "13:00", to: "13:45", course: "chore", title: "Washroom cleaning" },
    { days: [0, 1, 2, 3, 4, 5, 6], from: "21:00", to: "21:20", course: "chore", title: "Dishes", note: "Once you're home" },
  ],

  // Study blocks for each weekday, used on class days with no plan of their own. Empty until Rayyan decides them:
  // { 1: [{ from: "10:00", to: "11:30", course: "stat252", title: "STAT 252: this week's notes" }] }
  week: {},
  // A day with its own plan: { "2027-02-24": { focus: "Midterm prep", blocks: [...], noClasses: true, noRoutines: true } }
  days: {},
};

// Winter deadlines. id never changes: the tick is saved under it. Exams carry hp, like Fall's. What you add in the app is not here.
DEADLINES.push(
  { id: "add-drop", date: "2027-01-15", time: "Any time", course: "uni", kind: "task", title: "Last day to add or drop a class with no record" },
  { id: "fees", date: "2027-01-29", time: "Any time", course: "uni", kind: "task", title: "Winter fees due" },
  { id: "withdraw", date: "2027-04-02", time: "Any time", course: "uni", kind: "task", title: "Last day to withdraw from a class (W)", note: "Only if you need it" },
);

ACADEMICS.terms.push({ id: "winter-2027", from: WINTER.from, courses: WINTER.courses });

// The crash courses and practice in the Planner, so Study guides lists them too.
STUDY_GUIDES.push(...[["stat252", "STAT 252"], ["cmput201", "CMPUT 201"]].flatMap(([course, name]) => [
  { course, kind: "crash", updated: "2026-12-24", title: `${name} Crash Course`, url: `planner.html#${course}.course` },
  { course, kind: "practice", updated: "2026-12-24", title: `${name} Practice Questions`, url: `planner.html#${course}.practice` },
  { course, kind: "mock", updated: "2026-12-24", title: `${name} Practice Exams`, url: `planner.html#${course}.exam` },
]));
