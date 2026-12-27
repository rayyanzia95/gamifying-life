// The questions behind the words on a branch's own page: a goal, a budget, one spend, a person, a date, a chore, a book, a reward. Each is
// { ask(model, id) → { title, fields, save, clear?, done }, answer(model, id, values) → { step, words, up? } | { wrong, field }, clear? }.
// All pure (tests/isles-details.test.js): js/isles/views.js draws them, js/isles/app.js saves the step with an undo.
// fields: { name, type: "text" | "lines" | "money" | "number" | "step" | "date" | "time" | "days" (weekdays, saved as name0 to name6) | "choice" | "list" | "rows" (each ticked, saved as name0, name1; options have notes), label, value?, hint?, options? [{ id, name }] }.
// follow(model, name, value) → { otherName: value }, when changing one field sets another. An answer can be { file, words } instead of a step.
const Sheets = (() => {
  const wrong = (field, words) => ({ wrong: words, field }), typed = cents => (cents ? (cents / 100).toFixed(2) : "");
  const money = (values, say) => { const cents = parseCents(values.amount); return cents === null ? wrong("amount", "Type an amount, like 25.00") : say(cents); };
  const amount = (cents, hint) => ({ name: "amount", type: "money", label: "Dollars", value: typed(cents), hint });
  const byId = (events, id) => events.find(e => e.id === id);
  const longDay = date => dayLabel(date, { weekday: "long" });

  const setGoal = {
    ask: ({ events }) => {
      const goal = currentGoal(events), open = goal && !goal.reached;
      return { title: open ? "Change your goal" : "What are you saving for?", fields: [{ name: "name", type: "text", label: "Name", value: open ? goal.name : "", hint: "Emergency fund" }, amount(open ? goal.cents : null, "500")], save: "Save the goal" };
    },
    answer: ({ today }, id, values) => {
      const name = values.name.trim();
      return name ? money(values, cents => ({ step: list => logSaveGoal(list, cents, name, today), words: `Saving for ${name}` })) : wrong("name", "Give it a name first");
    },
  };
  const setBudget = {
    ask: ({ events, today }) => { const { budget } = moneyWeek(events, weekStart(today)); return { title: budget ? "Change your budget" : "How much for a week?", fields: [amount(budget, "80")], save: "Save the budget" }; },
    answer: ({ today }, id, values) => money(values, cents => ({ step: list => logSetBudget(list, cents, today), words: `${dollars(cents)} a week` })),
  };
  const editSpend = {
    ask: ({ events }, id) => {
      const spend = byId(events, id);
      return { title: "Change this", fields: [amount(spend.cents, "8.50"), { name: "note", type: "text", label: "What it was", value: spend.note ?? "", hint: "Lunch" }, { name: "category", type: "choice", label: "For", value: spend.category, options: MONEY.categories }], save: "Save", clear: "Remove it" };
    },
    answer: ({ events }, id, values) => { const spend = byId(events, id); return money(values, cents => ({ step: list => logEditSpend(list, byId(list, id), spend.date, cents, values.category, values.note), words: `${dollars(cents)}, ${MONEY.categories.find(c => c.id === values.category).name.toLowerCase()}` })); },
    clear: ({ events }, id) => ({ step: list => list.filter(e => e.id !== id), words: `${dollars(byId(events, id).cents)} removed` }),
  };
  const oneDeposit = {
    ask: ({ events }, id) => { const { cents, date } = byId(events, id); return { title: `${dollars(cents)}, saved on ${longDay(date)}`, fields: [], done: "Keep it", clear: "Take it out" }; },
    clear: ({ events }, id) => ({ step: list => list.filter(e => e.id !== id), words: `${dollars(byId(events, id).cents)} taken out` }),
  };

  const rhythms = [...PEOPLE_RHYTHMS, { id: "", name: "No set time" }];
  const rhythmField = value => ({ name: "rhythm", type: "choice", label: "How often you’d like to talk", value, options: rhythms });
  const newPeople = {
    ask: () => ({ title: "Who do you want to keep up with?", fields: [{ name: "names", type: "lines", label: "Names, one on each line", hint: "Khala Saima" }, { name: "group", type: "choice", label: "Where they are", value: PEOPLE.groups[0].id, options: PEOPLE.groups }, rhythmField("weekly")], save: "Add them" }),
    answer: ({ events, today }, id, values) => {
      const names = newNames(values.names, peopleList(events));
      return names.length ? { step: list => logAddPeople(list, names, values.group, values.rhythm, today), words: names.length > 1 ? `${names.length} people added` : `${names[0]} added` } : wrong("names", values.names.trim() ? "They’re already there" : "Type a name first");
    },
  };
  const editPerson = {
    ask: ({ events }, id) => { const person = byId(events, id); return { title: person.name, fields: [rhythmField(person.rhythm ?? "")], save: "Save", clear: `Remove ${person.name}` }; },
    answer: ({ events }, id, values) => { const person = byId(events, id); return { step: list => logSetRhythm(list, person, values.rhythm), words: `${person.name}, ${rhythms.find(r => r.id === values.rhythm).name.toLowerCase()}` }; },
    clear: ({ events }, id) => { const person = byId(events, id); return { step: list => logRemovePerson(list, person), words: `${person.name} removed. Your past calls still count` }; },
  };
  const newDate = {
    ask: () => ({ title: "What’s the date?", fields: [{ name: "label", type: "text", label: "Whose, or what", hint: "Ammi’s birthday" }, { name: "day", type: "date", label: "Day" }, { name: "kind", type: "choice", label: "It’s a", value: PEOPLE.dateKinds[0].id, options: PEOPLE.dateKinds }], save: "Add the date" }),
    answer: ({ events, today }, id, values) => {
      const label = values.label.trim().slice(0, MAX_NAME_LENGTH);
      if (!label) return wrong("label", "Say whose it is, or what");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(values.day)) return wrong("day", "Pick the day");
      return events.some(isDateCalled(label)) ? wrong("label", "That one is already there") : { step: list => logAddDate(list, label, values.kind, values.day, today), words: `${label} added` };
    },
  };
  // A date coming up. The wish can only be ticked in the two weeks before it.
  const upcoming = ({ events, today }, label) => upcomingDates(events, today).find(d => d.label === label);
  const oneDate = {
    ask: (model, label) => {
      const { near, wished, when, on } = Details.dates(model.events, model.today).find(d => d.label === label);
      return { title: `${label}, ${dayLabel(on, { month: "long", day: "numeric" })}`, say: near ? "" : `It’s ${when}. You can tick it once it’s two weeks away.`, fields: [], picks: near ? [{ id: "wished", name: "Wished", icon: wished ? "check" : "gift", branch: "people", level: wished ? 1 : 0 }] : [], clear: "Remove this date" };
    },
    pick: (model, label) => { const { wished } = Details.dates(model.events, model.today).find(d => d.label === label); return { step: list => logToggleWished(list, upcoming(model, label), model.today), up: !wished, words: wished ? "Taken back" : `${label}, wished` }; },
    clear: (model, label) => ({ step: list => logRemoveDate(list, label), words: `${label} removed` }),
  };

  const DAYS = [["", "Any day"], ...[0, 1, 2, 3, 4, 5, 6].map(i => { const date = shiftDate("2026-11-15", i); return [shortWeekday(date), longDay(date)]; })].map(([id, name]) => ({ id, name }));
  const choreFields = c => [
    { name: "name", type: "text", label: "Name", value: c.name, hint: "Water the plants" },
    { name: "times", type: "number", label: "Times", value: c.times ?? 1 }, { name: "everyWeeks", type: "number", label: "Every how many weeks", value: c.everyWeeks ?? 1 }, { name: "xp", type: "number", label: "XP", value: c.xp },
    { name: "hint", type: "list", label: "Usual day", value: c.hint ?? "", options: DAYS },
  ];
  const chore = (events, id) => choreListAll(events).find(c => c.id === id);
  const newChore = {
    ask: () => ({ title: "What’s the new chore?", fields: choreFields({ name: "", xp: 10 }), save: "Add a room for it" }),
    answer: (model, id, values) => (values.name.trim() ? { step: list => logNewChore(list, values), words: `${values.name.trim()} has a room now` } : wrong("name", "Give it a name first")),
  };
  const editChore = {
    ask: ({ events }, id) => { const c = chore(events, id); return choreArchivedIds(events).includes(id) ? { title: c.name, say: "It’s put away. What you did before still counts.", fields: [], picks: [{ id: "back", name: "Bring it back", icon: "plus", branch: "chores", level: 0 }] } : { title: c.name, fields: choreFields(c), save: "Save", clear: "Put it away" }; },
    answer: ({ events }, id, values) => (values.name.trim() ? { step: list => logSaveChore(list, chore(list, id), values), words: `${values.name.trim()} saved` } : wrong("name", "Give it a name first")),
    pick: ({ events }, id) => ({ step: list => logRestoreChore(list, id), words: `${chore(events, id).name} is back`, leave: true }),
    clear: ({ events }, id) => ({ step: list => logArchiveChore(list, id), words: `${chore(events, id).name} put away` }),
  };

  const newBook = {
    ask: () => ({ title: "What are you reading?", fields: [{ name: "title", type: "text", label: "Title", hint: "Title", max: 80 }, { name: "pages", type: "number", label: "Pages", hint: "320" }], save: "Put it on the shelf" }),
    answer: ({ today }, id, values) => {
      const title = values.title.trim(), pages = Number(values.pages);
      if (!title) return wrong("title", "Give it a title first");
      return Number.isInteger(pages) && pages > 0 && pages <= MAX_PAGES ? { step: list => logAddBook(list, title, pages, today), words: `${title} is on your shelf` } : wrong("pages", "Type how many pages it has, like 320");
    },
  };
  const oneBook = {
    ask: ({ events }, id) => {
      const book = books(events).find(b => b.id === id), page = currentPage(events, id);
      return { title: `What page of ${book.title}?`, fields: [{ name: "page", type: "number", label: `Page, of ${book.pages}`, value: page || "", hint: "0" }], save: "Save", clear: canRemoveBook(events, id) ? "Remove this book" : null };
    },
    answer: ({ events, today }, id, values) => {
      const book = books(events).find(b => b.id === id), page = Number(values.page);
      return values.page.trim() && Number.isInteger(page) && page >= 0 && page <= book.pages ? { step: list => logSavePage(list, today, id, page), words: page >= book.pages ? `${book.title} finished` : `Page ${page}`, up: true, id: "read" } : wrong("page", `Type a page from 0 to ${book.pages}`);
    },
    clear: ({ events }, id) => ({ step: list => logRemoveBook(list, id), words: `${books(events).find(b => b.id === id).title} removed` }),
  };

  // A reward: what it is, and the level that earns it. Picking another branch moves the level to the next one there.
  const rewardFields = ({ levels }, perk) => [
    { name: "text", type: "text", label: "The reward", value: perk?.text ?? "", hint: "A day off with friends", max: MAX_PERK_LENGTH },
    { name: "branch", type: "list", label: "When this reaches", value: perk?.branch ?? "overall", options: ["overall", ...BRANCHES.map(b => b.id)].map(id => ({ id, name: `${perkBranchName(id)}, now ${levels[id].level}` })) },
    { name: "level", type: "step", label: "Level", value: perk?.level ?? nextLevel(levels.overall), min: MIN_PERK_LEVEL, max: MAX_PERK_LEVEL },
  ];
  const nextLevel = ({ level }) => Math.min(MAX_PERK_LEVEL, level + 1);
  const readReward = (values, save) => {
    const text = values.text.trim(), level = Number(values.level);
    if (!text) return wrong("text", "Say what it is first");
    return Number.isInteger(level) && level >= MIN_PERK_LEVEL && level <= MAX_PERK_LEVEL ? save({ text, branch: values.branch, level }) : wrong("level", `Type a level from ${MIN_PERK_LEVEL} to ${MAX_PERK_LEVEL}`);
  };
  const follow = ({ levels }, name, value) => (name === "branch" ? { level: nextLevel(levels[value]) } : {});
  const newReward = {
    ask: model => ({ title: "What would you like?", fields: rewardFields(model), save: "Add it" }), follow,
    answer: ({ today }, id, values) => readReward(values, perk => ({ step: list => logAddPerk(list, perk, today), words: `${perk.text} added` })),
  };
  const oneReward = {
    ask: (model, id) => {
      const { perk, claimed, claim } = perkStates(model.events, branch => model.levels[branch]).find(s => s.perk.id === id);
      return claimed ? { title: perk.text, say: `You had this on ${dayLabel(claim.date, { month: "long", day: "numeric" })}.`, fields: [], done: "Close", clear: "I haven’t had it yet" } : { title: "Change this", fields: rewardFields(model, perk), save: "Save", clear: "Take it off" };
    }, follow,
    answer: (model, id, values) => readReward(values, perk => ({ step: list => logEditPerk(list, id, perk), words: `${perk.text} saved` })),
    clear: ({ events, today }, id) => { const had = events.some(e => isClaim(e) && e.perk === id), { text } = byId(events, id); return had ? { step: list => logTogglePerk(list, id, today), words: `${text} is waiting for you again` } : { step: list => logRemovePerk(list, id), words: `${text} taken off` }; },
  };
  // Something typed into the Planner (js/plan.js): a date, a class that comes back, study that can move, an errand with no time.
  const WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((name, id) => ({ id, name }));
  const ownTick = ({ events, dayAt, today }, e) => { const on = Plan.ownOn(events, dayAt).find(o => o.event.id === e.id); return !e.at && dayAt <= today ? { block: { id: `own.any.${e.id}`, kind: "own" } } : on && !on.attend && dayAt <= today ? on : null; };
  const ownPlan = {
    ask: (model, id) => {
      const e = byId(model.events, id), tick = ownTick(model, e), did = tick && plannedTicks(model.events).has(tick.block.id), branch = e.course ? "academics" : "personal";
      return {
        title: "Change this", save: "Save", clear: e.days?.length ? "Remove all of them" : "Remove it",
        fields: [
          { name: "name", type: "text", label: "What", value: e.name, hint: "Dentist" }, { name: "on", type: "date", label: e.days?.length ? "From" : "Day", value: Plan.dayOf(model.events, e) ?? "" }, { name: "at", type: "time", label: "Time, if it has one", value: (e.at && tick && Plan.slidTo(model.events, model.today, tick.block.id)) || (e.at ?? "") }, { name: "long", type: "number", label: "Minutes", value: e.long },
          { name: "day", type: "days", label: "Every week on", value: e.days ?? [], options: WEEK }, ...(e.days?.length ? [{ name: "until", type: "date", label: "Last day, if it ends", value: e.until ?? "" }] : []),
          { name: "moves", type: "choice", label: "When you start late", value: Plan.mayMove(e) ? "yes" : "no", options: [{ id: "no", name: "It stays" }, { id: "yes", name: "It can move" }] },
        ],
        picks: [...(tick ? [{ id: "done", name: "Done", icon: did ? "check" : "journal", branch, level: did ? 1 : 0 }] : []), ...(e.days?.length ? [{ id: "skip", name: `Not this ${longDay(model.dayAt)}`, icon: "none", branch, level: 0 }] : [])],
      };
    },
    answer: (model, id, values) => {
      const { events, today, now } = model, was = byId(events, id), tick = ownTick(model, was), on = values.on && values.on === Plan.dayOf(events, was) ? was.on : values.on; // left alone, it stays the thing it was
      const name = values.name.trim().slice(0, MAX_NAME_LENGTH), long = Number(values.long), days = WEEK.map(d => d.id).filter(d => values[`day${d}`]), at = values.at || null, stays = values.moves !== "yes";
      if (!name) return wrong("name", "Give it a name first");
      if (!Number.isInteger(long) || long < 5 || long > 720) return wrong("long", "Type the minutes, from 5 to 720");
      if (days.length && !at) return wrong("at", "Give it a time to come back at");
      const { course: _was, ...change } = { name, on: on || (at ? today : null), at, long, stays, days: days.length ? days : undefined, until: (days.length && values.until) || undefined, course: undefined }, course = Plan.courseOf(name);
      return { step: list => Plan.editOwn(was.at && tick ? Plan.takeOut(list, today, now, tick.block.id) : list, id, { ...change, course }), // slid today: the time in the sheet is now its own
        words: `${name} saved` };
    },
    pick: (model, id, picked) => {
      const e = byId(model.events, id);
      if (picked === "skip") return { step: list => Plan.skipOwn(list, id, model.dayAt), up: false, words: `${e.name} skipped this ${longDay(model.dayAt)}`, leave: true };
      const { block } = ownTick(model, e), did = plannedTicks(model.events).has(block.id);
      return { step: list => logToggleBlock(list, model.dayAt, block), up: !did, words: did ? "Taken back" : `${e.name} done`, leave: true };
    },
    clear: (model, id) => ({ step: list => Plan.removeOwn(list, id), words: `${byId(model.events, id).name} removed` }),
  };
  // What had its time and isn't ticked: asked when the app or the Planner opens (js/isles/app.js).
  const passed = {
    ask: ({ events, today, now }) => {
      const list = Plan.passed(events, today, now), one = list.length === 1;
      return { title: one ? "Did you do this one?" : "Did you do these?", say: "Tick what you did. The rest moves on from now.", save: "Save", done: "Ask me later", fields: [{ name: "did-", type: "rows", label: "", options: list.map(p => ({ id: p.id, name: p.name, notes: [p.note], off: true })) }] };
    },
    answer: ({ events, today, now }, id, values) => {
      const list = Plan.passed(events, today, now), did = list.filter(p => values[`did-${p.id}`]).map(p => p.id), left = list.filter(p => !did.includes(p.id)), step = then => Plan.catchUp(then, today, now, did), { shown } = Plan.day(step(events), today, now);
      const where = left.map(p => { const r = shown.find(r => r.id === p.id), name = r?.brief ?? Plan.brief(p.name); return r ? `${name} is at ${clock12(r.at).slice(0, -3)}` : p.today ? `${name} can wait until tomorrow` : `${name} is on your list`; });
      return { step, up: did.length > 0, branch: list.find(p => did.includes(p.id))?.branch, words: [did.length && `${did.length} done`, ...where.slice(0, 2), where.length > 2 && `${where.length - 2} more moved`].filter(Boolean).join(". ") };
    },
  };
  // Classes read from a file (js/class-file.js). model.asking.found = { classes, notes: [what couldn't be read] }.
  const dayWords = (date, today) => dayLabel(date, { weekday: "short", month: "short", day: "numeric", ...(date.slice(0, 4) === today.slice(0, 4) || daysBetween(today, date) < 200 ? {} : { year: "numeric" }) });
  const hours = (at, long) => { const from = toMinutes(at), say = m => clock12(m).slice(0, -3); return `${say(from)} to ${clock12(from + long)}`; };
  const some = (list, most, say) => [...list.slice(0, most).map(say), ...(list.length > most ? [`And ${list.length - most} more like that.`] : [])];
  const room = ({ moves, clashes }, today) => [...some(moves, 3, m => `${m.name} moves to ${clock12(m.at)} on ${dayWords(m.date, today)} to make room.`), ...some(clashes, 3, c => `${c.name} is at the same time as ${c.other} on ${dayWords(c.date, today)}.`)];
  const classes = {
    ask: ({ events, today, asking: { found } }) => {
      const { list, gone } = ClassFile.match(events, found.classes, today), rows = list.map((item, id) => ({ ...item, id })).filter(item => item.state !== "same"), there = list.length - rows.length, weekly = rows.filter(({ c }) => c.days), noStart = weekly.some(({ c }) => !c.on), noEnd = weekly.some(({ c }) => !c.until);
      const known = [there && (rows.length ? `${there === 1 ? "One more is" : `${there} more are`} already in your planner.` : null), ...found.notes].filter(Boolean);
      if (!rows.length && !gone.length) return { title: "It’s all in your planner already", say: known, fields: [], done: "Good" };
      const about = ({ c, state, was }) => [`${c.days ? c.days.map(d => WEEK[d].name).join(", ") : dayWords(c.on, today)}, ${hours(c.at, c.long)}`, [c.place, c.days && c.on && `${dayWords(c.on, today).replace(/^\w+, /, "")}${c.until ? ` to ${dayWords(c.until, today).replace(/^\w+, /, "")}` : " on"}`].filter(Boolean).join(", "), state === "change" && (was.at !== c.at || was.long !== c.long ? `Was ${hours(was.at, was.long)}` : "Changed since your last file")].filter(Boolean);
      return {
        title: rows.length === 1 ? "One class to add" : rows.length ? `${rows.length} classes to add` : "No new classes", save: rows.length ? "Put them in" : "Save",
        say: [...(noStart ? [] : room(ClassFile.around(events, ClassFile.put(events, found.classes, today), today), today)), ...known],
        fields: [
          ...(rows.length ? [{ name: "row", type: "rows", label: "Untick what you don’t want", options: rows.map(item => ({ id: item.id, name: item.c.name, notes: about(item) })) }] : []),
          ...(noStart ? [{ name: "from", type: "date", label: "First day of classes", value: today }] : []), ...(noEnd ? [{ name: "until", type: "date", label: "Last day of classes", value: "" }] : []),
          ...(gone.length ? [{ name: "gone", type: "choice", label: `Not in this file: ${gone.map(e => e.name).join(", ")}`, value: "keep", options: [{ id: "keep", name: "Keep" }, { id: "remove", name: "Remove" }] }] : []),
        ],
      };
    },
    answer: ({ events, today, asking: { found } }, id, values) => {
      const { list } = ClassFile.match(events, found.classes, today), without = list.map((_, i) => i).filter(i => list[i].state !== "same" && !values[`row${i}`]), from = values.from || today, tidyUp = values.gone === "remove";
      if (values.until && values.until < from) return wrong("until", "The last day is before the first");
      const step = now => ClassFile.put(now, found.classes, today, { from, until: values.until || null, without, tidyUp }), next = step(events), n = list.filter(({ state }, i) => state !== "same" && !without.includes(i)).length;
      if (!n && !tidyUp) return { ...wrong("row", "Tick at least one, or choose Never mind"), field: list.map((_, i) => `row${i}`)[without[0]] };
      const old = new Set(events), first = next.filter(e => e.file && !old.has(e)).map(e => { const day = e.on > today ? e.on : today; return e.days ? [0, 1, 2, 3, 4, 5, 6].map(i => shiftDate(day, i)).find(d => e.days.includes(dayOfWeek(d))) : day; }).sort()[0], { moves, clashes } = ClassFile.around(events, next, today);
      const words = [n ? `${n} ${n === 1 ? "class" : "classes"} in your planner` : "Removed", moves.length && `${[...new Set(moves.map(m => m.name))].slice(0, 2).join(" and ")} made room`, clashes.length && `${clashes[0].name} is at the same time as ${clashes[0].other} on ${dayWords(clashes[0].date, today)}`].filter(Boolean).join(". ");
      return { step, words, day: first };
    },
  };
  const spreadsheet = { // the answer is a file, not a change
    ask: () => ({ title: "Which branch?", fields: [{ name: "branch", type: "choice", label: "Everything you logged there, with its XP", value: BRANCHES[0].id, options: BRANCHES }], save: "Save the spreadsheet" }),
    answer: ({ events, today }, id, { branch }) => ({ file: branchFile(events, branch, today), words: `${BRANCHES.find(b => b.id === branch).name} saved as a spreadsheet.` }),
  };

  return { own: ownPlan, classes, passed, "new-reward": newReward, reward: oneReward, spreadsheet, goal: setGoal, budget: setBudget, "edit-spend": editSpend, "one-deposit": oneDeposit, people: newPeople, "edit-person": editPerson, "new-date": newDate, date: oneDate, "new-chore": newChore, chore: editChore, "new-book": newBook, book: oneBook };
})();
