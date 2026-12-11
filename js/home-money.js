// Home's Money card: what's left of the week's budget, a quick spend (category, amount, note), today's spends,
// "No spend today" and a savings deposit. It writes through the same pure writers as the Money page (log-money.js)
// and reads the same numbers (moneyWeek, currentGoal), so both show the same data.
// Needs home-log.js (card + row helpers), log-money.js, score-money.js, config.js.

const SPEND_CATEGORY_KEY = "spend-category";

const moneyCategoryName = id => MONEY.categories.find(c => c.id === id)?.name ?? id;
const homeSpendCategory = () => homeDraft(SPEND_CATEGORY_KEY) || MONEY.categories[0].id;

// An amount box (and optionally a note box) + a button. onSave(cents, note) runs on a valid amount; an invalid one
// shows an inline error, as on the Money page. Enter saves too. Typed text survives a redraw (drafts, home-log.js).
function homeAmountForm({ key, button, note = false, onSave }) {
  const form = document.createElement("form");
  form.className = "hl-form";
  const amount = Object.assign(document.createElement("input"), {
    className: "hl-input", inputMode: "decimal", placeholder: "$0.00", value: homeDraft(`${key}-amount`),
  });
  amount.setAttribute("aria-label", `${button} amount`);
  amount.dataset.key = `${key}-amount`;
  amount.addEventListener("input", () => setHomeDraft(`${key}-amount`, amount.value));
  const noteBox = !note ? null : Object.assign(document.createElement("input"), {
    className: "hl-input hl-input-note", placeholder: "note", maxLength: MAX_NOTE, value: homeDraft(`${key}-note`),
  });
  noteBox?.setAttribute("aria-label", "Note");
  if (noteBox) noteBox.dataset.key = `${key}-note`;
  noteBox?.addEventListener("input", () => setHomeDraft(`${key}-note`, noteBox.value));
  const save = Object.assign(homeButton("hl-btn", button, () => {}, `${key}-save`), { type: "submit" });
  const error = Object.assign(document.createElement("p"), { className: "hl-error", hidden: true });
  error.setAttribute("role", "alert");
  form.addEventListener("submit", event => {
    event.preventDefault();
    const cents = parseCents(amount.value);
    error.hidden = cents !== null;
    error.textContent = cents === null ? "Type an amount, like 8.50" : "";
    if (cents === null) return amount.focus();
    const text = noteBox?.value ?? "";
    setHomeDraft(`${key}-amount`, "");
    setHomeDraft(`${key}-note`, "");
    onSave(cents, text);
  });
  form.append(...[amount, noteBox, save, error].filter(Boolean));
  return form;
}

function homeBar(share, low = false) {
  const bar = document.createElement("div");
  bar.className = "hl-bar";
  const fill = document.createElement("div");
  fill.className = "hl-bar-fill" + (low ? " low" : "");
  fill.style.width = `${Math.round(Math.min(Math.max(share, 0), 1) * 100)}%`;
  bar.append(fill);
  return bar;
}

// The week's budget bar, "$62.00 left of $100.00" (gold, never red, when low); no budget yet: a small form.
function homeBudgetBlock(week) {
  const block = document.createElement("div");
  if (week.budget === null) {
    block.append(homeText("muted hl-note", "Set a weekly budget to see what's left."),
      homeAmountForm({ key: "budget", button: "Set budget",
        onSave: cents => homeCommit(events => logSetBudget(events, cents), `Budget ${dollars(cents)} set`) }));
    return block;
  }
  const share = budgetLeftShare(week);
  block.className = "hl-budget";
  block.append(homeBar(share, share < MONEY_LOW_SHARE), homeText("muted hl-note", `${dollars(week.left)} left of ${dollars(week.budget)}`));
  return block;
}

function homeSpendPills() {
  const picked = homeSpendCategory();
  const options = MONEY.categories.map(c => ({ label: c.name, on: c.id === picked, key: `spend-${c.id}` }));
  return pillGroup(options, (_, index) => {
    setHomeDraft(SPEND_CATEGORY_KEY, MONEY.categories[index].id);
    drawHomeLog();
  });
}

function homeSpendForm() {
  return homeAmountForm({ key: "spend", button: "Add", note: true, onSave: (cents, note) => {
    const category = homeSpendCategory();
    homeCommit(events => logAddSpend(events, todayString(), cents, category, note),
      `${dollars(cents)} ${moneyCategoryName(category)} added`);
  } });
}

function homeSpendRow(spend) {
  const row = document.createElement("div");
  row.className = "hl-row";
  row.append(homeText("hl-t", ""), homeText("hl-label", `${moneyCategoryName(spend.category)} ${dollars(spend.cents)}`));
  if (spend.note) row.append(homeText("muted hl-note", spend.note));
  return row;
}

// "No spend today" is only offered while nothing is spent today (a spend ends it), as on the Money page.
function homeNoSpendRow(events, today) {
  const on = events.some(isNoSpendOn(today));
  return tickRow("No spend today", on, () => homeCommit(
    all => logToggleNoSpend(all, todayString()), on ? "No spend unticked" : "No spend today"), { key: "nospend" });
}

function homeSavingsBlock(events) {
  const goal = currentGoal(events);
  const block = document.createElement("div");
  const row = document.createElement("div");
  row.className = "hl-row";
  row.append(homeText("hl-t", ""), homeText("hl-label", "Savings"));
  if (goal) row.append(homeText("muted hl-note", `${goal.name} · ${dollars(goal.saved)} / ${dollars(goal.cents)}${goal.reached ? " ✓" : ""}`));
  else row.append(Object.assign(document.createElement("a"), { className: "hl-link hl-right", href: "money.html", textContent: "Set a goal →" }));
  block.append(row);
  if (goal) block.append(homeBar(savedPercent(goal) / 100));
  block.append(homeFold("money-deposit", "＋ Deposit", homeAmountForm({ key: "deposit", button: "Add deposit",
    onSave: cents => homeCommit(all => logAddDeposit(all, todayString(), cents), `${dollars(cents)} saved`) })));
  return block;
}

function drawHomeMoney(events) {
  const today = todayString();
  const week = moneyWeek(events, weekStart(today));
  const spends = events.filter(e => isSpend(e) && e.date === today);
  const card = homeCard("money", "Money", week.budget === null ? "no budget yet" : `${dollars(week.left)} left this week`);
  card.append(homeBudgetBlock(week), homeSpendPills(), homeSpendForm(), ...spends.map(homeSpendRow));
  if (spends.length === 0) card.append(homeNoSpendRow(events, today));
  card.append(homeSavingsBlock(events));
  return card;
}

registerHomeCard(drawHomeMoney);
