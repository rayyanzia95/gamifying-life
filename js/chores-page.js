// Renders chores.html: the Chores level, this week's bar and the list of quests.
// A tick is saved as { date, activity: "chore", chore: "dishes" }, one event per time done.

// Saves what a writer (log-chores.js) returns, then redraws. Nothing to change saves and redraws nothing.
function commitChores(change) {
  const events = loadEvents();
  const next = change(events);
  if (next === events) return;
  saveEvents(next);
  render();
}

function addChore(choreId) {
  commitChores(events => logAddChore(events, todayString(), choreId));
}

// Undo this week's latest tick of a chore.
function removeChore(choreId) {
  commitChores(events => logRemoveChore(events, todayString(), choreId));
}

// Today as a short weekday, e.g. "Fri", to compare with the hints in CHORES.
function todayShortDay() {
  return new Date().toLocaleDateString("en-US", { weekday: "short" });
}

// An every-two-weeks chore that last week's tick still covers.
function coveredByLastWeek(events, chore, week, countThisWeek) {
  return Boolean(chore.everyWeeks) && countThisWeek === 0 && choreDueThisWeek(events, chore, week) === 0;
}

// The faint note on the right: "done last week", "today", "usually Fri", "due" or nothing.
function choreNote(events, chore, week, countThisWeek) {
  if (coveredByLastWeek(events, chore, week, countThisWeek)) return "done last week";
  const left = choreLeftThisWeek(events, chore, week);
  if (chore.hint) return left > 0 && chore.hint === todayShortDay() ? "today" : "usually " + chore.hint;
  if (chore.everyWeeks && left > 0) return "due";
  return "";
}

// A counter for chores done several times a week, a tick for the rest.
function choreControl(events, chore, week, countThisWeek) {
  if (coveredByLastWeek(events, chore, week, countThisWeek)) {
    return document.createTextNode("✓ " + chore.name);
  }
  if (choreTarget(chore) > 1) {
    const onStep = delta => (delta > 0 ? addChore(chore.id) : removeChore(chore.id));
    return makeStepper(chore.name, countThisWeek, Infinity, onStep,
      { step: 1, target: choreTarget(chore), unit: chore.name.toLowerCase() });
  }
  const isDone = countThisWeek > 0;
  return makeCheckbox(chore.name, isDone, () => (isDone ? removeChore(chore.id) : addChore(chore.id)));
}

function drawQuests(events, week) {
  const rows = choreList(events).map(chore => {
    const countThisWeek = choreCount(events, chore.id, week, shiftDate(week, 7));
    const note = document.createElement("span");
    note.className = "muted";
    note.textContent = choreNote(events, chore, week, countThisWeek);

    const row = document.createElement("li");
    row.className = "quest";
    row.append(choreControl(events, chore, week, countThisWeek), note);
    return row;
  });
  document.getElementById("quests").replaceChildren(...rows);
}

function drawWeekBar({ core, extra, goal, done }) {
  fillBar(core, extra, goal);
  document.getElementById("progress-label").textContent = `${core + extra} / ${goal} XP this week`;

  const fullWeek = done
    ? `Full week done: +${CHORES.weekBonus} bonus`
    : `Every quest done this week: +${CHORES.weekBonus} bonus`;
  const included = extra > 0 ? ` · includes ${extra} bonus XP` : "";
  document.getElementById("bonus").textContent = fullWeek + included;
}

// The last 8 weeks as stars (by Sunday): gold = full week, faint = missed, outlined = this week, still open.
const STAR_WEEKS = 8;

function drawStreak(events, today) {
  const { weeks, paused } = choreStreak(events, today);
  const streak = document.getElementById("streak");
  streak.textContent = weeks > 0 ? `⭐ ${weeks}-week streak` : "⭐ Finish a full week to start a streak";
  streak.classList.toggle("paused", paused);

  const thisWeek = weekStart(today);
  const stars = Array.from({ length: STAR_WEEKS }, (_, i) => {
    const week = shiftDate(thisWeek, -7 * (STAR_WEEKS - 1 - i));
    const state = choreWeekFull(events, week) ? "full" : week === thisWeek ? "now" : "missed";
    const label = new Date(week + "T00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" });
    return `<div><div class="star ${state}" role="img"
      aria-label="${label}: ${{ full: "full week", now: "this week, still open", missed: "missed" }[state]}">★</div>
      <div class="star-date">${label}</div></div>`;
  });
  document.getElementById("stars").innerHTML = stars.join("");
}

function render() {
  const events = loadEvents();
  const week = weekStart(todayString());
  const xp = xpByBranch(events)[CHORES.branch] || 0;
  document.getElementById("levels").innerHTML = badgeHtml("Chores", branchLevelInfo(xp, "chores"));
  drawWheel(events);
  drawWeekBar(choreWeek(events, week));
  drawQuests(events, week);
  drawStreak(events, todayString());
}

// The wheel's done slices from the last draw, so only new ticks animate.
// null until the first draw, which shows everything without animating.
let lastWheel = null;

function drawWheel(events) {
  const today = todayString();
  document.getElementById("wheel").innerHTML = choreWheelHtml(events, today, lastWheel);
  lastWheel = doneSliceKeys(events, today);
}

// ---- Tapping the wheel ----
// One tap ticks the quest's next slice. A "Laundry ticked · Undo" line shows for 6 seconds.
// Quests that are already covered only get a one-line explanation.
const UNDO_MS = 6000;
let statusTimer = null;

function showWheelStatus(text, undoChoreId) {
  clearTimeout(statusTimer);
  const status = document.getElementById("wheel-status");
  status.replaceChildren(text);
  if (undoChoreId) {
    const undo = document.createElement("button");
    undo.type = "button";
    undo.textContent = "Undo";
    undo.addEventListener("click", () => {
      removeChore(undoChoreId);
      showWheelStatus("Unticked");
    });
    status.append(" · ", undo);
  }
  statusTimer = setTimeout(() => status.replaceChildren(), UNDO_MS);
}

function tapWheel(chore) {
  const events = loadEvents();
  const week = weekStart(todayString());
  if (choreLeftThisWeek(events, chore, week) > 0) {
    addChore(chore.id);
    showWheelStatus(`${chore.name} ticked`, chore.id);
  } else if (choreDueThisWeek(events, chore, week) === 0) {
    showWheelStatus(`${chore.name}: done last week, nothing to do`);
  } else {
    showWheelStatus(`${chore.name} is done · untick it in the list`);
  }
}

document.getElementById("wheel").addEventListener("click", event => {
  const hit = event.target.closest("[data-chore]");
  if (hit) tapWheel(choreList(loadEvents()).find(chore => chore.id === hit.dataset.chore));
});

render();
