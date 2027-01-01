// What stands below the picture on a branch's own page (Lanterns): today's strings, then everything the branch keeps, in its own form: nights as
// strands of light, a month as coins, exams as books, full weeks as lit houses, twelve weeks as a curtain of lanterns. Each is a function of
// the model and keeps nothing; the facts come from js/isles/details.js. Buttons say what they do: data-log, data-ask (a question in
// js/isles/sheets.js), data-date and data-month (another day or month), data-gap, data-rest, data-play...
// help: the pieces of views.js these share, { draw, attrs, week, sleepCord, dueRow }.
const DetailViews = (() => {
  const { icon, esc } = IslesDraw, f1 = v => v.toFixed(1);
  const long = { month: "long", day: "numeric" }, plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
  const whole = cents => (cents % 100 ? dollars(cents) : `$${cents / 100}`);
  const section = (title, body, css = "") => `<section class="sec ${css}"><h2>${title}</h2>${body}</section>`;
  const say = words => (words ? `<p class="say">${words}</p>` : "");
  const askFor = (what, words) => `<button type="button" class="quiet" data-ask="${esc(what)}">${words}</button>`;
  const quiets = (...all) => `<div class="quiets">${all.join("")}</div>`;
  const arrows = (key, back, on, [was, next]) => `<span class="step here"><button type="button" data-${key}="${back ?? ""}" aria-label="${was}" ${back === null ? "disabled" : ""}>${icon("back", 24)}</button><button type="button" data-${key}="${on ?? ""}" aria-label="${next}" ${on === null ? "disabled" : ""}>${icon("back", 24)}</button></span>`;
  // One line of a list. With an `ask` it opens that question.
  const line = ({ ask, name, note = "", end = "", css = "" }) => { const inside = `<span class="what"><b>${esc(name)}</b>${note ? `<small>${note}</small>` : ""}</span>${end ? `<span class="end">${end}</span>` : ""}`; return `<li>${ask ? `<button type="button" class="line ${css}" data-ask="${esc(ask)}" aria-haspopup="dialog">${inside}</button>` : `<div class="line ${css}">${inside}</div>`}</li>`; };
  const list = lines => `<ul class="rows">${lines.map(line).join("")}</ul>`;
  const xpWords = ({ branch, events, today }) => { const { now, goal } = Details.xp(branch, events, today); return `${now} of ${goal} XP`; };

  // ---- Today, or a day before it ----

  const LATE = { deen: "Prayers you add here count, and are kept as logged late.", health: "Meals, a workout, water and creatine can still go in for yesterday.", personal: "Write down that you journalled yesterday.", money: "" };
  function today(kit, model, help) {
    const { branch, events, place: { day } } = model, strings = Details.today(branch, events, day, model.now, model.today).filter(s => s.length);
    if (!strings.length) return "";
    const back = daysBetween(day, model.today), most = Details.daysBack(branch), title = back === 0 ? "Today" : back === 1 ? "Yesterday" : dayLabel(day, { weekday: "long" });
    const steps = most ? arrows("date", back < most ? shiftDate(day, -1) : null, back ? shiftDate(day, 1) : null, ["Day before", "Day after"]) : "";
    const extra = branch === "money" ? spends(model, day) : branch === "academics" && !back ? say(studied(events, model.today)) : "";
    return section(`${title}<span>${back ? dayLabel(day, long) : xpWords(model)}</span>${steps}`, `${back && LATE[branch] ? say(LATE[branch]) : ""}<div class="strings">${strings.map(s => kit.string(s.map(t => help.draw(kit, t)))).join("")}</div>${extra}`, "today");
  }
  const hours = blocks => { const h = blocks * ACADEMICS.blockMinutes / 60; return h === 0.5 ? "half an hour" : `${h} hour${h === 1 ? "" : "s"}`; };
  function studied(events, date) {
    const { count } = academicsParts(events, date).study, goal = ACADEMICS.blocksPerDay;
    return count >= goal ? `${hours(count)} today. That’s your day’s study${count > goal ? ", and more" : ""}.` : `${count ? `${hours(count).replace("half", "Half")} so far. ` : ""}${hours(goal)} make a day’s study.`;
  }
  function spends(model, day) {
    const all = Details.spendsOn(model.events, day);
    return all.length ? list(all.map(e => ({ ask: `edit-spend:${e.id}`, name: MONEY.categories.find(c => c.id === e.category)?.name ?? e.category, note: esc(e.note ?? ""), end: dollars(e.cents) }))) : model.events.some(isNoSpendOn(day)) ? say("Nothing spent. That earns a little extra.") : "";
  }

  // ---- Deen ----

  const MARKS = { none: "not logged", prayed: "prayed", onTime: "on time", masjid: "at the masjid" };
  const head = (days, model) => `<thead><tr><td></td>${days.map(d => { const name = dayLabel(d, { weekday: "long" }); return `<th scope="col" ${d === model.today ? 'aria-current="date"' : ""}>${name[0]}<span class="sr">${name.slice(1)}</span></th>`; }).join("")}</tr></thead>`;
  const others = (kit, model, days) => Isles.thingsOn("deen", model.events, model.today, model.now).filter(t => !t.prayer).map(t => `<tr><th scope="row">${esc(t.name)}</th>${days.map(d => { const did = t.on(model.events, d); return `<td class="${did ? "on" : ""}">${kit.bead}<span class="sr">${did ? "done" : "not done"}</span></td>`; }).join("")}</tr>`).join("");
  function prayers(kit, model) {
    const { days, rows, of, prayed, onTime, masjid } = Details.prayers(model.events, model.today);
    const key = (way, words) => `<li><span class="${way === "none" ? "" : `on ${way}`}">${kit.bead}</span>${words}</li>`;
    return section(`Last seven days<span>${prayed} of ${of}</span>`, `<table class="weeks" data-land="deen"><caption class="sr">Prayers and the rest, the last seven days</caption>${head(days, model)}<tbody>${rows.map(r => `<tr><th scope="row">${r.name}</th>${r.marks.map(m => `<td class="${m === "none" ? "" : `on ${m}`}">${kit.bead}<span class="sr">${MARKS[m]}</span></td>`).join("")}</tr>`).join("")}${others(kit, model, days)}</tbody></table>
      <ul class="key">${key("prayed", "prayed")}${key("onTime", `on time, ${onTime}`)}${key("masjid", `masjid, ${masjid}`)}</ul>`);
  }
  const ramadan = ({ events, today }) => (ramadanButtonOpen(today) ? quiets(`<button type="button" class="quiet" data-ramadan aria-pressed="${ramadanDone(events)}">${ramadanDone(events) ? "Ramadan completed" : "I completed Ramadan"}</button>`) : "");

  // ---- Health ----

  function lastNight(kit, model, help) {
    const night = Details.lastNight(model.events, model.today), cord = help.sleepCord(kit, model.night);
    if (!night) return section("Last night", cord, "strings");
    const step = (by, name, on) => `<button type="button" data-gap="${by}" aria-label="${name}" ${on ? "" : "disabled"}>${icon(by > 0 ? "plus" : "minus", 22)}</button>`;
    return section(`Last night<span>${durationLabel(night.asleep)} asleep</span>`, `${cord}<div class="count"><span>Awake for Fajr</span>${step(-SLEEP.fajrStep, "Less", night.gap > 0)}<b>${night.gap} min</b>${step(SLEEP.fajrStep, "More", true)}</div><ul class="goals">${night.goals.map(g => `<li class="${g.met ? "on" : ""}">${kit.bead}<span>${g.name}</span><span class="sr">${g.met ? "yes" : "not this time"}</span></li>`).join("")}</ul>${quiets('<button type="button" class="quiet" data-unsleep>Clear last night</button>')}`, "strings");
  }
  // Seven nights, bed at the top and up at the bottom, so they read down like the Planner.
  function nights({ events, today }) {
    const { list, usual, fajr, from, to, any } = Details.nights(events, today);
    if (!any) return "";
    const TOP = 10, TALL = 176, LEFT = 58, y = m => TOP + (m - from) / (to - from) * TALL, x = i => LEFT + 22 + i * 41, hour = m => clock12((m + MINUTES_PER_DAY) % MINUTES_PER_DAY).replace(":00", "");
    const ticks = []; for (let m = Math.ceil(from / 120) * 120; m <= to; m += 120) if (Math.abs(m - fajr) > 50) ticks.push(`<path class="hour" d="M${LEFT} ${f1(y(m))}H350"/><text x="${LEFT - 8}" y="${f1(y(m) + 4.5)}" text-anchor="end">${hour(m)}</text>`);
    const strand = (n, i) => `<g><title>${dayLabel(n.date)}: ${n.hours === null ? "not logged" : `${durationLabel(Math.round(n.hours * 60))}, ${hour(n.bed)} to ${hour(n.up)}`}</title><path class="cord" d="M${x(i)} ${TOP - 6}V${TOP + TALL}"/>${n.pieces.map(([a, b]) => `<path class="glow" d="M${x(i)} ${f1(y(a) + 5)}V${f1(y(b) - 5)}"/><path class="slept" d="M${x(i)} ${f1(y(a) + 5)}V${f1(Math.max(y(a) + 5.1, y(b) - 5))}"/>`).join("")}
      <text class="${n.enough ? "enough" : ""}" x="${x(i)}" y="${TOP + TALL + 21}" text-anchor="middle">${n.hours === null ? "" : f1(n.hours).replace(".0", "")}</text><text class="${n.date === today ? "enough" : ""}" x="${x(i)}" y="${TOP + TALL + 41}" text-anchor="middle">${dayLabel(n.date, { weekday: "narrow" })}</text></g>`;
    const slept = list.filter(n => n.hours !== null), label = `${plural(slept.length, "night")} of the last seven. ${slept.map(n => `${dayLabel(n.date, { weekday: "long" })} ${f1(n.hours)} hours`).join(", ")}.`;
    return section("Seven nights<span>hours asleep</span>", `<svg class="nights" viewBox="0 0 350 ${TOP + TALL + 48}" role="img" aria-label="${label}">${usual === null ? "" : `<rect class="usual" x="${LEFT}" y="${f1(y(usual - 30))}" width="${350 - LEFT}" height="${f1(y(60) - y(0))}" rx="4"/>`}${ticks.join("")}<path class="fajr" d="M${LEFT} ${f1(y(fajr))}H350"/><text class="enough" x="${LEFT - 8}" y="${f1(y(fajr) + 4.5)}" text-anchor="end">Fajr</text>${list.map(strand).join("")}</svg>${say(`${usual === null ? "" : "The soft band is your usual bedtime. "}Gold numbers are nights of ${SLEEP.hours} hours or more.`)}`);
  }

  // ---- Academics ----

  function due(kit, model, help) {
    const { days, next, more } = Details.due(model.events, model.today), name = date => { const n = daysBetween(model.today, date); return n === 0 ? "Today" : n === 1 ? "Tomorrow" : dayLabel(date, { weekday: "long" }); };
    const week = days.map(({ date, things }) => `<h3>${name(date)}<span>${dayLabel(date, { month: "short", day: "numeric" })}</span></h3><ul>${things.map(t => help.dueRow(kit, t)).join("")}</ul>`).join("");
    return section("Due this week", `${week || say("Nothing to hand in this week.")}${say(next.length ? `Next week: ${esc(next.join(", "))}${more ? ` and ${more} more` : ""}.` : "")}${quiets('<a class="quiet" href="planner.html">Open the Planner</a>')}`, "due-week");
  }
  const spines = ({ studied, need }) => `<svg class="spines" viewBox="0 0 ${need * 9} 26" style="width: ${need * 9}px" aria-hidden="true">${Array.from({ length: need }, (_, i) => { const tall = 20 + i * 7 % 5; return `<rect class="${i < studied ? "read" : ""}" x="${i * 9 + 0.75}" y="${25 - tall}" width="6.5" height="${tall}" rx="1"/>`; }).join("")}</svg>`;
  function exams(kit, model, help) {
    const { ahead, behind } = Details.exams(model.events, model.today);
    const row = e => {
      const words = Isles.isFull(e) ? (e.beaten ? `Done, with all the study in. ${ACADEMICS.boss.bonusXp} XP more` : `Done, with ${hours(e.studied)} of study`) : e.studied >= e.need ? `Ready. Tick it after the exam for ${ACADEMICS.boss.bonusXp} XP more` : `${e.studied * ACADEMICS.blockMinutes / 60} of ${hours(e.need)}${e.opens ? `, from ${dayLabel(e.opens, { month: "short", day: "numeric" })}` : " studied"}`;
      const inside = `<span class="what"><b>${esc(e.name)}</b><small>${dayLabel(e.date, { weekday: "short", month: "short", day: "numeric" })}, ${countdownLabel(model.today, e.date)}</small><small>${words}</small></span>${spines(e)}`;
      return `<li>${e.closed ? `<div class="line exam-row">${inside}</div>` : `<button type="button" class="line exam-row" ${help.attrs(e)}>${inside}</button>`}</li>`;
    };
    return section("Exams", `${ahead.length ? `<ul class="rows">${ahead.map(row).join("")}</ul>` : say("No exams left this term.")}${behind.length ? `<details data-fold="exams" ${model.folds.has("exams") ? "open" : ""}><summary class="quiet">${plural(behind.length, "exam")} behind you</summary><ul class="rows">${behind.map(row).join("")}</ul></details>` : ""}`);
  }
  function island(model) {
    const { term } = model.place, added = Boolean(model.just?.startsWith("pile-") || model.just?.startsWith("study-")), drawn = StudyScene.island(term, added), terms = term.before || term.after ? arrows("term", term.before, term.after, ["Term before", "Term after"]) : "";
    if (!term.tiles.length) return section(`Your ${term.name} island${terms}`, drawn.words);
    const days = daysBetween(term.from, term.end), at = daysBetween(term.from, term.until);
    return section(`Your ${term.name} island${terms}`, `${drawn.words}${drawn.picture}<div class="grow"><button type="button" class="quiet" data-play>${model.playing ? "Stop" : "Watch it grow"}</button><input type="range" name="until" min="0" max="${days}" value="${at}" aria-label="How far through the term" aria-valuetext="${dayLabel(term.until, long)}"><output>${dayLabel(term.until, { month: "short", day: "numeric" })}</output></div>${drawn.lands}${quiets(`<button type="button" class="quiet" data-recent aria-pressed="${Boolean(term.old)}">${term.old ? "Show the whole island" : "Show only the last seven days"}</button>`)}`, "isle");
  }

  // ---- Money ----

  function week(model) {
    const w = Details.week(model.events, model.today), lines = Details.byCategory(model.events.filter(e => isSpend(e) && e.date >= weekStart(model.today) && e.date <= model.today));
    if (!w.budget && !lines.length) return section("This week", `${say("Set what a week should cost and you’ll see what’s left as you go.")}${quiets(askFor("budget", "Set a weekly budget"))}`);
    const total = w.budget ? `<li><span>Left of ${whole(w.budget)}</span><span>${(w.left / 100).toFixed(2)}</span></li>` : `<li><span>Spent</span><span>${(w.spent / 100).toFixed(2)}</span></li>`;
    const pace = !w.budget ? "" : `${Math.abs(w.under) < 50 ? "Right on an even pace." : `${dollars(Math.abs(w.under))} ${w.under > 0 ? "under" : "over"} an even pace for day ${w.day} of 7.`} ${w.worth ? `What’s left is worth ${w.worth} XP on Saturday${w.toLog ? `, once ${plural(w.toLog, "more day")} ${w.toLog === 1 ? "is" : "are"} written down` : ""}.` : ""}`;
    return section("This week’s receipt", `<div class="curl"><ul class="receipt">${lines.map(l => `<li><span>${l.name}</span><span>${(l.cents / 100).toFixed(2)}</span></li>`).join("")}${total}</ul></div>${say(pace)}${quiets(askFor("budget", w.budget ? "Change the budget" : "Set a weekly budget"))}`);
  }
  function savings({ events, today }) {
    const put = Details.deposits(events, today);
    return section("Saved this week", put.length ? list(put.map(d => ({ ask: `one-deposit:${d.id}`, name: dayLabel(d.date, { weekday: "long" }), end: dollars(d.cents) }))) : say(`The first time you save each week is worth ${MONEY.depositXp} XP.`));
  }
  function month(model) {
    const m = Details.month(model.events, model.today, model.month), most = m.categories[0]?.cents, title = dayLabel(m.start, { month: "long", ...(m.start.slice(0, 4) === model.today.slice(0, 4) ? {} : { year: "numeric" }) });
    const coin = d => {
      const n = Number(d.date.slice(8)), kind = d.ahead ? "ahead" : !d.logged ? "" : d.cents ? "spent" : "none", what = !d.logged ? "nothing written down" : d.cents ? `${dollars(d.cents)} spent` : "nothing spent";
      const inside = `<small>${n}</small><i>${d.logged ? `$${Math.round(d.cents / 100)}` : ""}</i>`, now = d.date === model.today ? 'aria-current="date"' : "";
      return d.open ? `<button type="button" class="${kind}" data-date="${d.date}" ${now} aria-label="${dayLabel(d.date, long)}, ${what}">${inside}</button>` : `<div class="${kind}">${inside}${d.ahead ? "" : `<span class="sr">${what}</span>`}</div>`;
    };
    return section(`${title}<span>${dollars(m.spent)}</span>${arrows("month", m.before, m.after, ["Month before", "Month after"])}`, `<div class="coins"><b aria-hidden="true">S</b><b aria-hidden="true">M</b><b aria-hidden="true">T</b><b aria-hidden="true">W</b><b aria-hidden="true">T</b><b aria-hidden="true">F</b><b aria-hidden="true">S</b>${"<span></span>".repeat(m.blanks)}${m.days.map(coin).join("")}</div>
      ${say(`${m.logged} of ${plural(m.of, "day")} written down${m.none ? `, ${m.none} with nothing spent` : ""}. Tap one of the last seven days to change it.`)}${m.categories.length ? `<ul class="bars">${m.categories.map(c => `<li><span>${c.name}</span><i style="--w: ${(c.cents / most * 100).toFixed(1)}%"></i><span>${dollars(c.cents)}</span></li>`).join("")}</ul>` : ""}`);
  }

  // ---- People ----

  function everyone(model, help) {
    const groups = Details.everyone(model.events, model.today), { made, of } = Details.callsHome(model.events, model.today);
    if (!groups.length) return section("Everyone", `${say("Add the people you want to keep up with, and each gets a window.")}${quiets(askFor("people", "Add people"))}`);
    const row = t => `<li class="pair"><button type="button" class="line ${t.due ? "due-now" : ""}" ${help.attrs({ ...t, done: 0, note: t.last })}><span class="what"><b>${esc(t.name)}</b><small>${t.last}${t.due ? ", time to say hello" : ""}</small></span></button><button type="button" class="quiet" data-ask="${esc(`edit-person:${t.person.id}`)}" aria-label="Change ${esc(t.name)}">${t.rhythm ?? "Any time"}</button></li>`;
    return section(`Everyone<span>${xpWords(model)}</span>`, `${say(made >= of ? `${plural(made, "call")} home this week.` : `${made} of ${of} calls home this week.`)}${groups.map(g => `<h3>${g.name}</h3><ul class="rows">${g.people.map(row).join("")}</ul>`).join("")}${quiets(askFor("people", "Add people"))}`);
  }
  function dates({ events, today }) {
    const all = Details.dates(events, today);
    return section("Dates to remember", `${all.length ? list(all.map(d => ({ ask: `date:${d.label}`, name: d.label, note: `${dayLabel(d.on, long)}, ${d.when}`, end: d.wished ? icon("check", 22) : d.near ? "Wish them" : "", css: d.near && !d.wished ? "due-now" : "" }))) : say("Birthdays and anniversaries, soonest first, so none slips past.")}${quiets(askFor("new-date", "Add a date"))}`);
  }

  // ---- Chores ----

  function fullWeeks({ events, today }) {
    const { weeks, paused, list } = Details.fullWeeks(events, today), words = { full: "every room done", open: "this week, not over yet", part: "not every room" };
    const home = ({ week, state }, i) => { const x = i * 43 + 6; return `<g class="${state}"><title>Week of ${dayLabel(week, long)}: ${words[state]}</title><path class="wall" d="M${x + 4} 27v27h28V27L${x + 18} 14z"/><path class="roof" d="M${x} 28L${x + 18} 11l18 17"/><path class="pane" d="M${x + 9} 31h7v8h-7zM${x + 20} 31h7v8h-7zM${x + 15} 44h7v10h-7z"/></g>`; };
    const first = dayLabel(list[0].week, { month: "short", day: "numeric" }), full = list.filter(w => w.state === "full").length;
    return section(`Full weeks${weeks ? `<span>${weeks} in a row</span>` : ""}`, `<svg class="homes" viewBox="0 0 350 78" role="img" aria-label="${full} of the last eight weeks had every room done"><path class="ground" d="M0 54.5H350"/>${list.map(home).join("")}<text x="6" y="73">${first}</text><text x="344" y="73" text-anchor="end">this week</text></svg>${say(`A house is lit for a week when every room was done, and that week is worth ${CHORES.weekBonus} XP more.${paused ? " Finish this week and your run carries on." : ""}`)}`);
  }
  function choreRows({ events }) {
    const { list: now, away } = Details.choreRows(events), row = c => ({ ask: `chore:${c.id}`, name: c.name, note: c.often, end: `${c.xp} XP` });
    return section("What’s on the list", `${list(now.map(row))}${quiets(askFor("new-chore", "Add a chore"))}${away.length ? `<h3>Put away</h3>${list(away.map(row))}` : ""}`);
  }

  // ---- Personal ----

  function books({ events, today }) {
    const { open, finished, today: read, goal } = Details.shelf(events, today);
    if (!open.length && !finished.length) return ""; // the picture already asks for the first one
    const rows = open.map(b => ({ ask: `book:${b.id}`, name: b.title, note: b.done ? `Finished today, ${b.pages} pages` : b.page ? `Page ${b.page} of ${b.pages}${b.today ? `, ${b.today} today` : ""}` : `Not started, ${b.pages} pages`, end: `<i class="far" style="--w: ${(b.page / b.pages * 100).toFixed(1)}%"></i>` }));
    // Finished books stand on a shelf, as thick as they are long.
    const spine = (b, i) => `<li style="--thick: ${Math.round(Math.min(74, 40 + b.pages / 18))}px; --tall: ${132 + i * 37 % 34}px" class="s${i % 4}"><span>${esc(b.title)}</span><span class="sr">, ${b.pages} pages</span></li>`;
    return section(`Books<span>${read} of ${goal} pages today</span>`, `${rows.length ? list(rows) : ""}${finished.length ? `<h3>Finished<span>${PERSONAL.reading.finishXp} XP each</span></h3><ul class="shelf">${finished.map(spine).join("")}</ul>` : ""}${quiets(askFor("new-book", "Add a book"))}`);
  }
  const session = ({ events, today }) => `<div class="sec quiets"><button type="button" class="quiet tickbox" data-session aria-pressed="${Details.session(events, today)}">${IslesDraw.kit("lantern").bead}Session this week</button></div>`;

  // ---- For every branch: what's under way in a row, and twelve weeks ----

  const DAY_WORD = n => plural(n, "day");
  function streaks({ branch, events }) {
    const all = Details.streaks(branch, events);
    if (!all.length) return "";
    const row = s => `<li class="pair"><div class="line"><span class="what"><b>${s.name}</b>${s.paused ? `<small>Resting. ${s.keep} today and it carries on.</small>` : ""}</span><span class="end">${DAY_WORD(s.days)}</span></div>${s.rest ? `<button type="button" class="quiet" data-rest="${s.id}">${s.rest === "used" ? "Take the rest day back" : "Use a rest day"}</button>` : ""}</li>`;
    return section("Days in a row", `<ul class="rows">${all.map(row).join("")}</ul>`);
  }
  // Twelve cords, a week each, with a lantern for every day: the more that day held, the brighter and bigger.
  const BEAD = [0, 4.4, 5.8, 7.2, 8.6];
  function curtain(model) {
    const { weeks, active, of, now, before, best } = Details.twelveWeeks(model.branch, model.events, model.today, model.days);
    const x = i => 17 + i * 28.7, sag = i => 5 + 4 * 13 * (i + 0.5) / 12 * (1 - (i + 0.5) / 12), y = (i, r) => sag(i) + 19 + r * 21, month = w => dayLabel(w[0].date, { month: "short" });
    const lamp = (d, i, r) => { const s = BEAD[d.shade], cy = y(i, r), cx = x(i), today = d.date === model.today ? `<circle class="now" cx="${f1(cx)}" cy="${f1(cy)}" r="11.5"/>` : ""; return `<g><title>${dayLabel(d.date)}${d.ahead ? "" : `, ${d.xp} XP`}</title>${d.shade ? `<path class="s${d.shade}" d="M${f1(cx - s * 0.5)} ${f1(cy - s)}h${f1(s)}q${f1(s * 0.62)} ${f1(s)} 0 ${f1(s * 2)}h${f1(-s)}q${f1(-s * 0.62)} ${f1(-s)} 0 ${f1(-s * 2)}z"/>` : `<circle class="${d.ahead ? "ahead" : "dim"}" cx="${f1(cx)}" cy="${f1(cy)}" r="2.6"/>`}${today}</g>`; };
    const cords = weeks.map((week, i) => `<path class="cord" d="M${f1(x(i))} ${f1(sag(i))}V${f1(y(i, 6) + 8)}"/>${week.map((d, r) => lamp(d, i, r)).join("")}${i === 0 && month(weeks[1]) !== month(week) ? "" : i === 0 || month(weeks[i - 1]) !== month(week) ? `<text x="${f1(x(i) - 5)}" y="184">${month(week)}</text>` : ""}`).join("");
    const facts = active ? `${active} of ${DAY_WORD(of)} had something in them. ${now} XP this week and ${before} last week.${best ? ` The brightest was ${dayLabel(best.date, { weekday: "long", ...long })}, with ${best.xp} XP.` : ""}` : "Each cord is a week and each lantern a day. The more a day holds, the brighter it is.";
    return section("Twelve weeks", `<svg class="curtain" viewBox="0 0 350 190" role="img" aria-label="Twelve weeks of days">${`<path class="rope" d="M-22 -1Q175 36 372 -1"/>`}${cords}</svg>${say(facts)}`);
  }

  // ---- All of it, in order ----

  const OWN = {
    deen: (kit, model) => ramadan(model) + prayers(kit, model),
    health: (kit, model, help) => (model.place.day === model.today ? lastNight(kit, model, help) : "") + nights(model),
    academics: (kit, model, help) => due(kit, model, help) + exams(kit, model, help),
    money: (kit, model) => week(model) + savings(model) + month(model),
    people: (kit, model, help) => everyone(model, help) + dates(model),
    chores: (kit, model) => fullWeeks(model) + choreRows(model),
    personal: (kit, model) => books(model) + session(model),
  };
  const TABLE = new Set(["health", "academics", "chores", "personal"]); // the others show their days in a form of their own
  const now = (kit, model, help) => today(kit, model, help) + OWN[model.branch](kit, model, help);
  function before(kit, model, help) {
    const table = TABLE.has(model.branch) ? section("This week", help.week(kit, model)) : "";
    return (model.branch === "academics" ? island(model) : "") + table + streaks(model) + curtain(model);
  }

  return { now, before, island, askFor, xpWords, spends };
})();
