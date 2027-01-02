// The top of Today: the day as pills under its hours. Pull the bar to when you will start and what can move does; slide one thing to another
// time, or drop it in the trash. Under it a box to type in, and Not placed yet. Drawing (js/isles/view-day.js), fingers (js/isles/pull.js) and what
// each of them does (js/day-moves.js) are the ones Lanterns and Tiles use; this is how the Planner shows them.

const LOOSE_SHOWN = 4;
const HELD = { pull: undefined, hold: undefined }; // the bar, or the one thing, while it is held
let barModel = null, moreLoose = false;
const barKit = { small: (branch, level) => `<i class="lamp${level ? " on" : ""}"></i>`, tint: r => `c-${rowCat(r)}` };
const hasBar = ds => ds >= TODAY; // a day that is over has nothing left to move

const barPen = document.createElement("canvas").getContext("2d");
function barSpace(box) {
  const em = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16, { fontFamily } = getComputedStyle(box);
  return { room: box.clientWidth, em, measure: (text, weight, size) => { barPen.font = `${weight} ${size * em}px ${fontFamily}`; return barPen.measureText(text).width; } };
}
function drawBar() {
  const box = $("daybar");
  if (!box) return;
  const now = nowMinutes(), plan = Plan.day(EV, sel, now);
  barModel = { events: EV, today: TODAY, now, dayAt: sel, plan, space: barSpace(box), hint: DayMoves.hints() };
  const { live, start } = plan, late = Plan.late(plan, now).length, passed = live ? Plan.passed(EV, TODAY, now).length : 0;
  const overslept = late ? '<button class="btn" data-late>I overslept</button>' : "", button = late ? (passed ? "" : overslept) : start !== null || plan.moved ? '<button class="btn" data-putback>Put it back</button>' : "";
  const canPull = live && now < Plan.latest(now), story = Plan.story(plan) || (canPull ? barHowTo() : "");
  box.innerHTML = `<div class="day${DayView.isWhole(barModel) ? " whole-day" : ""}">
    ${live ? `<div class="up-next"><p>${DayView.nextUp(barModel)}</p>${button}</div>` : ""}
    ${passed ? `<div class="passed"><span>${passed === 1 ? "One thing" : `${passed} things`} had ${passed === 1 ? "its" : "their"} time and ${passed === 1 ? "isn’t" : "aren’t"} ticked.</span><div>${overslept}<button class="btn" data-passed>What did I do?</button></div></div>` : ""}
    ${DayView.band(barKit, barModel).html}
    ${canPull ? `<p class="story" aria-live="polite">${esc(story)}</p>` : ""}
    <div class="bin" aria-hidden="true">${IslesDraw.icon("trash", 22)}<span></span></div></div>`;
}
const barHowTo = () => DayView.howTo(barModel);

const isCalm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
// Saves one change with an Undo, and lets the pills slide to their new places.
function saveDayChange(step, words) {
  const events = loadEvents();
  if (step(events) === events) return render();
  const before = IslesPull.places(), undo = commitWithUndo(step);
  render();
  if (!isCalm()) IslesPull.slide(before);
  showUndo(words, undo, render);
}
const dayMoves = DayMoves.on({
  state: HELD, changeWord: "the pencil", get model() { return barModel; }, set model(next) { barModel = next; },
  kit: () => barKit, isOpen: () => Boolean($("daybar")), draw: () => render(), say: words => showUndo(words, null), save: saveDayChange,
  top: () => $("daybar")?.scrollIntoView({ block: "center", behavior: isCalm() ? "auto" : "smooth" }),
  show: () => IslesPull.patch($("daybar"), DayView.band(barKit, barModel), { bar: DayView.barAt(barModel), words: DayView.barWords(barModel), on: DayView.isAhead(barModel), story: Plan.story(barModel.plan) || (HELD.hold ? undefined : ""), upNext: DayView.nextUp(barModel), holding: HELD.hold?.id }),
});
// Nothing is drawn again under a finger (render() in app.js), so letting go without a change draws what came in meanwhile.
const dayPull = IslesPull.listen(V, { ...dayMoves.hooks, done: () => { const moved = HELD.pull !== undefined; dayMoves.hooks.done(); if (!moved) render(); } });

// A tap on a pill or a prayer.
function tapBar({ dataset: { log, about } }, isPrayer) {
  if (about !== undefined) return dayMoves.about(about);
  const row = barModel.plan.shown.find(r => r.id === log);
  if (row?.thing.sheet) return showUndo(`Log ${row.brief} on the People page, so it knows how you spoke.`, null);
  build(); day(sel); // its time may have come since the last drawing
  toggle(isPrayer ? `pray.${sel}.${log}` : log);
}

/* ---------- typing something in ---------- */
const quickBox = () => `<form id="quick" class="quick"><input name="line" aria-label="Add something by typing it" placeholder="Dentist Tue 4pm" autocomplete="off" enterkeyhint="done" maxlength="90"><button class="btn primary" type="submit">Add</button><button class="btn" type="button" data-csv>Classes from a file</button></form>`;
// A redraw (a tick, a sync) keeps what is half typed.
function keepDraft(draw) {
  const was = $("quick")?.elements.line, text = was?.value, typing = was && document.activeElement === was;
  draw();
  const box = $("quick")?.elements.line;
  if (!box || !text) return void (typing && box?.focus({ preventScroll: true }));
  box.value = text;
  if (typing) box.focus({ preventScroll: true });
}
document.addEventListener("submit", e => {
  if (e.target.id !== "quick") return;
  e.preventDefault();
  const box = e.target.elements.line;
  if (!dayMoves.add(box.value, () => { box.value = ""; })) box.focus();
});

/* ---------- Not placed yet ---------- */
function looseRow(x) {
  const box = x.id ? `<input type="checkbox" data-id="${esc(x.id)}" aria-label="Done: ${esc(x.t)}">` : '<span class="sp"></span>';
  const log = x.page ? `<a class="btn" href="${pageInLook(x.page)}" aria-label="Log ${esc(x.t)}">Log it</a>` : "", fit = x.waits ? "" : `<button class="btn" data-fit="${esc(x.loose)}" aria-label="Fit ${esc(x.t)} into today">Fit it in</button>`;
  const edit = x.own ? `<button class="ebtn" data-edit="${esc(x.eid)}" aria-label="Edit ${esc(x.t)}" title="Edit">${ICON.edit}</button>` : "";
  const long = x.long < 60 ? `${x.long} min` : `${Math.floor(x.long / 60)} h${x.long % 60 ? ` ${x.long % 60} min` : ""}`;
  return `<div class="row task loose c-${x.c}">${box}<div><div class="tt">${esc(x.t)}</div><div class="dd">${esc([long, x.d].filter(Boolean).join(" · "))}</div></div><span class="lacts">${log}${fit}${edit}</span></div>`;
}
function looseCard() {
  const all = notPlaced(), rest = all.length - LOOSE_SHOWN;
  if (!all.length) return "";
  return card("Not placed yet", all.length, (moreLoose ? all : all.slice(0, LOOSE_SHOWN)).map(looseRow).join("") + (rest > 0 ? `<button class="btn moreloose" data-moreloose aria-expanded="${moreLoose}">${moreLoose ? "Show fewer" : `Show ${rest} more`}</button>` : ""));
}

CLICK_HANDLERS.push(t => {
  const d = t.dataset;
  if (d.late !== undefined) dayMoves.late();
  else if (d.putback !== undefined) dayMoves.putBack();
  else if (d.fit !== undefined) dayMoves.fitIn(d.fit);
  else if (d.passed !== undefined) openAsk("passed");
  else if (d.csv !== undefined) DayMoves.askFile(words => showUndo(words, null), found => openAsk("classes", { found }));
  else if (d.moreloose !== undefined) { moreLoose = !moreLoose; render(); }
  else return false;
  return true;
});

// The line at now goes along with the clock, and the hours fit a new width.
const freshBar = () => { if ($("daybar") && !dayPull.held && !document.hidden) drawBar(); };
setInterval(freshBar, 60000);
document.addEventListener("visibilitychange", freshBar);
{ let width = innerWidth; window.addEventListener("resize", () => { if (innerWidth !== width) { width = innerWidth; freshBar(); } }); } // phones also fire this when the address bar hides
