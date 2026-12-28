// Home, below the islands: everything for today, branch by branch, to tick without leaving. The first screen is the islands and this part
// of the day (js/isles/views.js); scrolling brings this up over them. Lanterns hang on strings, tiles stand in two columns.
// Pure: a function of the model. help: the pieces of views.js it shares, { draw, attrs, sleepCord, dueRow }.
const TodayViews = (() => {
  const { icon, esc } = IslesDraw, SOON = 3; // days ahead that something to hand in is worth showing here
  const ORDER = ["deen", "health", "academics", "people", "money", "personal", "chores"], NAMES = new Map(BRANCHES.map(b => [b.id, b.name])); // what is daily first
  const inFours = list => (list.length > 5 ? Array.from({ length: Math.ceil(list.length / 4) }, (_, i) => list.slice(i * 4, i * 4 + 4)) : [list]);
  const has = lists => lists.filter(list => list.length);

  // The day's things in each branch, a list for each string. People and chores have no list of their own on their page: their picture is it.
  const lists = (branch, { events, today, now }) => has(["people", "chores"].includes(branch) ? inFours(Isles.thingsOn(branch, events, today, now)) : Details.today(branch, events, today, now, today));
  // Yesterday, for what was forgotten: what can still go in for it, with its own date.
  const lateLists = (branch, { events, today, date, now }) => has(["people", "chores"].includes(branch) ? [] : Details.today(branch, events, date, now, today));
  const listsOf = (branch, model) => (model.date === model.today ? lists : lateLists)(branch, model);
  const soon = ({ events, today }) => Isles.comingUp(events, today).next.filter(g => daysBetween(today, g.date) <= SOON).flatMap(g => g.things.map(t => ({ ...t, day: g.date })));
  const things = model => [...ORDER.flatMap(id => listsOf(id, model).flat()), ...(model.date === model.today ? soon(model) : [])];
  // The lanterns on the first screen: what suits that part of the day.
  function part(model) {
    const { part, events, date, today, now } = model, list = Isles.partOfDay(part, events, date, now);
    if (date === today) return list;
    const ids = new Set(things(model).map(t => t.id));
    return list.filter(t => ids.has(t.id));
  }
  // Yesterday is one step back from today, and that is as far as it goes.
  const step = ({ date, today }) => (date === today ? `<button type="button" class="day-step" data-yesterday="1" aria-label="Yesterday">${icon("back", 26)}</button>` : `<button type="button" class="day-step on" data-yesterday="" aria-label="Today">${icon("back", 26)}</button>`);

  const row = (kit, t, { attrs }) => `<li><button type="button" class="row two-up ${Isles.isFull(t) ? "lit" : t.done ? "part" : ""}" data-land="${t.branch}" ${attrs(t)}>${kit.small(t.branch, Math.min(1, t.done / t.of), t.icon)}<span class="what"><b>${esc(t.name)}</b>${t.note ? `<small>${esc(t.note)}</small>` : ""}</span></button></li>`;
  const hang = (kit, all, help) => (kit.tile ? `<ul class="duo">${all.flat().map(t => row(kit, t, help)).join("")}</ul>` : `<div class="strings">${all.map(list => kit.string(list.map(t => help.draw(kit, t)))).join("")}</div>`);
  const dayName = (date, today) => { const n = daysBetween(today, date); return n === 0 ? "today" : n === 1 ? "tomorrow" : `on ${dayLabel(date, { weekday: "long" })}`; };
  const EXTRA = { // what a branch has beside its lanterns
    health: (kit, model, help) => help.sleepCord(kit, model.night),
    academics: (kit, model, help) => { const due = soon(model); return due.length ? `<h3>To hand in</h3><ul class="due-soon">${due.map(t => help.dueRow(kit, { ...t, note: `${dayName(t.day, model.today)}, ${t.note}` })).join("")}</ul>` : ""; },
    money: (kit, model) => DetailViews.spends(model, model.today),
    people: (kit, model) => (peopleList(model.events).length ? "" : `<div class="quiets">${DetailViews.askFor("people", "Add people")}</div>`),
    personal: (kit, model) => (currentBook(model.events) ? "" : `<div class="quiets">${DetailViews.askFor("new-book", "Pick a book to read")}</div>`),
  };
  function whole(kit, model, help) {
    const late = model.date !== model.today, title = late ? "All of yesterday" : "All of today", go = step(model);
    const extra = id => (late ? (id === "money" ? DetailViews.spends(model, model.date) : "") : EXTRA[id]?.(kit, model, help) ?? ""), xp = id => (late ? "" : `<span>${DetailViews.xpWords({ ...model, branch: id })}${id === "chores" ? " this week" : ""}</span>`);
    const branch = id => { const all = listsOf(id, model); return late && !all.length ? "" : `<section class="sec" data-land="${id}"><h2><a href="#${id}">${NAMES.get(id)}${icon("back", 20)}</a>${xp(id)}</h2>${all.length ? hang(kit, all, help) : ""}${extra(id)}</section>`; };
    return `<div class="whole"><header class="bar">${late ? "" : go}<h2>${title}</h2>${late ? go : ""}<button type="button" data-islands aria-label="Back up to the islands">${icon("back", 26)}</button></header><div class="branch-list">${ORDER.map(branch).join("")}</div></div>`;
  }
  return { whole, things, part, step };
})();
