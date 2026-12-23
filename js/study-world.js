// The Study world card on academics.html: the text, the term arrows, the replay bar and the full-screen button. The 3D
// scene (js/study-world/scene.js) and three.js are fetched only when the card comes near the screen, so the page itself
// opens as fast as before. Without WebGL, or offline before the first visit, the card keeps its text and says so.
// drawStudyWorld(events) is called by academics-page.js on every redraw; a new block rises into place.
// Needs study-world/plan.js, score-academics.js (nextExams), storage.js, fx.js (motionOff), theme.js. Styles: css/study-world.css.

// Pinned with SRI, the same files the City uses.
const WORLD_FILES = [
  { src: "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js",
    integrity: "sha384-CI3ELBVUz9XQO+97x6nwMDPosPR5XvsxW2ua7N1Xeygeh1IxtgqtCkGfQY9WWdHu" },
  { src: "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js",
    integrity: "sha384-wagZhIFgY4hD+7awjQjR4e2E294y6J2HSnd8eTNc15ZubTeQeVRZwhQJ+W6hnBsf" },
  { src: "js/study-world/shapes.js" }, { src: "js/study-world/scene.js" },
];
const WORLD_REPLAY_S = 11;      // a whole term plays in this long
const WORLD_RECENT_DAYS = 7;

const studyWorld = {
  scene: null,       // StudyWorldScene, once loaded
  loading: null,
  term: null,        // the term being shown; null = the one we're in
  until: null,       // replay: only blocks up to this date; null = all of them
  recent: false,
  playing: 0,        // the replay's timer
  blocks: 0,         // how many blocks were drawn last, so only a new one animates
};

const worldPart = name => document.querySelector(`#study-world [data-part="${name}"]`);

function worldScript({ src, integrity }) {
  return new Promise((done, fail) => {
    const script = document.createElement("script");
    script.src = src;
    script.async = false; // keep the order they are added in
    if (integrity) { script.integrity = integrity; script.crossOrigin = "anonymous"; }
    script.onload = done;
    script.onerror = () => fail(new Error(`Could not load ${src}`));
    document.head.append(script);
  });
}

function worldHasWebgl() {
  try { return Boolean(document.createElement("canvas").getContext("webgl")); } catch { return false; }
}

const worldIsDay = () => getComputedStyle(document.documentElement).colorScheme === "light";

function worldFailed(message) {
  document.getElementById("study-world").classList.add("no-3d");
  worldPart("stage").replaceChildren(Object.assign(document.createElement("p"), { className: "sw-fallback", textContent: message }));
}

async function loadWorldScene() {
  if (!worldHasWebgl()) return worldFailed("This browser can't draw the 3D world. Your hours are all counted below.");
  try {
    await Promise.all(WORLD_FILES.map(worldScript));
  } catch (error) {
    console.error(error);
    studyWorld.loading = null;
    return worldFailed("The 3D world needs one visit online first. Your hours are all counted below.");
  }
  studyWorld.scene = StudyWorldScene.create(worldPart("stage"), {
    phone: matchMedia("(hover: none), (max-width: 759px)").matches, calm: motionOff(),
    onLost: () => worldFailed("The 3D world stopped. Reload the page to bring it back."),
  });
  studyWorld.scene.setDay(worldIsDay());
  document.getElementById("study-world").classList.add("is-ready");
  return showWorld(false);
}

// ---- What the card says and shows ----

// "Final exam in 2 days", for each course with an exam soon. Only in the term we're in, and not while replaying.
function worldExams(events, today) {
  const soon = nextExams(events, today, Infinity).filter(exam => daysBetween(today, exam.date) <= STUDY_WORLD.examSoonDays);
  return new Map(soon.toReversed().map(exam => [exam.course, `${exam.title} ${countdownLabel(today, exam.date)}`])); // reversed: the soonest wins
}

function worldNow() {
  const events = loadEvents(), today = todayString();
  const terms = studyTerms(events, today), current = studyTerm(today);
  const term = terms.find(t => t.id === studyWorld.term) ?? current;
  const islands = worldIslands(events, term, ACADEMICS.courses, today);
  const last = term.id === current.id ? today : term.to;
  return { events, today, terms, term, islands, isCurrent: term.id === current.id, last, days: daysBetween(term.from, last) };
}

function showWorld(animate) {
  if (!studyWorld.scene) return;
  const { events, today, islands, isCurrent, last } = worldNow();
  const plain = isCurrent && studyWorld.until === null;
  studyWorld.scene.show({
    plans: islands, until: studyWorld.until ?? last, exams: plain ? worldExams(events, today) : new Map(),
    recent: studyWorld.recent ? shiftDate(studyWorld.until ?? last, 1 - WORLD_RECENT_DAYS) : null,
  }, animate);
}

function drawWorldText() {
  const { terms, term, islands, last, days } = worldNow();
  const at = terms.findIndex(t => t.id === term.id), until = studyWorld.until ?? last;
  worldPart("term").textContent = term.name;
  worldPart("older").disabled = at <= 0;
  worldPart("newer").disabled = at >= terms.length - 1;
  worldPart("terms").hidden = terms.length < 2;
  worldPart("summary").textContent = worldSummary(islands, term);
  const bar = worldPart("when");
  bar.max = days;
  bar.value = daysBetween(term.from, until);
  bar.setAttribute("aria-valuetext", dayLabel(until, { month: "long", day: "numeric" }));
  worldPart("date").textContent = dayLabel(until, { month: "short", day: "numeric" });
  worldPart("play").textContent = studyWorld.playing ? "Pause" : "Replay";
  worldPart("recent").setAttribute("aria-pressed", String(studyWorld.recent));
}

// Called on every redraw of the page. A block logged just now rises; anything else is simply there.
function drawStudyWorld(events) {
  const blocks = events.filter(isStudy).length, grew = blocks !== studyWorld.blocks;
  studyWorld.blocks = blocks;
  if (grew && studyWorld.until !== null) { stopReplay(); studyWorld.until = null; }
  drawWorldText();
  showWorld(grew);
}

// ---- Replay: the term from its first day, a day at a time ----

function stopReplay() {
  clearInterval(studyWorld.playing);
  studyWorld.playing = 0;
}

function setWorldDay(day) {
  const { term, days } = worldNow();
  studyWorld.until = day >= days ? null : shiftDate(term.from, day);
  drawWorldText();
  showWorld(true);
}

function toggleReplay() {
  if (studyWorld.playing) { stopReplay(); return drawWorldText(); }
  const { days, last, term } = worldNow();
  let day = studyWorld.until === null || studyWorld.until >= last ? 0 : daysBetween(term.from, studyWorld.until);
  setWorldDay(day);
  studyWorld.playing = setInterval(() => {
    day += 1;
    if (day >= days) stopReplay();
    setWorldDay(day);
  }, Math.max(40, WORLD_REPLAY_S * 1000 / Math.max(days, 1)));
  return drawWorldText();
}

function stepTerm(direction) {
  const { terms, term } = worldNow();
  stopReplay();
  studyWorld.term = terms[terms.findIndex(t => t.id === term.id) + direction]?.id ?? null;
  studyWorld.until = null;
  drawWorldText();
  showWorld(false);
  studyWorld.scene?.overview();
}

// ---- Full screen: the same card over the page, where dragging, zooming and pinching all work ----

function setWorldFull(on) {
  const card = document.getElementById("study-world");
  card.classList.toggle("is-full", on);
  document.documentElement.classList.toggle("sw-locked", on); // the page behind stays still
  if (on) { card.setAttribute("role", "dialog"); card.setAttribute("aria-modal", "true"); }
  else { card.removeAttribute("role"); card.removeAttribute("aria-modal"); }
  worldPart("full").textContent = on ? "Close" : "Explore";
  studyWorld.scene?.explore(on);
  studyWorld.scene?.overview();
  worldPart("full").focus({ preventScroll: true });
}

function setupStudyWorld() {
  const on = (name, run) => worldPart(name).addEventListener("click", run);
  on("older", () => stepTerm(-1));
  on("newer", () => stepTerm(1));
  on("play", toggleReplay);
  on("full", () => setWorldFull(!document.getElementById("study-world").classList.contains("is-full")));
  on("home", () => studyWorld.scene?.overview());
  on("recent", () => { studyWorld.recent = !studyWorld.recent; drawWorldText(); showWorld(false); });
  worldPart("when").addEventListener("input", event => { stopReplay(); setWorldDay(Number(event.target.value)); });
  const card = document.getElementById("study-world");
  document.addEventListener("keydown", event => { if (event.key === "Escape" && card.classList.contains("is-full")) setWorldFull(false); });
  card.addEventListener("keydown", event => { // Tab stays inside while it covers the page
    if (event.key !== "Tab" || !card.classList.contains("is-full")) return;
    const stops = [...card.querySelectorAll("button, input")].filter(el => !el.disabled && el.offsetParent);
    const edge = event.shiftKey ? stops[0] : stops.at(-1);
    if (document.activeElement !== edge) return;
    event.preventDefault();
    (event.shiftKey ? stops.at(-1) : stops[0]).focus();
  });
  const near = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting) || studyWorld.loading) return;
    near.disconnect();
    studyWorld.loading = loadWorldScene();
  }, { rootMargin: "300px" });
  near.observe(card);
  // Day and night follow the app: its own toggle, a palette change, or the device.
  let wasDay = worldIsDay();
  const checkSky = () => { const day = worldIsDay(); if (day !== wasDay) { wasDay = day; studyWorld.scene?.setDay(day); } };
  new MutationObserver(checkSky).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-palette"] });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", checkSky);
}

setupStudyWorld();
