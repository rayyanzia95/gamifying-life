// "What did you do?": one box on Home that turns a sentence into normal logs. "prayed asr on time, 2 glasses of water
// and laundry" shows three chips, one per thing it understood; Enter saves them together, with one Undo.
// It is a list of patterns, not AI: it works offline and sends nothing anywhere. It never guesses: a part it doesn't
// know, a "didn't" or a "yesterday" becomes a grey chip that says so and saves nothing.
// hearLine() is pure (tests/home-say.test.js). Every change goes through the same writers the buttons use (log-*.js).
// Needs home-log.js (homeCommit, homeNow, homeButton), home-dust.js, the log-*.js writers, prayer-calc.js, config.js.

const SAY = { mostParts: 8, mostWater: 12, mostBlocks: 16, mostJuz: 30 };
const SAY_EXAMPLES = ["prayed asr on time and 2 glasses of water", "studied cmput for an hour, then laundry", "spent 12 on lunch", "half a juz of quran and journal"];

const NUMBER_WORDS = { half: 0.5, a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8 };

// The first number in the text, as digits or a word ("half" wins over the "a" in "half a juz"); null if there is none.
function sayNumber(text) {
  const digits = text.match(/\d+(?:\.\d+)?/);
  if (digits) return Number(digits[0]);
  if (/\bhalf\b/.test(text)) return NUMBER_WORDS.half;
  const word = text.match(/\b(an?|one|two|three|four|five|six|seven|eight)\b/);
  return word ? NUMBER_WORDS[word[1]] : null;
}

const says = (branch, label, change, more = {}) => ({ branch, label, change, ...more });
const cannot = reason => ({ reason });
const capital = text => text.charAt(0).toUpperCase() + text.slice(1);

// ---- One reader per kind of thing. Each gets the text and { events, today, now }, and returns says(), cannot() or null. ----

function hearPrayer(text, { events, today, now }) {
  const prayer = PRAYERS.find(p => new RegExp(`\\b${p.id === "dhuhr" ? "dhuhr|zuhr|duhr|dhur" : p.id}\\b`).test(text));
  if (!prayer) return null;
  const set = mainSet(prayer);
  if (!prayerOpen(prayer.id, today, now)) return cannot(`${prayer.name} opens at ${clock12(prayerOpensAt(prayer.id, today))}`);
  if (prayer.bonus) {
    return findPrayerEvent(events, prayer.id, set.id, today) ? cannot(`${prayer.name} is already ticked`)
      : says("deen", prayer.name, all => logTogglePrayer(all, prayer.id, set.id, today));
  }
  // Only what was said: "at the masjid" ticks masjid, not jama'ah. Jama'ah brings "on time" with it, as the button does.
  const extras = [
    /on time/.test(text) && { key: "onTime", name: "on time", write: logToggleOnTime },
    /jama|congregation/.test(text) && { key: "jamaah", name: "jama'ah", write: logToggleJamaah },
    /masjid|mosque/.test(text) && { key: "masjid", name: "masjid", write: (...args) => logToggleFlag(...args, "masjid") },
  ].filter(Boolean);
  const at = [prayer.id, set.id, today];
  return says("deen", [prayer.name, ...extras.map(e => e.name)].join(", "), all => {
    const ticked = findPrayerEvent(all, ...at) ? all : logTogglePrayer(all, ...at);
    return extras.reduce((list, extra) => (findPrayerEvent(list, ...at)[extra.key] ? list : extra.write(list, ...at)), ticked);
  });
}

function hearDeen(text, { events, today }) {
  if (/\b(quran|juz)\b/.test(text)) {
    const juz = Math.round((sayNumber(text) ?? 1) / QURAN.step) * QURAN.step;
    if (juz <= 0 || juz > SAY.mostJuz) return cannot("How many juz?");
    return says("deen", `Quran, ${juz} juz`, all => logSetTodayAmount(all, "quran", Math.min(todayRevision(all) + juz, QURAN.total)));
  }
  if (/\badhkar\b/.test(text)) {
    const time = /even|night/.test(text) ? "evening" : /morn/.test(text) ? "morning" : null;
    if (!time) return cannot("Morning or evening adhkar?");
    if (events.some(e => e.date === today && isAdhkar(e, time))) return cannot(`${capital(time)} adhkar is already ticked`);
    return says("deen", `${capital(time)} adhkar`, all => logToggleToday(all, e => isAdhkar(e, time), { activity: "adhkar", time }));
  }
  return null;
}

// Minutes said, in 30-minute blocks, rounded like a Planner block (at least one).
function hearStudy(text, { today }) {
  const names = { phys: /\bphys(ics)?\b/, cmput: /\b(cmput|comp(uting)?( sci\w*)?|coding|programming)\b/, econ: /\becon(omics)?\b/, astro: /\bastro(nomy)?\b/, study: /\bstudy skills\b/ };
  const course = ACADEMICS.courses.find(c => (names[c.id] ?? names[c.icon] ?? new RegExp(`\\b${c.short.toLowerCase()}\\b`)).test(text));
  if (!course) return /\bstud(y|ied|ying)\b/.test(text) ? cannot("Which course?") : null;
  const said = text.replace(/\b\d{3}\b/, ""), number = sayNumber(said); // "phys 124" is a name, not a number of minutes
  const minutes = /\bh(ou)?rs?\b|\dh\b/.test(said) ? (number ?? 1) * 60 : /block/.test(said) ? (number ?? 1) * ACADEMICS.blockMinutes : /\d/.test(said) ? number : ACADEMICS.blockMinutes;
  const blocks = Math.max(1, Math.round(minutes / ACADEMICS.blockMinutes));
  if (blocks > SAY.mostBlocks) return cannot("That's more than a day of studying");
  return says("academics", `${course.name}, ${blocks} block${blocks > 1 ? "s" : ""}`,
    all => Array.from({ length: blocks }).reduce(list => logAddBlock(list, today, course.id), all));
}

// "12.50", "$12": the amount shows on the chip, but the saved message only says "Spending".
function hearMoney(text, { events, today }) {
  if (/\b(no spend|no-spend|spent nothing|didn'?t spend)\b/.test(text)) {
    return events.some(isNoSpendOn(today)) ? cannot("No-spend day is already ticked") : says("money", "No spend today", all => logToggleNoSpend(all, today));
  }
  if (!/\b(spent|paid|bought|cost)\b|\$/.test(text)) return null;
  const amount = text.match(/\d+(?:\.\d{1,2})?/);
  const cents = amount && parseCents(amount[0]);
  if (!cents) return cannot("How much did you spend?");
  const kinds = { groceries: /grocer/, transport: /\b(bus|lrt|uber|taxi|gas|parking|transit)\b/, food: /\b(food|breakfast|lunch|dinner|coffee|snacks?|eating|restaurant|pizza|tims?)\b/, fun: /\b(fun|games?|movies?|tickets?)\b/ };
  const id = Object.keys(kinds).find(kind => kinds[kind].test(text)) ?? "other";
  const category = MONEY.categories.find(c => c.id === id);
  return says("money", `${dollars(cents)}, ${category.name}`, all => logAddSpend(all, today, cents, id, ""), { quiet: "Spending" });
}

const twoDigits = n => String(n).padStart(2, "0");

// "11 to 6:30", "10:45pm - 6am". Without am or pm: bed is the evening from 6 on, else after midnight; waking is the morning.
function hearSleep(text, { today }) {
  if (!/\b(slept|sleep|asleep|bed)\b/.test(text)) return null;
  const m = text.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s*(?:to|till|until|-|–)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/);
  if (!m) return cannot("Say when, like “slept 11 to 6:30”");
  const [, bedHour, bedMinute = "00", bedHalf, wakeHour, wakeMinute = "00", wakeHalf] = m;
  const hour = (h, half) => (Number(h) % 12) + (half === "pm" ? 12 : 0);
  if (Number(bedHour) > 12 || Number(wakeHour) > 12 || Number(bedMinute) > 59 || Number(wakeMinute) > 59) return cannot("Say when, like “slept 11 to 6:30”");
  const evening = Number(bedHour) >= 6 && Number(bedHour) < 12;
  const bed = `${twoDigits(hour(bedHour, bedHalf ?? (evening ? "pm" : "am")))}:${bedMinute}`;
  const wake = `${twoDigits(hour(wakeHour, wakeHalf ?? "am"))}:${wakeMinute}`;
  return says("health", `Slept ${clock12(toMinutes(bed))} to ${clock12(toMinutes(wake))}`, all => logSaveSleep(all, today, { bed, wake }));
}

function hearHealth(text, { events, today }) {
  if (/\b(water|glass(es)?)\b/.test(text)) {
    const glasses = Math.round(sayNumber(text) ?? 1);
    if (glasses < 1 || glasses > SAY.mostWater) return cannot("How many glasses?");
    return says("health", `Water +${glasses}`, all => logStepWater(all, today, glasses));
  }
  const meal = DIET.meals.find(m => new RegExp(`\\b${m.id}\\b`).test(text));
  if (meal) {
    const id = /\b(junk|fast food|pizza|burgers?|fries)\b/.test(text) ? "junk" : /\b(healthy|salad|good)\b/.test(text) ? "healthy" : /\b(okay|ok|fine|normal)\b/.test(text) ? "okay" : null;
    if (!id) return cannot(`Was ${meal.name.toLowerCase()} healthy, okay or junk?`);
    return says("health", `${meal.name}, ${id}`, all => logSaveDiet(all, today, { [meal.id]: id }));
  }
  if (/\bcreatine\b/.test(text)) return says("health", "Creatine", all => logSaveDiet(all, today, { creatine: true }));
  if (/\b(gym|work(ed)? ?out|lifted|exercised?|ran|run|jog(ged)?|swam)\b/.test(text)) {
    return events.some(e => isExercise(e) && e.date === today) ? cannot("A workout is already in today") : says("health", "Workout", all => logAddSession(all, today));
  }
  return null;
}

function hearPersonal(text, { events, today }) {
  if (/\bjournal(l?ed)?\b/.test(text)) {
    return events.some(e => e.activity === "journal" && e.date === today) ? cannot("Journal is already ticked") : says("personal", "Journal", all => logToggleJournal(all, today, true));
  }
  if (/\bpages?\b/.test(text)) {
    const book = currentBook(events), number = Math.round(sayNumber(text) ?? 0);
    if (!book) return cannot("Add a book on the Personal page first");
    if (number < 1) return cannot("How many pages?");
    const page = Math.min(/\b(on|to|at|reached) page\b/.test(text) ? number : currentPage(events, book.id) + number, book.pages);
    return says("personal", `${book.title}, page ${page}`, all => logSavePage(all, today, book.id, page));
  }
  if (/\btime alone|alone time\b/.test(text)) return says("personal", "Time alone", all => logAddWeekly(all, today, "alone"));
  if (/\bfriends?\b/.test(text)) return says("personal", "Friends", all => logAddWeekly(all, today, "friends"));
  return null;
}

// Someone on the People page, with what you did. "called mom and dad": a bare name takes the verb before it.
function hearPeople(text, { events, today }, previous) {
  const kind = /\b(call(ed)?|phoned|facetimed|talked|spoke)\b/.test(text) ? "call" : /\b(text(ed)?|messaged)\b/.test(text) ? "text" : /\b(visit(ed)?|saw)\b/.test(text) ? "visit" : null;
  const person = peopleList(events).find(p => ` ${text} `.includes(` ${p.name.toLowerCase()} `));
  if (!person) return kind ? cannot("They're not on your People page yet") : null;
  const did = kind ?? previous?.kind;
  if (!did) return cannot(`Called, texted or visited ${person.name}?`);
  if (!personKinds(person).some(k => k.id === did)) return cannot(`Visits aren't tracked for ${person.name}`);
  if (events.some(e => isContact(e) && e.date === today && e.name === person.name && e.kind === did)) return cannot(`${person.name} is already logged today`);
  return says("people", `${capital(KIND_VERBS[did])} ${person.name}`, all => logToggleContact(all, person.name, did, today), { kind: did });
}

// A chore by its name, its short name, or the word that sets it apart ("cleaned the desk", "folded clothes").
function hearChore(text, { events, today }) {
  const stems = words => words.toLowerCase().split(/\s+/).filter(w => !["clean", "the", "my", "clothes"].includes(w)).map(w => w.replace(/(ing|ed|es|s)$/, ""));
  const said = stems(text);
  const row = choresThisWeek(events, today).find(r => stems(r.chore.name).every(stem => said.some(w => w === stem)));
  if (!row) return null;
  return row.done ? cannot(`${row.chore.name} is done for this week`) : says("chores", row.chore.name, all => logAddChore(all, today, row.chore.id), { chore: row.chore.id });
}

// ---- The whole line ----

const SAY_READERS = [hearMoney, hearPrayer, hearDeen, hearSleep, hearStudy, hearPeople, hearHealth, hearPersonal, hearChore];

function hearPart(text, context, previous) {
  if (/\byesterday\b/.test(text) || (/\blast night\b/.test(text) && !/\bslept\b/.test(text))) return cannot("Only today works here");
  const money = hearMoney(text, context); // "no spend" is a thing you did, so it goes before the check for "no"
  if (money) return money;
  if (/\b(not|no|never|didn'?t|don'?t|haven'?t|missed|skipped|forgot|need to|going to|will)\b/.test(text)) return cannot("Only what you did");
  for (const read of SAY_READERS) {
    const heard = read(text, context, previous);
    if (heard) return heard;
  }
  return cannot(`“${text}”?`);
}

// "prayed asr and 2 glasses, laundry" → one result per part, in order. Each part sees the parts before it as already
// logged, so "asr and asr" is only logged once.
function hearLine(line, events, today, now) {
  const parts = line.toLowerCase().replace(/[’]/g, "'").split(/\s*(?:[,;+&\n]|\band\b|\bthen\b)\s*/).map(p => p.trim().replace(/[.!]+$/, "")).filter(Boolean).slice(0, SAY.mostParts);
  const heard = [];
  let list = events;
  for (const part of parts) {
    const result = hearPart(part, { events: list, today, now }, heard.at(-1));
    if (result.change) list = result.change(list);
    heard.push(result);
  }
  return heard;
}

// ---- The box ----

const sayBox = () => document.getElementById("say");

function sayChip(item) {
  const chip = document.createElement("span");
  chip.className = "say-chip" + (item.change ? "" : " no");
  if (item.branch) chip.style.setProperty("--c", `var(--${item.branch})`);
  chip.textContent = item.label ?? item.reason;
  return chip;
}

function drawSay() {
  const box = sayBox(), out = document.getElementById("say-heard");
  const line = box.value.trim();
  if (!line) {
    const examples = document.activeElement === box
      ? SAY_EXAMPLES.map(text => homeButton("hl-pill", text, () => { box.value = text; drawSay(); box.focus(); })) : [];
    examples.forEach(b => b.addEventListener("pointerdown", event => event.preventDefault())); // keep the box focused, so they stay
    return out.replaceChildren(...examples);
  }
  const heard = hearLine(line, loadEvents(), todayString(), homeNow());
  const ready = heard.filter(item => item.change);
  const log = homeButton("hl-btn say-log", ready.length > 1 ? `Log all ${ready.length}` : "Log it", saySave);
  out.replaceChildren(...heard.map(sayChip), ...(ready.length > 0 ? [log] : []));
}

function saySave() {
  const box = sayBox();
  const ready = hearLine(box.value.trim(), loadEvents(), todayString(), homeNow()).filter(item => item.change);
  if (ready.length === 0) return;
  const chore = ready.find(item => item.chore);
  const row = chore && document.querySelector(`#home-log [data-key="tick-chore-${chore.chore}"]`)?.closest(".hl-row");
  if (row?.offsetHeight) blowAway(row);
  homeCommit(events => ready.reduce((list, item) => item.change(list), events), `${ready.map(item => item.quiet ?? item.label.split(",")[0]).join(", ")} logged`);
  box.value = "";
  drawSay();
}

function setupSay() {
  const box = sayBox();
  if (!box) return;
  ["input", "focus", "blur"].forEach(name => box.addEventListener(name, drawSay));
  box.form.addEventListener("submit", event => { event.preventDefault(); saySave(); });
  box.addEventListener("keydown", event => { if (event.key === "Escape") { box.value = ""; box.blur(); } });
  document.addEventListener("keydown", event => { // "/" from anywhere on Home jumps to the box
    if (event.key !== "/" || event.metaKey || event.ctrlKey || event.target.closest?.("input, textarea, select, dialog, [contenteditable]")) return;
    event.preventDefault();
    box.focus();
  });
}

if (typeof document !== "undefined") setupSay();
