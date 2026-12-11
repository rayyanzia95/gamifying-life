// Home's Chores card: this week's chores, not-done first and due-today first (choresThisWeek, log-chores.js).
// A one-off chore is a tick, a counted one ("Dishes 3x") a stepper. The first HOME_LOG.choresShown show; the rest
// sit behind "＋ N more". It writes through the same pure writers as the Chores page (log-chores.js).
// Needs home-log.js (card + row helpers), log-chores.js, score-chores.js, config.js.

// The rows split into what shows at once and what waits behind "＋ N more".
const homeChoreSplit = (rows, shown = HOME_LOG.choresShown) => ({ first: rows.slice(0, shown), rest: rows.slice(shown) });

// "due today", else the chore's usual day (its hint, say "Fri"), else nothing.
const homeChoreTag = row => (row.dueToday ? "due today" : row.chore.hint ?? "");

function homeChoreRow(row) {
  const { chore, count, target, done } = row;
  const key = `chore-${chore.id}`;
  if (target <= 1) {
    return tickRow(chore.name, done, () => homeCommit(
      events => (done ? logRemoveChore(events, todayString(), chore.id) : logAddChore(events, todayString(), chore.id)),
      `${chore.name} ${done ? "unticked" : "done"}`), { note: homeChoreTag(row), key });
  }
  const onStep = delta => homeCommit(
    events => (delta > 0 ? logAddChore(events, todayString(), chore.id) : logRemoveChore(events, todayString(), chore.id)),
    `${chore.name} ${delta > 0 ? "+" : "-"}1`);
  return stepperRow(chore.name, count, `${count} / ${target}`, onStep, homeChoreTag(row), { max: target, key });
}

function drawHomeChores(events) {
  const rows = choresThisWeek(events, todayString());
  const done = rows.filter(row => row.done).length;
  const card = homeCard("chores", "Chores", `${done} / ${rows.length} this week`, { foldOnPhone: true });
  if (rows.length === 0) {
    card.append(Object.assign(document.createElement("a"), { className: "hl-link", href: "chores.html", textContent: "Add chores on the Chores page →" }));
    return card;
  }
  const { first, rest } = homeChoreSplit(rows);
  card.append(...first.map(row => homeChoreRow(row)));
  if (rest.length > 0) card.append(homeFold("chores-more", `＋ ${rest.length} more`, ...rest.map(row => homeChoreRow(row))));
  return card;
}

registerHomeCard(drawHomeChores);
