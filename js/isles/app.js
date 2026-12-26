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
  const BRANCH_IDS = new Set(BRANCHES.map(b => b.id)), TABS = ["home", "planner", "more"];

  const state = { tab: "home", branch: null, part: null, week: false, view: "day", dayAt: null, asking: null, night: null }; // part and dayAt: null is now
  let model = null, world = null, lamp = null, undo = null, drawnAt = "", just = null, backTo = "#home"; // just: the id of what was ticked, for the one drawing after it

  const SKY = IslesSky.create({ calm: isCalm });

  // ---- Drawing ----

  function look() {
    const chosen = loadSettings().look;
    return chosen === "tile" ? "tile" : "lantern";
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
    const all = { ...state, look: look(), events, today, now, part: state.part ?? time.part, dayAt: state.dayAt ?? today, levels: Isles.levels(events), aside: isWide() && !isShort(), just, backTo };
    if (all.look === "lantern" && (state.branch || state.tab === "more")) all.sky = Places.sky(events, today, now);
    if (all.sky && state.branch) {
      all.place = Places.of(state.branch, events, today, now);
      all.place.turned = just === "read" && Scenes.hills(all.place.share) > Scenes.hills(model.place.share);
    }
    return all;
  }
  const drawKey = () => { const now = Isles.clock(); return [todayString(), Isles.dayNow(todayString(), now).part, state.tab === "planner" ? now : Math.floor(now / 15)].join(); };

  const KEYS = ["log", "pick", "part", "week", "view", "day", "move", "knob", "sleep", "close", "clear"];
  function focusMark() {
    const el = document.activeElement?.closest?.("#ui button, #ui a");
    if (!el) return null;
    const key = KEYS.find(k => el.dataset[k] !== undefined);
    return key ? `#ui [data-${key}="${CSS.escape(el.dataset[key])}"]` : el.hash ? `#ui a[href="${el.hash}"]` : null;
  }
  let drawnAsking = null; // the question on screen, so a redraw from sync keeps what is typed in it
  function draw(arrive) {
    const field = state.asking && state.asking === drawnAsking ? $("#ui .field input") : null, typing = field === document.activeElement;
    const focus = focusMark(), page = $(".page"), was = page && { css: page.className, top: page.scrollTop };
    model = buildModel();
    drawnAt = drawKey();
    const sky = FARDS[state.branch || state.tab !== "home" ? Isles.dayNow(model.today, model.now).part : model.part].id;
    Object.assign(root.dataset, { sky, look: model.look, view: state.branch ? (model.place ? "place" : "island") : state.tab, side: String(isWide() && (model.look === "tile" || isShort())) });
    const ui = $("#ui");
    ui.style.setProperty("--clock", `${-(performance.now() / 1000 % 10)}s`); // the lanterns go on swaying from where they were
    ui.innerHTML = IslesViews.screen(model);
    $("#world").inert = Boolean($(".page"));
    world?.cover(Boolean(model.sky));
    if (model.sky) SKY.show({ days: model.sky.shown, levels: model.levels }, arrive === true);
    if (model.sky && !state.branch) greetDay();
    if (was && $(".page")?.className === was.css) $(".page").scrollTop = was.top;
    if ($(".cordline")) paintDay();
    if (focus) $(focus)?.focus({ preventScroll: true });
    drawnAsking = state.asking;
    if (field) {
      $("#ui .field input").value = field.value;
      if (typing) $("#ui .field input").focus({ preventScroll: true });
    }
    document.title = `${state.branch ? BRANCHES.find(b => b.id === state.branch).name : state.tab === "planner" ? "Planner" : state.tab === "more" ? "All branches" : FARDS[model.part].name} · Gamifying Life`;
    $('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue("--behind").trim();
    world?.setSky(sky, true);
    measure();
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

  // Behind the Planner is the day's own sky: each prayer's colour sits at that prayer's row.
  const DAY_SKY = { lantern: ["#2b3163", "#1d4c73", "#28556a", "#4d3060", "#141c36"], tile: ["#8f8fbf", "#8fc6ea", "#efcf96", "#d98a7c", "#2a3558"] };
  function paintDay() {
    const line = $(".cordline"), top = line.getBoundingClientRect().top;
    line.style.setProperty("--sky", `linear-gradient(${$$(".cordline [data-hour]").map((li, i) => `${DAY_SKY[model.look][i]} ${Math.round(li.getBoundingClientRect().top - top + 28)}px`).join(", ")})`);
  }

  // Tell the islands how much of the screen the controls cover, so they sit in what is left.
  const cover = px => root.style.setProperty("--covered", `${Math.round(px)}px`);
  function measure() {
    const app = $("#app").getBoundingClientRect(), nav = $(".pages").getBoundingClientRect();
    if ($(".page")) return cover(app.bottom - ($(".low.over")?.getBoundingClientRect().top ?? nav.top));
    const high = $(".high").getBoundingClientRect(), low = $(".low").getBoundingClientRect(), side = root.dataset.side === "true", wide = isWide();
    cover(app.bottom - (side ? nav.top : low.top));
    if (!world) return;
    const inset = side
      ? { top: isShort() ? 34 : 60, left: low.right - app.left + 24, right: 24, bottom: app.bottom - nav.top + 12 }
      : { top: (wide ? 0 : high.bottom - app.top) + (state.branch ? 8 : wide ? 60 : 50), left: wide ? 40 : 10, right: wide ? 40 : 10, bottom: app.bottom - low.top + (model.look === "tile" ? 16 : -10) };
    const free = { w: app.width - inset.left - inset.right, h: app.height - inset.top - inset.bottom };
    if (!state.branch) world.setLayout(free.w > free.h * 1.8 ? "rows" : app.width > app.height ? "wide" : free.h > free.w * 1.35 ? "tower" : "tall");
    world.setInset(inset);
  }
  function aim() {
    measure();
    $("#stray").hidden = true;
    if (!world || $(".page")) return;
    state.branch ? world.flyTo(state.branch) : world.overview();
  }

  // ---- Going somewhere ----

  function route() {
    const to = location.hash.slice(1), branch = BRANCH_IDS.has(to) ? to : null;
    if (branch !== state.branch || !branch) backTo = !branch ? backTo : look() === "lantern" && state.tab === "more" && !state.branch ? "#more" : "#home";
    Object.assign(state, { branch, tab: branch || !TABS.includes(to) ? "home" : to, part: null, week: false, view: "day", dayAt: null, asking: null, night: null });
    hush();
    draw(true);
    aim();
    if ($(".planner")) toNow();
  }
  function toNow() {
    const now = $(".nowline"), page = $(".page");
    page.scrollTop = now ? now.offsetTop - page.clientHeight * 0.45 : 0;
  }
  function change(next) { // the same place, seen another way
    Object.assign(state, next);
    draw();
    aim();
  }

  // ---- Saving ----

  // Its light leaves the lantern (or the tile leaves the hand) and goes to the island it belongs to.
  function send(from, branch) {
    if (!from || !world || isCalm() || $(".page")) return;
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
    const thing = things().get(id);
    if (!thing || thing.closed) return;
    if (thing.sheet) return open(thing.sheet, thing);
    save(thing.step, { branch: thing.branch, up: !isDoneMore(thing), words: thing.pileFrom ? `The ${thing.name} pile starts ${thing.pileFrom}. Added to your island` : `${thing.name} ${stepWord(thing)}`, from, prayer: thing.prayer, id });
    if (!isDoneMore(thing) && !isCalm()) $(`#ui [data-log="${CSS.escape(id)}"] .hang`)?.animate([{ rotate: "0deg" }, { rotate: "7deg" }, { rotate: "-5deg" }, { rotate: "3deg" }, { rotate: "0deg" }], { duration: 1100, easing: "ease-out" });
  }
  // Water and a pile of books go on past their goal; everything else that is full is taken back by a tap.
  const isDoneMore = thing => (thing.id === "water" ? thing.done >= DIET.water.bonusUpTo : !thing.id.startsWith("pile-") && Isles.isFull(thing));
  const stepWord = thing => (isDoneMore(thing) ? "taken back" : thing.prayer ? "prayed" : thing.of > 1 ? "added" : "done");
  function things() { // everything that can be tapped on this screen, by id
    const { events, today, now, dayAt } = model;
    const list = state.tab === "planner"
      ? [...Isles.dayRows(events, dayAt, now).map(r => r.thing && { ...r.thing, name: r.name }), ...Object.values(Isles.comingUp(events, today)).flat().flatMap(g => g.things), ...Isles.comingUp(events, weekStart(dayAt), 7).next.flatMap(g => g.things)]
      : state.branch ? [...(model.place ? Places.taps(state.branch, events, today, now) : []), ...Isles.thingsOn(state.branch, events, today, now)] : Isles.partOfDay(model.part, events, today, now);
    return new Map(list.filter(Boolean).map(t => [t.id, t]));
  }

  // ---- Questions ----

  const SHEET = { page: "page", spend: "spend", deposit: "deposit", meal: "meal", prayer: "prayer", person: "person" };
  let askedFrom = null; // where focus goes back to
  function open(kind, thing, more = {}) {
    askedFrom ??= focusMark() ?? `#ui [data-log="${CSS.escape(thing.id)}"]`;
    if (kind === "deposit" && !currentGoal(model.events)) return location.assign("money.html"); // a goal comes first
    hush();
    change({ asking: { kind: SHEET[kind] ?? kind, thing, ...more } });
    ($("#ui .field input") ?? $("#ui [data-pick]"))?.focus({ preventScroll: !$("#ui .field input") });
  }
  function close() {
    const back = askedFrom;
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
    if (kind === "meal") return answer(list => logSaveDiet(list, date, { [thing.id]: id }), { branch, up: !thing.rating, words: `${thing.name}, ${id}`, from });
    if (kind === "prayer") {
      const extra = Isles.prayerExtras(model.events, thing.prayer.id, date).find(e => e.id === id), full = Isles.isFull(extra);
      return save(extra.step, { branch, up: !full, words: `${thing.name}, ${extra.name.toLowerCase()} ${full ? "taken back" : "added"}`, from });
    }
    if (kind === "person") {
      const was = model.events.some(e => isContact(e) && e.date === date && e.name === thing.name && e.kind === id);
      return save(list => logToggleContact(list, thing.name, id, date), { branch, up: !was, words: was ? `${thing.name} taken back` : `${thing.name} ${KIND_VERBS[id]}`.replace(/^(.*) (\w+)$/, (_, name, verb) => `You ${verb} ${name}`), from });
    }
    if (id === "none") return answer(list => logToggleNoSpend(list, date), { branch, up: !Isles.isFull(thing), words: model.events.some(isNoSpendOn(date)) ? "Taken back" : "Nothing spent today", from });
    open("amount", thing, { category: MONEY.categories.find(c => c.id === id) });
  }
  function clear() {
    const { kind, thing } = model.asking, date = thing.date ?? model.today;
    if (kind === "meal") answer(list => logSaveDiet(list, date, { [thing.id]: undefined }), { branch: "health", words: `${thing.name} taken back` });
    else answer(thing.step, { branch: thing.branch, words: `${thing.name} unticked` });
  }
  function submit(form) {
    const { kind, thing, category } = model.asking, text = form.elements.value.value, date = model.today, wrong = words => { $("#ui .wrong").textContent = words; form.elements.value.focus(); };
    if (kind === "page") {
      const page = Number(text), { book } = thing;
      if (!Number.isInteger(page) || !text.trim() || page < 1 || page > book.pages) return wrong(`Type a page from 1 to ${book.pages}`);
      return answer(list => logSavePage(list, date, book.id, page), { branch: "personal", up: true, words: `Page ${page}`, from: form, id: "read" });
    }
    const cents = parseCents(text);
    if (cents === null) return wrong("Type an amount, like 8.50");
    if (kind === "deposit") return answer(list => logAddDeposit(list, date, cents), { branch: "money", up: true, words: `${dollars(cents)} saved`, from: form, id: "saving" });
    answer(list => logAddSpend(list, date, cents, category.id, ""), { branch: "money", up: true, words: `${dollars(cents)}, ${category.name.toLowerCase()}`, from: form });
  }

  // ---- A quiet line of words, with Undo ----

  let quiet = 0;
  function say(text, { prayer, undo: canUndo } = {}) {
    const box = $("#say"), masjid = prayer && !Isles.prayerThing(model.events, prayer, model.today, model.now).gold && Isles.isFull(Isles.prayerThing(model.events, prayer, model.today, model.now));
    box.innerHTML = `<span role="status"></span>${masjid ? `<button type="button" data-masjid="${prayer.id}">At the masjid</button>` : ""}${canUndo ? '<button type="button" data-undo>Undo</button>' : ""}`;
    box.firstChild.textContent = text;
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

  // ---- Taps and keys ----

  const ACTIONS = { // data attribute → what it does
    log: (id, from) => tick(id, from), pick: (id, from) => pick(id, from), close, clear, undo: () => { hush(); takeBack(); }, masjid: atMasjid, sleep: saveNight,
    part: n => change({ part: Number(n), asking: null }), week: () => change({ week: !state.week, asking: null }),
    view: view => { change({ view, dayAt: null }); view === "day" ? toNow() : ($(".page").scrollTop = 0); },
    day: dayAt => { change({ view: "day", dayAt }); toNow(); },
    move: n => { change({ dayAt: shiftDate(model.dayAt, Number(n)) }); if (state.view === "day") toNow(); },
  };
  document.addEventListener("click", event => {
    const tab = event.target.closest(".pages a");
    if (tab && tab.hash === (location.hash || "#home")) return route(); // the tab you are on starts it over
    if (event.target.closest("#stray")) return aim();
    const star = event.target.closest("[data-fly]"), drawn = event.target.closest(".stage [data-tap]");
    if (star && !event.metaKey && !event.ctrlKey) { event.preventDefault(); return SKY.fly(star.dataset.fly, () => { location.hash = star.dataset.fly; }); }
    if (drawn) return tick(drawn.dataset.tap, drawn); // a pile of books in the picture; its button is the name under it
    const button = event.target.closest("#ui button, #say button"), action = button && !button.disabled && Object.keys(ACTIONS).find(name => button.dataset[name] !== undefined);
    if (action) ACTIONS[action](button.dataset[action], button);
  });
  document.addEventListener("submit", event => { event.preventDefault(); submit(event.target); });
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
    }
  });

  // ---- Start, and keeping up with the clock, other tabs and other devices ----

  function refresh() {
    const before = model?.levels;
    draw();
    if (before) settle(before);
  }
  const keepUp = () => { if (document.visibilityState === "visible" && !state.asking && !sliding && drawKey() !== drawnAt) refresh(); };
  addEventListener("hashchange", route);
  addEventListener("storage", event => { if (event.key === null || event.key === STORAGE_KEY) refresh(); });
  document.addEventListener("visibilitychange", keepUp);
  setInterval(keepUp, 20 * 1000);

  function startWorld() { // once three.js and the island files are in (they load deferred)
    const stage = $("#world"), lost = () => stage.classList.add("lost");
    try {
      world = IslandWorld.create(stage, { phone: matches("(hover: none), (max-width: 859px)"), calm: isCalm(), onLost: lost, onPick: id => { location.hash = id; }, onMoved: () => { $("#stray").hidden = false; } });
      world.setLayout("tall");
      world.show(IslesLand.plans(model.levels), false);
      world.cover(Boolean(model.sky));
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
    if (shape() !== was) { was = shape(); draw(); } else if ($(".cordline")) paintDay();
    measure();
    world?.resize();
  }).observe($("#app"));
  document.fonts?.ready.then(() => { measure(); world?.resize(); });

  return { refresh };
})();

function render() {
  applyAppearance(); // sync may have brought another look
  if (!onIslands()) return location.replace(classicPage(location.hash));
  IslesApp.refresh();
}
