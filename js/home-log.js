// Home's logging area (#home-log): every branch's "today" controls in one place, so nothing needs a tab switch.
// Card files (home-deen.js, ...) call registerHomeCard(draw) once; drawHomeLog() asks each for its element, in
// script order. Writes go through the shared writers (js/log-*.js) with homeCommit, which saves, shows an Undo
// toast and redraws Home. Needs ui.js (showUndo), storage.js (commitWithUndo, loadEvents, todayString).

const HOME_LOG_REFRESH_MS = 60 * 1000;

const homeCards = [];
let homeOpenCards = new Set(); // folded cards (phone) the user has opened, kept across redraws

// draw(events) returns the card element, or null for nothing today. column "side" is the left column (Deen).
const registerHomeCard = (draw, column = "cards") => homeCards.push({ draw, column });

// Minutes since midnight. Home doesn't load dial.js, so it keeps its own.
function homeNow() {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

// Everything on Home that depends on events: sync pulls call render() (home.js) too, which ends in drawHomeLog().
function drawHomeLog() {
  const host = document.getElementById("home-log");
  if (!host) return;
  const events = loadEvents();
  const focused = document.activeElement?.dataset?.key;
  const built = homeCards.map(card => ({ column: card.column, el: card.draw(events) })).filter(card => card.el);
  const column = name => built.filter(card => card.column === name).map(card => card.el);
  const side = document.createElement("div");
  side.className = "hl-side";
  side.append(...column("side"));
  const cards = document.createElement("div");
  cards.className = "hl-cards";
  cards.append(...column("cards"));
  const grid = document.createElement("div");
  grid.className = "hl-grid" + (cards.children.length ? " has-cards" : "");
  grid.append(side, ...(cards.children.length ? [cards] : []));
  host.replaceChildren(grid);
  if (focused) host.querySelector(`[data-key="${focused}"]`)?.focus();
}

// Redraw the whole Home (centrepiece and log), the way a card tap does.
const redrawHome = () => (typeof redrawPage === "function" ? redrawPage() : render());

// After a tap: the cards answer at once. The rest of Home (rings, levels) follows through redrawPage, which first waits
// for running animations to end, so on its own it would make a quick second tap feel stuck.
function redrawAfterTap() {
  drawHomeLog();
  redrawHome();
}

// Save change(events) with an undo, then redraw and offer the toast. A writer that finds nothing to change
// returns the same array (see log-*.js): that saves nothing visible, shows no toast and only refreshes the log.
function homeCommit(change, label) {
  let changed = false;
  const undo = commitWithUndo(events => {
    const next = change(events);
    changed = next !== events;
    return next;
  });
  if (!changed) return drawHomeLog();
  redrawAfterTap();
  showUndo(label, undo, redrawAfterTap);
}

// ---- Card shell ----

// A branch card: colour dot, title, count (e.g. "3 / 6"). foldOnPhone cards start as one line on phones;
// tapping the header opens them (styles in css/home-log.css hide everything after .hl-head while folded).
function homeCard(branchId, title, count, { foldOnPhone = false } = {}) {
  const card = document.createElement("section");
  card.className = "hl-card" + (foldOnPhone ? " fold" : "") + (homeOpenCards.has(branchId) ? " open" : "");
  card.style.setProperty("--c", `var(--${branchId})`);
  card.dataset.branch = branchId;
  const head = document.createElement(foldOnPhone ? "button" : "div");
  head.className = "hl-head";
  const dot = document.createElement("span");
  dot.className = "hl-dot";
  const name = document.createElement("span");
  name.textContent = title;
  const total = document.createElement("span");
  total.className = "hl-count";
  total.textContent = count;
  head.append(dot, name, total);
  if (foldOnPhone) {
    head.type = "button";
    head.dataset.key = `hl-fold-${branchId}`;
    head.setAttribute("aria-expanded", String(card.classList.contains("open")));
    head.addEventListener("click", () => {
      homeOpenCards = new Set(homeOpenCards.has(branchId) ? [...homeOpenCards].filter(id => id !== branchId) : [...homeOpenCards, branchId]);
      const open = card.classList.toggle("open");
      head.setAttribute("aria-expanded", String(open));
    });
  }
  card.append(head);
  return card;
}

// Bring a branch's card into view (a tap on its building in the City layout): unfold it if folded, scroll to it and
// flash it once. false when it has no card today, so the caller can follow the link to the branch page instead.
function homeShowCard(branchId) {
  const card = document.querySelector(`#home-log .hl-card[data-branch="${branchId}"]`);
  if (!card) return false;
  if (card.classList.contains("fold") && !card.classList.contains("open")) card.querySelector(".hl-head")?.click();
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  card.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "nearest" });
  card.classList.remove("is-pinged");
  void card.offsetWidth; // restart the flash if it was already running
  card.classList.add("is-pinged");
  return true;
}

// ---- Row helpers (each returns an element) ----

function homeButton(className, text, onTap, key) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = text;
  if (key) button.dataset.key = key;
  button.addEventListener("click", onTap);
  return button;
}

function homeText(className, text) {
  const span = document.createElement("span");
  span.className = className;
  span.textContent = text;
  return span;
}

// Keep a folded <details> (say a "＋ Deposit" form) open or shut across redraws; id must not clash with a branch id.
function homeFold(id, summaryText, ...body) {
  const fold = document.createElement("details");
  fold.className = "hl-fold";
  fold.open = homeOpenCards.has(id);
  fold.addEventListener("toggle", () => {
    homeOpenCards = new Set(fold.open ? [...homeOpenCards, id] : [...homeOpenCards].filter(open => open !== id));
  });
  const summary = document.createElement("summary");
  summary.textContent = summaryText;
  fold.append(summary, ...body);
  return fold;
}

// Text typed into a Home field but not saved yet (key -> text), so a redraw (the minute tick, a pill tap) doesn't lose it.
let homeDrafts = {};
const homeDraft = key => homeDrafts[key] ?? "";
const setHomeDraft = (key, text) => { homeDrafts = { ...homeDrafts, [key]: text }; };

// A round tick, then the label. Options: time (small text before the tick), note (muted text after the label),
// dim (greyed), closed (not tickable yet: aria-disabled), next (accent stripe), right (an element at the row's end, e.g. a pill group).
// A closed tick is still tappable: onTap decides what a tap does (say, "opens at 3:35").
function tickRow(label, on, onTap, { time = "", note = "", dim = false, closed = false, next = false, right = null, key = label } = {}) {
  const row = document.createElement("div");
  row.className = "hl-row" + (dim ? " later" : "") + (next ? " next" : "");
  const tick = homeButton("hl-tick" + (on ? " on" : ""), "", onTap, `tick-${key}`);
  tick.setAttribute("role", "checkbox");
  tick.setAttribute("aria-checked", String(on));
  tick.setAttribute("aria-label", label);
  if (closed && !on) tick.setAttribute("aria-disabled", "true");
  row.append(homeText("hl-t", time), tick, homeText("hl-label", label));
  if (note) row.append(homeText("muted hl-note", note));
  if (right) {
    right.classList.add("hl-right");
    row.append(right);
  }
  return row;
}

// − value +. onStep gets -1 or +1 (the caller knows the real step); min/max grey out the ends. text is what shows.
function stepperRow(label, value, text, onStep, note = "", { min = 0, max = Infinity, key = label } = {}) {
  const row = document.createElement("div");
  row.className = "hl-row";
  const minus = homeButton("hl-step-btn", "−", () => onStep(-1), `less-${key}`);
  minus.setAttribute("aria-label", `Less ${label}`);
  minus.disabled = value <= min;
  const plus = homeButton("hl-step-btn", "+", () => onStep(1), `more-${key}`);
  plus.setAttribute("aria-label", `More ${label}`);
  plus.disabled = value >= max;
  const step = document.createElement("span");
  step.className = "hl-step right";
  step.append(minus, homeText("hl-step-value", text), plus);
  row.append(homeText("hl-t", ""), homeText("hl-label", label));
  if (note) row.append(homeText("muted hl-note", note));
  row.append(step);
  return row;
}

// Pills: options are { label, on, key? }; onTap(option, index) runs on a tap.
function pillGroup(options, onTap) {
  const group = document.createElement("div");
  group.className = "hl-pills";
  options.forEach((option, index) => {
    const pill = homeButton("hl-pill" + (option.on ? " on" : ""), option.label, () => onTap(option, index), option.key ? `pill-${option.key}` : "");
    pill.setAttribute("aria-pressed", String(Boolean(option.on)));
    group.append(pill);
  });
  return group;
}

// A pill group on its own line under a row, lined up with the labels.
function subPills(options, onTap) {
  const holder = document.createElement("div");
  holder.className = "hl-sub";
  holder.append(pillGroup(options, onTap));
  return holder;
}

// ---- Keeping it fresh ----

// The minute tick moves "in N min" and opens prayers; skip it while a field or a sleep dial handle in the log
// has the keyboard, or a dial drag is under way (a redraw would drop the focus or the gesture).
const HOME_BUSY = "#home-log input, #home-log textarea, #home-log .sd-handle";
setInterval(() => {
  if (!document.activeElement?.closest?.(HOME_BUSY) && !document.querySelector("#home-log .sd-dragging")) drawHomeLog();
}, HOME_LOG_REFRESH_MS);

// Another tab changed the events: redraw everything here.
window.addEventListener("storage", event => { if (event.key === STORAGE_KEY) redrawHome(); });
