// Browser checks for islands.html (layout, contrast, taps). In its console: (0,eval)(await (await fetch("/tools/isles-check.js")).text());
// then await T.behave(), await T.all(), await T.allFlat(). Each returns only what is wrong. all and allFlat take ["lantern"] or ["tile"] for one look;
// T.part = [0, 3] first checks only a third of the screens (then [1, 3] and [2, 3]), so that several browsers can share the work.
(() => {
  const nap = ms => new Promise(r => setTimeout(r, ms)), $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const real = window.__real ??= { load: loadEvents, save: saveEvents, settings: loadSettings, today: todayString, clock: Isles.clock };
  let store = structuredClone(real.load()), look = "lantern", motion = null;
  window.T = {
    on() { loadEvents = () => store; saveEvents = e => { store = withIds(e); }; loadSettings = () => ({ ...real.settings(), look, ...(motion ? { motion } : {}) }); },
    set(o) { if (o.look) look = o.look; if (o.motion !== undefined) motion = o.motion; if (o.events) store = structuredClone(o.events); if (o.day) todayString = () => o.day; if (o.at !== undefined) Isles.clock = () => o.at; render(); },
    get store() { return store; }, real, nap,
  };
  T.on();
  T.WORDS = { long: [["person", "Aunt Shaheena"], ["person", "Muhammad Abdurrahman"], ["person", "Amina"], ["person", "Zain"], ["person", "Uncle Farooq"], ["person", "Hassan"]].map(([activity, name], i) => ({ id: "p" + i, date: "2026-10-01", activity, name, group: "family", rhythm: "weekly" })) };
  const SCREENS = [["home"], ["home", "today"], ["home", "further"], ["home", "furthest"], ["home", "over"], ["home", "before"], ["home", "beforehand"], ["deen"], ["deen", "week"], ["health"], ["health", "week"], ["health", "lunch"], ["academics"], ["academics", "week"], ["money"], ["money", "spending"], ["money", "food"], ["people"], ["people", "week"], ["chores"], ["chores", "week"], ["personal"], ["planner"], ["planner", "week"], ["planner", "next"], ["planner", "all"], ["planner", "?own"], ["more"], ["deen", "isha"], ["deen-full"], ["money", "?goal"], ["money", "?budget"], ["money", "?edit-spend"], ["money", "?one-deposit"], ["people", "?people"], ["people", "?edit-person"], ["people", "?new-date"], ["people", "?date"], ["chores", "?new-chore"], ["chores", "?chore"], ["personal", "?new-book"], ["personal", "?book"], ["health", "yesterday"], ["academics", "exams"], ["review"], ["review", "opened"], ["review", "last"], ["review", "ahead"], ["study"], ["study", "every"], ["rewards"], ["rewards", "?new-reward"], ["rewards", "?reward"], ["settings"], ["settings", "?spreadsheet"]];
  T.type = line => { const f = $("form[data-plan]"); f.elements.line.value = line; f.requestSubmit(); };
  T.go = async (to, extra) => {
    if (location.hash === "#" + to) $(`.pages a[href="#${to}"]`)?.click(); else location.hash = to;
    await nap(30); if (location.hash === "#" + to) dispatchEvent(new Event("hashchange"));
    if (T.keep) return; const asks = $(".found input[name^=did-]"); if (asks) $("[data-close]").click(); // "Did you do these?" has its own check
    if (!extra) return;
    if (to === "home" && extra.startsWith("before")) { $(".high [data-yesterday]").click(); if (extra === "beforehand") $(".front").scrollTop = $(".whole").offsetTop; return; } // yesterday, and all of it
    const down = { today: 1, further: 1.8, furthest: 9, over: 1 }[extra]; // Home, scrolled: "over" also asks a question from there
    if (to === "planner" && (extra === "all" || extra === "?own")) { // everything a day can hold: something typed in, something fitted in, the bar pulled, all of it folded out
      if (!$('[data-ask^="own"]')) T.type("Dentist 5pm for 30 min");
      if (extra === "all") { $("[data-late]")?.click(); $("[data-fit]")?.click(); for (const s of ["[data-loose][aria-expanded=false]", "[data-earlier][aria-expanded=false]"]) $(s)?.click(); $("#say").classList.remove("on"); await nap(620); return; } // once the pills stand still
    }
    if (down) { $(".front").scrollTop = $(".front").clientHeight * down; await nap(20); if (extra === "over") $('.whole [data-log="dinner"]').click(); }
    else if (extra[0] === "?") $(`[data-ask^="${extra.slice(1)}"]`)?.click(); else if (extra === "yesterday") $(".today [data-date]")?.click(); else if (extra === "exams") $("details > summary")?.click();
    else if (extra === "opened") $("[data-open]").click(); else if (extra === "last") $(".step [data-wk]").click(); else if (extra === "ahead") $("[data-fold] > summary").click(); else if (extra === "every") $('.count-line [data-course]').click();
    else if (extra === "week" && to !== "planner") $("[data-week]")?.click(); else if (to === "planner") $(`[data-view="${extra}"]`).click();
    else if (extra === "food") { $('[data-log="spending"]').click(); $('[data-pick="food"]').click(); }
    else if (extra === "isha") { const at = Isles.clock; Isles.clock = () => 1400; render(); if (!Isles.isFull(Isles.prayerThing(store, Isles.FARDS[4], todayString(), 1400))) $('[data-log="isha"]').click(); $('[data-log="isha"]').click(); Isles.clock = at; }
    else $(`[data-log="${extra}"]`).click();
  };
  T.looks = () => {
    const out = [], app = $("#app").getBoundingClientRect(), page = $(".page") ?? ($(".front")?.scrollTop > 60 ? $(".front") : null), bottom = $(".pages").getBoundingClientRect().top;
    for (const el of $$("#ui :is(button, a, input, textarea, select, summary)")) {
      const r = el.getBoundingClientRect(), t = (el.getAttribute("aria-label") ?? el.textContent).trim().slice(0, 22);
      if (!r.width) continue;
      if (r.width < 43.5 || r.height < 43.5) out.push(`small ${t} ${r.width.toFixed()}x${r.height.toFixed()}`);
      if (r.left < app.left - 1 || r.right > app.right + 1) out.push(`off side ${t}`);
      if (!page && !el.closest(".whole") && (r.top < app.top - 1 || r.bottom > app.bottom + 1)) out.push(`off ${t}`);
      const f = el.querySelector(".face"); if (f && f.scrollHeight > f.clientHeight + 6) out.push(`clipped ${t}`);
      for (const b of el.querySelectorAll("b, small")) if (el.matches(".lantern") && b.scrollWidth > el.clientWidth + 1) out.push(`wide ${t}`);
      const over = el.closest(".over");
      if (!el.disabled && !($(".over") && !over && !el.closest(".pages")) && r.top > (page && !over && !el.closest("header, .pages") ? Math.max(app.top, ((page.matches(".front") ? $(".bar") : $(".page > header"))?.getBoundingClientRect().bottom ?? app.top)) : app.top) && r.bottom < ((page || el.closest(".whole")) && !el.closest(".pages") ? bottom : app.bottom)) { const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (hit && !el.contains(hit) && !hit.contains(el)) out.push(`covered ${t} by ${hit.className?.baseVal ?? hit.className}`); }
    }
    for (const tile of $$(".piece")) { // words over a tile's slanted sides, and answers with no tile to be seen
      const land = tile.querySelector(".land").getBoundingClientRect(), k = land.width / 100, name = tile.querySelector("b").textContent;
      for (const el of tile.querySelectorAll("b, small")) {
        const q = document.createRange(), week = el.querySelector(".week"); q.selectNodeContents(el); if (week && getComputedStyle(week).position === "absolute") q.setEndBefore(week); // only read aloud there
        for (const line of q.getClientRects()) {
          const half = y => (49 - Math.abs((y - land.top) / k - 43.3) * 24 / 42.3) * k, mid = (line.top + line.bottom) / 2, reach = line.height * 0.28, room = Math.min(half(mid - reach), half(mid + reach)), over = Math.max(line.right, 2 * (land.left + land.width / 2) - line.left) - land.left - land.width / 2 - room;
          if (over > 0.5) out.push(`pokes out ${name}: ${el.textContent.slice(0, 24)} by ${over.toFixed(1)}`);
        }
      }
      const text = tile.querySelector("b").firstChild; for (const word of name.matchAll(/\S+/g)) { const q = document.createRange(); q.setStart(text, word.index); q.setEnd(text, word.index + word[0].length); if (new Set([...q.getClientRects()].map(r => Math.round(r.top))).size > 1) out.push(`split word ${word[0]}`); }
      if (tile.closest(".ask") && tile.getAttribute("aria-pressed") !== "true" && getComputedStyle(tile.querySelector(".top")).fill === getComputedStyle(tile.closest(".ask")).backgroundColor) out.push(`can't be seen: ${name}`);
    }
    for (const b of $$(".hours button")) { const r = b.querySelector("svg").getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (!$(".ask") && hit && !b.contains(hit) && !hit.contains(b)) out.push(`covered marker ${b.textContent}`); }
    const texts = $$(".mobile :is(b, small, .hours span:not(.sr)), .string :is(b, small), .knob span, .night p, .answers > *, .ask h2").filter(e => !$(".over") || e.closest(".over")).map(e => { const q = document.createRange(); q.selectNodeContents(e); return [e.textContent, q.getBoundingClientRect(), e.closest("button, a") ?? e]; });
    texts.forEach(([a, x, p], i) => texts.slice(i + 1).forEach(([b, y, s]) => { if (p !== s && Math.min(x.right, y.right) - Math.max(x.left, y.left) > -2 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 3) out.push(`text ${a} on ${b}`); }));
    for (const e of $$(".page, .front, .over")) if (getComputedStyle(e).pointerEvents === "none" && !(e.matches(".front") && matchMedia("(hover: hover) and (pointer: fine)").matches)) out.push(`an iPhone can't scroll ${e.className}`);
    for (const e of $$(".page, .front, .over")) if (getComputedStyle(e).overscrollBehaviorY !== "none") out.push(`an iPhone stretches ${e.className} past its end, bar and all`);
    if (page && page.scrollWidth > page.clientWidth + 1) out.push("page scrolls sideways");
    const low = $(".low:not(.over)")?.getBoundingClientRect(), high = $(".high")?.getBoundingClientRect();
    if (low && high) { const gap = low.top + (look === "lantern" ? 40 : 0) - high.bottom; if (gap < 0 && low.right > high.left && low.left < high.right) out.push(`header meets controls ${(-gap).toFixed()}`); }
    return out;
  };
  const each = async (check, looksToo = ["lantern", "tile"]) => { const o = {}; for (const l of looksToo) { T.set({ look: l }); for (const [to, extra] of SCREENS.filter((_, i) => !T.part || i % T.part[1] === T.part[0])) { try { await T.go(to, extra); } catch (e) { o[[l, to, extra].join(" ")] = [String(e)]; continue; } await nap(40); const x = check(); if (x.length) o[[l, to, extra].filter(Boolean).join(" ")] = x; } } await T.go("home"); return o; };
  T.all = async (looks = ["lantern", "tile"]) => { $("#say").classList.remove("on"); const kept = structuredClone(store), o = await each(T.looks, looks); for (const l of looks) { T.set({ look: l }); await T.go("home"); for (const p of [0, 1, 2, 3, 4]) { $(`.hours [data-part="${p}"]`).click(); await nap(40); const x = T.looks(); if (x.length) o[`${l} home ${p}`] = x; } } T.set({ events: kept }); return [`${innerWidth}x${innerHeight}`, o]; };
  T.flat = () => { // text on solid backgrounds that is hard to read
    const cv = T.cv ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true }), P = c => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data]; };
    const L = c => { const f = c.map(v => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; }, out = new Set(), night = P(getComputedStyle($(".pages")).backgroundColor);
    for (const e of $$("#ui *")) {
      const t = [...e.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()).map(n => n.textContent.trim()).join(" "); if (!t || e.closest(".sr, .high, .hours, svg")) continue;
      let bg = null; const tile = e.closest(".piece"); if (tile) bg = P(getComputedStyle(tile.querySelector(".fill") ?? tile.querySelector(".top")).fill); else { let n = e; while (n && n.id !== "ui") { if (n.matches(".day") && look === "lantern") { bg = P("#1d4c73"); break; } const c = P(getComputedStyle(n).backgroundColor); if (c[3] > 250) { bg = c; break; } n = n.parentElement; } bg ??= night; }
      const a = L(P(getComputedStyle(e).color).slice(0, 3)), b = L(bg.slice(0, 3)), k = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); if (k < 4.5) out.add(`${t.slice(0, 18)} ${k.toFixed(2)}`);
    }
    return [...out];
  };
  T.allFlat = async (looks, times = [470, 830, 940, 1060, 1300]) => { const o = {}, kept = structuredClone(store); for (const at of times) { T.set({ at }); for (const [k, v] of Object.entries(await each(T.flat, looks))) o[`${at} ${k}`] = v; } T.set({ events: kept }); return o; };
  T.behave = async () => {
    const bad = [], day = "2026-11-18"; todayString = () => day; Isles.clock = () => 941; T.set({ events: T.WORDS.long.concat([{ id: "g", date: "2026-10-01", activity: "savings-goal", name: "Laptop <i>", cents: 90000 }, { id: "bk", date: "2026-10-02", activity: "book", id: "bk", title: "Dune & co", pages: 400 }]) });
    for (const l of ["lantern", "tile"]) {
      T.set({ look: l }); const start = structuredClone(store), ok = (w, t) => { if (!t) bad.push(`${l}: ${w}`); }, tap = s => { const e = $(s); if (!e) return bad.push(`${l}: missing ${s}`); e.click(); }, has = f => store.some(f), n = f => store.filter(f).length, said = () => $("#say").textContent;
      const fill = v => { const f = $("#ui form"); f.elements.value.value = v; f.requestSubmit(); };
      await T.go("home");
      tap('[data-log="asr"]'); ok("asr saved", has(e => e.prayer === "asr" && e.set === "fard" && e.date === day)); ok("asr words " + said(), /^Asr prayed, \d+ XP\./.test(said())); tap("[data-masjid]"); ok("masjid", has(e => e.prayer === "asr" && e.masjid));
      tap('[data-log="asr"]'); ok("extras open", $(".ask")); tap('[data-pick="onTime"]'); ok("stays open", $(".ask")); ok("on time", has(e => e.prayer === "asr" && e.onTime)); tap('[data-pick="sunnah-before"]'); ok("sunnah", has(e => e.prayer === "asr" && e.set === "sunnah-before")); tap("[data-clear]"); ok("unticked", !has(e => e.prayer === "asr" && e.set === "fard") && !$(".ask")); tap("[data-undo]"); ok("undo", has(e => e.prayer === "asr" && e.set === "fard"));
      tap('[data-log="water"]'); ok("water", store.find(e => e.activity === "diet")?.water === 1); tap("[data-undo]"); ok("water undo", !store.find(e => e.activity === "diet")?.water);
      tap('[data-part="3"]'); ok("sky", document.documentElement.dataset.sky === "maghrib"); ok("maghrib waits", $('[data-log="maghrib"]').disabled);
      tap('[data-log="dinner"]'); tap('[data-pick="junk"]'); ok("dinner", store.find(e => e.activity === "diet")?.dinner === "junk" && !$(".ask")); tap('[data-log="dinner"]'); tap("[data-clear]"); ok("not eaten", !store.find(e => e.activity === "diet")?.dinner);
      await T.go("health"); const bed = $('[data-knob="bed"]').getAttribute("aria-valuetext"); $('[data-knob="bed"]').dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true })); ok("knob moves", $('[data-knob="bed"]').getAttribute("aria-valuetext") !== bed); await nap(1100); ok("sleep saved", has(e => e.activity === "sleep" && e.date === day)); ok("no question left", !$("[data-sleep]"));
      await T.go("money"); tap('[data-log="spending"]'); tap('[data-pick="food"]'); fill("abc"); ok("bad amount told", $(".wrong").textContent.includes("8.50") && !has(e => e.activity === "spend")); fill("8.50"); ok("spend", store.find(e => e.activity === "spend")?.cents === 850 && store.find(e => e.activity === "spend")?.category === "food"); tap('[data-log="spending"]'); tap('[data-pick="none"]'); ok("no-spend", has(e => e.activity === "no-spend")); tap('[data-log="saving"]'); ok("goal escaped", !$("#ui h2 i, #ui p i") && $(".over h2, #ui .low h2").textContent.includes("Laptop <i>")); fill("20"); ok("deposit", has(e => e.activity === "deposit" && e.cents === 2000));
      await T.go("people"); tap('[data-log="person-Amina"]'); tap('[data-pick="call"]'); ok("call", has(e => e.activity === "contact" && e.name === "Amina" && e.kind === "call")); ok("said " + said(), said().startsWith("You called Amina")); tap("[data-close]"); ok("closed", !$("[role=dialog]"));
      await T.go("personal"); tap('[data-log="read"]'); fill("500"); ok("page limit", $(".wrong").textContent.includes("400")); fill("30"); ok("page", has(e => e.activity === "read" && e.page === 30)); tap('[data-log="journal"]'); ok("journal", has(e => e.activity === "journal")); tap('[data-log="friends"]'); ok("friends", n(e => e.activity === "friends") === 1);
      await T.go("chores"); const c = $("[data-log]").dataset.log; tap(`[data-log="${c}"]`); ok("chore", has(e => e.activity === "chore"));
      if (l === "lantern") { // the pictures: a room, a pile of books, and a hold that is only ever added
        ok("room lit", $(`.rooms [data-log="${c}"]`).getAttribute("aria-pressed") === "true"); await T.go("academics"); const pile = $("[data-tap]").dataset.tap, blocks = () => n(e => e.activity === "study"); $("[data-tap]").dispatchEvent(new MouseEvent("click", { bubbles: true })); ok("book on the pile", blocks() === 1); tap(`[data-log="${pile}"]`); ok("second book", blocks() === 2); tap("[data-undo]"); ok("book taken back", blocks() === 1);
        await T.go("people"); ok("window lit", $('.house [data-log="person-Amina"]').classList.contains("lit")); await T.go("health"); tap('[data-log="workout"]'); ok("first hold", $(".under h2").textContent.startsWith("1 of 12")); tap("[data-undo]");
      }
      await T.go("academics"); tap('[data-log="study-phys"]'); ok("study", has(e => e.activity === "study" && e.course === "phys"));
      await T.go("planner"); $("[data-earlier]")?.click(); const b = $(':is(.before, .stairs) [data-log][data-land="academics"]:not(.exam)'); b.click(); ok("block", has(e => e.block === b.dataset.log)); tap('.lamps [data-log="asr"]'); ok("asks over the planner", $(".over")); tap("[data-close]"); tap('[data-view="next"]'); const d = $(".due"); d.click(); ok("due", has(e => e.activity === "deadline" && `due-${e.deadline}` === d.dataset.log)); tap("[data-undo]"); ok("due undo", !has(e => e.activity === "deadline")); tap('[data-view="week"]'); tap('[data-day="2026-11-19"]'); ok("another day", $(".page h1").textContent === "Thursday"); ok("future not tickable", !$(".stairs .pill[data-log]:not(:disabled, .exam)")); tap('[data-move="-1"]'); ok("step back", $(".page h1").textContent === "Today");
      // The day itself: the bar, fitting in, and what is typed. b is ticked, so it stays where it is.
      const pills = () => $$(".stairs .pill").map(p => p.dataset.id + p.querySelector("small").textContent).join(), calm = pills(), plans = () => store.filter(Plan.isOwn), key = k => $(".grip").dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true }));
      key("PageUp"); key("PageUp"); ok("bar label", $(".grip b").textContent === "Start 4:40"); ok("pills moved", pills() !== calm); await nap(1000); ok("bar saved", configValue(store, "planDay").start === 1000 && $("#say").textContent.startsWith("Starting at 4:40")); tap("[data-putback]"); ok("put back", pills() === calm && configValue(store, "planDay").start === null);
      const fit = $("[data-fit]").dataset.fit; tap("[data-fit]"); ok("fitted in", $(`.stairs [data-log="${fit}"]`)); tap("[data-out]"); ok("taken out", !$(`.stairs [data-log="${fit}"]`) && $(`[data-fit="${fit}"]`));
      T.type("Dentist 6pm for 30 min"); ok("typed", plans().length === 1 && $(`.stairs [data-log="own.${day}.${plans()[0].id}"]`)); tap(`.stairs [data-log="own.${day}.${plans()[0].id}"]`); ok("own ticked", has(e => e.activity === "planned" && e.block.startsWith("own."))); T.type("4pm"); ok("name asked for", plans().length === 1 && said().startsWith("Say what")); $("form[data-plan]").reset();
      tap('[data-ask^="own"]'); const sheet = $("#ui form.sheet"); ok("sheet has the cursor", sheet.contains(document.activeElement)); sheet.elements.name.value = "Eye <b>doctor"; sheet.elements.at.value = "18:30"; sheet.requestSubmit(); ok("own changed", plans()[0].name === "Eye <b>doctor" && plans()[0].at === "18:30" && !$(".day b b")); tap('[data-ask^="own"]'); tap("[data-clear]"); ok("own removed", !plans().length && !has(e => e.block?.startsWith("own."))); tap("[data-undo]"); ok("own undo", plans().length === 1);
      T.type("MATH lecture Mon Wed 7 to 7:50pm until Dec 9"); ok("comes back", $(".stairs").textContent.includes("MATH lecture") && $(".stairs .set[data-about^=own]")); tap("[data-about^=own]"); ok("about " + said(), said().startsWith("MATH lecture, 7:00 to 7:50")); T.type("nap 4pm for 20 min"); ok("told it moves: " + said(), said().includes("It moves when you start late")); const napAt = () => $$(".stairs .pill").find(p => p.textContent.includes("Nap"))?.querySelector("small").textContent; key("PageUp"); ok("typed things move", napAt() && napAt() !== "4:00 to 4:20"); await nap(1000); tap("[data-putback]"); T.keep = true; await T.go("home"); const did = () => $$(".found input[name^=did-]"); ok("asks at home", did().length > 0); const first = did()[0]?.name.slice(4), rest = did().slice(1).map(i => i.name.slice(4)); await T.go("planner"); ok("asks in the planner", did().length === rest.length + 1); if (did()[0]) { did()[0].checked = true; $(".found").closest("form").requestSubmit(); await nap(50); } T.keep = false; ok("ticked: " + said(), said().startsWith("1 done") && plannedTicks(store).has(first)); ok("nothing left behind", !Plan.passed(store, day, Isles.clock()).length && !did().length); tap("#say button"); await T.go("home"); tap(".high [data-yesterday]"); ok("home shows yesterday", $(".high h1").textContent === "Yesterday" && $$(".low [data-log]").length >= 3); tap(".low [data-log=isha]"); const lateIsha = store.find(e => e.prayer === "isha" && e.date === shiftDate(day, -1)); ok("isha goes in for yesterday", lateIsha?.backfilled); tap("#say button"); tap(".high [data-yesterday]"); ok("and back to today", $(".high h1").textContent !== "Yesterday"); await T.go("planner");
      const tossed = () => $$(".stairs .pill").find(p => p.textContent.includes("Nap")); tossed().dispatchEvent(new KeyboardEvent("keydown", { key: "Delete", bubbles: true })); ok("thrown away", !tossed() && said().startsWith("Nap removed")); tap("#say button"); ok("and back", tossed()); const napPill = () => $$(".stairs .pill").find(p => p.textContent.includes("Nap")); napPill().focus(); for (let i = 0; i < 2; i++) napPill().dispatchEvent(new KeyboardEvent("keydown", { key: "PageUp", bubbles: true })); const slid = napAt(); ok("one slides alone: " + slid, slid !== "4:00 to 4:20"); for (let i = 0; i < 80 && !said().startsWith("Nap is at"); i++) await nap(100); ok("slid is kept", napAt() === slid && said().startsWith("Nap is at")); tap("#say button"); ok("slid back", napAt() === "4:00 to 4:20"); T.set({ events: store.concat({ id: "yday", date: "2026-11-17", activity: "plan", name: "Call the bank", on: "2026-11-17", at: "20:00", long: 15 }) }); const came = () => $(`.stairs [data-log="own.2026-11-17.yday"]`); ok("came over from yesterday", came()?.getAttribute("aria-label").includes("from Tuesday")); came()?.click(); ok("ticked today", store.find(e => e.block === "own.2026-11-17.yday")?.date === day && came()?.classList.contains("lit"));
      T.type("buy milk"); ok("errand listed", $(".fit").textContent.includes("Buy milk"));
      await T.go("more"); tap(`:is(.branches, .map) a[href="#money"]`); await nap(450); ok("money open", $("h1")?.textContent === "Money" && $(".pages [aria-current]").textContent === "More"); document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); await nap(60); ok("escape", location.hash === (l === "tile" ? "#home" : "#more"));
      T.set({ events: start });
    }
    return bad;
  };
})();
