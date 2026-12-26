// Pure Money writers: events in, new events out. No DOM, no saving, no mutation, so the Money page and
// Home can both log spends, no-spend days, deposits and the budget and write exactly the same events.
// Callers save the result (commitWithUndo / saveEvents) and redraw. Event shapes: see scoring.js "Money".
// Needs: score-money.js (buildSpend, savingsGoals), storage.js (weekStart, todayString).

const MAX_SPEND_DOLLARS = 100000; // anything bigger is a typo
const MONEY_LOW_SHARE = 0.2; // the budget bar turns gold under this share left

// 850 → "$8.50". Shared by the Money page and Home's Money card.
function dollars(cents) {
  return "$" + (cents / 100).toFixed(2);
}

// The goal the savings ring and bar show: the latest one, or null if none is set yet.
function currentGoal(events) {
  return savingsGoals(events).at(-1) ?? null;
}

function savedPercent(goal) {
  return Math.round(Math.min(goal.saved / goal.cents, 1) * 100);
}

// The budget bar's fill: how much of the week's budget is left, 0..1 (0 with no budget).
const budgetLeftShare = week => (week.budget ? week.left / week.budget : 0);

// "8.50" or "$8.50" → 850. null if it isn't a positive amount.
function parseCents(text) {
  const value = Number(text.trim().replace(/^\$/, ""));
  if (!Number.isFinite(value) || value <= 0 || value > MAX_SPEND_DOLLARS) return null;
  return Math.round(value * 100);
}

const isNoSpendOn = date => e => e.activity === "no-spend" && e.date === date;

// A spend means that day isn't a no-spend day any more.
const withoutNoSpend = (events, date) => events.filter(e => !isNoSpendOn(date)(e));

// A new spend on that date. The note is trimmed and left out when empty (buildSpend).
function logAddSpend(events, date, cents, category, note) {
  return [...withoutNoSpend(events, date), buildSpend(null, { date, cents, category, note })];
}

// The spend `old` (the copy the page was drawn from, found by its JSON text) becomes the new amount,
// category and note, keeping its id and date. If it is gone, the edited copy is added back.
function logEditSpend(events, old, date, cents, category, note) {
  const key = JSON.stringify(old);
  const spend = buildSpend(old, { date, cents, category, note });
  const kept = withoutNoSpend(events, date);
  return kept.some(e => JSON.stringify(e) === key)
    ? kept.map(e => (JSON.stringify(e) === key ? spend : e))
    : [...kept, spend];
}

// "No spend today": on if that date has none, off if it has.
function logToggleNoSpend(events, date) {
  return events.some(isNoSpendOn(date))
    ? withoutNoSpend(events, date)
    : [...events, { date, activity: "no-spend" }];
}

const logAddDeposit = (events, date, cents) => [...events, { date, activity: "deposit", cents }];

// Changing the budget again this week edits this week's; otherwise it starts this week.
function logSetBudget(events, cents, today = todayString()) {
  const thisWeeks = events.find(e => e.activity === "budget" && e.date >= weekStart(today));
  return thisWeeks
    ? events.map(e => (e === thisWeeks ? { ...e, cents } : e))
    : [...events, { date: today, activity: "budget", cents }];
}

// The savings goal. One you haven't reached keeps its start date when it is edited, so its deposits still count;
// once it is reached, saving starts a new one from today.
function logSaveGoal(events, cents, name, today = todayString()) {
  const goal = currentGoal(events);
  if (!goal || goal.reached) return [...events, { date: today, activity: "savings-goal", name, cents }];
  const index = events.findLastIndex(e => e.activity === "savings-goal" && e.date === goal.date);
  return events.map((e, i) => (i === index ? { ...e, name, cents } : e));
}

// Take one spend or deposit out: the first event equal to this copy of it. Already gone: unchanged.
function logRemoveEvent(events, event) {
  const key = JSON.stringify(event), index = events.findIndex(e => JSON.stringify(e) === key);
  return index === -1 ? events : events.filter((_, i) => i !== index);
}
