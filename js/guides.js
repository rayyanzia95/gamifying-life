// Which study guides belong to an exam, a course or a kind. Shared by study.html and the Study guides page in the new looks
// (js/isles/pages.js). Guides are links in config-academics.js (STUDY_GUIDES), so nothing here is stored.

const STUDY_EXAM_COUNT = 3;

function kindName(kindId) {
  return STUDY_GUIDE_KINDS.find(k => k.id === kindId)?.name ?? kindId;
}

// Newest first; ties keep their order in config.
function newestFirst(guides) {
  return [...guides].sort((a, b) => b.updated.localeCompare(a.updated));
}

// Guides written for this exam. If there are none, the newest one for its course
// (skipping labs, which are never exam prep), marked as a fallback.
function guidesForExam(exam) {
  const matched = STUDY_GUIDES.filter(g => g.exam === deadlineId(exam));
  if (matched.length > 0) return { guides: newestFirst(matched), fallback: false };
  const closest = newestFirst(STUDY_GUIDES.filter(g => g.course === exam.course && g.kind !== "lab"));
  return { guides: closest.slice(0, 1), fallback: true };
}

function filteredGuides({ course, kind }) {
  return newestFirst(STUDY_GUIDES.filter(g =>
    (course === null || g.course === course) && (kind === null || g.kind === kind)));
}
