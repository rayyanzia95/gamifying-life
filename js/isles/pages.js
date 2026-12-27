// The facts behind the four pages under More: Weekly review, Study guides, Rewards. Each is a function of the events and what the page is
// set to, keeps nothing and knows no HTML (tests/isles-pages.test.js); js/isles/view-pages.js draws them. (Settings has only choices.)
// The shared rules come from js/review.js, js/guides.js and js/perks.js, which the classic pages use too.
const Pages = (() => {
  const plural = (n, word, many = `${word}s`) => `${n} ${n === 1 ? word : many}`;
  const joined = list => (list.length < 2 ? list.join("") : `${list.slice(0, -1).join(", ")} and ${list.at(-1)}`);
  const longDay = date => dayLabel(date, { month: "long", day: "numeric" });
  const upper = text => text.charAt(0).toUpperCase() + text.slice(1);
  // "November 8 to 14", "November 29 to December 5"
  const spanWords = (from, to) => `${longDay(from)} to ${from.slice(0, 7) === to.slice(0, 7) ? Number(to.slice(8)) : longDay(to)}`;
  const weekSpan = week => spanWords(week, shiftDate(week, 6));

  // ---- Weekly review ----

  const ORDER = ["deen", "health", "academics", "money", "people", "chores", "personal"];
  // What was done in each branch that week: { did, more }. did is the line you read, more what opens under it. Nothing done gives "".
  const DID = {
    deen: ({ inWeek, so }) => {
      const fard = inWeek.filter(e => e.prayer && PRAYERS.some(p => p.id === e.prayer && !p.bonus && mainSet(p).id === e.set)), quran = inWeek.filter(e => e.activity === "quran" && e.amount > 0);
      const onTime = fard.filter(e => e.onTime || e.jamaah).length, masjid = fard.filter(e => e.masjid).length, juz = quran.reduce((n, e) => n + e.amount, 0), days = new Set(quran.map(e => e.date)).size;
      return { did: [fard.length && `${fard.length} of ${so * 5} prayers${onTime ? `, ${onTime} on time` : ""}`, juz && `${juz}\u00a0juz of Quran`], more: [masjid && `${plural(masjid, "prayer")} at the masjid`, juz && `Quran on ${plural(days, "day")}`] };
    },
    health: ({ inWeek }) => {
      const workouts = inWeek.filter(isExercise).length, nights = inWeek.filter(e => e.activity === "sleep").length;
      return { did: [workouts && `${workouts} of ${EXERCISE.perWeek} workouts`, nights && `${plural(nights, "night")} of sleep logged`] };
    },
    academics: ({ inWeek }) => {
      const blocks = inWeek.filter(isStudy).length, hours = blocks * ACADEMICS.blockMinutes / 60, ticked = inWeek.filter(isDeadlineTick).length;
      return { did: [blocks && (hours === 0.5 ? "Half an hour of study" : `${plural(hours, "hour")} of study`), ticked && `${plural(ticked, "deadline")} ticked`] };
    },
    money: ({ events, week, closed }) => {
      const { budget, spent, left, loggedDays, banked, onTrack } = moneyWeek(events, week), rest = whole(left);
      const words = !budget ? "" : left > 0 ? `${rest} ${closed ? "under budget" : "left"}` : spent > budget ? "over budget" : "budget used up";
      return { did: [loggedDays && `Spending logged on ${plural(loggedDays, "day")}${words ? `, ${words}` : ""}`], more: [budget && loggedDays && (closed ? `The week paid out ${banked} XP` : `On track for ${onTrack} XP on Sunday`), !budget && loggedDays && "No budget set"] };
    },
    people: ({ inWeek }) => {
      const said = Object.entries(KIND_VERBS).map(([kind, verb]) => [verb, [...new Set(inWeek.filter(e => isContact(e) && e.kind === kind).map(e => e.name))]]).filter(([, names]) => names.length).map(([verb, names]) => `${verb} ${names.length > 3 ? `${names.slice(0, 2).join(", ")} and ${names.length - 2} more` : joined(names)}`);
      const wished = inWeek.filter(isWished).map(e => e.label);
      return { did: [said.length && upper(joined(said)), wished.length && `Wished for ${joined(wished)}`] };
    },
    chores: ({ events, week, inWeek }) => {
      const all = choreList(events).filter(c => choreDueThisWeek(events, c, week) > 0), done = all.filter(c => choreLeftThisWeek(events, c, week) === 0).length, begun = all.filter(c => inWeek.some(e => isChore(e, c.id))).map(c => c.name.toLowerCase());
      return { did: [done ? `${done} of ${all.length} done` : begun.length && `${upper(joined(begun))} started`], more: [choreWeekFull(events, week) && `A full week, ${CHORES.weekBonus} XP on top`] };
    },
    personal: ({ events, inWeek, days }) => {
      const count = activity => new Set(inWeek.filter(e => e.activity === activity).map(e => e.date)).size, read = pagesByDay(events), pages = days.reduce((n, d) => n + Math.max(0, read.get(d) ?? 0), 0);
      const journal = count("journal"), alone = inWeek.filter(e => e.activity === "alone").length, friends = inWeek.filter(e => e.activity === "friends").length;
      return { did: [journal && plural(journal, "journal day"), pages && plural(pages, "page") + " read"], more: [alone && `Time alone ${times(alone)}`, friends && `With friends ${times(friends)}`] };
    },
  };
  const times = n => (n === 1 ? "once" : n === 2 ? "twice" : `${n} times`);
  const whole = cents => (cents % 100 ? dollars(cents) : `$${cents / 100}`);
  const sentences = list => (list ?? []).filter(Boolean).join(". ");

  function streaksNow(events, today) { // as of today, whichever week is showing
    const day = (name, { days, paused }) => days && `${name} ${plural(days, "day")}${paused ? " (paused)" : ""}`, chores = choreStreak(events, today);
    return [day("Quran", revisionStreak(events)), day("dua", duaStreak(events)), chores.weeks && `chores ${plural(chores.weeks, "week")}${chores.paused ? " (paused)" : ""}`].filter(Boolean);
  }

  // week: a Sunday, or null for the newest one worth looking at.
  function review(events, today, shown = null) {
    const week = shown ?? latestReviewWeek(today), thisWeek = weekStart(today), days = daysOfWeek(week), so = days.filter(d => d <= today).length, before = shiftDate(week, -7), closed = week < thisWeek;
    const xp = reviewWeekXp(events, week), was = reviewWeekXp(events, before), byDay = xpByDay(events, week, days[6]), first = events.map(e => e.date).sort()[0];
    const about = { events, week, days, so, closed, inWeek: events.filter(e => e.date >= week && e.date <= days[6]) };
    const branches = ORDER.map(id => BRANCHES.find(b => b.id === id)).map(({ id, name }) => {
      const active = days.map(d => (byDay[d]?.[id] ?? 0) > 0), { did, more } = DID[id](about);
      return { id, name, active, count: active.filter(Boolean).length, xp: xp[id], diff: xp[id] - was[id], did: sentences(did), more: sentences(more) };
    });
    const sum = o => Object.values(o).reduce((a, b) => a + b, 0), total = sum(xp), ago = daysBetween(week, thisWeek) / 7;
    return {
      week, days, so, closed, branches, total, diff: total - sum(was), title: ago === 0 ? "This week" : ago === 1 ? "Last week" : `${ago} weeks ago`, span: weekSpan(week),
      back: first && week > weekStart(first) ? before : null, on: closed ? shiftDate(week, 7) : null,
      lead: leadWords(total, total - sum(was), closed, branches), note: reviewNote(events, week), notes: otherReviewNotes(events, week).map(e => ({ week: e.date, span: weekSpan(e.date), note: e.note })),
      streaks: streaksNow(events, today), due: aheadOf(events, today),
    };
  }
  // The next two weeks: what is still to hand in, by day, and a line about it.
  function aheadOf(events, today) {
    const days = Isles.comingUp(events, today, 15).next, open = days.flatMap(({ date, things }) => things.filter(t => !Isles.isFull(t)).map(t => ({ ...t, date }))), next = open.find(t => t.exam) ?? open[0];
    const left = next && daysBetween(today, next.date), when = left === 0 ? "today" : left === 1 ? "tomorrow" : left < 7 ? `on ${dayLabel(next?.date ?? today, { weekday: "long" })}` : `on ${longDay(next?.date ?? today)}`;
    return { days, line: !open.length ? "Nothing left to hand in." : `${plural(open.length, "thing")} to hand in. ${next.exam ? "The next exam is" : "First comes"} ${courseShort(next.deadline.course)} ${next.name}, ${when}.` };
  }
  function leadWords(total, diff, closed, branches) {
    if (!total) return closed ? "Nothing was logged that week." : "Nothing logged yet this week.";
    const all = `${total.toLocaleString("en-US")} XP${!closed ? " so far" : diff === 0 ? ", the same as the week before" : `, ${Math.abs(diff).toLocaleString("en-US")} ${diff > 0 ? "more" : "less"} than the week before`}.`;
    const counts = branches.map(b => b.count), most = Math.max(...counts), least = Math.min(...counts), of = n => branches.filter(b => b.count === n).map(b => b.name), quiet = of(least);
    const spread = most === least ? "Every branch had the same number of days." : `${joined(of(most))} had the most days${quiet.length > 3 ? "." : `, ${joined(quiet)} the fewest.`}`;
    return `${all} ${spread}`;
  }

  // ---- Study guides ----

  // "6:00 p.m." → "6:00 pm"; "Time TBC" says nothing
  const clockWords = time => (/\d/.test(time) ? time : "").replace(/\ba\.m\./, "am").replace(/\bp\.m\./, "pm");
  function examWhen({ date, time }, today) {
    const n = daysBetween(today, date), day = n === 0 ? "Today" : n === 1 ? "Tomorrow" : dayLabel(date, { weekday: "long", month: "long", day: "numeric" });
    return `${[day, clockWords(time)].filter(Boolean).join(", ")}${n > 1 ? `. ${upper(countdownLabel(today, date))}` : ""}`;
  }
  const ANY = "any";
  // shown: { exam: a deadlineId or null for the soonest, course: an id, "any", or null for that exam's own, kind: an id or null }
  function study(events, today, { exam: wanted = null, course: asked = null, kind = null } = {}) {
    const next = nextExams(events, today, STUDY_EXAM_COUNT), exam = next.find(e => deadlineId(e) === wanted) ?? next[0] ?? null;
    const twice = course => next.filter(e => e.course === course).length > 1;
    const { guides, fallback } = exam ? guidesForExam(exam) : { guides: [], fallback: false }, name = exam && `${courseShort(exam.course)} ${exam.title}`;
    const courses = ACADEMICS.courses.filter(c => STUDY_GUIDES.some(g => g.course === c.id)), course = asked ?? courses.find(c => c.id === exam?.course)?.id ?? ANY;
    const list = filteredGuides({ course: course === ANY ? null : course, kind });
    return {
      exams: next.map(e => ({ id: deadlineId(e), name: twice(e.course) ? `${courseShort(e.course)} ${e.title}` : courseShort(e.course) })),
      exam: exam && { id: deadlineId(exam), name, when: examWhen(exam, today), guides: guides.slice(0, 6), note: !fallback ? "" : guides.length ? `Nothing written for this one yet. This is the newest ${courseShort(exam.course)} guide.` : "Nothing written for this one yet." },
      courses: courses.map(c => ({ id: c.id, name: c.short.replace("Study Skills", "Skills") })), course, kind, list,
      kinds: STUDY_GUIDE_KINDS.filter(k => STUDY_GUIDES.some(g => g.kind === k.id && (course === ANY || g.course === course))),
      count: `${plural(list.length, "guide")}${course === ANY ? "" : ` for ${ACADEMICS.courses.find(c => c.id === course).name}`}, newest first`,
    };
  }

  // ---- Rewards ----

  const perkWhere = ({ branch, level }) => (branch === "overall" ? `Overall level ${level}` : `${perkBranchName(branch)} level ${level}`);
  // levels: from Isles.levels. dropped: which of the ideas to start with were put aside (by place in the list).
  function rewards(events, levels, dropped = new Set()) {
    const all = perkStates(events, branch => levels[branch] ?? levels.overall).sort(perkOrder).map(s => {
      const { into, cost } = levels[s.perk.branch] ?? levels.overall, share = into / cost;
      return { ...s, id: s.perk.id, text: s.perk.text, branch: s.perk.branch, where: perkWhere(s.perk), share, far: s.togo ? s.togo - share : 0, left: Math.ceil(cost - into), when: s.claim ? longDay(s.claim.date) : "" };
    });
    const held = restDaysHeld(events), { level, into, cost } = levels.overall;
    return {
      ready: all.filter(p => !p.claimed && !p.togo), next: all.filter(p => !p.claimed && p.togo).sort((a, b) => a.far - b.far), had: all.filter(p => p.claimed).sort((a, b) => b.claim.date.localeCompare(a.claim.date)),
      ideas: perkStartersOpen(events) ? PERK_STARTERS.map((idea, i) => ({ ...idea, i, where: perkWhere(idea), kept: !dropped.has(i) })) : [],
      level, left: Math.ceil(cost - into), held, max: REWARDS.restMax, nextRest: held >= REWARDS.restMax ? null : level + 1,
    };
  }

  return { review, study, rewards, perkWhere, plural, longDay, ANY };
})();
