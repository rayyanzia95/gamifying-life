// Perks: real-life rewards you type in, each tied to an overall or a branch level. Shared by rewards.html and the Rewards page in the new
// looks (js/isles/pages.js). Pure: events in, new events out; the caller saves. Perks are events:
//   { date, activity: "perk", id, text, branch: "overall" | "<branch id>", level }
//   { date, activity: "perk-claimed", perk: <perk id> }   (ticked once you've had it)
//   { date, activity: "perk-starters-done" }              (the example perks were kept or skipped; no XP)

const MAX_PERK_LENGTH = 60;
const MIN_PERK_LEVEL = 2, MAX_PERK_LEVEL = 99;

const isPerk = e => e.activity === "perk";
const isClaim = e => e.activity === "perk-claimed";

function perkBranchName(branch) {
  return branch === "overall" ? "Overall" : BRANCHES.find(b => b.id === branch)?.name ?? branch;
}

// Each perk with where it stands: the claim (or undefined), claimed, and levels still to go.
// levelFor(branch) → { level, ... } now, for "overall" or a branch id. The caller scores once and keeps it (scoring is the slow part).
function perkStates(events, levelFor) {
  const claims = new Map(events.filter(isClaim).map(e => [e.perk, e]));
  return events.filter(isPerk).map(perk =>
    ({ perk, claim: claims.get(perk.id), claimed: claims.has(perk.id), togo: Math.max(perk.level - levelFor(perk.branch).level, 0) }));
}

// Unlocked ones first, then the closest, and the ones you've already had last.
function perkOrder(a, b) {
  const rank = s => (s.claimed ? 2 : s.togo === 0 ? 0 : 1);
  return rank(a) - rank(b) || a.togo - b.togo || a.perk.date.localeCompare(b.perk.date);
}

// The ideas to start with show only to a page that has no perk and hasn't dealt with them yet.
const perkStartersOpen = events => !events.some(e => e.activity === "perk" || e.activity === "perk-starters-done");

// ---- Writers ----

const perkFields = ({ text, branch, level }) => ({ text: text.trim().slice(0, MAX_PERK_LENGTH), branch, level: Math.min(Math.max(Math.round(level), MIN_PERK_LEVEL), MAX_PERK_LEVEL) });

function logAddPerk(events, fields, today) {
  return [...events, { date: today, activity: "perk", id: crypto.randomUUID(), ...perkFields(fields) }];
}
function logEditPerk(events, id, fields) {
  return events.map(e => (isPerk(e) && e.id === id ? { ...e, ...perkFields(fields) } : e));
}
// Had it, or not yet after all.
function logTogglePerk(events, id, today) {
  const others = events.filter(e => !(isClaim(e) && e.perk === id));
  return others.length < events.length ? others : [...events, { date: today, activity: "perk-claimed", perk: id }];
}
function logRemovePerk(events, id) {
  return events.filter(e => e.id !== id && !(isClaim(e) && e.perk === id));
}
// Keep these ideas (or none), and the marker that they were dealt with, as one step.
function logKeepStarters(events, ideas, today) {
  return [...ideas.filter(i => i.text.trim() && Number.isFinite(i.level)).reduce((list, idea) => logAddPerk(list, idea, today), events), { date: today, activity: "perk-starters-done" }];
}
