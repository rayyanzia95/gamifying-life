// Home's Deen column: today's prayers as five tiles (home-tiles.js), chips for Tahajjud, adhkar and personal dua, then
// the dua and Quran steppers. Today only. deenRows() is pure (events, today, now in, row descriptions out).
// Needs home-tiles.js, home-log.js (card + row helpers), log-deen.js (the writers), dua.js, quran.js, prayer-calc.js, config.js.
// It does not load deen.js: the labels and the "opens at" rule are written here again in small form.

const homeClock = minutes => clock12(minutes).replace(" ", "");

// One prayer's row: { kind, id, label, note, prayer, main, done, opensAt, open, closed, time, dim }. closed = can't be ticked yet; dim = looks faded.
function prayerRowOf(events, today, now, prayer) {
  const main = mainSet(prayer);
  const done = Boolean(findPrayerEvent(events, prayer.id, main.id, today));
  const opensAt = prayerOpensAt(prayer.id, today);
  const open = prayerOpen(prayer.id, today, now);
  return {
    kind: "prayer", id: prayer.id, label: prayer.name, note: prayer.bonus ? "· bonus" : "", prayer, main, done, opensAt, open,
    time: opensAt === null ? "" : homeClock(opensAt), closed: !done && !open, dim: !done && (!open || Boolean(prayer.bonus)),
  };
}

// Morning adhkar sits after Fajr, evening after Asr. Both are always tickable.
function adhkarRowOf(events, today, time) {
  const done = events.some(e => e.date === today && isAdhkar(e, time));
  return { kind: "adhkar", id: `adhkar:${time}`, label: `${DUA.adhkar.find(a => a.id === time).name} adhkar`,
    adhkarTime: time, done, time: "after", dim: false };
}

// The next fard still to open (by prayerOpensAt), or null once Isha has opened.
function nextFardId(today, now) {
  const upcoming = PRAYERS.filter(p => !p.bonus && prayerOpensAt(p.id, today) > now);
  return upcoming.length ? upcoming.reduce((a, b) => (prayerOpensAt(b.id, today) < prayerOpensAt(a.id, today) ? b : a)).id : null;
}

// Rows in HOME_LOG.deenRows order; the next fard has next: true and inMinutes, and is never dimmed.
function deenRows(events, today, now) {
  const nextId = nextFardId(today, now);
  return HOME_LOG.deenRows.map(id => {
    if (id.startsWith("adhkar:")) return adhkarRowOf(events, today, id.slice(7));
    const row = prayerRowOf(events, today, now, PRAYERS.find(p => p.id === id));
    return row.id === nextId ? { ...row, next: true, dim: false, inMinutes: row.opensAt - now } : row;
  });
}

// "4 / 7 · next Asr 3:35pm": ticked prayers and adhkar (not the bonus Tahajjud) out of those that count.
function deenCount(rows) {
  const counted = rows.filter(r => !r.prayer?.bonus);
  const next = rows.find(r => r.next);
  return `${counted.filter(r => r.done).length} / ${counted.length}` + (next ? ` · next ${next.label} ${next.time}` : "");
}

// ---- Taps ----

const homeTicked = (events, prayerId, setId) => Boolean(findPrayerEvent(events, prayerId, setId, todayString()));

// Same rule as the Deen page: ticking waits for the window to open (a tap says when); unticking is always fine.
function homeTogglePrayer(row, setId) {
  const prayer = row.prayer ?? PRAYERS.find(p => p.id === row.id);
  const ticked = !homeTicked(loadEvents(), prayer.id, setId);
  if (ticked && setId === row.main?.id && !prayerOpen(prayer.id, todayString(), homeNow())) {
    return showUndo(`${prayer.name} opens at ${clock12(prayerOpensAt(prayer.id, todayString()))}`);
  }
  homeCommit(events => logTogglePrayer(events, prayer.id, setId, todayString()), `${prayer.name} ${ticked ? "ticked" : "unticked"}`);
}

// An add-on pill (jama'ah, on time, masjid, dua, 10+ min): the writer flips it; the toast says which way.
function homeAddon(prayer, setId, key, name, writer) {
  const turningOn = !findPrayerEvent(loadEvents(), prayer.id, setId, todayString())?.[key];
  homeCommit(events => writer(events, prayer.id, setId, todayString()), `${prayer.name} ${name} ${turningOn ? "ticked" : "unticked"}`);
}

const homeFlag = (prayer, setId, flag, name) =>
  homeAddon(prayer, setId, flag, name, (events, ...ids) => logToggleFlag(events, ...ids, flag));

// Dhuhr sunnah: each tap adds HOME_LOG.rakahStep rakah; at full, the next tap clears it.
function homeStepRakah(prayer, set) {
  const event = findPrayerEvent(loadEvents(), prayer.id, set.id, todayString());
  const done = event ? (event.rakah ?? set.rakah) : 0;
  const delta = done >= set.rakah ? -set.rakah : HOME_LOG.rakahStep;
  homeCommit(events => logStepRakah(events, prayer.id, set, todayString(), delta),
    `${prayer.name} sunnah ${done + delta}/${set.rakah}`);
}

// ---- Pills under a ticked prayer ----

function setPillLabel(set, prayer) {
  const sunnahs = prayer.sets.filter(s => s.type === "sunnah").length;
  const name = set.type === "sunnah" && sunnahs === 1 ? "sunnah" : set.id.replace("-", " ");
  return name + (set.optional ? " · extra" : "");
}

// The prayer's other sets: a stepper pill (Dhuhr sunnah "2/6 ＋"), or a tick pill (witr gets its own on time).
function setPills(events, row, today) {
  return row.prayer.sets.filter(set => set !== row.main).flatMap(set => {
    const event = findPrayerEvent(events, row.id, set.id, today);
    const key = `${row.id}-${set.id}`;
    if (set.stepper) {
      const done = event ? (event.rakah ?? set.rakah) : 0;
      return [{ key, label: `${setPillLabel(set, row.prayer)} ${done}/${set.rakah} ＋`, on: done > 0, tap: () => homeStepRakah(row.prayer, set) }];
    }
    const pills = [{ key, label: setPillLabel(set, row.prayer), on: Boolean(event), tap: () => homeTogglePrayer(row, set.id) }];
    if (event && set.type === "wajib") {
      pills.push({ key: `${key}-ontime`, label: `${setPillLabel(set, row.prayer)} on time`, on: Boolean(event.onTime),
        tap: () => homeFlag(row.prayer, set.id, "onTime", `${setPillLabel(set, row.prayer)} on time`) });
    }
    return pills;
  });
}

function fardPills(events, row, today) {
  const event = findPrayerEvent(events, row.id, row.main.id, today);
  const pill = (label, on, tap) => ({ key: `${row.id}-${label}`, label, on: Boolean(on), tap });
  return [
    ...setPills(events, row, today),
    pill("on time", event.onTime, () => homeAddon(row.prayer, row.main.id, "onTime", "on time", logToggleOnTime)),
    pill("jama'ah", event.jamaah, () => homeAddon(row.prayer, row.main.id, "jamaah", "jama'ah", logToggleJamaah)),
    pill("masjid", event.masjid, () => homeFlag(row.prayer, row.main.id, "masjid", "masjid")),
  ];
}

function tahajjudPills(events, row, today) {
  const event = findPrayerEvent(events, row.id, row.main.id, today);
  const pill = (label, on, tap) => ({ key: `${row.id}-${label}`, label, on: Boolean(on), tap });
  return [
    pill("dua", event.dua, () => homeAddon(row.prayer, row.main.id, "dua", "dua", logToggleDua)),
    ...(event.dua ? [pill("10+ min", event.long, () => homeFlag(row.prayer, row.main.id, "long", "10+ min"))] : []),
  ];
}

// ---- Drawing ----

// ---- Chips: Tahajjud, adhkar and personal dua, each followed by its own extras once ticked ----

function tahajjudChips(events, row, today) {
  const extras = row.done ? tahajjudPills(events, row, today).map(pill => ({ ...pill, label: `Tahajjud ${pill.label}` })) : [];
  return [{ key: `tick-${row.id}`, label: row.label, on: row.done, tap: () => homeTogglePrayer(row, row.main.id) }, ...extras];
}

const adhkarChip = row => ({
  key: `tick-${row.id}`, label: row.label, on: row.done,
  tap: () => homeCommit(events => logToggleToday(events, e => isAdhkar(e, row.adhkarTime), { activity: "adhkar", time: row.adhkarTime }),
    `${row.label} ${row.done ? "unticked" : "ticked"}`),
});

function personalDuaChips(events) {
  const personal = todayEvent(events, isPersonalDua);
  const chip = { key: "tick-personal-dua", label: "Personal dua", on: Boolean(personal), tap: () => homeCommit(
    all => logToggleToday(all, isPersonalDua, { activity: "dua" }), `Own dua ${personal ? "unticked" : "ticked"}`) };
  const long = { key: "dua-long", label: "Dua 10+ min", on: Boolean(personal?.long),
    tap: () => homeCommit(logTogglePersonalLong, `Dua 10+ min ${personal.long ? "unticked" : "ticked"}`) };
  return personal ? [chip, long] : [chip];
}

function deenChips(events, rows, today) {
  const chips = rows.filter(row => !isFardRow(row)).flatMap(row => (row.kind === "adhkar" ? [adhkarChip(row)] : tahajjudChips(events, row, today)));
  const holder = document.createElement("div");
  holder.className = "hl-chips";
  holder.append(pillGroup([...chips, ...personalDuaChips(events)], chip => chip.tap()));
  return holder;
}

// 0..fards ticked today, as on the Deen page; the writer can't clamp, so the range is checked here.
function afterPrayerDuaRow(events) {
  const value = afterPrayerDuaToday(events);
  const onStep = delta => {
    const next = afterPrayerDuaToday(loadEvents()) + delta;
    if (next < 0 || next > fardsPrayedToday(loadEvents())) return;
    homeCommit(all => logSetTodayAmount(all, "dua-after-prayers", next), `Dua after prayers ${next}`);
  };
  return stepperRow("Dua after prayers", value, `${value} / ${DAILY_FARDS}`, onStep, "", { max: fardsPrayedToday(events), key: "dua-after" });
}

function quranRow(events) {
  const value = todayRevision(events);
  const onStep = direction => {
    const next = todayRevision(loadEvents()) + direction * QURAN.step;
    if (next < 0 || next > QURAN.total) return;
    homeCommit(all => logSetTodayAmount(all, "quran", next), `Juz ${next}`);
  };
  const place = juzLabel(nextJuz(events)).replace(", 2nd half", "½"); // short, so the dots fit beside it on a phone
  return withDots(stepperRow("Quran", value, `${value} / ${QURAN.dailyTarget}`, onStep, place, { max: QURAN.total, key: "quran" }), quranDots(events));
}

// "Ramadan completed" for the week from Eid, at the top while it shows.
function ramadanRow(events) {
  const done = ramadanDone(events);
  return tickRow("Ramadan completed", done, () => homeCommit(logToggleRamadan, done ? "Ramadan unticked" : "Ramadan completed"), { key: "ramadan" });
}

function drawHomeDeen(events) {
  const today = todayString(), now = homeNow();
  const rows = deenRows(events, today, now);
  const card = homeCard("deen", "Deen", deenCount(rows));
  if (ramadanButtonOpen(today)) card.append(ramadanRow(events));
  card.append(...prayerTiles(events, rows, today, now), deenChips(events, rows, today), afterPrayerDuaRow(events), quranRow(events));
  return card;
}

registerHomeCard(drawHomeDeen, "side");
