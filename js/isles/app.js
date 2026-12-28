// Runs islands.html, the app in the looks "Lanterns" and "Tiles" (Settings → Look). It keeps what is on screen (state), draws it with
// IslesViews.screen(), saves taps through the shared writers (commitWithUndo), and drives the 3D islands behind it all.
// The address says where you are: #deen, #planner, #more... so links, Back and a reload all work.
// render() is the one global: sync.js calls it when another device changed something.
const IslesApp = (() => {
  const $ = selector => document.querySelector(selector), $$ = selector => [...document.querySelectorAll(selector)];
  const root = document.documentElement, { FARDS } = Isles;
  const matches = query => matchMedia(query).matches;
  const isShort = () => matches("(orientation: landscape) and (max-height: 560px)"), isWide = () => matches("(min-width: 860px)") || isShort();
  const isCalm = () => matches("(prefers-reduced-motion: reduce)") || root.dataset.motion === "none";
  const BRANCH_IDS = new Set(BRANCHES.map(b => b.id)), PAGES = ["review", "study", "rewards", "settings"], TABS = ["home", "planner", "more", ...PAGES]; // PAGES: what More links to

  const fresh = () => ({ shownWeek: null, open: null, editing: false, exam: null, course: null, kind: null, dropped: new Set() }); // the pages under More, as you first see them
  const state = { tab: "home", branch: null, part: null, yesterday: false, week: false, view: "day", dayAt: null, asking: null, night: null, // part and dayAt: null is now
    full: false, day: null, month: null, term: null, until: null, recent: false, playing: 0, folds: new Set(), // a branch's own page: which day, month and term it shows (null is now)
    pull: undefined, hold: undefined, earlier: false, moreLoose: false, // hold: the one thing that is being slid; the Planner's day: where the bar is while it is held (undefined: not held), and what is folded out
    ...fresh() };
  let model = null, world = null, lamp = null, undo = null, drawnAt = "", just = null, backTo = "#home", homeTop = 0; // just: the id of what was ticked, for the one drawing after it. homeTop: how far Home was scrolled

  const SKY = IslesSky.create({ calm: isCalm });

  // ---- Drawing ----

  function look() {
    const chosen = loadSettings().look;
    return chosen === "tile" && !state.full ? "tile" : "lantern"; // a branch in full is always the Lanterns page
  }

  // The night on the cord. Its ends stay put while you are on the page, so nothing moves under your finger.
  function nightOn(events, today) {
    const night = Isles.night(events, today), was = state.night;
    const from = was?.date === today ? was.from : Math.min(21 * 60, Math.floor(night.bed / 60 - 1) * 60), to = was?.date === today ? was.to : Math.max(35 * 60, Math.ceil(night.up / 60 + 1) * 60);
    return { ...night, date: today, from: Math.min(from, night.bed), to: Math.max(to, night.up) };
  }
  function buildModel() {
    const events = loadEvents(), today = todayString(), now = Isles.clock(), time = Isles.dayNow(today, now);
    state.night = nightOn(events, today);
    const all = { ...state, look: look(), events, today, date: state.yesterday ? shiftDate(today, -1) : today, now, part: state.part ?? (state.yesterday ? FARDS.length - 1 : time.part), dayAt: state.dayAt ?? today, levels: Isles.levels(events), aside: isWide() && !isShort(), just, backTo };
    if (all.look === "lantern" && (state.branch || state.tab === "more")) all.sky = Places.sky(events, today, now);
    if (all.sky && state.branch) {
      all.place = Places.of(state.branch, events, today, now, state);
      all.place.day = state.day ?? today;
      all.days = history(events, today);
      all.place.turned = just === "read" && Scenes.hills(all.place.share) > Scenes.hills(model.place.share);
    }
    if (state.tab === "review") all.page = Pages.review(events, today, state.shownWeek);
    if (state.tab === "study") all.page = Pages.study(events, today, state);
    if (state.tab === "rewards") all.page = Pages.rewards(events, all.levels, state.dropped);
    if (state.tab === "settings") all.settings = loadSettings();
    if (state.tab === "planner" && !state.branch && state.view === "day") Object.assign(all, { plan: Plan.day(events, all.dayAt, now, state.pull, state.hold), space: space(), hint: { bar: !known(BAR_KEY), slide: !known(SLIDE_KEY) } });
    if (all.asking?.kind === "more") all.asking = state.asking = { ...all.asking, thing: things(all).get(all.asking.thing.id) ?? all.asking.thing };
    return all;
  }
  // What the Planner's day needs to know of the screen: its width, how large the text is set, and how wide words are.
  // On this device: a hint that has done its work.
  const BAR_KEY = "gamifying-life-bar-pulled", SLIDE_KEY = "gamifying-life-pill-slid";
  function known(key) { try { return Boolean(localStorage.getItem(key)); } catch { return false; } }
  function learned(key) { try { localStorage.setItem(key, "1"); } catch { /* private browsing: the hint stays */ } }
  const roomFor = () => Math.min(1040, $("#app").clientWidth);
  const pen = document.createElement("canvas").getContext("2d");
  function space() {
    const em = parseFloat(getComputedStyle(root).fontSize) / 16, { fontFamily, wordSpacing } = getComputedStyle($("#ui")), apart = parseFloat(wordSpacing) || 0;
    return { room: roomFor(), em, measure: (text, weight, size) => { pen.font = `${weight} ${size * em}px ${fontFamily}`; return pen.measureText(text).width + (text.split(" ").length - 1) * apart; } };
  }
  // Twelve weeks of XP. Days before today are only worked out again when something in the past has changed.
  let past = { key: null, days: {} };
  function history(events, today) {
    const old = events.filter(e => e.date < today), key = `${today}${JSON.stringify(old)}`;
    if (key !== past.key) past = { key, days: xpByDay(old, historyWeeks(today)[0][0], today) };
    return { ...past.days, ...xpByDay(events, today, today) };
  }
  const drawKey = () => { const now = Isles.clock(); return [todayString(), Isles.dayNow(todayString(), now).part, state.tab === "planner" ? now : Math.floor(now / 15)].join(); };

  const KEYS = ["log", "pick", "ask", "date", "month", "term", "gap", "rest", "play", "recent", "session", "part", "yesterday", "week", "view", "day", "move", "knob", "sleep", "close", "clear", "wk", "open", "jump", "edit", "exam", "course", "had", "idea", "ideas", "set", "copy", "about", "late", "putback", "fit", "out", "earlier", "loose", "grip", "csv"];
  function markOf(el) { // a selector that finds it again after a drawing. At Home a thing can be both in the window and in the list below
    if (!el) return null;
    const key = KEYS.find(k => el.dataset[k] !== undefined), part = el.closest(".whole") ? "#ui .whole" : "#ui";
    return key ? `${part} [data-${key}="${CSS.escape(el.dataset[key])}"]` : el.hash ? `${part} a[href="${el.hash}"]` : null;
  }
  const focusMark = () => markOf(document.activeElement?.closest?.("#ui button, #ui a, #ui .grip"));

  // ---- Home, scrolled: the islands rest once the day covers them ----

  const scroller = () => $(".page, .front"), isDeep = () => ($(".front")?.scrollTop ?? 0) > 60;
  function onScroll() {
    const front = $(".front");
    if (!front) return;
    homeTop = front.scrollTop;
    root.dataset.deep = String(isDeep());
    world?.cover(front.scrollTop > front.clientHeight - 20);
  }
  function scrollHome(to) { $(".front").scrollTo({ top: to, behavior: isCalm() ? "auto" : "smooth" }); }
  let drawnAsking = null; // the question on screen, so a redraw from sync keeps what is typed in it
  function draw(arrive) {
    if (state.asking?.kind === "passed" && !passedIds()) state.asking = null; // ticked on another device meanwhile
    const draft = state.asking ? (state.asking === drawnAsking ? "#ui .over form, #ui .low form" : null) : "#ui :is(form[data-note], form[data-plan])", note = $("#ui form[data-note]")?.dataset.note, sync = $("#sync-body"), at = sync?.contains(document.activeElement) && document.activeElement;
    const form = draft && $(draft), typed = form && [...new FormData(form)], typing = form?.contains(document.activeElement) && document.activeElement.name;
    const focus = focusMark(), page = scroller(), was = page && { css: page.className, top: page.scrollTop }, stood = $(".day") && model?.dayAt === (state.dayAt ?? model.today) && IslesPull.places();
    model = buildModel();
    drawnAt = drawKey();
    const sky = FARDS[state.branch || state.tab !== "home" ? Isles.dayNow(model.today, model.now).part : model.part].id;
    Object.assign(root.dataset, { sky, look: model.look, view: state.branch ? (model.place ? "place" : "island") : state.tab, side: String(isWide() && (model.look === "tile" || isShort())) });
    const ui = $("#ui");
    ui.style.setProperty("--clock", `${-(performance.now() / 1000 % 10)}s`); // the lanterns go on swaying from where they were
    ui.innerHTML = IslesViews.screen(model);
    $("#world").inert = Boolean($(".page"));
    root.dataset.deep = "false";
    world?.cover(Boolean($(".page")));
    keepSync(sync, at);
    if (model.sky) SKY.show({ days: model.sky.shown, levels: model.levels }, arrive === true);
    if (model.sky && !state.branch) greetDay();
    if (was && scroller()?.className === was.css) scroller().scrollTop = was.top;
    onScroll();
    if (stood && $(".day") && !isCalm()) IslesPull.slide(stood);
    if (focus) $(focus)?.focus({ preventScroll: true });
    drawnAsking = state.asking;
    const again = typed && $(draft);
    if (again && again.dataset.note === (state.asking ? undefined : note)) {
      for (const [name, value] of typed) again.elements[name].value = value;
      if (typing) [again.elements[typing]].flat().find(el => el.focus)?.focus({ preventScroll: true });
    }
    document.title = `${state.branch ? BRANCHES.find(b => b.id === state.branch).name  : { planner: "Planner", more: "All branches", review: "Weekly review", study: "Study guides", rewards: "Rewards", settings: "Settings" }[state.tab] ?? FARDS[model.part].name} · Gamifying Life`;
    $('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue("--behind").trim();
    world?.setSky(sky, true);
    measure();
  }

  // Settings holds the sign-in card, which js/sync.js draws and types into. It moves from one drawing to the next, so a half-typed email or code stays.
  function keepSync(was, focused) {
    const place = $("#sync-body");
    if (!place) return;
    if (was) place.replaceWith(was); else if (typeof drawSyncCard === "function") drawSyncCard(); // on the very first drawing sync.js isn't in yet, and draws it when it is
    if (focused) focused.focus({ preventScroll: true });
  }

  // The first look at the sky on a new day: yesterday has become a star.
  const DAYS_KEY = "gamifying-life-sky-days";
  function greetDay() {
    const { days } = model.sky;
    try {
      const seen = localStorage.getItem(DAYS_KEY);
      if (seen === String(days)) return;
      localStorage.setItem(DAYS_KEY, days);
      if (seen === null || days < Number(seen)) return;
    } catch {
      return; // private browsing can block storage: then no greeting
    }
    SKY.newDay();
    say(days === 1 ? "Your first day is a star now." : `Your last day is a star now. That makes ${days}.`);
  }

  // Tell the islands how much of the screen the controls cover, so they sit in what is left.
  const cover = px => root.style.setProperty("--covered", `${Math.round(px)}px`);
  function measure() {
    const app = $("#app").getBoundingClientRect(), nav = $(".pages").getBoundingClientRect();
    if ($(".page, .front + .over")) return cover(app.bottom - ($(".low.over")?.getBoundingClientRect().top ?? nav.top));
    const high = $(".high").offsetHeight, low = $(".low").getBoundingClientRect(), down = $(".front")?.scrollTop ?? 0, side = root.dataset.side === "true", wide = isWide();
    cover(app.bottom - (side ? nav.top : low.top + down));
    if (!world) return;
    const inset = side
      ? { top: isShort() ? 34 : 60, left: low.right - app.left + 24, right: 24, bottom: app.bottom - nav.top + 12 }
      : { top: (wide ? 0 : high) + (state.branch ? 8 : wide ? 60 : 50), left: wide ? 40 : 10, right: wide ? 40 : 10, bottom: app.bottom - low.top - down + (model.look === "tile" ? 16 : -10) };
    const free = { w: app.width - inset.left - inset.right, h: app.height - inset.top - inset.bottom };
    if (!state.branch) world.setLayout(free.w > free.h * 1.8 ? "rows" : app.width > app.height ? "wide" : free.h > free.w * 1.35 ? "tower" : "tall");
    world.setInset(inset);
  }
  function aim() {
    measure();
    if (!world || $(".page") || isDeep()) return; // further down, the islands stay as they were left
    $("#stray").hidden = true;
    state.branch ? world.flyTo(state.branch) : world.overview();
  }

  // ---- Going somewhere ----

  function route() {
    const [to, more] = location.hash.slice(1).split("-"), branch = BRANCH_IDS.has(to) ? to : null; // "#deen", or "#deen-full" from the Tiles look
    stopGrowing();
    state.full = false;
    const full = Boolean(branch && more === "full" && look() === "tile");
    if (full) backTo = `#${branch}`;
    else if (branch !== state.branch || !branch) backTo = !branch ? backTo : look() === "lantern" && state.tab === "more" && !state.branch ? "#more" : "#home";
    Object.assign(state, { branch, tab: branch || !TABS.includes(to) ? "home" : to, part: null, yesterday: false, week: false, view: "day", dayAt: null, asking: null, night: null, full, day: null, month: null, term: null, until: null, recent: false, pull: undefined, hold: undefined, earlier: false, moreLoose: false }, fresh());
    hush();
    const top = homeTop;
    draw(true);
    if ($(".front")) { $(".front").scrollTop = top; onScroll(); }
    aim();
    if ($(".planner")) toTop();
    askPassed();
  }
  const toTop = () => { $(".page").scrollTop = 0; };
  function change(next) { // the same place, seen another way
    Object.assign(state, next);
    draw();
    aim();
  }

  // ---- Saving ----

  // Its light leaves the lantern (or the tile leaves the hand) and goes to the island it belongs to.
  function send(from, branch) {
    if (!from || !world || isCalm() || $(".page") || isDeep()) return;
    const tile = model.look === "tile", shape = from.querySelector(".paper, .land"), app = $("#app").getBoundingClientRect(), box = (shape ?? from).getBoundingClientRect(), [x, y] = world.screen(branch, [0, 1, 2]);
    const el = tile && shape ? shape.cloneNode(true) : document.createElement("i"), w = tile ? box.width : 22, h = tile ? box.height : 22;
    el.classList.add(tile ? "flying" : "ember");
    if (tile) el.dataset.land = branch;
    const left = box.left - app.left + box.width / 2 - w / 2, top = box.top - app.top + box.height / 2 - h / 2, dx = x - w / 2 - left, dy = y - h / 2 - top;
    Object.assign(el.style, { left: `${left}px`, top: `${top}px`, width: `${w}px`, height: `${h}px` });
    $("#app").append(el);
    el.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${dx * 0.35 + 18}px, ${dy * 0.6}px) scale(${tile ? 0.7 : 0.9})`, opacity: 1, offset: 0.55 }, { transform: `translate(${dx}px, ${dy}px) scale(0.2)`, opacity: 0.2 }], { duration: tile ? 620 : 1000, easing: "cubic-bezier(0.4, 0, 0.3, 1)" }).finished.finally(() => el.remove());
  }

  // After any change: the islands take the size of the new levels, the prayer lamps match, and a rise is worth a word.
  function settle(before) {
    const after = model.levels;
    if (world) {
      world.show(IslesLand.plans(after), !isCalm());
      BRANCHES.forEach(({ id }) => { if (after[id].xp > before[id].xp) world.flash(id); });
      lightLamps();
    }
    const risen = BRANCHES.filter(({ id }) => after[id].level > before[id].level).map(({ id, name }) => `${name} is level ${after[id].level} now.`);
    if (after.overall.level > before.overall.level) risen.push(`You are level ${after.overall.level}.`);
    if (risen.length) rememberLevels(after);
    return risen.join(" ");
  }
  const lightLamps = () => FARDS.forEach((p, i) => lamp?.(i, Isles.isFull(Isles.prayerThing(model.events, p, model.today, model.now))));
  // The classic pages celebrate a new level once (level-up.js). It has been said here, so it isn't said again there.
  function rememberLevels(levels) {
    const key = "gamifying-life-levels-seen";
    try {
      const seen = JSON.parse(localStorage.getItem(key));
      if (seen) localStorage.setItem(key, JSON.stringify(Object.fromEntries(Object.entries({ ...seen }).map(([id, level]) => [id, Math.max(level, levels[id]?.level ?? 0)]))));
    } catch {
      // Private browsing can block storage: the level may then be celebrated twice.
    }
  }

  // Save one change. words(gain) says what happened; from is what was tapped, for the light that flies off it.
  function save(step, { branch, up, words, from, prayer, id = null }) {
    const events = loadEvents();
    if (step(events) === events) return draw();
    if (up) send(from, branch);
    const before = model.levels;
    undo = commitWithUndo(step);
    just = up ? id : null;
    draw();
    just = null;
    const gain = model.levels[branch].xp - before[branch].xp, risen = settle(before);
    say(`${words}${gain > 0 ? `, ${gain} XP` : ""}. ${risen}`.trim(), { prayer, undo: true });
  }

  function tick(id, from) {
    const thing = things().get(id), mark = from?.closest("#ui button") && markOf(from);
    if (!thing || thing.closed) return;
    askedFrom = mark;
    if (thing.sheet) return open(thing.sheet, thing);
    const taken = !thing.id.startsWith("pile-") && Isles.isFull(thing); // a pile of books takes any number; anything else that is full is taken back, or asks what more
    if (taken && thing.more) return open("more", thing);
    save(thing.step, { branch: thing.branch, up: !taken, words: thing.pileFrom ? `The ${thing.name} pile starts ${thing.pileFrom}. Added to your island` : `${thing.name} ${taken ? "taken back" : thing.prayer ? "prayed" : thing.of > 1 ? "added" : "done"}`, from, prayer: (thing.date ?? model.today) === model.today && !thing.prayer?.bonus ? thing.prayer : null, id });
    if (!taken && !isCalm()) $(mark ?? `#ui [data-log="${CSS.escape(id)}"]`)?.querySelector(".hang")?.animate([{ rotate: "0deg" }, { rotate: "7deg" }, { rotate: "-5deg" }, { rotate: "3deg" }, { rotate: "0deg" }], { duration: 1100, easing: "ease-out" });
  }
  function things(on = model) { // everything that can be tapped on this screen, by id
    const { events, today, now, dayAt, place } = on;
    const list = state.tab === "planner"
      ? [...(on.plan ? [...on.plan.loose, ...[...on.plan.shown, ...on.plan.prayers, ...on.plan.due].map(r => r.thing && { ...r.thing, name: r.name })] : []), ...Object.values(Isles.comingUp(events, today)).flat().flatMap(g => g.things), ...Isles.comingUp(events, weekStart(dayAt), 7).next.flatMap(g => g.things)]
      : state.tab === "review" ? on.page.due.days.flatMap(g => g.things)
      : state.branch ? [...Isles.thingsOn(state.branch, events, today, now), ...(place ? pageThings(on) : [])] : [...TodayViews.things(on), ...TodayViews.part(on)];
    return new Map(list.filter(Boolean).map(t => [t.id, t]));
  }

  // On a branch's own page: the picture, the day that is showing, and the lists below.
  function pageThings({ events, today, now, place }) {
    const lists = { academics: () => { const { ahead, behind } = Details.exams(events, today); return [...Details.due(events, today).days.flatMap(d => d.things), ...ahead, ...behind]; }, people: () => Details.everyone(events, today).flatMap(g => g.people) };
    return [...Places.taps(state.branch, events, today), ...(lists[state.branch]?.() ?? []), ...Details.today(state.branch, events, place.day, now, today).flat()];
  }

  // ---- Questions ----

  const SHEET = { page: "page", spend: "spend", deposit: "deposit", meal: "meal", prayer: "prayer", person: "person" };
  let askedFrom = null; // where focus goes back to
  function open(kind, thing, more = {}) {
    askedFrom ??= focusMark() ?? `#ui [data-log="${CSS.escape(thing.id)}"]`;
    if (kind === "deposit" && !currentGoal(model.events)) { // a goal comes first
      if (state.branch && !model.place) return location.assign("#money-full");
      kind = "goal";
    }
    hush();
    change({ asking: { kind: SHEET[kind] ?? kind, thing, deep: isDeep(), ...more } });
    const first = $("#ui :is(.over, .low) form")?.elements[0];
    (first ?? $("#ui [data-pick], #ui [data-close]"))?.focus({ preventScroll: !first });
    if (first?.value && first.select && first.type !== "radio") first.select();
  }
  // "book:b123", from a button's data-ask: one of the questions in sheets.js, about the thing with that id.
  function openAsk(what, from) {
    const [kind, ...id] = what.split(":");
    askedFrom = markOf(from);
    open(kind, { branch: state.branch ?? from.closest("[data-land]")?.dataset.land ?? "overall" }, { id: id.join(":") });
  }
  function close() {
    const back = askedFrom;
    if (state.asking?.kind === "passed") later = { ids: passedIds(), until: Date.now() + LATER };
    askedFrom = null;
    change({ asking: null });
    $(back)?.focus({ preventScroll: true });
  }
  // Answer a question, then leave it. The light still flies from what was tapped.
  function answer(step, how) {
    state.asking = null;
    save(step, how);
    aim();
    $(askedFrom)?.focus({ preventScroll: true });
    askedFrom = null;
  }
  function pick(id, from) {
    const { kind, thing } = model.asking, { branch } = thing, date = thing.date ?? model.today;
    if (Sheets[kind]) {
      const { step, words, up = true, leave } = Sheets[kind].pick(model, model.asking.id, id);
      return (leave ? answer : save)(step, { branch, up, words, from });
    }
    if (kind === "more") {
      const chosen = thing.more.find(p => p.id === id), less = id === "down" || chosen.on;
      return save(chosen.step, { branch, up: !less, words: `${thing.name}${chosen.on === undefined ? "" : `, ${chosen.name.toLowerCase()}`} ${less ? "taken back" : "added"}`, from, id: less ? null : thing.id });
    }
    if (kind === "meal") return answer(list => logSaveDiet(list, date, { [thing.id]: id }), { branch, up: !thing.rating, words: `${thing.name}, ${id}`, from });
    if (kind === "prayer") {
      const extra = Isles.prayerExtras(model.events, thing.prayer.id, date).find(e => e.id === id), full = Isles.isFull(extra);
      return save(extra.step, { branch, up: !full, words: `${thing.name}, ${extra.name.toLowerCase()} ${full ? "taken back" : "added"}`, from });
    }
    if (kind === "person") {
      const was = model.events.some(e => isContact(e) && e.date === date && e.name === thing.name && e.kind === id);
      return save(list => logToggleContact(list, thing.name, id, date), { branch, up: !was, words: was ? `${thing.name} taken back` : `${thing.name} ${KIND_VERBS[id]}`.replace(/^(.*) (\w+)$/, (_, name, verb) => `You ${verb} ${name}`), from });
    }
    if (id === "none") return answer(list => logToggleNoSpend(list, date), { branch, up: !Isles.isFull(thing), words: model.events.some(isNoSpendOn(date)) ? "Taken back" : `Nothing spent ${date === model.today ? "today" : "that day"}`, from });
    open("amount", thing, { category: MONEY.categories.find(c => c.id === id) });
  }
  function clear() {
    const { kind, thing } = model.asking, date = thing.date ?? model.today;
    if (Sheets[kind]) answer(Sheets[kind].clear(model, model.asking.id).step, { branch: thing.branch, words: Sheets[kind].clear(model, model.asking.id).words });
    else if (kind === "meal") answer(list => logSaveDiet(list, date, { [thing.id]: undefined }), { branch: "health", words: `${thing.name} taken back` });
    else answer(thing.step, { branch: thing.branch, words: `${thing.name} unticked` });
  }
  function submit(form) {
    if (form.closest("#sync-body")) return; // js/sync.js sends that one
    if (form.dataset.note) return saveNote(form.dataset.note, form.elements.note.value);
    if (form.dataset.plan !== undefined) return addTyped(form.elements.line);
    const { kind, thing, category } = model.asking, date = thing.date ?? model.today, wrong = (words, field = "value") => { $("#ui .wrong").textContent = words; form.elements[field].focus(); };
    if (Sheets[kind]) {
      const { step, words, up = false, id = null, field, file, day, branch = thing.branch, wrong: why } = Sheets[kind].answer(model, model.asking.id, Object.fromEntries(new FormData(form)));
      if (file) { close(); saveFile(file.name, file.text, file.type); return say(words); }
      if (day) Object.assign(state, { dayAt: day, pull: undefined, earlier: false }); // the first day something new is on
      return why ? wrong(why, field) : answer(step, { branch, words, up, id, from: form });
    }
    const text = form.elements.value.value;
    if (kind === "page") {
      const page = Number(text), { book } = thing;
      if (!Number.isInteger(page) || !text.trim() || page < 1 || page > book.pages) return wrong(`Type a page from 1 to ${book.pages}`);
      return answer(list => logSavePage(list, date, book.id, page), { branch: "personal", up: true, words: `Page ${page}`, from: form, id: "read" });
    }
    const cents = parseCents(text);
    if (cents === null) return wrong("Type an amount, like 8.50");
    if (kind === "deposit") return answer(list => logAddDeposit(list, date, cents), { branch: "money", up: true, words: `${dollars(cents)} saved`, from: form, id: "saving" });
    answer(list => logAddSpend(list, date, cents, category.id, form.elements.note?.value), { branch: "money", up: true, words: `${dollars(cents)}, ${category.name.toLowerCase()}`, from: form });
  }

  // ---- The Planner's day ----

  // The bar is being pulled: work the day out again, and slide what is there.
  function pullTo(minutes) {
    const at = Math.min(Plan.latest(model.now), Math.round(minutes / 5) * 5), was = Plan.startOf(model.events, model.today), start = at >= model.now + 5 ? at : was !== null && was <= model.now ? was : null; // back at now: as it was before the pull
    if (start === model.plan.start) return;
    state.pull = start;
    model = { ...model, plan: Plan.day(model.events, model.today, model.now, start) };
    showHeld();
  }
  const showHeld = () => IslesPull.patch($(".day"), DayView.band(IslesDraw.kit(model.look), model), { bar: DayView.barAt(model), words: DayView.barWords(model), on: DayView.isAhead(model), story: Plan.story(model.plan) || (state.hold ? undefined : ""), upNext: DayView.nextUp(model), holding: state.hold?.id });
  // One thing is lifted. { at, slides, bin }: where it is now, whether it can have another time, and what the trash does with it. null when it stays (then this says why).
  function pickUp(id) {
    const { plan, now, today, dayAt } = model, row = plan.shown.find(r => r.id === id), { from, to, per } = DayView.band(IslesDraw.kit(model.look), model);
    if (!row?.slides && row?.bin) { model = { ...model, frame: { from, to } }; return { at: row.at, slides: false, bin: Plan.binWords[row.bin] }; }
    if (!row?.slides) {
      if (row && dayAt >= today) say(row.thing && Isles.isFull(row.thing) ? `${row.brief} is done.` : `${row.brief} stays at ${DayView.clock(row.at)}.`);
      return null;
    }
    const whole = plan.rows.find(r => r.id === id), long = whole.to - whole.at, others = plan.shown.filter(r => r.id !== id);
    const least = Math.max(plan.live ? Plan.roundUp(now) : 0, plan.start ?? 0, Math.ceil(from / 15) * 15), most = to - 20 - long;
    const bin = row.bin && Plan.binWords[row.bin];
    if (most < least) { if (!bin) say(`${row.brief} has nowhere later to go today.`); else model = { ...model, frame: { from, to } }; return bin ? { at: row.at, slides: false, bin } : null; }
    // On a phone five minutes is too fine for a finger: it goes by the quarter, and to where another thing ends or begins.
    model = { ...model, frame: { from, to }, slip: { was: row.at, least, most, step: per * 5 >= 7 ? 5 : 15, marks: others.flatMap(r => [Plan.roundUp(r.to), Math.floor((r.at - long) / 5) * 5]).filter(m => m >= least && m <= most) } };
    return { at: row.at, slides: true, bin };
  }
  function slideTo(id, minutes) {
    const { least, most, step, marks } = model.slip, near = Math.min(most, Math.max(least, minutes)), grid = Math.min(most, Math.max(least, Math.round(near / step) * step));
    const at = marks.reduce((best, m) => (Math.abs(m - near) < Math.abs(best - near) ? m : best), grid);
    if (at === (state.hold?.at ?? model.slip.was)) return at;
    state.hold = { id, at };
    model = { ...model, plan: Plan.day(model.events, model.dayAt, model.now, undefined, state.hold) };
    showHeld();
    return at;
  }
  // ---- Yesterday on Home ----

  function showYesterday(yesterday) {
    change({ yesterday, part: null, asking: null });
    if (isCalm()) return;
    const from = yesterday ? -22 : 22; // it comes in from the side the arrow points to
    for (const el of document.querySelectorAll("#ui :is(.high .now, .low > *, .bar h2, .branch-list)")) el.animate([{ opacity: 0, translate: `${from}px 0` }, { opacity: 1, translate: "0 0" }], { duration: 260, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)" });
  }
  // Left on yesterday and opened again later, it is today again, so nothing is ticked for the wrong day.
  const AWAY = 5 * 60 * 1000;
  let leftAt = 0;
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible") leftAt = Date.now();
    else if (state.yesterday && !state.asking && Date.now() - leftAt > AWAY) showYesterday(false);
  });

  // ---- Did you do these? Asked when the app opens, when you come back to it, and when you go to the Planner ----

  const LATER = 10 * 60 * 1000;
  let later = { ids: "", until: 0 }; // "Ask me later" about the same things holds for a while
  const passedIds = () => Plan.passed(loadEvents(), todayString(), Isles.clock()).map(p => p.id).join();
  function askPassed() {
    if (state.asking || state.branch || !["home", "planner"].includes(state.tab) || sliding || state.playing || bar.held) return;
    const ids = passedIds();
    if (ids && !(later.ids === ids && Date.now() < later.until)) open("passed", { branch: "overall" });
  }
  function putDown(id, stuck) {
    const still = stuck && model.plan.shown.find(r => r.id === id);
    if (still) say(still.thing && Isles.isFull(still.thing) ? `${still.brief} is done.` : still.repeats ? `${still.brief} comes back every week. Its time is under Change.` : `${still.brief} has nowhere later to go today.`);
    const { hold } = state, { today, now, dayAt, slip } = model;
    state.hold = undefined;
    if (!hold || hold.at === slip.was || !$(".day")) return draw(); // nothing changed: it goes back to its place
    learned(SLIDE_KEY);
    const before = new Map(Plan.day(model.events, dayAt, now).shown.map(r => [r.id, r.at])), { shown } = model.plan, row = shown.find(r => r.id === hold.id);
    const over = shown.find(r => r !== row && r.at < row.to && r.to > row.at), others = shown.filter(r => r !== row && before.has(r.id) && before.get(r.id) !== r.at).map(r => r.brief);
    const also = others.length > 2 ? `, and ${others.length} others made room` : others.length ? `, and ${others.join(" and ")} made room` : "";
    save(list => Plan.move(list, today, now, dayAt, hold.id, hold.at), { branch: "overall", words: `${row.brief} is at ${DayView.clock(row.at)}${over ? `, at the same time as ${over.brief}` : also}` });
  }
  function letGo() {
    const start = state.pull;
    state.pull = undefined;
    if (start === undefined || !$(".day")) return;
    learned(BAR_KEY);
    saveStart(start);
  }
  const saveStart = start => save(list => Plan.startAt(list, model.today, model.now, start), { branch: "overall", words: start === null ? "Back to how it was" : `Starting at ${DayView.clock(start)}` });
  function toss(id) {
    const { today, now, dayAt } = model, { words } = Plan.bin(model.events, today, now, dayAt, id);
    Object.assign(state, { hold: undefined });
    learned(SLIDE_KEY);
    save(list => Plan.bin(list, today, now, dayAt, id).events, { branch: "overall", words });
  }

  // Classes from a file (js/class-file.js). The box that picks files is kept, or a phone forgets it before the answer comes.
  let filePicker = null;
  function askFile() {
    filePicker ??= Object.assign(document.createElement("input"), { type: "file", accept: ".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain", multiple: true, onchange: () => { const files = [...filePicker.files]; filePicker.value = ""; if (files.length) readFiles(files); } });
    filePicker.click();
  }
  async function readFiles(files) {
    const read = await Promise.all(files.map(async f => ({ name: f.name, ...(f.size > 2e6 ? { classes: [], skipped: [], why: "That file is too big to be a list of classes." } : ClassFile.read(await f.text(), todayString())) }))).catch(() => null);
    if (!read) return say("That file couldn’t be opened. Try saving it again.");
    const many = read.length > 1, classes = [...new Map(read.flatMap(r => r.classes).map(c => [JSON.stringify(c), c])).values()], left = read.flatMap(r => r.skipped), over = read.reduce((n, r) => n + (r.over ?? 0), 0);
    const notes = [...read.filter(r => r.why).map(r => (many ? `${r.name}: ${r.why}` : r.why)), ...left.slice(0, 4).map(s => `Left out: ${s.name ? `${s.name}, ` : ""}row ${s.row}, ${s.why}.`), ...(left.length > 4 ? [`And ${left.length - 4} more rows.`] : []), ...(over ? [over === 1 ? "One is over already, so it stays out." : `${over} are over already, so they stay out.`] : [])];
    if (!classes.length) return say(notes.slice(0, 2).join(" "));
    open("classes", { branch: "academics" }, { found: { classes, notes } });
  }
  function fitIn(id) {
    const { name } = model.plan.loose.find(t => t.id === id), slot = Plan.gapFor(model.events, model.today, model.now, id);
    if (!slot) return say(`No room for ${name} today. It stays on the list.`);
    save(list => Plan.put(list, model.today, model.now, id, slot), { branch: "overall", words: `${name} is at ${DayView.clock(slot[0])}` });
    showBand();
  }
  const showBand = () => $(".page").scrollTo({ top: 0, behavior: isCalm() ? "auto" : "smooth" });
  function addTyped(box) {
    const { today, now, dayAt, plan } = model, thing = Plan.read(box.value, today, now, dayAt);
    if (!thing.name) { say(box.value.trim() ? "Say what it is too, like Dentist Tue 4pm." : "Type what it is, like Dentist Tue 4pm."); return box.focus(); }
    const from = thing.at && dayMinutes(thing.at), here = thing.on === dayAt, over = here && !thing.days && !Plan.mayMove(thing) && plan.shown.find(r => r.at < from + thing.long && r.to > from);
    const days = thing.days && (thing.days.length === 7 ? "every day" : `every ${thing.days.map(d => dayLabel(shiftDate("2026-11-15", d), { weekday: "long" })).join(", ").replace(/, ([^,]*)$/, " and $1")}`), far = thing.on && daysBetween(today, thing.on);
    const when = days ?? (!thing.on || (here && dayAt === today) ? "" : `on ${dayLabel(thing.on, far > 0 && far < 7 ? { weekday: "long" } : { weekday: "short", month: "long", day: "numeric" })}`);
    const words = thing.at ? `${thing.name} is ${[when, `at ${DayView.clock(from)}`].filter(Boolean).join(" ")}${over ? `, at the same time as ${over.brief}` : thing.days ? "" : Plan.mayMove(thing) ? ". It moves when you start late" : ". It stays there when you start late"}` : `${thing.name} is on your list${when ? ` ${when}` : ""}`;
    box.value = "";
    box.blur();
    save(list => Plan.addOwn(list, today, thing), { branch: "overall", words });
    if (here && thing.at) showBand();
  }
  function about(id) {
    const { name, at, to, note } = model.plan.shown.find(r => r.id === id);
    say(`${name}, ${DayView.clock(at)} to ${DayView.clock(to)}${note ? `, ${note}` : ""}.`);
  }

  // ---- The pages under More ----

  function saveNote(week, text) {
    const was = reviewNote(model.events, week), note = text.trim();
    if (note === was) { if (!was) return say("Type a line first."); return change({ editing: false }); }
    state.editing = false;
    document.activeElement?.blur();
    save(list => logReviewNote(list, week, note), { branch: "overall", words: note ? "Note saved" : "Note removed" });
  }
  function keepIdeas(which) {
    const ideas = which === "keep" ? PERK_STARTERS.filter((_, i) => !state.dropped.has(i)) : [];
    save(list => logKeepStarters(list, ideas, model.today), { branch: "overall", words: ideas.length ? `${Pages.plural(ideas.length, "reward")} added` : "Started empty" });
  }
  // "look:tile". It is saved, and synced, at once; Classic has its own pages, so render() leaves for them.
  function set(what) {
    const [key, value] = what.split(":");
    saveSetting(key, value);
    render();
    aim();
  }
  function saveCopy() {
    const events = loadEvents(), { name, text, type } = backupFile(events, model.today);
    saveFile(name, text, type);
    say(`${Pages.plural(events.length, "entry", "entries")} saved in one file.`);
  }
  // A level in a question, one up or down. Typing it works too.
  function stepBy(what) {
    const [name, by] = what.split(":"), input = $(`#ui form [name="${name}"]`), { min, max } = input.dataset;
    input.value = Math.max(min, Math.min(max, (Number(input.value) || Number(min)) + Number(by)));
  }

  // ---- A quiet line of words, with Undo ----

  let quiet = 0;
  function say(text, { prayer, undo: canUndo } = {}) {
    const box = $("#say"), masjid = prayer && !Isles.prayerThing(model.events, prayer, model.today, model.now).gold && Isles.isFull(Isles.prayerThing(model.events, prayer, model.today, model.now));
    box.innerHTML = `<span role="status"></span>${masjid ? `<button type="button" data-masjid="${prayer.id}">At the masjid</button>` : ""}${canUndo ? '<button type="button" data-undo>Undo</button>' : ""}`;
    box.firstChild.textContent = text;
    box.classList.toggle("top", Boolean($(".place, .planner, .leaf")) || isDeep()); // in the strip at the top, where it covers nothing to tap
    box.classList.add("on");
    clearTimeout(quiet);
    quiet = setTimeout(hush, canUndo ? 6000 : 2200);
  }
  function hush() { $("#say").classList.remove("on"); }

  function takeBack() {
    if (!undo) return;
    const before = model.levels, back = undo;
    undo = null;
    back();
    draw();
    settle(before);
    say("Undone.");
  }
  function atMasjid(id) {
    const main = mainSet(PRAYERS.find(p => p.id === id)), name = FARDS.find(p => p.id === id).name;
    save(list => logToggleFlag(list, id, main.id, model.today, "masjid"), { branch: "deen", up: true, words: `${name} at the masjid` });
  }

  // ---- Bed and up, slid along the cord ----

  let sliding = 0; // a timer for the arrow keys: save once they rest
  function slide(key, to) {
    const night = state.night, m = Math.round(to / 10) * 10;
    if (key === "bed") night.bed = Math.max(night.from, Math.min(night.up - 60, m));
    else night.up = Math.min(night.to, Math.max(night.bed + 60, m));
    const box = document.createElement("div");
    box.innerHTML = IslesViews.sleepCord(IslesDraw.kit(model.look), night);
    for (const part of [".night p", ".cordbox svg"]) $(part).replaceWith(box.querySelector(part));
    for (const knob of $$(".knob")) {
      const next = box.querySelector(`[data-knob="${knob.dataset.knob}"]`);
      knob.style.cssText = next.style.cssText;
      knob.innerHTML = next.innerHTML;
      for (const name of ["aria-valuenow", "aria-valuetext"]) knob.setAttribute(name, next.getAttribute(name));
    }
  }
  function saveNight() {
    clearTimeout(sliding);
    sliding = 0;
    const { bed, up, date } = state.night, hours = Math.floor((up - bed) / 60), rest = (up - bed) % 60;
    save(Isles.saveNight(date, { bed, up }), { branch: "health", words: `Slept ${hours} h${rest ? ` ${rest}` : ""}` });
  }
  document.addEventListener("pointerdown", event => {
    const knob = event.target.closest(".knob");
    if (!knob) return;
    const box = $(".cordbox").getBoundingClientRect(), key = knob.dataset.knob, { from, to } = state.night, was = state.night[key];
    const move = e => slide(key, from + (e.clientX - box.left) / box.width * (to - from));
    const end = () => { knob.removeEventListener("pointermove", move); knob.removeEventListener("pointerup", end); knob.removeEventListener("pointercancel", end); if (state.night[key] !== was) saveNight(); };
    knob.setPointerCapture(event.pointerId);
    knob.addEventListener("pointermove", move);
    knob.addEventListener("pointerup", end);
    knob.addEventListener("pointercancel", end);
  });

  // ---- The term's island, growing ----

  // Only the island and its words are drawn again, so the slider stays under your finger.
  function regrow(until) {
    const { end } = model.place.term;
    state.until = until >= end ? null : until;
    model = buildModel();
    const box = document.createElement("div");
    box.innerHTML = DetailViews.island(model);
    for (const part of [".isle .stage", ".isle .lands", ".isle .say", ".isle output"]) $(part).replaceWith(box.querySelector(part));
    $(".isle input").setAttribute("aria-valuetext", box.querySelector("input").getAttribute("aria-valuetext"));
    return state.until !== null;
  }
  function stopGrowing() { clearInterval(state.playing); state.playing = 0; }
  function play() {
    if (state.playing) { stopGrowing(); return draw(); }
    const { from, end, until } = model.place.term, days = Math.max(1, daysBetween(from, end)), wait = Math.max(50, 9000 / days); // a whole term in about nine seconds
    let day = until >= end ? 0 : daysBetween(from, until);
    state.until = shiftDate(from, day);
    state.playing = setInterval(() => {
      day += 1;
      const on = regrow(shiftDate(from, day));
      $(".isle input").value = day;
      if (!on) { stopGrowing(); draw(); }
    }, wait);
    draw();
  }

  // ---- Taps and keys ----

  const ACTIONS = { // data attribute → what it does
    log: (id, from) => tick(id, from), pick: (id, from) => pick(id, from), close, clear, undo: () => { hush(); takeBack(); }, masjid: atMasjid, sleep: saveNight,
    ask: openAsk, month: month => change({ month }), term: term => { stopGrowing(); change({ term, until: null }); }, recent: () => change({ recent: !state.recent }), play,
    date: (date, from) => { change({ day: date === model.today ? null : date }); if (from.closest(".coins")) $(".today").scrollIntoView({ behavior: isCalm() ? "auto" : "smooth", block: "start" }); },
    gap: by => { const gap = Math.max(0, (sleepOn(model.events, model.today)?.fajrGap ?? 0) + Number(by)); save(list => logSaveSleep(list, model.today, { fajrGap: gap }), { branch: "health", words: `Awake for ${gap} minutes` }); },
    unsleep: () => { state.night = null; save(list => logClearSleep(list, model.today), { branch: "health", words: "Last night cleared" }); },
    rest: id => save(list => logToggleRest(list, id), { branch: state.branch, words: model.events.some(e => isRest(e) && e.streak === id && e.date === model.today) ? "Rest day taken back" : "Rest day used for yesterday" }),
    session: () => save(logToggleSession, { branch: "personal", words: Details.session(model.events, model.today) ? "Taken back" : "Session done", up: true }), ramadan: () => save(logToggleRamadan, { branch: "deen", words: ramadanDone(model.events) ? "Taken back" : "Ramadan completed", up: true }),
    all: () => scrollHome($(".whole").offsetTop), islands: () => scrollHome(0),
    yesterday: on => { showYesterday(Boolean(on)); $("#ui [data-yesterday]")?.focus({ preventScroll: true }); },
    part: n => change({ part: Number(n), asking: null }), week: () => change({ week: !state.week, asking: null }),
    view: view => { change({ view, dayAt: null }); toTop(); },
    day: dayAt => { change({ view: "day", dayAt }); toTop(); },
    wk: week => { change({ shownWeek: week, open: null, editing: false }); $(".page").scrollTop = 0; },
    open: id => change({ open: state.open === id ? null : id }),
    jump: id => { change({ open: id }); $(`[data-open="${id}"]`).scrollIntoView({ behavior: isCalm() ? "auto" : "smooth", block: "center" }); },
    edit: () => { change({ editing: true }); const box = $("[data-note] textarea"); box.focus(); box.setSelectionRange(box.value.length, box.value.length); },
    exam: exam => change({ exam, course: null, kind: null }), course: course => change({ course, kind: null }),
    had: id => save(list => logTogglePerk(list, id, model.today), { branch: "overall", words: "Enjoy it" }),
    idea: i => { state.dropped[state.dropped.has(Number(i)) ? "delete" : "add"](Number(i)); draw(); }, ideas: keepIdeas,
    set, copy: saveCopy, by: stepBy,
    late: () => { learned(BAR_KEY); saveStart(Plan.roundUp(model.now)); showBand(); }, putback: () => save(list => Plan.putBack(list, model.today, model.now), { branch: "overall", words: "Back to how it was" }), csv: askFile, fit: fitIn, out: id => { const { name } = model.plan.placed.find(r => r.id === id); save(list => Plan.takeOut(list, model.today, model.now, id), { branch: "overall", words: `${name} is back on the list` }); }, about,
    earlier: () => change({ earlier: !state.earlier }), loose: () => change({ moreLoose: !state.moreLoose }),
    move: n => { change({ dayAt: shiftDate(model.dayAt, Number(n)) }); toTop(); },
  };
  document.addEventListener("click", event => {
    const tab = event.target.closest(".pages a");
    if (tab) homeTop = 0;
    if (tab && tab.hash === (location.hash || "#home")) return route(); // the tab you are on starts it over
    if (event.target.closest("#stray")) return aim();
    const star = event.target.closest("[data-fly]"), drawn = event.target.closest(".stage [data-tap]");
    if (star && !event.metaKey && !event.ctrlKey) { event.preventDefault(); return SKY.fly(star.dataset.fly, () => { location.hash = star.dataset.fly; }); }
    if (drawn) return tick(drawn.dataset.tap, drawn); // a pile of books in the picture; its button is the name under it
    const button = event.target.closest("#ui button, #say button"), action = button && !button.disabled && Object.keys(ACTIONS).find(name => button.dataset[name] !== undefined);
    if (action) ACTIONS[action](button.dataset[action], button);
  });
  document.addEventListener("scroll", onScroll, { capture: true, passive: true });
  IslesSwipe.listen($("#ui"), ".islands", () => world && $("#world canvas"));
  const bar = IslesPull.listen($("#ui"), { geometry: () => DayView.band(IslesDraw.kit(model.look), model), bar: () => DayView.barAt(model), move: pullTo, done: letGo, pick: pickUp, slide: slideTo, drop: putDown, toss });
  document.addEventListener("submit", event => { event.preventDefault(); submit(event.target); });
  document.addEventListener("input", event => { if (event.target.name === "until" && model.place?.term) { if (state.playing) { stopGrowing(); $("[data-play]").textContent = "Watch it grow"; } regrow(shiftDate(model.place.term.from, Number(event.target.value))); } });
  document.addEventListener("change", event => {
    const { name, value, form } = event.target;
    if (name === "guide-kind") change({ kind: value || null });
    if (state.asking && form && Sheets[state.asking.kind]?.follow) for (const [other, to] of Object.entries(Sheets[state.asking.kind].follow(model, name, value))) form.elements[other].value = to;
  });
  document.addEventListener("toggle", event => { const { fold } = event.target.dataset ?? {}; if (fold) state.folds[event.target.open ? "add" : "delete"](fold); }, true); // stays open when the page is drawn again
  document.addEventListener("keydown", event => {
    const knob = event.target.closest?.(".knob"), by = { ArrowLeft: -10, ArrowDown: -10, ArrowRight: 10, ArrowUp: 10 }[event.key];
    if (knob && by) {
      event.preventDefault();
      slide(knob.dataset.knob, state.night[knob.dataset.knob] + by);
      clearTimeout(sliding);
      sliding = setTimeout(saveNight, 900);
    } else if (event.key === "Escape") {
      if (state.asking) close();
      else if (state.branch) location.hash = backTo;
      else if (PAGES.includes(state.tab)) location.hash = "#more";
    }
  });

  // ---- Start, and keeping up with the clock, other tabs and other devices ----

  function refresh() {
    if (bar.held) return; // under a finger nothing is drawn again; letting go does
    const before = model?.levels;
    draw();
    if (before) settle(before);
  }
  const keepUp = () => { if (state.asking?.kind === "passed" && model.today !== todayString()) return draw(); if (document.visibilityState === "visible" && !state.asking && !sliding && !state.playing && state.pull === undefined && !bar.held && drawKey() !== drawnAt) refresh(); };
  addEventListener("hashchange", route);
  addEventListener("storage", event => { if (event.key === null || event.key === STORAGE_KEY) refresh(); });
  document.addEventListener("visibilitychange", () => { keepUp(); if (document.visibilityState === "visible") askPassed(); });
  setInterval(keepUp, 20 * 1000);

  function startWorld() { // once three.js and the island files are in (they load deferred)
    const stage = $("#world"), lost = () => stage.classList.add("lost");
    try {
      world = IslandWorld.create(stage, { phone: matches("(hover: none), (max-width: 859px)"), calm: isCalm(), onLost: lost, onPick: id => { location.hash = id; }, onMoved: () => { $("#stray").hidden = false; } });
      world.setLayout("tall");
      world.show(IslesLand.plans(model.levels), false);
      world.cover(Boolean($(".page")));
      onScroll();
      world.setSky(root.dataset.sky, false);
      lamp = IslesLand.lamps(world);
      lightLamps();
    } catch (error) { // no WebGL, or offline before the files were saved: everything can still be ticked
      console.warn("The islands can't be drawn:", error);
      world = null;
      return lost();
    }
    aim();
    stage.classList.add("ready");
  }
  applyAppearance();
  route();
  document.addEventListener("DOMContentLoaded", startWorld);
  const shape = () => `${isWide()}${isShort()}`;
  let was = shape();
  new ResizeObserver(() => {
    if (shape() !== was || ($(".day") && roomFor() !== model.space.room)) { was = shape(); draw(); }
    measure();
    world?.resize();
  }).observe($("#app"));
  document.fonts?.ready.then(() => { if ($(".day") && !state.asking) draw(); measure(); world?.resize(); });

  return { refresh };
})();

function render() {
  applyAppearance(); // sync may have brought another look
  if (!onIslands()) return location.replace(classicPage(location.hash));
  IslesApp.refresh();
}
