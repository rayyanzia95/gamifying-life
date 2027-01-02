// The new looks' screens: Home (this part of the day), a branch's island, a question, the Planner and More. Each is a function of
// one model object, so nothing here saves or remembers. js/isles/app.js builds the model, puts the HTML on the page and handles taps.
// model: { look, events, today, date (the day Home shows: today or yesterday), now, part, tab, branch, week, view, dayAt, asking, night, levels, aside }, and for the Lanterns look's own pages
// (js/isles/view-places.js) also { sky, place, just, backTo, month, days, folds, playing }.
// Buttons say what they do in data attributes (data-log, data-pick, data-part...); links are plain #hashes, so Back works.
const IslesViews = (() => {
  const { FARDS } = Isles, { icon, esc, BRANCH_ICON } = IslesDraw;
  const nameOf = id => BRANCHES.find(b => b.id === id).name;
  const clock = m => clock12(m).slice(0, -3); // "3:42", where am or pm is plain from the place
  const level = thing => Math.min(1, thing.done / thing.of);
  const mark = thing => (Isles.isFull(thing) ? "check" : thing.icon);
  const RATINGS = [["healthy", "Healthy", 1], ["okay", "Okay", 0.7], ["junk", "Junk", 0.42]];

  function thingAttrs(thing) {
    const says = `${thing.name}${thing.note ? `, ${thing.note}` : ""}`;
    return `data-log="${esc(thing.id)}" ${thing.closed ? 'disabled aria-disabled="true"' : thing.sheet ? `aria-haspopup="dialog" aria-label="${esc(`${says}${Isles.isFull(thing) ? ", done" : ""}`)}"` : `aria-pressed="${Isles.isFull(thing)}"`}`;
  }
  const draw = (kit, thing, css = "") => place => kit.object({ attrs: thingAttrs(thing), branch: thing.branch, level: level(thing), icon: mark(thing), name: thing.label ?? thing.name, full: thing.name, note: thing.note, shine: thing.shine, gold: thing.gold, css }, place);

  // ---- Home: the day as the sun's path ----

  // The five prayers stand at 18, 54, 90, 126 and 162 degrees of a half circle; units are half its width.
  function sunPath(kit, model) {
    const rise = kit.tile ? 1 : 0.4, f = n => n.toFixed(4), on = a => [-Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180) * rise];
    const curve = (a, b) => `M${f(on(a)[0])} ${f(-on(a)[1])}A1 ${rise} 0 0 1 ${f(on(b)[0])} ${f(-on(b)[1])}`, past = model.date !== model.today, sun = past ? 180 : 180 * Isles.dayNow(model.today, model.now).along, [x, y] = on(sun);
    const hours = FARDS.map((p, i) => {
      const [px, py] = on(i * 36 + 18), prayed = Isles.isFull(Isles.prayerThing(model.events, p, model.date, model.now));
      return `<li style="--x: ${f(px)}; --y: ${f(py)}"><button type="button" data-part="${i}" class="${prayed ? "prayed" : ""}" ${i === model.part ? 'aria-current="time"' : ""}><span>${p.name}</span>${kit.bead}<span class="sr">${prayed ? ", prayed" : ""}</span></button></li>`;
    });
    return `<svg class="path" viewBox="-1 ${-rise} 2 ${rise}" style="--ry: ${rise}" aria-hidden="true"><path d="${curve(18, 162)}"/>${sun > 18 ? `<path class="gone" d="${curve(18, Math.min(sun, 162))}"/>` : ""}<circle cx="${f(x)}" cy="${f(-y)}" r="${kit.tile ? 0.05 : 0.042}"/></svg><ol class="hours" aria-label="${past ? "Yesterday" : "Today"}’s prayers">${hours.join("")}</ol>`;
  }
  const FOUR = [[0, 0], [-0.75, 0.433], [0.75, 0.433], [0, 0.866]], FIVE = [[0, 0.433], [-0.75, 0], [0.75, 0], [-0.75, 0.866], [0.75, 0.866]];
  function partOfDay(kit, model) {
    const list = TodayViews.part(model);
    if (kit.tile) return `<div class="fan ${list.length > 4 ? "five" : ""}" style="--tall: ${list.length > 4 ? 2.2 : 1.95}">${sunPath(kit, model)}${list.map((t, i) => draw(kit, t, i ? "" : "first")(kit.spot((list.length > 4 ? FIVE : FOUR)[i]))).join("")}</div>`;
    const gap = list.length > 4 ? 0.37 : 0.43; // the lanterns hang from the path itself
    return `<div class="mobile ${list.length > 4 ? "five" : ""}">${sunPath(kit, model)}${list.map((t, i) => { const x = (i - (list.length - 1) / 2) * gap, y = 0.4 * Math.sqrt(1 - x * x); return draw(kit, t)(`--x: ${x.toFixed(3)}; --y: ${y.toFixed(3)}; --late: ${(i * -0.9).toFixed(1)}s; `); }).join("")}</div>`;
  }

  // ---- An island: everything in one branch (Tiles; in Lanterns a branch is a place) ----

  const AROUND = [[-0.75, 0.433], [0.75, 0.433], [0, 0.866], [-0.75, 1.299], [0.75, 1.299], [0, 1.732], [-1.5, 0.866], [1.5, 0.866]];
  // What has to be set up before a branch is whole. That is done on the branch's own page.
  const missing = ({ branch, events }) => (branch === "people" && !peopleList(events).length ? "Add the people you want to keep up with" : branch === "personal" && !currentBook(events) ? "Pick a book to read" : branch === "money" && !currentGoal(events) ? "Set a savings goal" : null);
  const inFull = (branch, words) => `<a class="quiet" href="#${branch}-full">${words}</a>`;
  function island(kit, model) {
    const list = Isles.thingsOn(model.branch, model.events, model.today, model.now), tiles = list.map(t => draw(kit, t));
    const first = missing(model), extra = first ? inFull(model.branch, first) : "", sleep = model.branch === "health" ? sleepCord(kit, model.night) : "";
    const home = place => `<a class="piece home" href="#home" style="${place}">${kit.blank}<span class="face">${icon("back", 26)}<b>All islands</b></span></a>`;
    const spots = tiles.length === 1 ? [[0, 0], [0, 0.866]] : [[0, 0], ...AROUND];
    return kit.honeycomb([home, ...tiles], spots, "around") + (extra ? `<div class="ask">${extra}</div>` : "") + sleep;
  }

  // Bed and up, slid along a cord that hangs across the night.
  const span = m => `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60}` : ""}`;
  const dip = x => 6 + 4 * 16 * x * (1 - x);
  function sleepCord(kit, night) {
    const across = m => (m - night.from) / (night.to - night.from), a = across(night.bed), b = across(night.up);
    const line = Array.from({ length: 25 }, (_, i) => { const x = a + (b - a) * i / 24; return `${(x * 100).toFixed(2)} ${dip(x).toFixed(2)}`; }).join("L");
    const knob = (key, name, m) => `<button type="button" class="knob" role="slider" data-knob="${key}" aria-label="${name}" aria-valuemin="0" aria-valuemax="${night.to - night.from}" aria-valuenow="${m - night.from}" aria-valuetext="${clock12(m)}" style="left: ${(across(m) * 100).toFixed(2)}%; top: ${dip(across(m)).toFixed(1)}px">${kit.bead}<span>${name} ${clock(m)}</span></button>`;
    const words = night.logged ? `<b>${span(night.up - night.bed)}</b> in bed` : `Slept <b>${span(night.up - night.bed)}</b>? <button type="button" class="keep" data-sleep>Save it</button>`;
    return `<div class="night ${night.logged ? "" : "guess"}" data-land="health"><p>${words}</p><div class="cordbox"><svg viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true"><path d="M0 6Q50 38 100 6"/><path class="asleep" d="M${line}"/></svg>${knob("bed", "Bed", night.bed)}${knob("up", "Up", night.up)}</div></div>`;
  }

  // ---- This week, one line per thing ----

  const weekDays = date => Array.from({ length: 7 }, (_, i) => shiftDate(weekStart(date), i));
  function weekRows(model) {
    const list = Isles.thingsOn(model.branch, model.events, model.today, model.now).filter(t => !t.deadline);
    return model.branch === "health" ? [...list, { name: "Sleep", on: (events, date) => Boolean(sleepOn(events, date)?.bed) }] : list;
  }
  const weekCount = model => weekRows(model).reduce((n, t) => n + weekDays(model.today).filter(d => d <= model.today && t.on(model.events, d)).length, 0);
  function weekTable(kit, model) {
    const days = weekDays(model.today), cell = (t, d) => { const did = d <= model.today && t.on(model.events, d); return `<td class="${d > model.today ? "ahead" : did ? "on" : ""}">${kit.bead}<span class="sr">${d > model.today ? "to come" : did ? "done" : "not done"}</span></td>`; };
    const head = days.map(d => { const name = dayLabel(d, { weekday: "long" }); return `<th scope="col" ${d === model.today ? 'aria-current="date"' : ""}>${name[0]}<span class="sr">${name.slice(1)}</span></th>`; }).join("");
    return `<table class="weeks" data-land="${model.branch}"><caption class="sr">${nameOf(model.branch)} this week</caption><thead><tr><td></td>${head}</tr></thead><tbody>${weekRows(model).map(t => `<tr><th scope="row">${esc(t.name)}</th>${days.map(d => cell(t, d)).join("")}</tr>`).join("")}</tbody></table>${kit.tile ? `<div class="ask after">${inFull(model.branch, `Everything in ${nameOf(model.branch)}`)}</div>` : ""}`;
  }

  // ---- A question: how a meal was, what to add to a prayer, how much was spent ----

  // question(asking) → { title, say?, picks: [{ id, name, icon?, branch, level?, shine?, note? }], field? or fields?, save?, done, clear? }.
  // field is one big number; fields are the lines of a form (js/isles/sheets.js).
  function question(model) {
    const { kind, thing, id } = model.asking, { branch } = thing;
    if (Sheets[kind]) return { picks: [], done: "Never mind", ...Sheets[kind].ask(model, id) };
    if (kind === "more") return { title: `${thing.name}${thing.note ? `, ${thing.note.replace(" this week", "")}` : ""}`, picks: thing.more.map(p => ({ ...p, icon: p.on ? "check" : p.icon, level: p.on ? 1 : p.on === false ? 0 : undefined })), done: "Done", clear: thing.untick };
    if (kind === "meal") return { title: `How was ${thing.name.toLowerCase()}?`, picks: RATINGS.map(([id, name, shine]) => ({ id, name, shine, branch, level: 1 })), done: "Never mind", clear: thing.rating && "I haven’t eaten yet" };
    if (kind === "prayer") return { title: `${thing.name}, prayed`, say: model.asking.earned, picks: Isles.prayerExtras(model.events, thing.prayer.id, thing.date).map(e => ({ ...e, level: level(e), icon: mark(e) })), done: "Done", clear: `Untick ${thing.name}` };
    if (kind === "person") {
      const did = kind => model.events.some(e => isContact(e) && e.date === model.today && e.name === thing.name && e.kind === kind);
      return { title: `Talked to ${thing.name}?`, picks: personKinds(thing.person).map(k => ({ id: k.id, name: k.name, branch, icon: did(k.id) ? "check" : { call: "family", text: "friend", visit: "visit" }[k.id], level: did(k.id) ? 1 : 0 })), done: "Done" };
    }
    if (kind === "spend") {
      const none = model.events.some(isNoSpendOn(model.today));
      return { title: "What was it for?", picks: [...MONEY.categories.map(c => ({ id: c.id, name: c.name, branch, icon: c.id })), { id: "none", name: "Nothing today", branch, icon: none ? "check" : "none", level: none ? 1 : 0 }], done: "Never mind" };
    }
    if (kind === "amount") return { title: `How much for ${model.asking.category.name.toLowerCase()}?`, picks: [], field: { before: "$", mode: "decimal", label: "Dollars", hint: "8.50", note: "What it was, if you like" }, done: "Never mind" };
    if (kind === "deposit") return { title: `How much for ${currentGoal(model.events)?.name ?? "savings"}?`, picks: [], field: { before: "$", mode: "decimal", label: "Dollars", hint: "20" }, done: "Never mind" };
    return { title: `What page of ${thing.book.title}?`, picks: [], field: { before: "", mode: "numeric", label: "Page", hint: String(currentPage(model.events, thing.book.id)) }, done: "Never mind" };
  }
  function formLine({ name, type, label, value = "", hint = "", options, min, max: most, max = 40 }) {
    const is = `name="${name}" aria-label="${esc(label)}" placeholder="${esc(hint)}" autocomplete="off"`;
    if (type === "choice") return `<fieldset><legend>${esc(label)}</legend><div>${options.map(o => `<label><input type="radio" name="${name}" value="${esc(o.id)}" ${o.id === value ? "checked" : ""}>${IslesDraw.kit("lantern").bead}<span>${esc(o.name)}</span></label>`).join("")}</div></fieldset>`;
    if (type === "days") return `<fieldset class="week-days"><legend>${esc(label)}</legend><div>${options.map(o => `<label><input type="checkbox" name="${name}${o.id}" ${value.includes(o.id) ? "checked" : ""}>${IslesDraw.kit("lantern").bead}<span>${esc(o.name)}</span></label>`).join("")}</div></fieldset>`;
    if (type === "rows") return `<fieldset class="found">${label ? `<legend>${esc(label)}</legend>` : ""}<div>${options.map(o => `<label><input type="checkbox" name="${name}${esc(o.id)}" ${o.off ? "" : "checked"}>${IslesDraw.kit("lantern").bead}<span><b>${esc(o.name)}</b>${o.notes.map(n => `<small>${esc(n)}</small>`).join("")}</span></label>`).join("")}</div></fieldset>`;
    if (type === "step") return `<div class="step-by"><span>${esc(label)}</span><div><button type="button" data-by="${name}:-1" aria-label="Lower">${icon("minus", 22)}</button><input ${is} value="${esc(value)}" inputmode="numeric" maxlength="2" data-min="${min}" data-max="${most}"><button type="button" data-by="${name}:1" aria-label="Higher">${icon("plus", 22)}</button></div></div>`;
    const input = type === "list" ? `<select name="${name}">${options.map(o => `<option value="${esc(o.id)}" ${o.id === value ? "selected" : ""}>${esc(o.name)}</option>`).join("")}</select>`
      : type === "lines" ? `<textarea ${is} rows="3">${esc(value)}</textarea>` : `<input ${is} value="${esc(value)}" ${{ money: 'inputmode="decimal"', number: 'inputmode="numeric"', date: 'type="date"', time: 'type="time"', text: `maxlength="${max}"` }[type]}>`;
    return `<label class="${type}"><span>${esc(label)}</span>${input}</label>`;
  }
  function ask(kit, model) {
    const { title, say, picks, field, fields, save, done, clear } = question(model);
    const meal = model.asking.kind === "meal", level = p => (meal && kit.tile ? 0 : p.level ?? 0); // a full tile is an empty place, so a meal's answers are drawn as tiles still to take
    const pick = p => place => kit.object({ attrs: `data-pick="${esc(p.id)}" ${p.level === undefined || meal ? "" : `aria-pressed="${p.level >= 1}"`}`, branch: p.branch, level: level(p), icon: p.icon, name: p.name, note: p.note, shine: p.shine, css: meal ? "rate" : "" }, place);
    const form = field ? `<form class="field" data-form>${field.before ? `<span>${field.before}</span>` : ""}<input name="value" inputmode="${field.mode}" autocomplete="off" aria-label="${field.label}" placeholder="${esc(field.hint)}" enterkeyhint="done"><button type="submit">Save</button>${field.note ? `<input class="note" name="note" autocomplete="off" maxlength="60" aria-label="${field.note}" placeholder="${field.note}">` : ""}</form><p class="wrong" role="alert"></p>` : fields?.length ? `<form class="sheet" data-form>${fields.map(formLine).join("")}<p class="wrong" role="alert"></p><button type="submit">${save}</button></form>` : "";
    return `<div class="ask" role="dialog" aria-label="${esc(title)}"><h2>${esc(title)}</h2>${say ? [say].flat().map(line => `<p class="say">${esc(line)}</p>`).join("") : ""}${form}${picks.length ? kit.choices(picks.map(pick)) : ""}<div class="answers"><button type="button" class="quiet" data-close>${done}</button>${clear ? `<button type="button" class="quiet" data-clear>${esc(clear)}</button>` : ""}</div></div>`;
  }

  // ---- The Planner. One day is drawn by js/isles/view-day.js ----

  const dueRow = (kit, thing) => `<li><button type="button" class="row due ${Isles.isFull(thing) ? "lit" : ""} ${thing.exam ? "exam" : ""}" data-land="academics" ${thingAttrs(thing)}>${kit.small("academics", level(thing), thing.icon)}<span class="what"><b>${esc(thing.name)}</b><small>${[ACADEMICS.courses.find(c => c.id === thing.deadline.course)?.name ?? ACADEMICS.others[thing.deadline.course], thing.note].filter(Boolean).map(esc).join(", ")}</small>${thing.deadline.note ? `<small>${esc(thing.deadline.note)}</small>` : ""}</span></button></li>`;
  const dueDays = (kit, model, groups) => groups.map(({ date, things }) => {
    const days = daysBetween(model.today, date), name = days === 0 ? "Today" : days === 1 ? "Tomorrow" : days > 1 && days < 7 ? dayLabel(date, { weekday: "long" }) : dayLabel(date, { month: "long", day: "numeric" });
    return `<section><h2>${name}<span>${Math.abs(days) < 7 && days >= 0 ? dayLabel(date, { month: "short", day: "numeric" }) : dayLabel(date, { weekday: "long" })}</span></h2><ul>${things.map(t => dueRow(kit, t)).join("")}</ul></section>`;
  }).join("");
  function comingUp(kit, model) {
    const { open, next } = Isles.comingUp(model.events, model.today);
    const later = next.length ? dueDays(kit, model, next) : '<p class="empty">Nothing to hand in for the next three weeks.</p>';
    return `<div class="next">${later}${open.length ? `<h2 class="part">Still open from before</h2>${dueDays(kit, model, open.slice().reverse())}` : ""}</div>`;
  }
  function weekView(kit, model) {
    const days = weekDays(model.dayAt), ticked = tickedDeadlines(model.events), due = deadlinesBetween(days[0], shiftDate(days[0], 7)).filter(d => !ticked.has(deadlineId(d)));
    const bead = r => { const lit = r.thing && Isles.isFull(r.thing), land = r.thing?.branch ?? r.branch; return !r.thing ? "<i></i>" : `<span class="${lit ? "on lit" : ""} ${r.kind === "exam" ? "exam" : ""}" data-land="${land}">${r.kind === "exam" ? (kit.tile ? icon(r.thing.icon, 20) : kit.small(land, lit ? 1 : 0, r.thing.icon)) : kit.bead}</span>`; };
    const list = Isles.comingUp(model.events, days[0], 7).next.filter(g => g.things.some(t => due.includes(t.deadline)));
    return `<ol class="garland">${days.map(d => { const rows = Isles.dayRows(model.events, d, model.now), done = rows.filter(r => r.thing && Isles.isFull(r.thing)).length; return `<li><button type="button" data-day="${d}" ${d === model.today ? 'aria-current="date"' : ""} aria-label="${dayLabel(d, { weekday: "long", month: "long", day: "numeric" })}, ${done} done"><b>${dayLabel(d, { weekday: "narrow" })}</b><small>${Number(d.slice(8))}</small><span class="hangs">${rows.map(bead).join("")}</span></button></li>`; }).join("")}</ol>${due.length ? `<h2 class="part">To hand in that week</h2>${dueDays(kit, model, list)}` : ""}`;
  }
  // The way to what only planner.html has: a page per course, the month and editing deadlines.
  function courses() {
    const link = (to, name, line) => `<li><a href="planner.html#${to}"><b>${name}</b><small>${line}</small></a></li>`;
    return `<ul class="links">${WINTER.courses.map(c => link(`${c.id}.plan`, esc(c.name), esc(c.full))).join("")}</ul><h2 class="part">The whole term</h2><ul class="links">${link("month", "Month", "Every day at a glance")}${link("deadlines", "Deadlines", "Add one, or change a date")}</ul>`;
  }
  function planner(kit, model) {
    const rows = model.plan ? [...model.plan.prayers, ...model.plan.rows, ...model.plan.due].filter(r => r.thing) : [], done = rows.filter(r => Isles.isFull(r.thing)).length, week = weekDays(model.dayAt), long = { month: "long", day: "numeric" };
    const [title, line] = model.view === "day" ? [model.dayAt === model.today ? "Today" : dayLabel(model.dayAt, { weekday: "long" }), `${dayLabel(model.dayAt, model.dayAt === model.today ? { weekday: "long", ...long } : long)}, ${done} of ${rows.length} done`]
      : model.view === "week" ? [week.includes(model.today) ? "This week" : "Week", `${dayLabel(week[0], long)} to ${dayLabel(week[6], long)}`] : model.view === "courses" ? ["Courses", WINTER.name] : ["Coming up", "The next three weeks"];
    const by = model.view === "week" ? 7 : 1, step = (n, name) => `<button type="button" data-move="${n}" aria-label="${name}">${icon("back", 24)}</button>`;
    const steps = ["next", "courses"].includes(model.view) ? "" : `<div class="step">${step(-by, by > 1 ? "Week before" : "Day before")}${step(by, by > 1 ? "Week after" : "Day after")}</div>`;
    const views = [["day", "Day"], ["week", "Week"], ["next", "Coming up"], ["courses", "Courses"]].map(([v, name]) => `<button type="button" data-view="${v}" aria-pressed="${v === model.view}">${name}</button>`).join("");
    const body = model.view === "day" ? DayView.day(kit, model, { dueRow, comingUp }) : model.view === "week" ? weekView(kit, model) : model.view === "courses" ? courses() : comingUp(kit, model);
    return `<div class="page planner at-${model.view}"><header><h1>${title}</h1><p>${line}</p>${steps}<div class="views" role="group" aria-label="View">${views}</div></header><div class="body">${body}</div></div>`;
  }

  // ---- More: every branch at a glance, then the other pages (Tiles; in Lanterns it is the sky) ----

  const FLOWER = { deen: [0, 0.866], health: [0, 1.732], academics: [0.75, 1.299], money: [0.75, 0.433], people: [0, 0], chores: [-0.75, 0.433], personal: [-0.75, 1.299] };
  const LINKS = [["#review", "Weekly review", "How last week went, and a note to yourself"], ["#study", "Study guides", "By exam and course"], ["#rewards", "Rewards", "What your levels have earned"], ["#settings", "Settings", "Look, sync and backup"]];
  function more(kit, model) {
    const one = ({ id, name }) => place => { const { level, into, cost } = model.levels[id], share = into / cost; return kit.object({ tag: "a", attrs: `href="#${id}" aria-label="${name}, level ${level}, ${Math.round(share * 100)}% of the way to level ${level + 1}"`, branch: id, level: Math.min(0.97, share), icon: BRANCH_ICON[id], name, note: `Level ${level}`, css: "share" }, place); };
    const order = Object.keys(FLOWER).map(id => BRANCHES.find(b => b.id === id)), all = order.map(one);
    const branches = kit.honeycomb(all, Object.values(FLOWER), "flower", 2.72);
    return `<div class="page overall"><header><h1>Level ${model.levels.overall.level}</h1><p>The fuller a tile, the closer its next level</p></header><div class="branches">${branches}</div><ul class="links">${LINKS.map(([href, name, line]) => `<li><a href="${href}"><b>${name}</b><small>${line}</small></a></li>`).join("")}</ul></div>`;
  }

  // ---- A whole screen ----

  const TABS = [["home", "Home"], ["deen", "Deen"], ["planner", "Planner"], ["health", "Health"], ["more", "More"]];
  function tabs(model) {
    const here = model.branch ? (["deen", "health"].includes(model.branch) ? model.branch : "more") : PageViews[model.tab] ? "more" : model.tab;
    return `<nav class="pages" aria-label="Pages">${TABS.map(([id, name]) => `<a href="#${id}" ${id === here ? 'aria-current="page"' : ""}>${name}</a>`).join("")}</nav>`;
  }
  function whenPrayer(model) {
    const { times, part, before } = Isles.dayNow(model.today, model.now), at = times[model.part];
    if (model.part !== part) return `${model.part < part ? "was at" : "at"} ${clock12(at)}`;
    return before ? `at ${clock12(at)}` : part < 4 ? `until ${FARDS[part + 1].name} at ${clock(times[part + 1])}` : `since ${clock12(at)}`;
  }
  function header(kit, model) {
    const { branch, levels } = model, own = levels[branch];
    const past = !branch && model.date !== model.today, go = branch ? "" : TodayViews.step(model);
    const [title, line] = past ? ["Yesterday", dayLabel(model.date, { weekday: "long", month: "long", day: "numeric" })] : !branch ? [FARDS[model.part].name, whenPrayer(model)] : [nameOf(branch), model.week ? `${weekCount(model)} done so far this week` : `Level ${own.level}, ${Math.ceil(own.cost - own.into)} XP to level ${own.level + 1}`];
    const all = levels.overall.level, side = branch ? `<button type="button" class="swap" data-week>${model.week ? "Today" : "This week"}</button>` : `<a class="level" href="#more" aria-label="Level ${all}, all branches">${kit.tile ? `${IslesDraw.HEX}<b>${all}</b>` : `Level ${all}`}</a>`;
    return `<header class="high">${branch ? `<a class="back" href="#home" aria-label="All islands">${icon("back", 28)}</a>` : past ? "" : go}<div class="now"><h1>${title}</h1><p>${line}</p></div>${past ? go : ""}${side}</header>`;
  }
  // Home: a window onto the islands (.islands: where a finger moves them) with this part of the day, then all of the day under it. A question takes the lanterns' place, or, from
  // further down (deep), comes up over the page.
  function home(kit, model, help) {
    const asking = model.asking && !model.asking.deep;
    return `<div class="front"><div class="window"><div class="islands"></div><div class="lid">${header(kit, model)}</div><div class="low">${asking ? ask(kit, model) : `${partOfDay(kit, model)}<div class="onward"><button type="button" class="quiet" data-all>All of ${model.date === model.today ? "today" : "yesterday"}${icon("back", 20)}</button></div>`}</div></div>${asking ? "" : TodayViews.whole(kit, model, help)}</div>${model.asking?.deep ? `<div class="low over">${ask(kit, model)}</div>` : ""}${tabs(model)}`;
  }
  function screen(model) {
    const help = { draw, attrs: thingAttrs, week: weekTable, sleepCord, dueRow, dueDays, FLOWER, LINKS }, kit = IslesDraw.kit(model.look), own = page => (k, m) => page(k, m, help); // a page of the Lanterns look's own
    const page = model.branch ? !kit.tile && own(PlaceViews.place) : PageViews[model.tab] ? own(PageViews[model.tab]) : model.tab === "planner" ? planner : model.tab === "more" ? (kit.tile ? more : own(PlaceViews.sky)) : null;
    if (page) return page(kit, model) + (model.asking ? `<div class="low over">${ask(kit, model)}</div>` : "") + tabs(model);
    if (!model.branch) return home(kit, model, help);
    return `${header(kit, model)}<div class="low">${model.asking ? ask(kit, model) : model.week ? weekTable(kit, model) : island(kit, model)}</div>${tabs(model)}`;
  }

  return { screen, sleepCord };
})();
