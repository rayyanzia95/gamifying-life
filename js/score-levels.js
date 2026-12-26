// Levels over time: level-up dates and logging-day helpers.

// ---- Levels over time (level-up rewards) ----
// Nothing about level-ups is stored: the day a level was reached is found from the
// events, by scoring only the events dated before (or up to) a day.

// The level of a branch from XP totals, or the overall level when branchId is null.
function levelOf(totals, branchId) {
  if (branchId) return branchLevelInfo(totals[branchId] || 0, branchId);
  const overall = Object.values(totals).reduce((sum, xp) => sum + xp, 0);
  return levelInfo(overall, LEVELS.overallMultiplier);
}

function xpBefore(events, date) {
  return xpByBranch(events.filter(e => e.date < date));
}

// What a page's badge shows: levelInfo plus newToday, true on the day the level was reached.
function branchLevel(events, branchId) {
  const info = levelOf(xpByBranch(events), branchId);
  return { ...info, newToday: info.level > levelOf(xpBefore(events, todayString()), branchId).level };
}

// Every level reached today, overall first: [{ branch: null | "health", level }].
function levelUpsToday(events) {
  const now = xpByBranch(events);
  const before = xpBefore(events, todayString());
  return [null, ...BRANCHES.map(b => b.id)]
    .map(branch => ({ branch, level: levelOf(now, branch).level, was: levelOf(before, branch).level }))
    .filter(up => up.level > up.was)
    .map(({ branch, level }) => ({ branch, level }));
}

// The day each overall level from 2 up was reached, in order. Slow, and asked for on every draw, so everything before
// the last logged day is remembered until one of those days changes; only the last day is worked out again.
let levelDatesBefore = { key: null, dates: [] };
function overallLevelDates(events) {
  const last = events.reduce((latest, e) => (e.date > latest ? e.date : latest), "");
  if (!last) return [];
  const before = events.filter(e => e.date < last);
  const key = todayString() + JSON.stringify(before);
  if (key !== levelDatesBefore.key) levelDatesBefore = { key, dates: findLevelDates(before) };
  const reached = levelOf(xpByBranch(events), null).level - 1;
  return Array.from({ length: reached }, (_, i) => levelDatesBefore.dates[i] ?? last);
}

// The same from nothing. Exact: a day's level is
// scoring only the events up to that day. Scoring is slow, so one cheap pass first guesses
// each level's day (running per-event XP, no weekly bonuses); the guess is kept only if the
// exact level is reached that day and not the day before. Otherwise a binary search finds it.
function findLevelDates(events) {
  const days = [...new Set(events.map(e => e.date))].sort();
  if (days.length === 0) return [];
  const levels = new Map();
  const levelOn = i => {
    if (!levels.has(i)) levels.set(i, levelOf(xpByBranch(events.filter(e => e.date <= days[i])), null).level);
    return levels.get(i);
  };
  const guessLevels = guessedOverallLevels(events, days);

  const dates = [];
  let low = 0;
  for (let level = 2; level <= levelOn(days.length - 1); level++) {
    const guess = Math.max(guessLevels.findIndex(l => l >= level), low);
    const guessRight = guessLevels.some(l => l >= level) &&
      levelOn(guess) >= level && (guess === low || levelOn(guess - 1) < level);
    if (guessRight) low = guess;
    else low = firstDayAtLevel(levelOn, level, low, days.length - 1);
    dates.push(days[low]);
  }
  return dates;
}

// Binary search for the first day index in [low, high] at `level` or above.
function firstDayAtLevel(levelOn, level, low, high) {
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (levelOn(mid) >= level) high = mid;
    else low = mid + 1;
  }
  return low;
}

// The overall level per day from one pass over the events: a guess only (see above).
function guessedOverallLevels(events, days) {
  const byDay = new Map();
  for (const event of events) {
    const score = scoreEvent(event, events);
    if (score) byDay.set(event.date, (byDay.get(event.date) || 0) + score.core + score.extra);
  }
  let total = 0;
  return days.map(day => {
    total += byDay.get(day) || 0;
    return levelInfo(total, LEVELS.overallMultiplier).level;
  });
}

// The days something was logged (a spend or a no-spend), for the logging streak.
function moneyLogDays(events) {
  return new Set(events.filter(isMoneyLog).map(e => e.date));
}

// How many no-spend days fall in one month ("2026-11"), for the gold stars.
function noSpendDaysInMonth(events, month) {
  return new Set(events.filter(e => e.activity === "no-spend" && e.date.startsWith(month)).map(e => e.date)).size;
}

// ---- Building sizes (the city and the islands) ----
// First level of tiers 2 to 6. Lv 1-2 is tier 1, 3-4 tier 2, 5-6 tier 3, 7-9 tier 4, 10-14 tier 5, 15+ tier 6.
// The overall level has no building of its own: it earns blueprints and names the town's stage (js/city/build/).
const CITY_TIER_FROM = [3, 5, 7, 10, 15];
const cityTier = level => 1 + CITY_TIER_FROM.filter(from => level >= from).length;
