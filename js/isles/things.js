// The new looks' view of the day: what there is to do, how far each thing is, and which shared writer (js/log-*.js) logs it.
// All pure (tests/isles-things.test.js): events in, descriptions out. js/isles/views.js draws them, js/isles/app.js saves.
//
// A thing is { id, branch, name, icon, of, done, note, closed, step, on, sheet?, shine?, gold? }:
//   done of `of` says how full it is; step(events) is what a tap saves; on(events, date) says whether a day had it (the week view);
//   label is a shorter name for the button, when there is one;
//   sheet names a question to ask instead of saving at once ("meal", "prayer", "spend"...); closed means its time hasn't come;
//   more is what can still be changed once it is full, [{ id, name, icon, step }]: a tap then asks which, instead of taking it back.
// Needs config*.js, scoring + score-*.js, storage.js, sun.js, prayer-calc.js, quran.js, dua.js, log-*.js, schedule.js, plan.js.
const Isles = {};

(() => {
  // Minutes after midnight, now; past 24:00 until the day turns at 3 am (storage.js). Everything here takes the time as an argument; only js/isles/app.js asks for it.
  const clock = () => nowMinutes();

  const FARDS = PRAYERS.filter(p => !p.bonus);
  const PART_SIZE = 4;       // things beside the prayer in one part of the day
  const PEOPLE_SHOWN = 6, DAYS_AHEAD = 21;
  const MEAL_SHINE = { healthy: 1, okay: 0.7, junk: 0.42 }; // a junk meal still lights, only softer
  const NO_TIME = 2 * MINUTES_PER_DAY; // "Sun night", "Time TBC": after everything with a time

  const isFull = thing => thing.done >= thing.of;
  const onceOf = (events, date, matches) => events.some(e => e.date === date && matches(e));
  const ofWeek = (n, target) => (n > target ? `${n} this week` : `${n} of ${target} this week`);
  const shortName = name => name.split(" ").map((word, i) => (i > 0 && word.length > 9 ? `${word[0]}.` : word)).join(" "); // "Muhammad Abdurrahman" → "Muhammad A.", to fit a tile
  const curly = text => text.replace(/'/g, "’");
  const prayerTimes = date => FARDS.map(p => prayerOpensAt(p.id, date)); // minutes after midnight
  const upDown = (branch, add, take, words = ["One more", "One less"]) => [{ id: "up", name: words[0], icon: "plus", branch, step: add }, { id: "down", name: words[1], icon: "minus", branch, step: take }];
  const COURSE_ICONS = ["phys", "cmput", "econ", "astro", "study"];
  const courseIcon = id => (COURSE_ICONS.includes(id) ? id : ACADEMICS.courses.find(c => c.id === id)?.icon ?? "study"); // a new course may borrow one

  // ---- Deen ----

  function prayerThing(events, prayer, date, now) {
    const main = mainSet(prayer), event = findPrayerEvent(events, prayer.id, main.id, date), opens = prayerOpensAt(prayer.id, date);
    const closed = !event && !prayerOpen(prayer.id, date, now);
    return {
      id: prayer.id, branch: "deen", name: prayer.name, icon: prayer.bonus ? "moon" : "prayer", of: 1, done: event ? 1 : 0, closed, opens, prayer, date,
      note: closed ? clock12(opens) : main.type === "tahajjud" ? (event?.dua ? "with dua" : "") : event?.masjid ? "masjid" : event?.jamaah ? "jama’ah" : event?.onTime ? "on time" : "",
      gold: Boolean(event?.masjid), sheet: event ? "prayer" : null,
      step: list => logTogglePrayer(list, prayer.id, main.id, date),
      on: (list, day) => Boolean(findPrayerEvent(list, prayer.id, main.id, day)),
    };
  }

  // What can be added to a prayer once it is ticked: on time, jama'ah, the masjid, and its sunnah and witr. For tahajjud, the dua in it.
  function prayerExtras(events, prayerId, date) {
    const prayer = PRAYERS.find(p => p.id === prayerId), main = mainSet(prayer), event = findPrayerEvent(events, prayerId, main.id, date);
    if (!event) return [];
    const flag = (id, name, change) => ({ id, name, icon: id, of: 1, done: event[id] ? 1 : 0, note: "", branch: "deen", step: change });
    if (main.type === "tahajjud") {
      return [{ ...flag("dua", "Dua", list => logToggleDua(list, prayerId, main.id, date)), icon: "hands" },
        ...(event.dua ? [{ ...flag("long", "Ten minutes", list => logToggleFlag(list, prayerId, main.id, date, "long")), icon: "onTime" }] : [])];
    }
    const flags = [
      flag("onTime", "On time", list => logToggleOnTime(list, prayerId, main.id, date)),
      flag("jamaah", "Jama’ah", list => logToggleJamaah(list, prayerId, main.id, date)),
      flag("masjid", "Masjid", list => logToggleFlag(list, prayerId, main.id, date, "masjid")),
    ];
    const sets = prayer.sets.filter(s => s !== main).map(set => {
      const made = findPrayerEvent(events, prayerId, set.id, date), name = set.type === "wajib" ? "Witr" : "Sunnah";
      if (!set.stepper) return { id: set.id, name, icon: "sunnah", of: 1, done: made ? 1 : 0, note: `${set.rakah} rakah`, branch: "deen", step: list => logTogglePrayer(list, prayerId, set.id, date) };
      const rakah = made ? made.rakah ?? set.rakah : 0, by = rakah >= set.rakah ? -set.rakah : HOME_LOG.rakahStep;
      return { id: set.id, name, icon: "sunnah", of: set.rakah / HOME_LOG.rakahStep, done: rakah / HOME_LOG.rakahStep, note: `${rakah} of ${set.rakah}`, branch: "deen", step: list => logStepRakah(list, prayerId, set, date, by) };
    });
    return [...flags, ...sets];
  }

  function deen(events, date, now) {
    const adhkar = DUA.adhkar.map(({ id, name }) => ({
      id, branch: "deen", name: `${name} adhkar`, icon: "beads", of: 1, done: onceOf(events, date, e => isAdhkar(e, id)) ? 1 : 0, note: "",
      step: list => logToggleToday(list, e => isAdhkar(e, id), { activity: "adhkar", time: id }), on: (list, day) => onceOf(list, day, e => isAdhkar(e, id)),
    }));
    const juz = todayRevision(events), goal = QURAN.dailyTarget;
    const quran = {
      id: "quran", branch: "deen", name: "Quran", icon: "quran", of: goal / QURAN.step, done: juz / QURAN.step, note: juz ? `${juz} juz` : juzLabel(nextJuz(events)),
      step: list => logSetTodayAmount(list, "quran", juz >= goal ? 0 : juz + QURAN.step), on: (list, day) => onceOf(list, day, isRevision),
      more: upDown("deen", list => logSetTodayAmount(list, "quran", Math.min(QURAN.total, juz + QURAN.step)), list => logSetTodayAmount(list, "quran", juz - QURAN.step), ["Half more", "Half less"]),
    };
    return [...FARDS.map(p => prayerThing(events, p, date, now)), ...adhkar, quran];
  }

  // ---- Health ----

  function health(events, date) {
    const day = dietOn(events, date) ?? {}, week = weekStart(date), { glasses } = DIET.water, water = day.water ?? 0;
    const meals = DIET.meals.map(({ id, name }) => ({
      id, branch: "health", name, icon: id, of: 1, done: day[id] ? 1 : 0, note: day[id] ?? "", shine: MEAL_SHINE[day[id]] ?? 1, sheet: "meal", rating: day[id] ?? null, date,
      on: (list, d) => Boolean(dietOn(list, d)?.[id]),
    }));
    const sessions = events.filter(e => isExercise(e) && e.date >= week && e.date < shiftDate(week, 7)), today = sessions.some(e => e.date === date);
    return [
      ...meals,
      { id: "workout", branch: "health", name: "Workout", icon: "workout", of: 1, done: today ? 1 : Math.min(sessions.length / EXERCISE.perWeek, 1), note: ofWeek(sessions.length, EXERCISE.perWeek),
        step: list => (today ? logRemoveSession(list, date) : logAddSession(list, date)), on: (list, d) => onceOf(list, d, isExercise),
        more: upDown("health", list => logAddSession(list, date), list => logRemoveSession(list, date)) },
      { id: "water", branch: "health", name: "Water", icon: "water", of: glasses, done: water, note: `${water} of ${glasses}`,
        step: list => logStepWater(list, date, 1), on: (list, d) => (dietOn(list, d)?.water ?? 0) >= glasses,
        more: upDown("health", list => logStepWater(list, date, 1), list => logStepWater(list, date, -1)) },
      { id: "creatine", branch: "health", name: "Creatine", icon: "creatine", of: 1, done: day.creatine ? 1 : 0, note: "",
        step: list => logSaveDiet(list, date, { creatine: day.creatine ? undefined : true }), on: (list, d) => Boolean(dietOn(list, d)?.creatine) },
    ];
  }

  // Last night: the saved times, or his usual ones to start from. Minutes; `up` runs past midnight so it is always after `bed`.
  function night(events, date) {
    const saved = sleepOn(events, date), { bed, wake } = dialStart(events, date);
    const from = bed < 12 * 60 ? bed + MINUTES_PER_DAY : bed; // in bed after midnight belongs to the same night
    return { logged: Boolean(saved?.bed && saved?.wake), bed: from, up: from + minutesInBedBetween(bed, wake) };
  }
  const saveNight = (date, { bed, up }) => list => logSaveSleep(list, date, { bed: minutesToHhmm(bed % MINUTES_PER_DAY), wake: minutesToHhmm(up % MINUTES_PER_DAY) });

  // ---- Academics ----

  const hour = ACADEMICS.blockMinutes / 60;
  const studyBlocks = (events, date) => [...scheduleFor(date), ...Plan.ownOn(events, date).map(o => o.block)].filter(b => b.kind === "study");
  function academics(events, date) {
    const planned = studyBlocks(events, date), ticked = tickedDeadlines(events);
    const courses = ACADEMICS.courses.map(({ id, name }) => {
      const blocks = planned.filter(b => b.course === id).reduce((sum, b) => sum + blockCount(b), 0), made = events.filter(e => isStudy(e) && e.course === id && e.date === date).length;
      return { id: `study-${id}`, branch: "academics", name, icon: courseIcon(id), planned: blocks > 0, of: blocks || 1, done: made,
        note: blocks ? `${made * hour} of ${blocks * hour} h` : made ? `${made * hour} h` : "",
        step: list => (blocks && made >= blocks ? logRemoveBlock(list, date, id) : logAddBlock(list, date, id)), on: (list, d) => onceOf(list, d, e => isStudy(e) && e.course === id),
        more: upDown("academics", list => logAddBlock(list, date, id), list => logRemoveBlock(list, date, id), ["Half hour more", "Half hour less"]) };
    });
    const due = deadlinesBetween(date, shiftDate(date, 1)).map(d => ({ ...dueThing(d, ticked), name: `${courseShort(d.course)} ${curly(d.title)}` }));
    return [...courses.sort((a, b) => b.planned - a.planned), ...due.slice(0, 3)];
  }

  // ---- Money, People, Chores, Personal ----

  function money(events, date) {
    const week = moneyWeek(events, weekStart(date)), goal = currentGoal(events), logged = events.filter(e => isMoneyLog(e) && e.date === date);
    const that = date === todayString() ? " today" : "", spent = sumCents(logged.filter(isSpend)), saved = events.some(e => isDeposit(e) && e.date >= weekStart(date) && e.date <= date);
    return [
      { id: "spending", branch: "money", name: "Spending", icon: "spending", of: 1, done: logged.length ? 1 : 0, sheet: "spend", date,
        note: week.budget ? `${dollars(week.left)} left` : logged.length ? (spent ? `${dollars(spent)}${that}` : `none${that}`) : "", on: (list, d) => onceOf(list, d, isMoneyLog) },
      { id: "saving", branch: "money", name: "Savings", icon: "saving", of: 1, done: saved ? 1 : goal ? Math.min(goal.saved / goal.cents, 1) * 0.99 : 0, sheet: "deposit",
        note: goal ? `${savedPercent(goal)}% of ${goal.name}` : "", on: (list, d) => onceOf(list, d, isDeposit) },
    ];
  }

  // Order comes from the days before, so a person doesn't jump away when you tick them.
  function people(events, date) {
    const before = events.filter(e => e.date < date || !isContact(e)), wait = p => daysBetween(lastContact(before, p.name)?.date ?? "2000-01-01", date);
    const list = peopleList(events).sort((a, b) => isDue(b, before, date) - isDue(a, before, date) || wait(b) - wait(a)).slice(0, PEOPLE_SHOWN);
    const contacts = list.map(person => personThing(person, events, date));
    const wishes = upcomingDates(events, date).filter(d => d.days <= PEOPLE.wishWindowDays).slice(0, 2).map(d => {
      const wished = e => isWished(e) && e.label === d.label && e.on === d.on;
      return { id: `wish-${d.label}`, branch: "people", name: d.label, icon: "gift", of: 1, done: events.some(wished) ? 1 : 0, note: countdownLabel(date, d.on), step: all => logToggleWished(all, d, date), on: (all, day) => all.some(e => wished(e) && e.date === day) };
    });
    return [...contacts, ...wishes];
  }
  function personThing(person, events, date) {
    const before = events.filter(e => e.date < date || !isContact(e));
    const today = events.filter(e => isContact(e) && e.date === date && e.name === person.name), last = lastContact(events, person.name), days = last && daysBetween(last.date, date);
    return { id: `person-${person.name}`, branch: "people", name: person.name, label: shortName(person.name), icon: "family", person, due: isDue(person, before, date), of: 1, done: today.length ? 1 : 0, sheet: "person",
      note: today.length ? KIND_VERBS[today.at(-1).kind] : last ? (days === 1 ? "yesterday" : `${days} days ago`) : "", on: (all, d) => all.some(e => isContact(e) && e.date === d && e.name === person.name) };
  }

  function chores(events, date) {
    const order = choresThisWeek(events.filter(e => e.date < date || !isChore(e)), date).map(row => row.chore.id);
    return choresThisWeek(events, date).sort((a, b) => order.indexOf(a.chore.id) - order.indexOf(b.chore.id)).slice(0, 8).map(row => choreThing(row, date));
  }
  function choreThing({ chore, count, target, done }, date) {
    return {
      id: `chore-${chore.id}`, branch: "chores", name: chore.short ?? chore.name, icon: chore.id === "dishes" ? "dishes" : "laundry", dueToday: chore.hint === shortWeekday(date), of: target, done: done ? target : count,
      note: target > 1 ? `${count} of ${target}` : done ? "" : chore.hint ? longDay(chore.hint) : "",
      step: list => (done ? logRemoveChore(list, date, chore.id) : logAddChore(list, date, chore.id)), on: (list, d) => onceOf(list, d, e => isChore(e, chore.id)),
      ...(target > 1 ? { more: upDown("chores", list => logAddChore(list, date, chore.id), list => logRemoveChore(list, date, chore.id)) } : {}),
    };
  }
  const longDay = hint => ({ Sun: "Sunday", Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday" })[hint] ?? hint;

  function personal(events, date) {
    const book = currentBook(events), week = weekStart(date), readToday = book && events.find(e => isRead(e) && e.book === book.id && e.date === date);
    const weekly = (id, name, icon) => {
      const n = events.filter(e => e.activity === id && e.date >= week && e.date <= date).length, target = PERSONAL[id].perWeek;
      return { id, branch: "personal", name, icon, of: target, done: Math.min(n, target), note: ofWeek(n, target), step: list => (n >= target ? logRemoveLatest(list, date, id) : logAddWeekly(list, date, id)), on: (list, d) => onceOf(list, d, e => e.activity === id),
        more: upDown("personal", list => logAddWeekly(list, date, id), list => logRemoveLatest(list, date, id)) };
    };
    return [
      { id: "journal", branch: "personal", name: "Journal", icon: "journal", of: 1, done: onceOf(events, date, e => e.activity === "journal") ? 1 : 0, note: "",
        step: list => logToggleJournal(list, date, !onceOf(list, date, e => e.activity === "journal")), on: (list, d) => onceOf(list, d, e => e.activity === "journal") },
      ...(book ? [{ id: "read", branch: "personal", name: "Read", icon: "read", book, of: 1, done: readToday ? 1 : 0, sheet: "page", note: `page ${currentPage(events, book.id)}`, on: (list, d) => onceOf(list, d, isRead) }] : []),
      weekly("alone", "Time alone", "alone"), weekly("friends", "Friends", "friend"),
    ];
  }

  const BY_BRANCH = { deen, health, academics, money, people, chores, personal };
  const thingsOn = (branch, events, date, now) => BY_BRANCH[branch](events, date, now);

  // ---- One part of the day (Home) ----

  // The prayer first, then up to four things that suit that time. `part` is 0 (Fajr) to 4 (Isha).
  function partOfDay(part, events, date, now) {
    const all = Object.fromEntries(BRANCHES.map(b => [b.id, thingsOn(b.id, events, date, now)])), find = (branch, id) => all[branch].find(t => t.id === id);
    const study = all.academics.filter(t => t.planned), due = all.people.filter(t => t.due), chore = all.chores.filter(t => t.dueToday), body = id => find("health", id), soul = id => find("deen", id), self = id => find("personal", id);
    const suits = [
      [soul("morning"), soul("quran"), body("breakfast"), study[0], body("creatine")],
      [body("lunch"), study[1], body("water"), study[2], body("creatine")],
      [soul("evening"), body("workout"), body("water"), study[3]],
      [body("dinner"), due[0], find("chores", "chore-dishes"), chore[0], due[1]],
      [self("journal"), self("read"), find("money", "spending"), chore[1], body("water")],
    ][part].filter(Boolean);
    return [soul(FARDS[part].id), ...suits.slice(0, PART_SIZE)];
  }

  // Where the day is now: the prayer whose time it is, and how far the sun has gone along its path (0 to 1). Before Fajr both wait at the start.
  function dayNow(date, now) {
    const times = prayerTimes(date), part = Math.max(0, times.findLastIndex(t => t <= now)), before = now < times[0];
    const from = times[part], to = times[part + 1] ?? DAY_LAST, along = before ? 0 : Math.min(1, (now - from) / (to - from));
    return { times, part, before, along: before ? 0.02 : 0.1 + 0.2 * (part + (part === 4 ? along * 0.45 : along)) };
  }

  // ---- The Planner ----

  // "11:00 a.m." → 660. Anything without a clock time comes last.
  function timeOf(text) {
    const m = /^(\d+):(\d+)\s*([ap])/i.exec(text ?? "");
    return m ? (Number(m[1]) % 12 + (m[3].toLowerCase() === "p" ? 12 : 0)) * 60 + Number(m[2]) : NO_TIME;
  }
  const timeWords = text => (timeOf(text) < NO_TIME ? clock12(timeOf(text)) : /night$/.test(text) ? "by midnight" : /TBC/.test(text) ? "time not set" : (text ?? "").toLowerCase());

  function dueThing(deadline, ticked) {
    const id = deadlineId(deadline);
    return { id: `due-${id}`, branch: "academics", name: curly(deadline.title), icon: courseIcon(deadline.course), of: 1, done: ticked.has(id) ? 1 : 0, note: timeWords(deadline.time), exam: deadline.kind === "exam", deadline,
      step: list => logToggleDeadline(list, id), on: (list, d) => onceOf(list, d, e => isDeadlineTick(e) && e.deadline === id) };
  }

  // A day top to bottom: { at, to?, kind, name, note, thing }. thing is null for something you only attend.
  // A coming day can be looked at but not ticked, except a deadline handed in early.
  function dayRows(events, date, now) {
    const today = todayString(), ticked = plannedTicks(events), dues = deadlinesBetween(date, shiftDate(date, 1)), exams = new Set(dues.filter(d => d.kind === "exam").map(d => d.course));
    const late = daysBetween(date, today), canPray = late >= 0 && late <= BACKFILL.maxDaysBack;
    const prayers = FARDS.map((p, i) => { const thing = prayerThing(events, p, date, now); return { at: prayerOpensAt(p.id, date), kind: "prayer", part: i, name: p.name, note: thing.closed ? "" : thing.note, thing: { ...thing, closed: thing.closed || !canPray } }; });
    const typed = Plan.ownOn(events, date), twice = b => b.kind === "class" && typed.some(o => o.attend && courseIdFromText(o.event.name) === b.course && o.block.from < b.to && o.block.to > b.from); // a class that also came from a file
    const off = new Set(Plan.offIds(events)), blocks = scheduleFor(date).filter(b => !off.has(b.id) && !twice(b) && !["break", "flex"].includes(b.kind) && !(b.kind === "exam" && exams.has(b.course))).map(b => {
      const [, name, place, rest] = /^(.*?) \((.*?)\)(.*)$/.exec(b.title) ?? [null, b.title, "", ""], tickable = b.kind === "study" || b.kind === "chore" || b.kind === "msa", done = ticked.has(b.id);
      const branch = b.kind === "chore" ? "chores" : b.course === "msa" ? "deen" : "academics";
      return { at: toMinutes(b.from), to: toMinutes(b.to), kind: b.kind, name: curly(name), note: curly([place + (rest ?? ""), b.note].filter(Boolean).join(", ")), branch, src: b, block: tickable ? b : null,
        thing: tickable ? { id: b.id, branch, name: curly(name), icon: b.kind === "chore" ? "dishes" : b.kind === "msa" ? "friend" : courseIcon(b.course), of: 1, done: done ? 1 : 0, note: "", closed: late < 0, step: list => logToggleBlock(list, date, b) } : null };
    });
    const own = typed.map(({ event, block, branch, attend, from }) => ({ at: toMinutes(block.from), to: toMinutes(block.to), kind: Plan.mayMove(event) ? "own-moves" : "own", own: event.id, file: event.file, repeats: Boolean(event.days?.length), from, name: event.name, note: from ? `from ${dayLabel(from, { weekday: "long" })}` : event.place ?? "", branch, block, // typed into the Planner (js/plan.js)
      thing: attend ? null : { id: block.id, branch, name: event.name, icon: event.course ? courseIcon(event.course) : "journal", of: 1, done: ticked.has(block.id) ? 1 : 0, note: "", closed: late < 0, step: list => logToggleBlock(list, date, block) } }));
    const sitting = d => (d.kind === "exam" ? scheduleFor(date).find(b => b.kind === "exam" && b.course === d.course) : null); // the timetable knows when an exam really starts and ends
    const due = dues.map(d => { const thing = dueThing(d, tickedDeadlines(events)), block = sitting(d); return { at: block ? toMinutes(block.from) : timeOf(d.time), to: block ? toMinutes(block.to) : undefined, kind: d.kind === "exam" ? "exam" : "due", name: `${courseShort(d.course)} ${thing.name}`, note: d.kind === "exam" ? d.note ?? "Exam" : timeOf(d.time) < NO_TIME ? "due" : `due ${thing.note}`, thing }; });
    return [...prayers, ...blocks, ...own, ...due].sort((a, b) => a.at - b.at);
  }

  // Deadlines still open from before, then the next three weeks, grouped by day.
  function comingUp(events, today, days = DAYS_AHEAD) {
    const ticked = tickedDeadlines(events), group = list => [...new Set(list.map(d => d.date))].map(date => ({ date, things: list.filter(d => d.date === date).sort((a, b) => timeOf(a.time) - timeOf(b.time)).map(d => dueThing(d, ticked)) }));
    return { open: group(deadlinesBetween(termOn(today).from, today).filter(d => !ticked.has(deadlineId(d)))), next: group(deadlinesBetween(today, shiftDate(today, days))) };
  }

  // ---- Levels ----

  // { overall, deen, ... }, each { level, into, cost, xp }.
  function levels(events) {
    const totals = xpByBranch(events);
    return { overall: levelOf(totals, null), ...Object.fromEntries(BRANCHES.map(b => [b.id, { ...levelOf(totals, b.id), xp: totals[b.id] ?? 0 }])) };
  }

  Object.assign(Isles, { upDown, courseIcon, curly, clock, FARDS, NO_TIME, isFull, prayerTimes, prayerThing, prayerExtras, thingsOn, personThing, choreThing, partOfDay, dayNow, night, saveNight, dayRows, comingUp, timeOf, timeWords, levels, dueThing });
})();
