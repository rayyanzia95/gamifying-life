// Service worker: makes the app open offline.
//
// Strategy (a "cache strategy" is just the rule for choosing between the network and saved copies):
//  - Our own files (HTML/JS/CSS/icons): STALE-WHILE-REVALIDATE. The saved copy is used at once, so
//    a page opens without waiting on GitHub, and the network copy is fetched in the background and
//    saved for next time. So a push shows up on the second load, not the first. A file never saved
//    yet (first visit) waits for the network, with the same timeout as before.
//  - Pinned CDN files (supabase-js, three.js, Google Fonts): CACHE-FIRST. Their URLs name a version
//    and never change, so once saved there's no reason to ask the network again.
//  - Supabase API calls: never touched. The service worker doesn't even look at them, so
//    sign-in and sync always go straight to the network (and fail normally when offline).
//
// To retire old files from the cache after deleting/renaming something, bump CACHE_VERSION.

const CACHE_VERSION = "v49";
const CACHE = `gamifying-life-${CACHE_VERSION}`;
const NETWORK_TIMEOUT_MS = 4000;

const CDN_HOSTS = ["cdn.jsdelivr.net", "cdnjs.cloudflare.com", "fonts.googleapis.com", "fonts.gstatic.com"];

// Fetched at install so every page works offline even if never visited. Anything missing here
// is still saved the first time it loads online.
const LOCAL_FILES = [
  "./",
  "manifest.webmanifest",
  "assets/icons/icon-192.png",
  "assets/icons/icon-512.png",
  "assets/icons/apple-touch-icon-180.png",
  "assets/looks/lantern.jpg",
  "assets/looks/tile.jpg",
  "assets/looks/classic.jpg",
  "academics.html",
  "appearance.html",
  "chores.html",
  "deen.html",
  "health.html",
  "index.html",
  "islands.html",
  "money.html",
  "people.html",
  "personal.html",
  "planner.html",
  "review.html",
  "rewards.html",
  "settings.html",
  "study.html",
  "css/academics.css",
  "css/anims.css",
  "css/appearance-page.css",
  "css/appearance.css",
  "css/base.css",
  "css/centrepieces.css",
  "css/chores.css",
  "css/deen.css",
  "css/health.css",
  "css/home.css",
  "css/home-log.css",
  "css/isles.css",
  "css/kashi.css",
  "css/day-tile.css",
  "css/home-tiles.css",
  "css/city-build.css",
  "css/layout-city.css",
  "css/layout-codex.css",
  "css/layout-hud.css",
  "css/layout-orrery.css",
  "css/layout-wheel.css",
  "css/money.css",
  "css/pages.css",
  "css/palettes-dark.css",
  "css/palettes.css",
  "css/people.css",
  "css/personal.css",
  "css/places.css",
  "css/details.css",
  "css/planner.css",
  "css/planner-day.css",
  "css/planner-bar.css",
  "css/review.css",
  "css/rewards.css",
  "css/settings.css",
  "css/study-world.css",
  "css/study.css",
  "js/academics-page.js",
  "js/anims.js",
  "js/appearance-page.js",
  "js/bosses.js",
  "js/centrepieces.js",
  "js/choice-form.js",
  "js/chore-wheel.js",
  "js/chores-page.js",
  "js/chores-editor.js",
  "js/city-build.js",
  "js/city-home.js",
  "js/city-svg.js",
  "js/city/build/catalogue.js",
  "js/city/build/state.js",
  "js/city/build/svg.js",
  "js/city/sky-data.js",
  "js/codex.js",
  "js/command-wheel.js",
  "js/config-academics.js",
  "js/config.js",
  "js/deadline-list.js",
  "js/deen.js",
  "js/dial.js",
  "js/dua-view.js",
  "js/dua.js",
  "js/day-tile.js",
  "js/fx.js",
  "js/health-page.js",
  "js/history.js",
  "js/home-chores.js",
  "js/home-deen.js",
  "js/home-dots.js",
  "js/home-dust.js",
  "js/home-glass.js",
  "js/home-health.js",
  "js/home-layout.js",
  "js/home-log.js",
  "js/home-tiles.js",
  "js/home-levels.js",
  "js/home-money.js",
  "js/home-people.js",
  "js/home-personal.js",
  "js/home-say.js",
  "js/home-study.js",
  "js/home.js",
  "js/hud-home.js",
  "js/hud-page.js",
  "js/icons.js",
  "js/city/utils.js",
  "js/city/buildings/deen.js",
  "js/city/buildings/health.js",
  "js/city/buildings/academics.js",
  "js/city/buildings/money.js",
  "js/city/buildings/people.js",
  "js/city/buildings/chores.js",
  "js/city/buildings/personal.js",
  "js/isles/app.js",
  "js/isles/camera.js",
  "js/isles/draw.js",
  "js/isles/engine.js",
  "js/isles/land.js",
  "js/isles/pages.js",
  "js/isles/places.js",
  "js/isles/scene-house.js",
  "js/isles/scene-kit.js",
  "js/isles/scene-study.js",
  "js/isles/scenes.js",
  "js/isles/sky.js",
  "js/isles/things.js",
  "js/isles/view-places.js",
  "js/isles/details.js",
  "js/isles/view-details.js",
  "js/isles/sheets.js",
  "js/isles/view-today.js",
  "js/isles/view-day.js",
  "js/isles/view-pages.js",
  "js/isles/pull.js",
  "js/isles/views.js",
  "js/level-popup.js",
  "js/level-up.js",
  "js/log-deen.js",
  "js/log-health.js",
  "js/log-money.js",
  "js/log-people.js",
  "js/log-chores.js",
  "js/log-study.js",
  "js/log-personal.js",
  "js/money-calendar.js",
  "js/money-page.js",
  "js/money-rings.js",
  "js/nav.js",
  "js/orrery-home.js",
  "js/orrery.js",
  "js/people-clock.js",
  "js/people-page.js",
  "js/people-setup.js",
  "js/deadline-import.js",
  "js/export-csv.js",
  "js/class-file.js",
  "js/day-moves.js",
  "js/personal-page.js",
  "js/prayer-calc.js",
  "js/prayer-times.js",
  "js/prayer-week.js",
  "js/look-popup.js",
  "js/guides.js",
  "js/perks.js",
  "js/quran-view.js",
  "js/quran.js",
  "js/review.js",
  "js/review-page.js",
  "js/rewards-page.js",
  "js/schedule.js",
  "js/plan.js",
  "js/score-academics.js",
  "js/score-chores.js",
  "js/score-health.js",
  "js/score-levels.js",
  "js/score-money.js",
  "js/score-people.js",
  "js/score-personal.js",
  "js/scoring.js",
  "js/settings-page.js",
  "js/settings-tabs.js",
  "js/settings.js",
  "js/sleep-dial.js",
  "js/sleep-week.js",
  "js/storage.js",
  "js/streak.js",
  "js/study-page.js",
  "js/study-world.js",
  "js/study-world/plan.js",
  "js/study-world/scene.js",
  "js/study-world/shapes.js",
  "js/sun.js",
  "js/sync-merge.js",
  "js/sync.js",
  "js/theme.js",
  "js/ui.js",
  "js/wheel-home.js",
  "js/config-winter.js",
  "js/schedule-winter.js",
  "js/planner/app.js",
  "js/planner/ask.js",
  "js/planner/calendar-editor.js",
  "js/planner/calendar.js",
  "js/planner/core.js",
  "js/planner/day-bar.js",
  "js/planner/course-plan.js",
  "js/planner/course-practice.js",
  "js/planner/course-study.js",
  "js/planner/days.js",
  "js/planner/editor.js",
  "js/planner/store.js",
  "js/planner/views.js",
  "data/courses/cmput201.js",
  "data/courses/engl103.js",
  "data/courses/ns.js",
  "data/courses/stat252.js",
];

// Best effort: if a CDN is down at install time, install still succeeds.
const CDN_FILES = [
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.118.0/dist/umd/supabase.js",
  "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js",
  "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js",
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // no-cache = ask the server if the file changed, so we never precache a stale browser copy.
    await cache.addAll(LOCAL_FILES.map(url => new Request(url, { cache: "no-cache" })));
    await Promise.allSettled(CDN_FILES.map(url => cache.add(url)));
    await self.skipWaiting(); // take over without waiting for every tab to close
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(n => n.startsWith("gamifying-life-") && n !== CACHE).map(n => caches.delete(n)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin === location.origin) event.respondWith(staleWhileRevalidate(event));
  else if (CDN_HOSTS.includes(url.hostname)) event.respondWith(cacheFirst(request));
  // anything else (Supabase, etc.): not intercepted
});

async function staleWhileRevalidate(event) {
  const { request } = event;
  const cache = await caches.open(CACHE);
  // no-cache skips GitHub Pages' 10-minute browser cache; the server answers 304 if unchanged.
  const fresh = fetchWithTimeout(request, NETWORK_TIMEOUT_MS).then(response => {
    if (response.ok) return cache.put(request, response.clone()).then(() => response);
    return response;
  });
  const saved = await cache.match(request, { ignoreSearch: true });
  if (saved) {
    event.waitUntil(fresh.catch(() => {})); // keep the worker alive until the update is saved; offline is fine
    return saved;
  }
  try {
    return await fresh;
  } catch {
    if (request.mode === "navigate") return (await cache.match("./")) || Response.error();
    return Response.error();
  }
}

function fetchWithTimeout(request, ms) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  return fetch(request, { cache: "no-cache", signal: controller.signal }).finally(() => clearTimeout(timer));
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(request);
  if (saved) return saved;
  const response = await fetch(request);
  if (response.ok || response.type === "opaque") cache.put(request, response.clone());
  return response;
}
