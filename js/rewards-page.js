// Renders rewards.html: the overall level, your perks (real-life rewards you type in, each
// tied to an overall or a branch level) and your rest days. Perks are events:
//   { date, activity: "perk", id, text, branch: "overall" | "<branch id>", level }
//   { date, activity: "perk-claimed", perk: <perk id> }   (ticked once you've had it)
//   { date, activity: "perk-starters-done" }              (the example perks were kept or skipped; no XP)
// Rest-day logic is in streak.js (restDaysHeld); levels in scoring.js (branchLevel).

const MAX_PERK_LENGTH = 60;
const MAX_PERK_LEVEL = 99;

const isPerk = e => e.activity === "perk";
const isClaim = e => e.activity === "perk-claimed";

function perkBranchName(branch) {
  return branch === "overall" ? "Overall" : BRANCHES.find(b => b.id === branch)?.name ?? branch;
}

// Each perk with where it stands: unlocked, claimed, and levels still to go.
// totals = xpByBranch(events), scored once per render (scoring is the slow part).
function perkStates(events, totals) {
  const claimed = new Set(events.filter(isClaim).map(e => e.perk));
  return events.filter(isPerk).map(perk => {
    const now = levelOf(totals, perk.branch === "overall" ? null : perk.branch).level;
    return { perk, claimed: claimed.has(perk.id), togo: Math.max(perk.level - now, 0) };
  });
}

// Unlocked ones first, then the closest, and the ones you've already had last.
function perkOrder(a, b) {
  const rank = s => (s.claimed ? 2 : s.togo === 0 ? 0 : 1);
  return rank(a) - rank(b) || a.togo - b.togo || a.perk.date.localeCompare(b.perk.date);
}

// The "Some ideas to start" card shows only to a page that has no perk and hasn't dealt with the ideas yet.
const perkStartersOpen = events => !events.some(e => e.activity === "perk" || e.activity === "perk-starters-done");

function saveAdded(event) {
  saveEvents([...loadEvents(), { date: todayString(), ...event }]);
  render();
}

function toggleClaim(perk, claimed) {
  const events = loadEvents();
  saveEvents(claimed
    ? events.filter(e => !(isClaim(e) && e.perk === perk.id))
    : [...events, { date: todayString(), activity: "perk-claimed", perk: perk.id }]);
  render();
}

function removePerk(perk) {
  saveEvents(loadEvents().filter(e => e.id !== perk.id && !(isClaim(e) && e.perk === perk.id)));
  render();
}

function perkRow({ perk, claimed, togo }) {
  const row = document.createElement("div");
  row.className = "perk-row" + (claimed ? " claimed" : "");

  const text = Object.assign(document.createElement("span"), { className: "perk-text", textContent: perk.text });
  const where = `${perkBranchName(perk.branch)} ${perk.level}`;
  const status = claimed ? "had it" : togo === 0 ? "unlocked" : `${togo} to go`;
  const level = Object.assign(document.createElement("span"),
    { className: "perk-level" + (!claimed && togo === 0 ? " open" : ""), textContent: `${where} · ${status}` });

  // Only an unlocked perk can be ticked (or a ticked one unticked); a locked one can be removed.
  if (togo === 0) {
    row.append(makeCheckbox(text, claimed, () => toggleClaim(perk, claimed)), level);
  } else {
    const remove = Object.assign(document.createElement("button"),
      { type: "button", className: "money-remove", textContent: "×" });
    remove.setAttribute("aria-label", "Remove " + perk.text);
    remove.addEventListener("click", () => removePerk(perk));
    row.append(text, level, remove);
  }
  return row;
}

function perkForm() {
  const form = document.createElement("form");
  form.className = "money-form";

  const text = Object.assign(document.createElement("input"),
    { className: "money-input perk-text-input", maxLength: MAX_PERK_LENGTH, placeholder: "A reward you'd like" });
  text.setAttribute("aria-label", "Reward");

  const branch = document.createElement("select");
  branch.className = "money-input perk-select";
  branch.setAttribute("aria-label", "Branch");
  for (const id of ["overall", ...BRANCHES.map(b => b.id)]) {
    branch.append(new Option(perkBranchName(id), id));
  }

  const level = Object.assign(document.createElement("input"),
    { className: "money-input perk-level-input", type: "number", min: 2, max: MAX_PERK_LEVEL, value: 2 });
  level.setAttribute("aria-label", "Level");

  const add = Object.assign(document.createElement("button"),
    { type: "submit", className: "filter-button primary", textContent: "Add" });

  form.addEventListener("submit", e => {
    e.preventDefault();
    const goal = Math.round(Number(level.value));
    if (!text.value.trim() || !(goal >= 2 && goal <= MAX_PERK_LEVEL)) return;
    saveAdded({ activity: "perk", id: crypto.randomUUID(), text: text.value.trim(), branch: branch.value, level: goal });
  });
  form.append(text, branch, level, add);
  return form;
}

// A perk event in the exact shape the add form saves.
const newPerk = ({ text, branch, level }) =>
  ({ date: todayString(), activity: "perk", id: crypto.randomUUID(), text, branch, level });

// Save the kept rows (if any) and the done marker as one step, so one Undo takes them all back.
function keepStarters(rows) {
  const kept = rows.map(r => ({ ...r, text: r.text.trim(), level: Math.min(Math.max(Math.round(r.level), 2), MAX_PERK_LEVEL) }))
    .filter(r => r.text && Number.isFinite(r.level)).map(newPerk);
  const undo = commitWithUndo(all => [...all, ...kept, { date: todayString(), activity: "perk-starters-done" }]);
  showUndo(kept.length ? "Ideas kept" : "Started empty", undo, render);
  render();
}

function starterRow(starter) {
  const row = document.createElement("div");
  row.className = "starter-row";
  const name = Object.assign(document.createElement("span"), { className: "perk-level", textContent: perkBranchName(starter.branch) });
  const text = Object.assign(document.createElement("input"),
    { className: "money-input perk-text-input", maxLength: MAX_PERK_LENGTH, value: starter.text });
  text.setAttribute("aria-label", "Reward for " + name.textContent);
  const level = Object.assign(document.createElement("input"),
    { className: "money-input perk-level-input", type: "number", min: 2, max: MAX_PERK_LEVEL, value: starter.level });
  level.setAttribute("aria-label", "Level");
  const lv = Object.assign(document.createElement("span"), { className: "perk-level", textContent: "Lv" });
  lv.setAttribute("aria-hidden", "true");
  const remove = Object.assign(document.createElement("button"),
    { type: "button", className: "money-remove", textContent: "×" });
  remove.setAttribute("aria-label", "Remove " + starter.text);
  remove.addEventListener("click", () => row.remove()); // local only; the row just leaves the card
  row.append(name, text, lv, level, remove);
  row.read = () => ({ branch: starter.branch, text: text.value, level: Number(level.value) });
  return row;
}

function drawStarters(events) {
  const section = document.getElementById("starters");
  section.hidden = !perkStartersOpen(events);
  if (section.hidden) return section.replaceChildren();
  const title = Object.assign(document.createElement("div"), { className: "card-title", textContent: "Some ideas to start" });
  const note = Object.assign(document.createElement("p"), { className: "muted",
    textContent: "Change them, remove any, or start empty. They're only ideas until you keep them." });
  const rows = PERK_STARTERS.map(starterRow);
  const keep = Object.assign(document.createElement("button"), { type: "button", className: "filter-button", textContent: "Keep these" });
  const skip = Object.assign(document.createElement("button"), { type: "button", className: "filter-button", textContent: "Start empty" });
  keep.addEventListener("click", () => keepStarters(rows.filter(r => r.isConnected).map(r => r.read())));
  skip.addEventListener("click", () => keepStarters([]));
  const buttons = Object.assign(document.createElement("div"), { className: "starter-buttons" });
  buttons.append(keep, skip);
  section.replaceChildren(title, note, ...rows, buttons);
}

function drawOverall(totals) {
  const info = levelOf(totals, null);
  document.getElementById("overall").innerHTML = `
    <div class="card-title">Overall level ${info.level}</div>
    <div class="bar"><div class="bar-fill" style="width: ${(info.into / info.cost) * 100}%"></div></div>
    <p>${info.into} / ${info.cost} XP to level ${info.level + 1}</p>`;
}

function drawPerks(events, totals) {
  const section = document.getElementById("perks");
  const title = Object.assign(document.createElement("div"), { className: "card-title", textContent: "Perks" });
  const states = perkStates(events, totals).sort(perkOrder);
  const empty = Object.assign(document.createElement("p"), { className: "muted",
    textContent: "Nothing yet. Add something you'd like, and the level that earns it." });
  section.replaceChildren(title, ...(states.length ? states.map(perkRow) : [empty]), perkForm());
}

function drawRest(events, totals) {
  const held = restDaysHeld(events);
  const next = levelOf(totals, null).level + 1;
  const tokens = Array.from({ length: REWARDS.restMax }, (_, i) =>
    `<span class="token${i < held ? " full" : ""}"></span>`).join("");
  const left = held >= REWARDS.restMax
    ? "Full: a level-up now won't add another."
    : `Next at level ${next}.`;
  document.getElementById("rest").innerHTML = `
    <div class="card-title">Rest days <span class="tokens" aria-label="${held} of ${REWARDS.restMax}">${tokens}</span></div>
    <p>${held} saved · 1 for each overall level (up to ${REWARDS.restMax}). ${left}</p>
    <p class="muted">When a streak is paused, a "Use a rest day" button appears on it.</p>`;
}

function render() {
  const events = loadEvents();
  const totals = xpByBranch(events);
  drawOverall(totals);
  drawStarters(events);
  drawPerks(events, totals);
  drawRest(events, totals);
}

render();
