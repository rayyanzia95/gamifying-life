// Everything a branch's own page (Lanterns) shows below its picture, worked out from the saved events: what counts today, last night, the
// exams, the month's spending, who to call, the books, and the last twelve weeks. All pure (tests/isles-details.test.js), nothing here is
// drawn or saved: js/isles/view-details.js draws it and js/isles/sheets.js asks and answers its questions.
// Needs what js/isles/places.js needs, and js/history.js (xpByDay, historyWeeks, historyShade).
const Details = (() => {
  const { FARDS, isFull } = Isles;
  const MONEY_DAYS_BACK = 7;   // spending can be fixed for a week, everything else for BACKFILL.maxDaysBack
  const FULL_WEEKS = 8, NIGHTS = 7;
  const upper = words => words[0].toUpperCase() + words.slice(1);
  const lastDays = (today, n) => Array.from({ length: n }, (_, i) => shiftDate(today, i + 1 - n));
  const add = parts => parts.reduce((all, p) => ({ now: all.now + p.core + p.extra, goal: all.goal + p.goal }), { now: 0, goal: 0 });

  // ---- For every branch ----

  // { now, goal }: the branch's XP for the day, or for the week where that is how it counts.
  function xp(branch, events, today) {
    if (branch === "deen") return add([{ ...todayXp(events, "deen"), goal: branchGoal("deen") }]);
    if (branch === "chores") return add([choreWeek(events, weekStart(today))]);
    return add(Object.values({ health: healthParts, academics: academicsParts, money: moneyParts, people: peopleParts, personal: personalParts }[branch](events, today)));
  }

  // Which days back can still be filled in; 0 means only today.
  const daysBack = branch => ({ deen: BACKFILL.maxDaysBack, health: BACKFILL.maxDaysBack, personal: BACKFILL.maxDaysBack, money: MONEY_DAYS_BACK })[branch] ?? 0;

  // What is under way in a row. A streak that hasn't begun isn't mentioned.
  const STREAKS = {
    deen: [["Quran", revisionStreak, "Read a little"], ["Dua", duaStreak, "Make dua"]],
    health: [["Sleep", sleepStreak, "Save last night"], ["Eating well", dietStreak, "Eat well"]],
    academics: [["Study", studyStreak, "Study"]],
    money: [["Writing it down", events => dayStreak(moneyLogDays(events)), "Write down today"]],
    personal: [["Journal", journalStreak, "Write"], ["Reading", readingStreak, "Read"]],
  };
  const streaks = (branch, events) => (STREAKS[branch] ?? []).map(([name, of, keep]) => ({ name, keep, ...of(events) })).filter(s => s.days > 0 || s.rest);

  // Twelve weeks of days, Sunday first: { weeks: [[{ date, xp, shade, ahead }]], active, of, now, before, best: { xp, date } | null }.
  function twelveWeeks(branch, events, today, days = null) {
    const weeks = historyWeeks(today), past = weeks.flat().filter(d => d <= today), byDay = days ?? xpByDay(events, weeks[0][0], today), on = d => byDay[d]?.[branch] ?? 0;
    const most = Math.max(...past.map(on), 0), sum = week => week.reduce((n, d) => n + (d <= today ? on(d) : 0), 0);
    return {
      weeks: weeks.map(week => week.map(date => ({ date, ahead: date > today, xp: on(date), shade: historyShade(on(date), most || 1) }))),
      active: past.filter(d => on(d) > 0).length, of: past.length, now: sum(weeks.at(-1)), before: sum(weeks.at(-2)), best: most ? { xp: most, date: past.find(d => on(d) === most) } : null,
    };
  }

  // ---- Deen ----

  const WITH_PRAYER = { none: 0, prayed: 1, onTime: 2, masjid: 3 };
  // The last seven days of the five prayers: rows of "none", "prayed", "onTime" or "masjid", so a pattern shows.
  function prayers(events, today) {
    const days = lastDays(today, 7), mark = (p, date) => { const e = findPrayerEvent(events, p.id, mainSet(p).id, date); return !e ? "none" : e.masjid ? "masjid" : e.onTime || e.jamaah ? "onTime" : "prayed"; };
    const rows = FARDS.map(p => ({ name: p.name, marks: days.map(d => mark(p, d)) })), all = rows.flatMap(r => r.marks), least = way => all.filter(m => WITH_PRAYER[m] >= WITH_PRAYER[way]).length;
    return { days, rows, of: all.length, prayed: least("prayed"), onTime: least("onTime"), masjid: least("masjid") };
  }
  function quran(events, today) {
    const { done, completed } = revisionProgress(events), daysLeft = daysBetween(today, RAMADAN_START), left = QURAN.total - done;
    return { next: juzLabel(nextJuz(events)), completed, daysLeft, pace: paceLabel(left, daysLeft) };
  }
  // The five prayers and what goes with them today; for yesterday, the prayers. Each list hangs on a string of its own.
  function deenThings(events, date, now, today) {
    const five = Isles.thingsOn("deen", events, date, now), of = id => five.find(t => t.id === id), tahajjud = Isles.prayerThing(events, PRAYERS.find(p => p.bonus), date, now), fards = five.filter(t => t.prayer);
    if (date !== today) return [fards.slice(0, 3), [...fards.slice(3), tahajjud]];
    const own = todayEvent(events, isPersonalDua), prayed = fardsPrayedToday(events), after = afterPrayerDuaToday(events), setAfter = n => list => logSetTodayAmount(list, "dua-after-prayers", n);
    const dua = { id: "own-dua", branch: "deen", name: "Your own dua", icon: "hands", of: 1, done: own ? 1 : 0, note: own?.long ? "ten minutes" : "", step: list => logToggleToday(list, isPersonalDua, { activity: "dua" }),
      more: [{ id: "long", name: "Ten minutes", icon: "onTime", branch: "deen", on: Boolean(own?.long), step: logTogglePersonalLong }], untick: "Untick your dua" };
    const between = { id: "after-dua", branch: "deen", name: "After prayers", icon: "hands", of: Math.max(1, prayed), done: after, closed: !prayed, note: prayed ? `${after} of ${prayed}` : "pray first", step: setAfter(after + 1),
      more: [{ id: "down", name: "One less", icon: "minus", branch: "deen", step: setAfter(after - 1) }] };
    return [fards, [tahajjud, of("morning"), of("evening")], [of("quran"), dua, between]];
  }

  // ---- Health ----

  function lastNight(events, today) {
    const night = sleepOn(events, today);
    if (!night?.bed || !night?.wake) return null;
    const checks = sleepChecks(night, events);
    return { gap: night.fajrGap ?? 0, asleep: minutesAsleep(night), goals: [
      [checks.bedtime, `In bed by ${clock12(toMinutes(SLEEP.bedBy))}`],
      [checks.hours, `${SLEEP.hours} hours or more`],
      [checks.consistent, checks.usual === null ? `Close to your usual time, once ${SLEEP.usual.minNights} nights are in` : `Within half an hour of your usual ${clock12(checks.usual)}`],
    ].map(([met, name]) => ({ met, name })) };
  }
  // The last seven nights. Times are minutes from the morning's midnight (bedMinutes), so 10:30 pm is -90. from and to are whole hours.
  function nights(events, today) {
    const fajr = date => toMinutes(prayerTimesFor(date).fajr), usual = usualBedtime(events, today);
    const list = lastDays(today, NIGHTS).map(date => {
      const night = sleepOn(events, date);
      if (!night || minutesInBed(night) === null) return { date, pieces: [], hours: null };
      const bed = bedMinutes(night.bed), up = toMinutes(night.wake), gap = night.fajrGap ?? 0, at = fajr(date), split = gap && at > bed && at < up;
      return { date, bed, up, pieces: (split ? [[bed, at], [Math.min(at + gap, up), up]] : [[bed, up]]).filter(([a, b]) => b > a), hours: minutesAsleep(night) / 60, enough: sleepChecks(night, events).hours };
    });
    const slept = list.filter(n => n.hours !== null), low = Math.min(bedMinutes(SLEEP.bedBy), ...slept.map(n => n.bed)), high = Math.max(fajr(today) + 60, ...slept.map(n => n.up));
    return { list, usual, fajr: fajr(today), from: Math.floor((low - 20) / 60) * 60, to: Math.ceil(high / 60) * 60, any: slept.length > 0 };
  }

  // ---- Academics ----

  const byDay = (list, ticked) => [...new Set(list.map(d => d.date))].map(date => ({ date, things: list.filter(d => d.date === date).sort((a, b) => Isles.timeOf(a.time) - Isles.timeOf(b.time)).map(d => Isles.dueThing(d, ticked)) }));
  const WEIGHT = { exam: 0, assignment: 1 };
  function due(events, today) {
    const week = weekStart(today), ticked = tickedDeadlines(events), next = deadlinesBetween(shiftDate(week, 7), shiftDate(week, 14)).toSorted((a, b) => (WEIGHT[a.kind] ?? 2) - (WEIGHT[b.kind] ?? 2));
    return { days: byDay(deadlinesBetween(week, shiftDate(week, 7)), ticked), next: next.slice(0, 3).map(d => `${courseShort(d.course)} ${Isles.curly(d.title)}`), more: Math.max(0, next.length - 3) };
  }
  // Every exam of the term, the ones still to come first. It can be ticked from its own day on.
  function exams(events, today) {
    const ticked = tickedDeadlines(events), all = DEADLINES.filter(isBoss).toSorted((a, b) => a.date.localeCompare(b.date)).map(exam => {
      const { hp, left, opens, beaten } = bossState(events, exam, ticked), thing = Isles.dueThing(exam, ticked);
      return { ...thing, id: `exam-${thing.id}`, name: `${courseShort(exam.course)} ${thing.name}`, date: exam.date, studied: hp - left, need: hp, opens: today < opens ? opens : null, beaten, closed: exam.date > today && !isFull(thing) };
    });
    return { ahead: all.filter(e => e.date >= today && !isFull(e)), behind: all.filter(e => e.date < today || isFull(e)).reverse() };
  }

  // ---- Money ----

  const spendsOn = (events, date) => events.filter(e => isSpend(e) && e.date === date);
  const byCategory = spends => MONEY.categories.map(({ id, name }) => ({ id, name, cents: sumCents(spends.filter(e => e.category === id)) })).filter(c => c.cents).sort((a, b) => b.cents - a.cents);
  // The week against an even pace: under is how far below it the spending is (less than zero is over). worth is what the week pays if it ended now.
  function week(events, today) {
    const start = weekStart(today), w = moneyWeek(events, start), day = daysBetween(start, today) + 1;
    return { budget: w.budget, spent: w.spent, left: w.left, day, under: w.budget ? Math.round(w.budget * day / 7) - w.spent : 0, worth: w.onTrack, toLog: Math.max(0, MONEY.payoutMinDays - w.loggedDays) };
  }
  const deposits = (events, today) => events.filter(e => isDeposit(e) && e.date >= weekStart(today) && e.date <= today);
  // One month: a cell for each day { date, logged, cents, open } after `blanks` empty ones. open: can still be filled in.
  function month(events, today, first = null) {
    const start = first ?? `${today.slice(0, 7)}-01`, [year, m] = start.split("-").map(Number), length = new Date(year, m, 0).getDate(), end = shiftDate(start, length), earliest = [...moneyLogDays(events)].sort()[0]?.slice(0, 7);
    const days = Array.from({ length }, (_, i) => { const date = shiftDate(start, i), spends = spendsOn(events, date); return { date, logged: spends.length > 0 || events.some(isNoSpendOn(date)), cents: sumCents(spends), ahead: date > today, open: date <= today && daysBetween(date, today) <= MONEY_DAYS_BACK }; });
    const before = `${shiftDate(start, -1).slice(0, 7)}-01`, past = days.filter(d => !d.ahead);
    return { start, days, blanks: new Date(year, m - 1, 1).getDay(), before: earliest && before.slice(0, 7) >= earliest ? before : null, after: end <= today ? end : null,
      spent: sumCents(events.filter(e => isSpend(e) && e.date >= start && e.date < end)), logged: past.filter(d => d.logged).length, of: past.length, none: noSpendDaysInMonth(events, start.slice(0, 7)), categories: byCategory(events.filter(e => isSpend(e) && e.date >= start && e.date < end)) };
  }

  // ---- People ----

  // Everyone, by group: { name, people: [{ ...thing, id, last, rhythm }] }. The one waiting longest comes first.
  function everyone(events, today) {
    const wait = p => daysBetween(lastContact(events, p.name)?.date ?? p.date, today), all = peopleList(events);
    return PEOPLE.groups.map(({ id, name }) => ({ name, people: all.filter(p => p.group === id).sort((a, b) => isDue(b, events, today) - isDue(a, events, today) || wait(b) - wait(a)).map(p => {
      const last = lastContact(events, p.name), days = last && daysBetween(last.date, today);
      return { ...Isles.personThing(p, events, today), due: isDue(p, events, today), last: !last ? "No calls yet" : `${upper(KIND_VERBS[last.kind])} ${days === 0 ? "today" : days === 1 ? "yesterday" : `${days} days ago`}`, rhythm: PEOPLE_RHYTHMS.find(r => r.id === p.rhythm)?.name ?? null };
    }) })).filter(g => g.people.length);
  }
  const callsHome = (events, today) => ({ made: peopleParts(events, today).week.count, of: PEOPLE.callsHomePerWeek });
  const dates = (events, today) => upcomingDates(events, today).map(d => ({ label: d.label, kind: d.kind, on: d.on, days: d.days, when: countdownLabel(today, d.on), near: d.days <= PEOPLE.wishWindowDays, wished: events.some(e => isWished(e) && e.label === d.label && e.on === d.on) }));

  // ---- Chores ----

  // The last eight weeks, this one last: "full", "open" (this week, not over) or "part".
  function fullWeeks(events, today) {
    const now = weekStart(today);
    return { ...choreStreak(events, today), list: Array.from({ length: FULL_WEEKS }, (_, i) => { const week = shiftDate(now, -7 * (FULL_WEEKS - 1 - i)); return { week, state: choreWeekFull(events, week) ? "full" : week === now ? "open" : "part" }; }) };
  }
  // "3 times a week, usually Friday": how often a chore comes round.
  const DAYS = { Sun: "Sunday", Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday" };
  const often = ({ times = 1, everyWeeks = 1, hint }) => `${times > 1 ? `${times} times ` : "Once "}${everyWeeks > 1 ? `every ${everyWeeks} weeks` : "a week"}${DAYS[hint] ? `, usually ${DAYS[hint]}` : ""}`;
  function choreRows(events) {
    const away = choreArchivedIds(events), row = c => ({ id: c.id, name: c.name, xp: c.xp, often: often(c) });
    return { list: choreList(events).map(row), away: choreListAll(events).filter(c => away.includes(c.id)).map(row) };
  }

  // ---- Personal ----

  // A book finished today stays with the open ones until tomorrow, so a typo in its last page can be put right.
  function shelf(events, today) {
    const readNow = book => events.find(e => isRead(e) && e.book === book.id && e.date === today), all = books(events).map(book => { const now = readNow(book); return { id: book.id, title: book.title, pages: book.pages, page: currentPage(events, book.id), done: isFinished(events, book), today: now ? pagesRead(now, events) : 0, open: !isFinished(events, book) || Boolean(now) }; });
    return { open: all.filter(b => b.open), finished: all.filter(b => !b.open), today: pagesByDay(events).get(today) ?? 0, goal: PERSONAL.reading.dayPages };
  }
  const session = (events, today) => events.some(isSessionIn(weekStart(today)));

  // ---- What hangs under "Today" ----

  // What can still go in for a day that has been, beside the prayers (deenThings). The rest counts by the week, so it can as well be ticked today.
  const LATE = { health: () => true, academics: t => t.planned, money: t => t.id === "spending", personal: t => t.id === "journal" };
  // Lists of things, a string each, for the day the page is showing.
  function today(branch, events, date, now, day) {
    if (["people", "chores"].includes(branch)) return []; // the picture has a button for each
    if (branch === "deen") return deenThings(events, date, now, day);
    const all = Isles.thingsOn(branch, events, date, now), late = date !== day;
    const some = !late ? all : all.filter(LATE[branch] ?? (() => false)), half = Math.ceil(some.length / 2);
    return some.length > (late ? 4 : 5) ? [some.slice(0, half), some.slice(half)] : [some];
  }

  return { xp, daysBack, streaks, twelveWeeks, prayers, quran, lastNight, nights, due, exams, spendsOn, byCategory, week, deposits, month, everyone, callsHome, dates, fullWeeks, choreRows, shelf, session, today };
})();
