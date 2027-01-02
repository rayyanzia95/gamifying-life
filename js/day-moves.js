// What happens to a day when you pull the bar, slide one thing, drop it in the trash, fit something in or type it. Used by the Planner
// (js/planner/day-bar.js) and by the day in Lanterns and Tiles (js/isles/app.js), so both do the same. The rules are in js/plan.js, the fingers in
// js/isles/pull.js, the drawing in js/isles/view-day.js. No DOM here: the page that uses it hands over a host (tests/day-moves.test.js).
const DayMoves = (() => {
  // On this device: a hint that has done its work.
  const BAR_KEY = "gamifying-life-bar-pulled", SLIDE_KEY = "gamifying-life-pill-slid";
  const known = key => { try { return Boolean(localStorage.getItem(key)); } catch { return false; } };
  const learned = key => { try { localStorage.setItem(key, "1"); } catch { /* private browsing: the hint stays */ } };
  const hints = () => ({ bar: !known(BAR_KEY), slide: !known(SLIDE_KEY) });

  // host: { state: { pull, hold }, model (read and written), kit(), show() draws what is held, isOpen(), top() brings the day into view, draw(), say(words), save(step, words) }.
  // model: { events, today, now, dayAt, plan, space, hint }. state.pull: where the bar is while it is held; state.hold: { id, at }, the one thing that slides.
  function on(host) {
    const { state } = host, band = () => DayView.band(host.kit(), host.model);

    // The bar is being pulled: work the day out again, and slide what is there.
    function pullTo(minutes) {
      const { model } = host, at = Math.min(Plan.latest(model.now), Math.round(minutes / 5) * 5), was = Plan.startOf(model.events, model.today), start = at >= model.now + 5 ? at : was !== null && was <= model.now ? was : null; // back at now: as it was before the pull
      if (start === model.plan.start) return;
      state.pull = start;
      host.model = { ...model, plan: Plan.day(model.events, model.today, model.now, start) };
      host.show();
    }
    function letGo() {
      const start = state.pull;
      state.pull = undefined;
      if (start === undefined || !host.isOpen()) return;
      learned(BAR_KEY);
      saveStart(start);
    }
    function saveStart(start) {
      const { today, now } = host.model;
      host.save(list => Plan.startAt(list, today, now, start), start === null ? "Back to how it was" : `Starting at ${DayView.clock(start)}`);
    }

    // One thing is lifted. { at, slides, bin }: where it is now, whether it can have another time, and what the trash does with it. null when it stays (then this says why).
    function pickUp(id) {
      const { model } = host, { plan, now, today, dayAt } = model, row = plan.shown.find(r => r.id === id), { from, to, per } = band();
      const bin = row?.bin && Plan.binWords[row.bin], framed = more => { host.model = { ...model, frame: { from, to }, ...more }; };
      if (!row?.slides && bin) { framed(); return { at: row.at, slides: false, bin }; }
      if (!row?.slides) {
        if (row && dayAt >= today) host.say(row.thing && Isles.isFull(row.thing) ? `${row.brief} is done.` : `${row.brief} stays at ${DayView.clock(row.at)}.`);
        return null;
      }
      const whole = plan.rows.find(r => r.id === id), long = whole.to - whole.at, others = plan.shown.filter(r => r.id !== id);
      const least = Math.max(plan.live ? Plan.roundUp(now) : 0, plan.start ?? 0, Math.ceil(from / 15) * 15), most = to - 20 - long;
      if (most < least) { if (!bin) host.say(`${row.brief} has nowhere later to go today.`); else framed(); return bin ? { at: row.at, slides: false, bin } : null; }
      // On a phone five minutes is too fine for a finger: it goes by the quarter, and to where another thing ends or begins.
      framed({ slip: { was: row.at, least, most, step: per * 5 >= 7 ? 5 : 15, marks: others.flatMap(r => [Plan.roundUp(r.to), Math.floor((r.at - long) / 5) * 5]).filter(m => m >= least && m <= most) } });
      return { at: row.at, slides: true, bin };
    }
    function slideTo(id, minutes) {
      const { model } = host, { least, most, step, marks, was } = model.slip, near = Math.min(most, Math.max(least, minutes)), grid = Math.min(most, Math.max(least, Math.round(near / step) * step));
      const at = marks.reduce((best, m) => (Math.abs(m - near) < Math.abs(best - near) ? m : best), grid);
      if (at === (state.hold?.at ?? was)) return at;
      state.hold = { id, at };
      host.model = { ...model, plan: Plan.day(model.events, model.dayAt, model.now, undefined, state.hold) };
      host.show();
      return at;
    }
    function putDown(id, stuck) {
      const { model } = host, { hold } = state, { today, now, dayAt, slip } = model, still = stuck && model.plan.shown.find(r => r.id === id);
      if (still) host.say(still.thing && Isles.isFull(still.thing) ? `${still.brief} is done.` : still.repeats ? `${still.brief} comes back every week. Its time is under ${host.changeWord ?? "Change"}.` : `${still.brief} has nowhere later to go today.`);
      state.hold = undefined;
      if (!hold || hold.at === slip.was || !host.isOpen()) return host.draw(); // nothing changed: it goes back to its place
      learned(SLIDE_KEY);
      const before = new Map(Plan.day(model.events, dayAt, now).shown.map(r => [r.id, r.at])), { shown } = model.plan, row = shown.find(r => r.id === hold.id);
      const over = shown.find(r => r !== row && r.at < row.to && r.to > row.at), others = shown.filter(r => r !== row && before.has(r.id) && before.get(r.id) !== r.at).map(r => r.brief);
      const also = others.length > 2 ? `, and ${others.length} others made room` : others.length ? `, and ${others.join(" and ")} made room` : "";
      host.save(list => Plan.move(list, today, now, dayAt, hold.id, hold.at), `${row.brief} is at ${DayView.clock(row.at)}${over ? `, at the same time as ${over.brief}` : also}`);
    }
    function toss(id) {
      const { events, today, now, dayAt } = host.model, { words } = Plan.bin(events, today, now, dayAt, id);
      state.hold = undefined;
      learned(SLIDE_KEY);
      host.save(list => Plan.bin(list, today, now, dayAt, id).events, words);
    }

    function late() {
      learned(BAR_KEY);
      saveStart(Plan.roundUp(host.model.now));
      host.top();
    }
    function putBack() {
      const { today, now } = host.model;
      host.save(list => Plan.putBack(list, today, now), "Back to how it was");
    }
    function fitIn(id) {
      const { events, today, now, plan } = host.model, { name } = plan.loose.find(t => t.id === id), slot = Plan.gapFor(events, today, now, id);
      if (!slot) return host.say(`No room for ${name} today. It stays on the list.`);
      host.save(list => Plan.put(list, today, now, id, slot), `${name} is at ${DayView.clock(slot[0])}`);
      host.top();
    }
    function out(id) {
      const { today, now, plan } = host.model, { name } = plan.placed.find(r => r.id === id);
      host.save(list => Plan.takeOut(list, today, now, id), `${name} is back on the list`);
    }
    // "Dentist Tue 4pm". false when there was nothing to save; then it has said why.
    function add(text, saving = () => {}) { // saving: called just before it is saved, to empty the box
      const { today, now, dayAt, plan } = host.model, thing = Plan.read(text, today, now, dayAt);
      if (!thing.name) { host.say(text.trim() ? "Say what it is too, like Dentist Tue 4pm." : "Type what it is, like Dentist Tue 4pm."); return false; }
      const from = thing.at && dayMinutes(thing.at), here = thing.on === dayAt, over = here && !thing.days && !Plan.mayMove(thing) && plan.shown.find(r => r.at < from + thing.long && r.to > from);
      const days = thing.days && (thing.days.length === 7 ? "every day" : `every ${thing.days.map(d => dayLabel(shiftDate("2026-11-15", d), { weekday: "long" })).join(", ").replace(/, ([^,]*)$/, " and $1")}`), far = thing.on && daysBetween(today, thing.on);
      const when = days ?? (!thing.on || (here && dayAt === today) ? "" : `on ${dayLabel(thing.on, far > 0 && far < 7 ? { weekday: "long" } : { weekday: "short", month: "long", day: "numeric" })}`);
      const words = thing.at ? `${thing.name} is ${[when, `at ${DayView.clock(from)}`].filter(Boolean).join(" ")}${over ? `, at the same time as ${over.brief}` : thing.days ? "" : Plan.mayMove(thing) ? ". It moves when you start late" : ". It stays there when you start late"}` : `${thing.name} is on your list${when ? ` ${when}` : ""}`;
      saving();
      host.save(list => Plan.addOwn(list, today, thing), words);
      if (here && thing.at) host.top();
      return true;
    }
    function about(id) {
      const { name, at, to, note } = host.model.plan.shown.find(r => r.id === id);
      host.say(`${name}, ${DayView.clock(at)} to ${DayView.clock(to)}${note ? `, ${note}` : ""}.`);
    }

    // hooks: what IslesPull.listen needs.
    return { hooks: { geometry: band, bar: () => DayView.barAt(host.model), move: pullTo, done: letGo, pick: pickUp, slide: slideTo, drop: putDown, toss }, late, putBack, fitIn, out, add, about };
  }

  // ---- Classes from files (js/class-file.js) ----

  const TOO_BIG = 2e6;
  // [{ name, size, text }] → { classes, notes: [what couldn't be read] }
  function found(files, today) {
    const read = files.map(f => ({ name: f.name, ...(f.size > TOO_BIG ? { classes: [], skipped: [], why: "That file is too big to be a list of classes." } : ClassFile.read(f.text, today)) }));
    const many = read.length > 1, classes = [...new Map(read.flatMap(r => r.classes).map(c => [JSON.stringify(c), c])).values()], left = read.flatMap(r => r.skipped), over = read.reduce((n, r) => n + (r.over ?? 0), 0);
    const notes = [...read.filter(r => r.why).map(r => (many ? `${r.name}: ${r.why}` : r.why)), ...left.slice(0, 4).map(s => `Left out: ${s.name ? `${s.name}, ` : ""}row ${s.row}, ${s.why}.`), ...(left.length > 4 ? [`And ${left.length - 4} more rows.`] : []), ...(over ? [over === 1 ? "One is over already, so it stays out." : `${over} are over already, so they stay out.`] : [])];
    return { classes, notes };
  }
  // Opens the box that picks files. It is kept, or a phone forgets it before the answer comes. use({ classes, notes }) only when there is a class in them.
  let picker = null, answer = null;
  function askFile(say, use) {
    answer = async files => {
      const read = await Promise.all(files.map(async f => ({ name: f.name, size: f.size, text: f.size > TOO_BIG ? "" : await f.text() }))).catch(() => null);
      if (!read) return say("That file couldn’t be opened. Try saving it again.");
      const got = found(read, todayString());
      return got.classes.length ? use(got) : say(got.notes.slice(0, 2).join(" "));
    };
    picker ??= Object.assign(document.createElement("input"), { type: "file", accept: ".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain", multiple: true, onchange: () => { const files = [...picker.files]; picker.value = ""; if (files.length) answer(files); } });
    picker.click();
  }

  return { on, hints, found, askFile };
})();
