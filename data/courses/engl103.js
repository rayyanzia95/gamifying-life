/* ENGL 103: Case Studies in Research.
   Class info is from the Winter 2027 timetable; the rest is a placeholder until the course outline is posted. Fill it in one part at a time (CLAUDE.md lists every field).
   Times are 24-hour "HH:MM", dates "YYYY-MM-DD". Days: 0 = Sun, 1 = Mon … 6 = Sat. */
addCourse({
  key: "engl103",                 // used in ids and file names: never change it once you have ticks
  // Plan tab: free cards, must-dos and "can you do it?" checklists.
  plan: {
    cards: [   // { title, sub, html }
      { title: "Class info", sub: "Winter 2027 timetable", html: `
        <ul class="cc-ul">
          <li><b>Lecture</b> LEC B13 (78591): Mon, Wed, Fri 2:00–2:50 p.m., Tory T 1-119</li>
          <li><b>Instructor:</b> January Lim</li>
          <li><b>Runs:</b> Jan 4 to Apr 9, 2027</li>
        </ul>` },
    ],
    must: [],    // [title, detail]
    check: [],   // ["Midterm", [["Group name", "skill 1", "skill 2"]]]
  },

  lessons: [],       // Crash course lessons 
  lessonGroups: [],  // [["m1", "Midterm 1 topics"]]; a lesson's ex picks its group
  guide: { info: "", unit: "sections", sections: [] },   // Study guide
  practice: { note: "", sets: [], questions: [] },       // Practice questions
  exams: [],                                             // Practice exams (use XQ for questions)
  review: { topics: {}, miss: {} },                      // Exam review extras

  // Grade tab. Weights from the syllabus (placeholder until you have it).
  grade: null,   // { note: "", parts: [{ name: "Assignments", weight: 20 }, { name: "Final", weight: 40 }], scale: [[90, "A+"], ...] }
});
