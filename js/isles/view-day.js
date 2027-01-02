// One day of the Planner: the hours across the top with the prayers hung from them, and everything else as a pill as long as it lasts,
// stepping down like stairs with its name beside it. On a phone today shows only what is left of it, so the hours fill the width and nothing
// has to be swiped; a wide screen, and any other day, shows the whole day. The bar stands at now and can be pulled on, and one pill can be slid to another time (js/isles/pull.js). kit.tint(row): a class for the pill's colour, if the page has its own (js/planner/day-bar.js).
// While something slides, model.frame = { from, to } keeps the hours where they are. Pure: a function of the model. It needs model.plan (js/plan.js) and model.space: { room, em, measure(text, weight, size) }, what the screen has.
const DayView = (() => {
  const { icon, esc } = IslesDraw, ROW = 46, LAMP = 62, WIDE = 700, STEPS = 5, LONGEST = 190, SHOWN = 4; // px at the usual text size; SHOWN: loose things before "more"
  const clock = m => clock12(m).slice(0, -3), px = n => n.toFixed(1);
  const span = m => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}`), times = r => (r.open ? `at ${clock(r.at)}` : `${clock(r.at)} to ${clock(r.to)}`);
  const lit = r => Boolean(r.thing && Isles.isFull(r.thing)), canPull = ({ plan, now }) => plan.live && now < Plan.latest(now);
  const isWhole = model => !model.plan.live || model.space.room >= WIDE;
  const isAhead = ({ plan, now }) => plan.start !== null && plan.start > now; // once its time has come, the bar goes along with the clock
  const barAt = model => (isAhead(model) ? model.plan.start : model.now), barWords = model => (isAhead(model) ? `Start ${clock(model.plan.start)}` : `Now, ${clock(model.now)}`);

  // How it works, until it has been done once.
  const howTo = ({ plan, hint }) => [hint.bar && "Haven’t started yet? Pull the arrow to when you will.", hint.slide && plan.shown.some(r => r.slides) && "To move one thing, slide it sideways. To remove it, hold it and drop it in the trash."].filter(Boolean).join(" ");

  // Where everything goes: { W, x, from, to, per, tall, pills, aside, html }. aside: how far the bar's label steps off its arrow to stay on the screen.
  function band(kit, model) {
    const { plan, now, space: { room, em, measure } } = model, { live, prayers } = plan, whole = isWhole(model), row = ROW * em;
    const rows = whole ? plan.shown : plan.shown.filter(r => r.to > now), W = room - 40, first = Math.min(prayers[0].at, ...rows.map(r => r.at));
    const from = model.frame ? model.frame.from : whole ? Math.floor((first - 15) / 60) * 60 : Math.max(0, Math.floor((now - 40) / 60) * 60), to = model.frame ? model.frame.to : Math.min(DAY_LAST, Math.max(Plan.DAY_END, prayers.at(-1).at + 30, live ? Plan.endFor(Plan.latest(now)) - 20 : 0, ...rows.map(r => r.to))) + 20;
    const per = W / (to - from), x = m => (m - from) * per, used = [];
    let last = -1;
    const pills = rows.map(r => {
      const w = Math.max(24 * em, x(r.to) - x(Math.max(r.at, from))), start = Math.min(x(Math.max(r.at, from)), W + 4 - w), gap = 7 * em, most = Math.max(W + 4 - start - w, start + 8);
      const words = Math.min(most, Math.min(LONGEST * em, Math.max(measure(r.brief, 600, 16), measure(times(r), 400, 15)) + 1) + gap), right = [start, start + w + words], left = [start - words, start + w];
      const sides = [["r", right], ["l", left]].filter(([, [a, b]]) => a >= -8.5 && b <= W + 4.5), free = (n, [a, b]) => !(used[n] ?? []).some(([c, d]) => c < b + 6 && d > a - 6);
      // From the top again when there is room for it there, otherwise one step further down.
      const order = [...new Set([...(last > 0 && free(0, sides[0][1]) ? [0] : []), ...(last + 1 < STEPS ? [last + 1] : []), ...Array(rows.length + 1).keys()])];
      last = order.find(n => sides.some(([, taken]) => free(n, taken)));
      const [side, taken] = sides.find(([, t]) => free(last, t)), full = lit(r);
      (used[last] ??= []).push(taken);
      const does = !r.thing || r.thing.closed ? `data-about="${esc(r.id)}"` : `data-log="${esc(r.id)}" ${r.thing.sheet ? 'aria-haspopup="dialog"' : `aria-pressed="${full}"`}`;
      return `<button type="button" class="pill ${kit.tint?.(r) ?? ""} ${side} ${full ? "lit" : ""} ${r.thing ? "" : "set"} ${live && r.to <= now ? "past" : ""} ${r.kind === "exam" ? "exam" : ""} ${r.slides || r.bin ? "slides" : ""}" ${r.bin ? 'aria-keyshortcuts="Delete"' : ""} data-land="${r.branch ?? "academics"}" data-id="${esc(r.id)}" ${does} aria-label="${esc([r.name, times(r), r.note].filter(Boolean).join(", "))}" style="top: ${px(last * row)}px; left: ${px(taken[0])}px; width: ${px(w + words)}px; --w: ${px(w)}px; --words: ${px(words - gap)}px"><span class="length">${full ? icon("check", 18) : ""}</span><span class="what"><b>${esc(r.brief)}</b><small>${times(r)}</small></span></button>`;
    });
    // Prayers can stand so close, on a small phone or a long summer day, that their names would touch: the next one then hangs its name lower.
    const lamps = prayers.filter(p => p.at >= from), low = [], reach = [-99, -99, -99];
    lamps.forEach((p, i) => { const half = measure(p.name, 400, 14) / 2 + 3, at = x(p.at), n = Math.max(0, reach.findIndex(end => at - half > end)); low[i] = n; reach[n] = at + half; });
    const lamp = (p, i) => { const at = x(p.at), near = Math.min(52 * em, ...lamps.filter(o => o !== p).map(o => Math.abs(x(o.at) - at))); return `<button type="button" class="${lit(p) ? "lit" : ""}" data-land="deen" data-log="${p.thing.id}" ${p.thing.closed ? "disabled" : p.thing.sheet ? 'aria-haspopup="dialog"' : `aria-pressed="${lit(p)}"`} aria-label="${p.name}, ${clock(p.at)}${p.note ? `, ${p.note}` : ""}" style="left: ${px(at)}px; width: ${px(Math.max(24, near))}px; --low: ${low[i]}">${kit.small("deen", lit(p) ? 1 : 0, "prayer")}<span>${p.name}</span></button>`; };
    const tall = (used.length || (live ? 0.3 : 1)) * row, head = (LAMP + 16 * Math.max(0, ...low)) * em, hours = Array.from({ length: Math.floor(to / 60) - Math.ceil(from / 60) + 1 }, (_, i) => Math.ceil(from / 60) + i), every = per * 60 >= 38 * em ? 1 : per * 60 >= 20 * em ? 2 : 3;
    const bar = barAt(model), half = measure(barWords(model), 600, 15) / 2 + 12, aside = Math.max(0, half - x(bar) - 20) - Math.max(0, x(bar) + half - W - 20), inPull = canPull(model), started = isAhead(model);
    const line = live ? `<div class="then ${started ? "on" : ""}" style="left: ${px(x(now))}px"></div><div class="barline" style="left: ${px(x(bar))}px"></div>${inPull
      ? `<div class="grip" role="slider" tabindex="0" data-grip="bar" aria-label="When you will start" aria-valuemin="${now}" aria-valuemax="${Plan.latest(now)}" aria-valuenow="${bar}" aria-valuetext="${barWords(model)}" style="left: ${px(x(bar))}px; --aside: ${px(aside)}px"><i>${icon("back", 18)}</i><b class="${started ? "on" : ""}">${barWords(model)}</b></div>` : `<i class="nowdot" style="left: ${px(x(now))}px"></i>`}` : "";
    const html = `<div class="band" style="--head: ${px(head)}px; --tall: ${px(tall)}px"><div class="hours-line" aria-hidden="true">${hours.filter(h => h % every === 0).map(h => `<b style="left: ${px(x(h * 60))}px">${h % 12 || 12}</b>`).join("")}</div><div class="rail"></div><div class="grid" aria-hidden="true">${hours.map(h => `<i style="left: ${px(x(h * 60))}px"></i>`).join("")}</div>${line}<div class="lamps">${lamps.map(lamp).join("")}</div><div class="stairs">${pills.join("") || (live ? "" : '<p class="empty">Nothing planned.</p>')}</div></div>`;
    return { W, x, from, to, per, tall, pills: pills.join(""), aside, html };
  }

  // "PHYS 124 lecture in 20 min, CCIS 1-440"
  function nextUp({ plan, now }) {
    const next = plan.shown.find(r => r.at > now && !lit(r)), doing = plan.shown.find(r => r.at <= now && r.to > now && !lit(r) && !(plan.start !== null && !r.still && r.at < plan.start));
    const place = r => (r.note ? `, ${esc(r.note)}` : "");
    return next ? `<b>${esc(next.name)}</b> in ${span(next.at - now)}${place(next)}` : doing ? `<b>${esc(doing.name)}</b> until ${clock(doing.to)}${place(doing)}` : `<b>${plan.shown.length ? "That’s everything planned" : "Nothing planned today"}</b> ${plan.loose.length || !plan.shown.length ? "Add something, or leave it open" : "The rest is yours"}`;
  }

  const line = (kit, thing, left, note, right) => `<li data-land="${thing.branch}"><button type="button" class="it" ${left}>${kit.small(thing.branch, 0, thing.icon)}<span class="what"><b>${esc(thing.name)}</b>${note ? `<small>${esc(note)}</small>` : ""}</span></button>${right}</li>`;
  const side = (key, id, words, name) => `<button type="button" class="quiet" data-${key}="${esc(id)}" aria-label="${esc(`${words}: ${name}`)}">${words}</button>`;
  function looseList(kit, { plan, moreLoose }) {
    const list = moreLoose ? plan.loose : plan.loose.slice(0, SHOWN), rest = plan.loose.length - SHOWN;
    const one = t => line(kit, t, t.own ? `data-ask="own:${esc(t.own)}"` : `data-log="${esc(t.id)}"`, [t.waits ? "" : span(t.long), t.note].filter(Boolean).join(", "), t.waits ? "" : side("fit", t.id, "Fit it in", t.name));
    return `<section class="fit"><h2>Not placed yet</h2>${list.length ? `<ul>${list.map(one).join("")}</ul>${rest > 0 ? `<button type="button" class="quiet more" data-loose aria-expanded="${Boolean(moreLoose)}">${moreLoose ? "Fewer" : `${rest} more`}</button>` : ""}` : '<p class="empty">Everything has a place.</p>'}</section>`;
  }
  const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  function added(kit, { plan, events, dayAt }) {
    const at = id => plan.shown.find(r => (r.block?.id ?? r.id) === id);
    const own = Plan.ownOn(events, dayAt).map(o => ({ ...o, row: at(o.block.id) })).filter(o => o.row).map(({ event, branch, row }) => line(kit, { branch, name: event.name, icon: event.course ? Isles.courseIcon(event.course) : "journal" }, `data-ask="own:${esc(event.id)}"`, `${event.days?.length ? `${event.days.length === 7 ? "Every day" : event.days.map(d => DAY_NAMES[d]).join(", ")}, ` : ""}${times(row)}${row.note ? `, ${row.note}` : ""}`, side("ask", `own:${event.id}`, "Change", event.name)));
    const later = plan.live ? [] : events.filter(e => Plan.isOwn(e) && !e.at && e.on === dayAt).map(e => line(kit, { branch: "personal", name: e.name, icon: "journal" }, `data-ask="own:${esc(e.id)}"`, "any time", side("ask", `own:${e.id}`, "Change", e.name)));
    const put = plan.placed.map(r => line(kit, r.thing, `data-log="${esc(r.id)}"`, times(r), side("out", r.id, "Take it out", r.name))), all = [...put, ...own, ...later];
    return all.length ? `<section class="fit"><h2>You added</h2><ul>${all.join("")}</ul></section>` : "";
  }

  // help: the pieces of views.js it shares, { dueRow, comingUp }.
  function day(kit, model, help) {
    const { plan, now, earlier, hint } = model, { live, start } = plan, whole = isWhole(model), late = Plan.late(plan, now).length;
    const button = (start !== null || plan.moved) && !late ? '<button type="button" class="quiet" data-putback>Put it back</button>' : late ? '<button type="button" class="go" data-late>I overslept</button>' : "";
    const gone = whole ? [] : plan.shown.filter(r => r.to <= now), story = Plan.story(plan) || (canPull(model) ? howTo(model) : "");
    const before = r => { const does = r.thing ? `data-log="${esc(r.id)}" aria-pressed="${lit(r)}"` : `data-about="${esc(r.id)}"`; return `<li><button type="button" data-land="${r.branch ?? "academics"}" class="${lit(r) ? "lit" : ""} ${r.thing ? "" : "set"}" ${does}><i>${lit(r) ? icon("check", 16) : ""}</i><span>${esc(r.name)}</span><small>${clock(r.at)}</small></button></li>`; };
    const due = plan.due.length ? `<section class="fit"><h2>To hand in ${live ? "today" : "that day"}</h2><ul>${plan.due.map(r => help.dueRow(kit, r.thing)).join("")}</ul></section>` : "";
    // With nothing planned, adding something comes first, and so does the word that a class can come back every week.
    const form = `<form class="typed" data-plan><input name="line" aria-label="Add something" placeholder="Dentist Tue 4pm" autocomplete="off" enterkeyhint="done" maxlength="90"><button type="submit" class="go">Add</button></form>`, bare = !plan.shown.length, tip = '<p class="tip">For a class, type it with its days: MATH 125 lecture Mon Wed 10 to 10:50am until Apr 9</p>', file = '<button type="button" class="quiet from-file" data-csv>Add classes from a CSV file</button>', add = bare ? form + tip + file : form + file;
    const under = `<div class="below"><div>${bare ? add : ""}${due}${live ? looseList(kit, model) : ""}${added(kit, model)}${bare ? "" : add}</div>${model.aside ? `<aside><h2 class="part">Coming up</h2>${help.comingUp(kit, model)}</aside>` : ""}</div>`;
    return `<div class="day ${whole ? "whole-day" : ""}">${live ? `<div class="up-next"><p>${nextUp(model)}</p>${button}</div>` : ""}${band(kit, model).html}${canPull(model) ? `<p class="story" aria-live="polite">${esc(story)}</p>` : ""}${gone.length ? `<button type="button" class="quiet earlier" data-earlier aria-expanded="${Boolean(earlier)}">Earlier today: ${esc(gone.map(r => r.brief).join(", "))}</button>${earlier ? `<ul class="before">${gone.map(before).join("")}</ul>` : ""}` : ""}${under}<div class="bin" aria-hidden="true">${icon("trash", 24)}<span></span></div></div>`;
  }

  return { day, band, barAt, barWords, nextUp, isAhead, isWhole, howTo, clock };
})();
