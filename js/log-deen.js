// Pure Deen writers: events in, new events out. No DOM, no saving, no mutation, so the Deen page and
// Home can both tick prayers, dua and Quran and write exactly the same events. Callers save the result
// (commitWithUndo / saveEvents) and redraw. When nothing would change they return the same array (===).
// Needs: config.js (PRAYERS, RAMADAN_END), scoring.js (mainSet), storage.js (todayString, backfillFields),
// dua.js (clampAfterPrayerDua, isPersonalDua).

const findPrayerEvent = (events, prayerId, setId, date) =>
  events.find(e => e.date === date && e.prayer === prayerId && e.set === setId);

// Tick a prayer set, or untick it. Unticking the main set drops that prayer's other events that day too.
function logTogglePrayer(events, prayerId, setId, date) {
  const prayer = PRAYERS.find(p => p.id === prayerId);
  const isMain = setId === mainSet(prayer).id;
  if (findPrayerEvent(events, prayerId, setId, date)) {
    return clampAfterPrayerDua(events.filter(e => {
      const sameDay = e.date === date && e.prayer === prayerId;
      return !sameDay || !(isMain || e.set === setId);
    }));
  }
  return clampAfterPrayerDua([...events, { date, prayer: prayerId, set: setId, ...backfillFields(date) }]);
}

// Replace that prayer set's event with change(event). No such event: unchanged.
function logUpdatePrayer(events, prayerId, setId, date, change) {
  const target = findPrayerEvent(events, prayerId, setId, date);
  return target ? events.map(e => (e === target ? change(e) : e)) : events;
}

// [flag] uses the variable's value as the key, e.g. { ...e, masjid: !e.masjid }.
const logToggleFlag = (events, prayerId, setId, date, flag) =>
  logUpdatePrayer(events, prayerId, setId, date, e => ({ ...e, [flag]: !e[flag] }));

// Jama'ah means you prayed on time, so ticking it ticks on time too. Unticking it leaves on time alone.
const logToggleJamaah = (events, prayerId, setId, date) =>
  logUpdatePrayer(events, prayerId, setId, date,
    e => ({ ...e, jamaah: !e.jamaah, onTime: e.jamaah ? e.onTime : true }));

// The other direction: not on time means it can't have been jama'ah.
const logToggleOnTime = (events, prayerId, setId, date) =>
  logUpdatePrayer(events, prayerId, setId, date,
    e => ({ ...e, onTime: !e.onTime, jamaah: e.onTime ? false : e.jamaah }));

const logToggleDua = (events, prayerId, setId, date) =>
  logUpdatePrayer(events, prayerId, setId, date, e => ({ ...e, dua: !e.dua, long: e.dua ? false : e.long }));

// Step a sunnah's rakah by delta, kept within 0..set.rakah. Out of range: unchanged. Reaching 0 removes it.
function logStepRakah(events, prayerId, set, date, delta) {
  const event = findPrayerEvent(events, prayerId, set.id, date);
  const next = (event ? (event.rakah ?? set.rakah) : 0) + delta;
  if (next < 0 || next > set.rakah) return events;
  if (!event) {
    return next === 0 ? events
      : [...events, { date, prayer: prayerId, set: set.id, rakah: next, ...backfillFields(date) }];
  }
  return next === 0 ? events.filter(e => e !== event) : events.map(e => (e === event ? { ...e, rakah: next } : e));
}

// Today's count for an activity as one event (none when it's 0), replacing any earlier one for today.
function logSetTodayAmount(events, activity, amount) {
  const today = todayString();
  const others = events.filter(e => !(e.date === today && e.activity === activity));
  return amount > 0 ? [...others, { date: today, activity, amount }] : others;
}

// Tick or untick a once-a-day activity for today.
function logToggleToday(events, matches, newEvent) {
  const today = todayString();
  const isToday = e => e.date === today && matches(e);
  return events.some(isToday) ? events.filter(e => !isToday(e)) : [...events, { date: today, ...newEvent }];
}

function logTogglePersonalLong(events) {
  const today = todayString();
  return events.map(e => (e.date === today && isPersonalDua(e) ? { ...e, long: !e.long } : e));
}

// "Ramadan completed", one per Ramadan keyed by the Gregorian year of RAMADAN_END.
function logToggleRamadan(events) {
  const year = Number(RAMADAN_END.slice(0, 4));
  const isThisYear = e => e.activity === "ramadan-complete" && e.year === year;
  return events.some(isThisYear)
    ? events.filter(e => !isThisYear(e))
    : [...events, { date: todayString(), activity: "ramadan-complete", year }];
}

// "Ramadan completed": a quiet one-tap note for the week from Eid (the day after RAMADAN_END) through Eid + 6.
// One per Ramadan, keyed by `year` (the Gregorian year of RAMADAN_END). No XP, no penalty if never tapped.
// The Deen page and Home both show the tick while ramadanButtonOpen(today) is true.
const RAMADAN_BUTTON_DAYS = 7;
const ramadanYear = () => Number(RAMADAN_END.slice(0, 4));
const ramadanDone = events => events.some(e => e.activity === "ramadan-complete" && e.year === ramadanYear());

function ramadanButtonOpen(today) {
  const sinceEid = daysBetween(shiftDate(RAMADAN_END, 1), today);
  return sinceEid >= 0 && sinceEid < RAMADAN_BUTTON_DAYS;
}
