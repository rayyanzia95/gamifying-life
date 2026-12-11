// Draws appearance.html: the look of the whole app, in grouped cards, with a live preview on top.
// Picking an option saves it (choice-form.js → saveSetting) and applyAppearance restyles <html> at once,
// so the preview needs no redraw of its own.

// Cards on the page, in order: a title and the settings in it (keys of APPEARANCE_CHOICES).
const APPEARANCE_GROUPS = [
  { title: "Layout", keys: ["layout", "orreryView", "cityScene"], note: "Changes how Home and the branch pages are laid out. Works with any palette." },
  { title: "Colours", note: "The light/dark button picks which of the two colour sets shows.",
    keys: ["paletteDark", "paletteLight", "black", "accent", "accentHue", "glow", "tint"] },
  { title: "Branch colours", preview: "branches", keys: ["branchSet", ...BRANCH_IDS.map(branchHueKey)],
    note: "Pick a set to recolour all seven branches, then change any one below. A branch's own colour beats the set." },
  { title: "Type and shape", keys: ["type", "size", "radius", "density"] },
  { title: "Bars, ticks and icons", keys: ["bars", "ticks", "icons"] },
  { title: "Motion", keys: ["motion", "levelUp"] },
  { title: "Animations and sci-fi FX", presets: true, keys: EFFECT_KEYS,
    note: "Scanlines are under Background. All of these stay off with Motion set to None or the device's reduce-motion setting." },
  { title: "Background", keys: ["texture"] },
  { title: "Home centrepiece", keys: ["centre"], note: "The picture at the top of Home. Only the Classic layout shows it; the other layouts draw their own." },
];

const PRESET_LABELS = { off: "All off", recommended: "Recommended", on: "All on" };

// One button per FX_PRESETS entry (settings.js); each saves every effect at once, then the page redraws.
function presetRow() {
  const row = Object.assign(document.createElement("div"), { className: "fx-presets" });
  const buttons = Object.entries(PRESET_LABELS).map(([preset, textContent]) => {
    const button = Object.assign(document.createElement("button"), { type: "button", className: "filter-button", textContent });
    button.addEventListener("click", () => { saveSettings(FX_PRESETS[preset]); render(); fxPageOpen(); animPageOpen(); });
    return button;
  });
  const replay = Object.assign(document.createElement("button"), { type: "button", className: "filter-button", textContent: "Replay page open" });
  replay.addEventListener("click", () => { fxPageOpen(); animPageOpen(); }); // anims.js
  row.append(...buttons, replay);
  return row;
}

// The single effect switches, folded away (closed) under the presets.
function advancedFold(form) {
  const fold = Object.assign(document.createElement("details"), { className: "fx-advanced" });
  fold.append(Object.assign(document.createElement("summary"), { textContent: "Advanced" }), form);
  return fold;
}

// What a branch page picks up from its colour: a tinted pill (ticks) and a button. Settings has no data-branch,
// so each sample sets --action itself, the same variable base.css reads on a branch page.
function branchPreview() {
  const row = Object.assign(document.createElement("div"), { className: "bc-preview" });
  row.setAttribute("aria-hidden", "true");
  row.innerHTML = BRANCHES.map(b =>
    `<span class="bc-sample" style="--action: var(--${b.id})"><span class="bc-pill">${b.name}</span>` +
    `<button type="button" class="filter-button" tabindex="-1">Log</button></span>`).join("");
  return row;
}

function groupCard({ title, note, keys, presets, preview }, current) {
  const card = Object.assign(document.createElement("section"), { className: "card" });
  const heading = Object.assign(document.createElement("div"), { className: "card-title", textContent: title });
  const form = Object.assign(document.createElement("form"), { className: "appearance-form" });
  form.append(...groupsFor(keys, current));
  const extra = note ? [Object.assign(document.createElement("p"), { className: "muted", textContent: note })] : [];
  card.append(heading, ...(preview === "branches" ? [branchPreview()] : []), ...(presets ? [presetRow(), advancedFold(form)] : [form]), ...extra);
  return card;
}

// The preview is made of the real shared pieces (chip, bar, tick, icons), so it shows what the pages get.
function appearancePreview() {
  const preview = Object.assign(document.createElement("section"), { className: "card appearance-preview" });
  preview.setAttribute("aria-label", "Preview");
  preview.innerHTML = `
    <div class="preview-icons">${BRANCHES.map(b =>
      `<span style="color: var(--${b.id})" title="${b.name}"><span class="nav-dot" style="background: var(--${b.id})"></span>${iconSvg(b.id)}</span>`).join("")}</div>
    <div class="preview-row">
      <span class="level-chip" id="preview-chip" style="background: var(--deen)">7</span>
      <div class="bar"><div class="bar-fill" style="width: 62%"></div><div class="bonus-fill" style="width: 14%"></div></div>
    </div>
    <div class="preview-city">${cityMiniSvg("health", "Health", 5, 0.6)}</div>`;
  const tick = makeCheckbox("Sample tick", true, () => {});
  const play = Object.assign(document.createElement("button"), { type: "button", className: "filter-button", textContent: "Play level-up" });
  play.addEventListener("click", () => playLevelUp(document.getElementById("preview-chip"), "deen", 8));
  const build = Object.assign(document.createElement("button"), { type: "button", className: "filter-button", textContent: "Play build" });
  build.addEventListener("click", () => cityBuildPlaySvg(preview.querySelector(".city-mini"), [{ id: "health", from: 3, tier: 5 }]));
  const row = Object.assign(document.createElement("div"), { className: "preview-actions" });
  row.append(tick, play, build);
  preview.append(row);
  return preview;
}

// sync.js calls render() again when the other device changed a setting.
function render() {
  applyAppearance();
  const current = loadSettings();
  document.getElementById("appearance-groups").replaceChildren(...APPEARANCE_GROUPS.map(g => groupCard(g, current)));
}

document.getElementById("appearance-preview").replaceWith(appearancePreview());
render();
