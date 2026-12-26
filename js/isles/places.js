// What the Lanterns look's places are made from: each branch is a picture of its own (js/isles/scenes.js), and this works out what is
// in it from the saved events. All pure (tests/isles-places.test.js). Nothing in a place is ever taken away for a missed day.
// Needs what js/isles/things.js needs, and js/study-world/plan.js (terms).
const Places = (() => {
  const HOLDS = 12;          // workouts to the top of a cliff: four weeks at three a week
  const WINDOWS = 6;         // in one house
  const PILES = 3;           // exams on the desk
  const WEEK_PILE = 10;      // books in a pile when no exam is near
  const DAY_STARS = 500;     // days drawn in the sky; the oldest are too far to see
  // How many things light a branch's lantern in the sky for the day. Fewer than there are, so a good day is a full one.
  const LIT_BY = { deen: 6, health: 4, academics: 2, money: 1, people: 1, chores: 1, personal: 2 };
  // Where each chore's room is in the house, from the top left. Chores added by hand come after these.
  const ROOMS = ["room", "dusting", "desk", "folding", "ironing", "washroom", "laundry", "dishes"];
  const thisWeek = date => { const from = weekStart(date), to = shiftDate(from, 7); return e => e.date >= from && e.date < to; };

  // ---- The seven places ----

  // The moon is this time through the Quran. On the day the last juz is read it is full, then a new one starts.
  function deen(events, today, now) {
    const { done, completed } = revisionProgress(events), full = done === 0 && completed > 0 && events.some(e => isRevision(e) && e.date === today && e.amount > 0);
    return { juz: full ? QURAN.total : done, of: QURAN.total, windows: Isles.FARDS.map(p => ({ name: p.name, lit: Isles.isFull(Isles.prayerThing(events, p, today, now)) })) };
  }
  // Every workout is one hold, however long the gap between them. The one after the top starts a new cliff.
  function health(events) {
    const all = events.filter(isExercise).length;
    return { holds: all ? (all - 1) % HOLDS + 1 : 0, of: HOLDS, climbed: Math.floor(Math.max(0, all - 1) / HOLDS) };
  }

  // The next exams, each with a book for every block its course has had since the exam's window opened (the same blocks that fight it as a boss).
  // With no exam near, the piles are this week's blocks by course.
  function academics(events, today, now, view) {
    const ticked = tickedDeadlines(events), add = course => list => logAddBlock(list, today, course), base = { branch: "academics", icon: "study" };
    const exams = nextExams(events, today, 99).filter(isBoss).slice(0, PILES).map(exam => {
      const { hp, left, opens } = bossState(events, exam, ticked), from = today < opens ? dayLabel(opens, { month: "short", day: "numeric" }) : null; // from: studying already counts, but not for this pile
      return { ...base, id: `pile-${deadlineId(exam)}`, name: courseShort(exam.course), title: exam.title.replace(/'/g, "’"), when: from ? `from ${from}` : countdownLabel(today, exam.date), pileFrom: from, of: hp, done: hp - left, exam: true, step: add(exam.course) };
    });
    const week = events.filter(e => isStudy(e) && thisWeek(today)(e)), count = id => week.filter(e => e.course === id).length;
    const courses = ACADEMICS.courses.toSorted((a, b) => count(b.id) - count(a.id)).slice(0, PILES).map(c => ({ ...base, id: `pile-${c.id}`, name: c.short, title: c.name, when: "this week", of: WEEK_PILE, done: Math.min(WEEK_PILE, count(c.id)), exam: false, step: add(c.id) }));
    return { piles: exams.length ? exams : courses, exams: exams.length, term: term(events, today, view) };
  }
  // A term's island: one tile for each block, in the order they were done. view: { term, until, recent }, all optional: another term's id,
  // how far through it to look, and whether to pick out the last seven days of that.
  function term(events, today, view = {}) {
    const terms = studyTerms(events, today), at = Math.max(0, terms.findIndex(t => t.id === (view.term ?? studyTerm(today).id))), { name, from, to } = terms[at], end = today < to ? today : to, until = view.until ?? end; blocks = events.filter(e => isStudy(e) && e.date >= from && e.date <= to).toSorted((a, b) => a.date.localeCompare(b.date));
    const ids = [...new Set([...ACADEMICS.courses.map(c => c.id), ...blocks.map(b => b.course)])], hours = id => blocks.filter(b => b.course === id && b.date <= until).length * ACADEMICS.blockMinutes / 60;
    return { name, from, end, until, before: terms[at - 1]?.id ?? null, after: terms[at + 1]?.id ?? null, shown: blocks.filter(b => b.date <= until).length, old: view.recent ? blocks.filter(b => b.date < shiftDate(until, -6)).length : 0,
      tiles: blocks.map(b => ids.indexOf(b.course)), courses: ids.map(id => ({ id, name: courseShort(id), hours: hours(id) })) };
  }

  function money(events, today) {
    const goal = currentGoal(events), week = moneyWeek(events, weekStart(today)), spends = events.filter(e => isSpend(e) && thisWeek(today)(e));
    const lines = MONEY.categories.map(({ id, name }) => ({ name, cents: sumCents(spends.filter(e => e.category === id)) })).filter(l => l.cents);
    return { goal: goal && { name: goal.name, cents: goal.cents, saved: goal.saved }, share: goal ? Math.min(1, goal.saved / goal.cents) : 0, lines, spent: week.spent, left: week.budget ? week.left : null };
  }

  // Two houses: home, and everyone else. A window stays lit for the week somebody was talked to in.
  function people(events, today, now = 0) {
    const { home, homeGroup } = PEOPLE, inWeek = thisWeek(today), talked = name => events.some(e => isContact(e) && e.name === name && inWeek(e)), all = peopleList(events);
    const waits = p => daysBetween(lastContact(events, p.name)?.date ?? "2000-01-01", today);
    const house = (name, list) => {
      const shown = new Set(list.toSorted((a, b) => waits(b) - waits(a)).slice(0, WINDOWS)), kept = list.length > WINDOWS ? list.filter(p => shown.has(p)) : list;
      return { name, windows: kept.map(p => ({ ...Isles.personThing(p, events, today), lit: talked(p.name) })) };
    };
    const at = (now + new Date().getTimezoneOffset() + home.utcOffset * 60 + 2 * MINUTES_PER_DAY) % MINUTES_PER_DAY; // the time there
    return { houses: [house(home.name, all.filter(p => p.group === homeGroup)), house("Here", all.filter(p => p.group !== homeGroup))], lit: all.filter(p => talked(p.name)).length, of: all.length, at, awake: at >= toMinutes(home.awakeFrom) && at < toMinutes(home.awakeTo),
      wishes: Isles.thingsOn("people", events, today, 0).filter(t => t.id.startsWith("wish-")) };
  }

  // Every chore on the list has a room, always in the same place, so you know where to look.
  function chores(events, today) {
    const place = id => (ROOMS.includes(id) ? ROOMS.indexOf(id) : ROOMS.length), order = choreList(events).map(c => c.id);
    const rows = choresThisWeek(events, today).toSorted((a, b) => place(a.chore.id) - place(b.chore.id) || order.indexOf(a.chore.id) - order.indexOf(b.chore.id));
    const rooms = rows.map(row => ({ ...Isles.choreThing(row, today), kind: ROOMS.includes(row.chore.id) ? row.chore.id : "own", hint: row.chore.hint ?? "" }));
    return { rooms, done: rooms.filter(Isles.isFull).length };
  }

  // The book being read. One finished today stays open on its last page until tomorrow.
  function personal(events, today) {
    const last = events.findLast(e => isRead(e) && e.date === today), ended = last && books(events).find(b => b.id === last.book && isFinished(events, b)), book = ended || currentBook(events);
    if (!book) return { book: null, page: 0, pages: 0, share: 0 };
    const page = currentPage(events, book.id);
    return { book: book.title, page, pages: book.pages, share: Math.min(1, page / book.pages) };
  }

  const BY_BRANCH = { deen, health, academics, money, people, chores, personal };
  const of = (branch, events, today, now, view) => BY_BRANCH[branch](events, today, now, view);
  // What can be tapped in the picture itself, beside the branch's lanterns.
  function taps(branch, events, today) {
    if (branch === "chores") return chores(events, today).rooms;
    if (branch === "academics") return academics(events, today).piles;
    return branch === "people" ? people(events, today).houses.flatMap(h => h.windows) : [];
  }

  // ---- The sky ----

  // One star for every day with anything in it. Today is still a lantern: lit says how full, for each branch.
  function sky(events, today, now) {
    const days = new Set(events.filter(e => e.date < today && scoreEvent(e, events)).map(e => e.date)).size;
    const lit = Object.fromEntries(BRANCHES.map(({ id }) => [id, Math.min(1, Isles.thingsOn(id, events, today, now).filter(t => t.on(events, today)).length / LIT_BY[id])]));
    return { days, shown: Math.min(days, DAY_STARS), lit };
  }

  return { HOLDS, of, taps, sky };
})();
