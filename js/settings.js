// Your preferences, saved on this device and synced as events (storage.js). Loaded in <head> on every page.
// Each setting lists its allowed values; the first one is the default.

const SETTINGS_KEY = "gamifying-life-settings";
const OPENED_KEY = "gamifying-life-opened";

// Settings about where the app opens.
const GENERAL_CHOICES = {
  // Lanterns and Tiles are one page (islands.html, js/isles/): seven islands with the day's things over them. Classic is the pages from before.
  look: {
    label: "Look",
    options: [
      { value: "lantern", label: "Lanterns" },
      { value: "tile", label: "Tiles" },
      { value: "classic", label: "Classic pages" },
    ],
  },
  startPage: {
    label: "Open the app on",
    options: [
      { value: "index.html", label: "Home" },
      { value: "deen.html", label: "Deen" },
    ],
  },
  deenView: {
    label: "Deen opens on",
    options: [
      { value: "prayers", label: "Prayers" },
      { value: "quran", label: "Quran" },
      { value: "dua", label: "Dua" },
    ],
  },
};

// The look of the whole app. Each one ends up as a data-* attribute on <html>
// (applyAppearance below) and css/styles.css restyles everything from that.
// "default" picks the default when it isn't the first option; "soon" = listed but not built yet.
const PALETTES = [
  { value: "kashi", label: "Kashi", mode: "dark", group: "cool" }, // the app's own look since the 2026-12 redesign
  { value: "kashi-day", label: "Kashi, by day", mode: "light" },
  { value: "classic", label: "Classic", mode: "both" },
  { value: "amber", label: "Amber terminal", mode: "dark", group: "warm" },
  { value: "r2-ember", label: "Ember forge", mode: "dark", group: "warm" },
  { value: "solar", label: "Solar flare", mode: "dark", group: "warm" },
  { value: "r2-forest", label: "Forest & brass", mode: "dark", group: "warm" },
  { value: "r2-court", label: "Royal court", mode: "dark", group: "warm" },
  { value: "r2-script", label: "Scriptorium", mode: "dark", group: "warm" },
  { value: "ice", label: "Ice on graphite", mode: "dark", group: "cool" },
  { value: "r2-space", label: "Deep space", mode: "dark", group: "cool" },
  { value: "r2-obs", label: "Observatory", mode: "dark", group: "cool" },
  { value: "r2-arcane", label: "Arcane tide", mode: "dark", group: "cool" },
  { value: "teal", label: "Cyan / teal", mode: "dark", group: "cool" },
  { value: "hud", label: "Sci-fi HUD", mode: "dark", group: "cool" },
  { value: "r2-chart", label: "Chart room", mode: "dark", group: "cool" },
  { value: "neon", label: "Neon arcade", mode: "dark", group: "loud" },
  { value: "vapor", label: "Vaporwave", mode: "dark", group: "loud" },
  { value: "matrix", label: "Matrix", mode: "dark", group: "loud" },
  { value: "pixeld", label: "Cozy pixel", mode: "dark", group: "loud" },
  { value: "jrpg", label: "JRPG blue", mode: "dark", group: "loud" },
  { value: "r2-moss", label: "Moss & stone", mode: "dark", group: "muted" },
  { value: "noted", label: "Chalkboard", mode: "dark", group: "muted" },
  { value: "r2-ronin", label: "Ronin", mode: "dark", group: "muted" },
  { value: "multi", label: "Branch colours on dark", mode: "dark", group: "muted" },
  { value: "brutd", label: "Console", mode: "dark", group: "muted" },
  { value: "paper", label: "Paper terminal", mode: "light" },
  { value: "parch", label: "Parchment", mode: "light" },
  { value: "glass", label: "Glass", mode: "light" },
  { value: "pixell", label: "Cozy pixel", mode: "light" },
  { value: "notel", label: "Notebook", mode: "light" },
  { value: "jrpgl", label: "JRPG menu", mode: "light" },
  { value: "brutl", label: "Brutalist", mode: "light" },
  { value: "arctic", label: "Arctic", mode: "light" },
  { value: "sakura", label: "Sakura", mode: "light" },
];

// Small headers in the dark palette picker; group = the palette's temperature or energy.
// "experimental" heads the parked layouts (and the Orrery tilt) in the Layout picker.
const PALETTE_GROUPS = { warm: "Warm", cool: "Cool", loud: "Playful / loud", muted: "Muted", experimental: "Experimental: still rough; may change" };

// Parked layouts: still selectable and a saved one is honoured, but shown under Experimental. Later code (a Home loader) can read this.
const EXPERIMENTAL_LAYOUTS = ["orrery", "wheel", "codex"];

// Palettes merged away as near-duplicates (2026-11-13). A saved or synced old choice reads as the one kept,
// so nobody lands on a palette that no longer has colours.
const RETIRED_PALETTES = {
  "r2-deck": "brutd", glassd: "ice", "r2-signal": "ice", void: "r2-arcane",
  "r2-dusk": "r2-arcane", candle: "amber", abyss: "r2-space", "r2-lab": "r2-moss",
};

// Level-up effects dropped (2026-11-14). A saved or synced old choice reads as the default, Popup: ring fills.
const RETIRED_LEVEL_UPS = { glow: "ring", toast: "ring", ringburst: "ring", lockon: "ring", unfurl: "ring" };

// Palettes shown as preview cards (values from PALETTES); the rest sit in the "More palettes" fold.
// Dark: Classic, then the first of warm/cool/loud/muted, a second warm, and Branch colours (the default).
const FEATURED_PALETTES = {
  dark: ["kashi", "classic", "amber", "r2-ember", "ice", "neon", "r2-moss", "multi"],
  light: ["kashi-day", "classic", "paper", "parch"],
};

const palettesFor = mode => PALETTES.filter(p => p.mode === mode || p.mode === "both");

// Sci-fi effects (Appearance → Sci-fi FX). Each is its own setting; three of them also have a quieter
// "Subtle". The defaults are the Recommended preset (Boot, Glitch and Cursor stay off; only All on turns them on). fx.js and css/appearance.css do the drawing.
const ON_OFF = [{ value: "off", label: "Off" }, { value: "on", label: "On" }];
const OFF_SUBTLE_FULL = [{ value: "off", label: "Off" }, { value: "subtle", label: "Subtle" }, { value: "on", label: "Full" }];
const FX_CHOICES = {
  fxBoot: { label: "Boot scan when a page opens", options: ON_OFF, default: "off" },
  fxDecode: { label: "Level numbers decode up", options: ON_OFF, default: "off" },
  fxSweep: { label: "Scanning sweep on the Home ring", options: OFF_SUBTLE_FULL, default: "off" },
  fxBrackets: { label: "HUD corner brackets on cards", options: ON_OFF, default: "off" },
  fxHolo: { label: "Holographic shimmer on level chips", options: OFF_SUBTLE_FULL, default: "off" },
  fxGlitch: { label: "Glitch when you tick", options: ON_OFF, default: "off" },
  fxCore: { label: "Pulsing core on Home", options: OFF_SUBTLE_FULL, default: "off" },
  fxBurst: { label: "Level-up line burst", options: ON_OFF, default: "off" },
  fxCursor: { label: "Typing-cursor page titles", options: ON_OFF, default: "off" },
};

// Round-2 animations (Appearance → Animations and sci-fi FX), each on or off. js/anims.js and css/anims.css
// draw them; the three level-up ones are choices under Level-up effect instead, since only one can play.
const ANIM_CHOICES = {
  animTick: { label: "Tick draws itself, bar springs forward", options: ON_OFF, default: "on" },
  animCount: { label: "XP numbers count up when a page opens", options: ON_OFF, default: "off" },
  animCascade: { label: "Cards rise in one after another", options: ON_OFF, default: "off" },
  animWipe: { label: "Scan wipe when a page opens", options: ON_OFF, default: "off" },
  animStreak: { label: "Streak flame flares and flickers", options: ON_OFF, default: "on" },
  animDay: { label: "Day complete: the seven rings close and glow", options: ON_OFF, default: "on" },
  animBuild: { label: "City: a building rebuilds floor by floor when its tier grows", options: ON_OFF, default: "on" },
};
const EFFECT_CHOICES = { ...ANIM_CHOICES, ...FX_CHOICES };
const EFFECT_KEYS = Object.keys(EFFECT_CHOICES);

// The three preset buttons, for the animations and the FX together. Scanlines are the Background texture setting.
const FX_PRESETS = {
  off: { ...Object.fromEntries(EFFECT_KEYS.map(key => [key, "off"])), texture: "plain" },
  recommended: { ...Object.fromEntries(EFFECT_KEYS.map(key => [key, EFFECT_CHOICES[key].default])), texture: "plain" },
  on: { ...Object.fromEntries(EFFECT_KEYS.map(key => [key, "on"])), texture: "scan" },
};

// ---- branch colours ----
// Two ways to recolour the seven branches (see css/base.css, --bh-* / --bc-*): a set (one hue per branch) and
// a hue per branch. Precedence: a branch's own hue > the set > the palette's own colour.
// Only hues are stored; lightness and chroma come from the palette, so every pick keeps its contrast.
// Every hue here is checked by `node tools/contrast-check.js` on every palette: change them there too.
const BRANCH_IDS = ["deen", "health", "academics", "money", "people", "personal", "chores"];
const BRANCH_SWATCH_HUES = [25, 55, 80, 105, 130, 215, 240, 265, 300, 340];
const BRANCH_SETS = {
  ocean: { label: "Ocean", hues: { deen: 215, health: 240, academics: 265, money: 130, people: 280, personal: 300, chores: 230 } },
  sunset: { label: "Sunset", hues: { deen: 55, health: 85, academics: 25, money: 70, people: 0, personal: 340, chores: 40 } },
  jewel: { label: "Jewel", hues: { deen: 240, health: 130, academics: 265, money: 85, people: 350, personal: 310, chores: 215 } },
  forest: { label: "Forest", hues: { deen: 130, health: 115, academics: 215, money: 95, people: 40, personal: 240, chores: 105 } },
};
const branchHueKey = id => "hue" + id[0].toUpperCase() + id.slice(1); // deen → hueDeen
const BRANCH_COLOUR_CHOICES = {
  branchSet: {
    label: "Branch colour set",
    options: [
      { value: "palette", label: "Palette's own" },
      ...Object.entries(BRANCH_SETS).map(([value, { label }]) => ({ value, label })),
    ],
  },
  ...Object.fromEntries(BRANCH_IDS.map(id => [branchHueKey(id), {
    label: id[0].toUpperCase() + id.slice(1), // the legend in Appearance → Branch colours
    options: [{ value: "set", label: "Follow set" }, ...BRANCH_SWATCH_HUES.map(h => ({ value: String(h), label: `Hue ${h}` }))],
  }])),
};

// The hue a branch should show (a number), or null for the palette's own colour.
function branchHue(settings, id) {
  const own = settings[branchHueKey(id)];
  if (own !== undefined && own !== "set") return Number(own);
  return BRANCH_SETS[settings.branchSet]?.hues[id] ?? null;
}
// ---- end branch colours ----

const APPEARANCE_CHOICES = {
  paletteDark: { label: "Colours in dark mode", options: palettesFor("dark"), default: "kashi", featured: FEATURED_PALETTES.dark },
  paletteLight: { label: "Colours in light mode", options: palettesFor("light"), default: "kashi-day", featured: FEATURED_PALETTES.light },
  black: {
    label: "Black level (dark mode)",
    options: [
      { value: "palette", label: "Palette's own" },
      { value: "oled", label: "True black (OLED)" },
    ],
  },
  accent: {
    label: "Accent",
    options: [
      { value: "palette", label: "Palette's own" },
      { value: "custom", label: "Custom hue" },
    ],
  },
  // A slider, not a list: any whole number in the range is allowed (loadSettings checks it).
  accentHue: { label: "Accent hue", range: { min: 0, max: 359 }, default: 200 },
  ...BRANCH_COLOUR_CHOICES,
  glow: {
    label: "Glow strength",
    default: "0",
    options: [
      { value: "0", label: "None" },
      { value: "1", label: "Soft" },
      { value: "2", label: "Medium" },
      { value: "3", label: "Neon" },
    ],
  },
  ...EFFECT_CHOICES,
  type: {
    label: "Type",
    default: "kufi",
    options: [
      { value: "kufi", label: "Kufi" },
      { value: "system", label: "System" },
      { value: "mono", label: "Mono" },
      { value: "grotesque", label: "Grotesque" },
      { value: "rounded", label: "Rounded" },
      { value: "serif", label: "Serif display" },
    ],
  },
  bars: {
    label: "Progress bars",
    default: "cont",
    options: [
      { value: "cont", label: "Continuous" },
      { value: "seg", label: "Segmented" },
      { value: "block", label: "Block chars" },
      { value: "orbs", label: "XP orbs" },
    ],
  },
  ticks: {
    label: "Ticks",
    default: "pill",
    options: [
      { value: "checkbox", label: "Checkbox" },
      { value: "term", label: "[x] terminal" },
      { value: "pill", label: "Pill" },
      { value: "stamp", label: "Stamp" },
    ],
  },
  motion: {
    label: "Motion",
    default: "lively",
    options: [
      { value: "none", label: "None" },
      { value: "subtle", label: "Subtle" },
      { value: "lively", label: "Lively" },
    ],
  },
  size: {
    label: "Text size",
    default: "normal",
    options: [
      { value: "small", label: "Small" },
      { value: "normal", label: "Normal" },
      { value: "large", label: "Large" },
    ],
  },
  radius: {
    label: "Corners",
    default: "slight",
    options: [
      { value: "square", label: "Square" },
      { value: "slight", label: "Slight" },
      { value: "round", label: "Round" },
    ],
  },
  density: {
    label: "Density",
    default: "normal",
    options: [
      { value: "compact", label: "Compact" },
      { value: "normal", label: "Normal" },
      { value: "roomy", label: "Roomy" },
    ],
  },
  levelUp: {
    label: "Level-up effect",
    default: "ring",
    options: [
      { value: "none", label: "Just the gold ring" },
      { value: "burst", label: "Burst" },
      { value: "banner", label: "Banner" },
      { value: "ring", label: "Popup: ring fills" },
      { value: "hud", label: "Popup: sci-fi HUD" },
      { value: "rpg", label: "Popup: RPG card" },
    ],
  },
  texture: {
    label: "Background texture",
    options: [
      { value: "plain", label: "Plain" },
      { value: "dots", label: "Dots" },
      { value: "grid", label: "Grid" },
      { value: "scan", label: "Scanlines" },
    ],
  },
  icons: {
    label: "Icons",
    options: [
      { value: "dots", label: "Colour dots" },
      { value: "line", label: "Outline" },
      { value: "filled", label: "Filled" },
    ],
  },
  tint: {
    label: "Page tint",
    options: [
      { value: "off", label: "Palette accent everywhere" },
      { value: "on", label: "Each page in its branch colour" },
    ],
  },
  centre: {
    label: "Home centrepiece",
    options: [
      { value: "ringweb", label: "Ring + web" },
      { value: "starmap", label: "Star map" },
      { value: "hex", label: "Hex grid" },
      { value: "gauge", label: "Segmented gauge" },
      { value: "sheet", label: "Stat block" },
    ],
  },
  // Each layout is data-layout on <html> plus its own css/layout-<value>.css (and JS where markup changes).
  layout: {
    label: "Layout",
    options: [
      { value: "classic", label: "Classic" },
      { value: "hud", label: "Cockpit HUD" },
      { value: "city", label: "City" },
      { value: "orrery", label: "Orrery", group: "experimental" },
      { value: "wheel", label: "Command wheel", group: "experimental" },
      { value: "codex", label: "Grimoire ledger", group: "experimental" },
    ],
  },
  // Only the Orrery's Home uses it (js/orrery-home.js); Motion None and the device's reduce-motion setting force Flat.
  orreryView: {
    label: "Orrery view (when Layout is Orrery)",
    options: [
      { value: "flat", label: "Flat" },
      { value: "tilt", label: "3D tilt (drag to turn)", group: "experimental" },
    ],
  },
  // Only Home under Layout = City uses it (js/city-home.js): the scene behind the log. Peek: ?scene=sky (home-layout.js).
  cityScene: {
    label: "Home scene (when Layout is City)",
    options: [
      { value: "citystars", label: "City + stars" },
      { value: "city", label: "City" },
      { value: "sky", label: "Big sky" },
    ],
  },
};

// Every setting in one object, so loading, saving and sync treat them all the same way.
const SETTING_CHOICES = { ...GENERAL_CHOICES, ...APPEARANCE_CHOICES };

function storedSettings() {
  try {
    return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {};
  } catch {
    return {};
  }
}

const defaultChoice = choice => choice.default ?? choice.options[0].value;

// A stored value is kept only if the setting still allows it: one of its options (not a "soon" one),
// or a whole number inside its range.
function isAllowed(choice, value) {
  if (choice.range) return Number.isInteger(value) && value >= choice.range.min && value <= choice.range.max;
  return choice.options.some(o => o.value === value && !o.soon);
}

// A stored value after the retire maps (palettes merged away, level-up effects dropped).
function migratedValue(key, value) {
  if (key.startsWith("palette")) return RETIRED_PALETTES[value] ?? value;
  if (key === "levelUp") return RETIRED_LEVEL_UPS[value] ?? value;
  return value;
}

// Every setting, with anything missing or no longer allowed replaced by its default.
function loadSettings() {
  const stored = storedSettings();
  return Object.fromEntries(
    Object.entries(SETTING_CHOICES).map(([key, choice]) => {
      const value = migratedValue(key, stored[key]);
      return [key, isAllowed(choice, value) ? value : defaultChoice(choice)];
    })
  );
}

// changes: { key: value, ... }. Only the ones that really change are saved (and synced).
function saveSettings(changes) {
  const before = loadSettings();
  const changed = Object.entries(changes).filter(([key, value]) => before[key] !== value);
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...before, ...Object.fromEntries(changed) }));
  } catch {
    // Private browsing can block storage; the choice lasts until reload.
  }
  changed.forEach(([key, value]) => saveSettingEvent(key, value)); // the synced copies (storage.js)
  applyAppearance();
}

const saveSetting = (key, value) => saveSettings({ [key]: value });

// True only for the first page you open in this tab. sessionStorage is wiped
// when the tab closes, so "Open the app on" applies each time you open the app,
// but not when you tap "← Home" later.
function isFirstPageThisVisit() {
  try {
    const first = !sessionStorage.getItem(OPENED_KEY);
    sessionStorage.setItem(OPENED_KEY, "yes");
    return first;
  } catch {
    return false;
  }
}

const firstPageThisVisit = isFirstPageThisVisit();

// Where a page lives in the chosen look: with Lanterns or Tiles, every page but Appearance (the colours of Classic) is a place on islands.html.
// planner.html still opens in every look for what only it has: the month, editing deadlines and the course pages.
const onIslands = () => loadSettings().look !== "classic";
const ISLANDS_PAGES = ["index.html", "planner.html", "review.html", "study.html", "rewards.html", "settings.html", ...BRANCH_IDS.map(id => `${id}.html`)];
function pageInLook(page) {
  if (!onIslands() || !ISLANDS_PAGES.includes(page)) return page;
  return `islands.html#${page === "index.html" ? "home" : page.replace(".html", "")}`;
}

// The way back: the classic page for a place on islands.html ("#deen" → "deen.html"), for when the look is Classic.
function classicPage(hash) {
  const page = `${hash.slice(1).replace(/-full$/, "")}.html`;
  return ISLANDS_PAGES.includes(page) ? page : "index.html";
}

// Called from Home's <head>: jump to your chosen start page when the app opens, or to Home in the chosen look.
function goToStartPage() {
  const page = pageInLook(firstPageThisVisit ? loadSettings().startPage : "index.html");
  if (page !== "index.html") location.replace(page);
}

// ---- Appearance: settings → data-* attributes on <html> ----

// Web fonts per type choice. Only the chosen one is fetched, so unused fonts cost nothing.
const TYPE_FONTS = {
  kufi: "Reem+Kufi:wght@400..700&family=Readex+Pro:wght@300..600",
  mono: "JetBrains+Mono:wght@400;700",
  grotesque: "Bricolage+Grotesque:wght@500;700&family=Schibsted+Grotesk:wght@400;600",
  rounded: "M+PLUS+Rounded+1c:wght@500;800&family=Nunito:wght@500;700",
  serif: "Cinzel:wght@500;700&family=EB+Garamond:wght@400;600",
};

function loadTypeFont(type) {
  if (document.documentElement.hasAttribute("data-own-fonts")) return; // islands.html brings the two its looks need
  const old = document.getElementById("type-font");
  if (!TYPE_FONTS[type]) return old?.remove();
  const href = `https://fonts.googleapis.com/css2?family=${TYPE_FONTS[type]}&display=swap`;
  if (old?.getAttribute("href") === href) return;
  const link = Object.assign(document.createElement("link"), { id: "type-font", rel: "stylesheet", href });
  old ? old.replaceWith(link) : document.head.append(link);
}

// Two palette slots: light/dark (the toggle, or the device) decides which one shows.
// currentTheme() is in theme.js, which loads just before this file.
// True black and the custom accent both depend on light/dark, so the mode is folded into the attribute
// here (data-black="oled" only in dark; data-accent="custom-dark" / "custom-light") and the CSS stays plain.
function applyAppearance() {
  const s = loadSettings();
  const dark = currentTheme() === "dark";
  const root = document.documentElement;
  Object.assign(root.dataset, {
    look: s.look,
    palette: dark ? s.paletteDark : s.paletteLight,
    black: dark ? s.black : "palette",
    accent: s.accent === "custom" ? `custom-${dark ? "dark" : "light"}` : "palette",
    glow: s.glow, type: s.type, bars: s.bars, ticks: s.ticks, motion: s.motion, size: s.size, radius: s.radius,
    density: s.density, levelUp: s.levelUp, texture: s.texture, icons: s.icons, tint: s.tint,
    layout: (typeof homeLayoutPeek === "string" && homeLayoutPeek) || s.layout, // Home's city peek (home-layout.js)
    orreryView: s.orreryView, centre: s.centre,
    scene: (typeof homeScenePeek === "string" && homeScenePeek) || s.cityScene, // Home's scene peek (home-layout.js)
    ...Object.fromEntries(EFFECT_KEYS.map(key => [key, s[key]])), // fxBoot → data-fx-boot, animTick → data-anim-tick
  });
  root.style.setProperty("--accent-hue", s.accentHue); // a number the CSS turns into an oklch colour
  applyBranchHues(s);
  loadTypeFont(s.type);
}

// A branch with a hue gets --bh-<id> (the hue) and --bc-<id> (chroma floor); base.css turns them into the colour.
// Without one both are removed, so the palette's own --c-<id> shows.
const BRANCH_CHROMA_FLOOR = "max(c, 0.1)"; // same floor tools/contrast-check.js uses
function applyBranchHues(s) {
  const style = document.documentElement.style;
  BRANCH_IDS.forEach(id => {
    const hue = branchHue(s, id);
    if (hue === null) {
      style.removeProperty(`--bh-${id}`);
      style.removeProperty(`--bc-${id}`);
      return;
    }
    style.setProperty(`--bh-${id}`, hue);
    style.setProperty(`--bc-${id}`, BRANCH_CHROMA_FLOOR);
  });
}

applyAppearance();

// Re-apply when light/dark flips: the toggle (or sync) changes data-theme on <html>,
// and the device can switch on its own at sunset.
new MutationObserver(applyAppearance).observe(document.documentElement, { attributeFilter: ["data-theme"] });
window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyAppearance);
