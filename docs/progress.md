# Progress log

Plan: `docs/round-2-brief.md`. One line per item: code, date, what changed, what's left open.

## Round 1, trust the data

| Item | Date | What changed | Open |
| --- | --- | --- | --- |
| B1 | 2026-11-14 | People, dates, books, budget and savings goal were already synced events; fixed stale "device only" comments and the empty reading-list text. | Confirm on phone + Mac with one account. |
| B3 | 2026-11-14 | Deen prayers, Health diet and Personal journal get ‹ › arrows for yesterday/today; entries for yesterday carry `backfilled: true` and show "logged late"; same XP incl. on-time bonus. | Try on phone; sleep, exercise, Quran, Dua still today-only. |
| B2 | 2026-11-14 | Deen list locks a prayer (dimmed, "opens 3:18 pm") until its window opens, unlocks on the minute; toggleDone refuses early ticks (Deen page only; Home already blocks them); tahajjud and yesterday never locked. Helpers `prayerOpensAt` / `prayerOpen` in prayer-calc.js. | A Deen tab left open past midnight keeps the old day until reload. |
| B8 | 2026-11-14 | Manifest `background_color` #4b3b75 → #1a1a18 (matches `theme_color`), so the install splash no longer flashes purple then dark. | Installed copies update when the browser re-reads the manifest; reinstall to see it now. iOS mostly ignores it. |
| — | 2026-11-14 | Brief corrected: B1 wording only, B2 Deen only, B4 + B5 withdrawn (reverted d122cc9, 8996a82), H2 only after-Isha Fajr is new, L6 optional. |  |
| F4 | 2026-11-14 | Shared `commitWithUndo` (storage.js) + `showUndo` toast (ui.js, CSS in base.css), moved from Home. "… · Undo" for 6 s on Deen prayer tick/untick, Health meal + sleep, Money spend add + remove. Home quick log uses the same pieces. | Chores keeps its inline line; no-spend toggle and other writers have no undo yet. |

## Round 2, simplify Home and phone

| Item | Date | What changed | Open |
| --- | --- | --- | --- |
| H1 | 2026-11-14 | Home: "Due today" chips gone; Quick log keeps only + Spend and + Workout; Today list is the one place to tick. Study row opens the course picker (done row still takes one back). | Extra dishes/water past the goal now only on Chores/Health pages. |
| H2 | 2026-11-14 | Home Now strip: once Isha is ticked it switches to "Next: Fajr tomorrow · Opens 6:57 am · in 7 h 7 min" (from tomorrow's prayer times); the rarely-seen "Prayers done for today" line shows the same. Untick Isha via Undo or the Today list. | Isha still shows the tick button until it's prayed. |
| L2, L3, L4, X3 | 2026-11-14 | Phones get a bottom tab bar (Home, Deen, Planner, Health, More = the drawer); ☰ is hidden there. Sidebar: Home, Planner, the 7 branches, Review, Settings. Study guides, Rewards and Appearance are drawer-only rows (reached from Academics, Home and Settings on a wide screen). Nav level numbers hide until a branch passes level 1. Undo toast sits above the bar. | Tabs changed to Deen, Planner, Health on 2026-11-14 (Money moved to More); change `NAV_TABS` in nav.js. |
| H3 | 2026-11-14 | Today list in day order (morning adhkar after Fajr, evening after Asr), evening adhkar dimmed until Asr, a finished group folds to its header (tap to reopen). | Folded state is per page load. |
| L1 | 2026-11-14 | One-column Home (under 1000px, Classic): centrepiece on top (since 2026-11-14, like the other layouts), then Now, Today list, Quick log. | Other layouts: centrepiece, Now, Quick log, Today. |
| L7 | 2026-11-14 | Already in place before this round (44px hit areas in base.css "Polish pass"); nothing changed. |  |
| H5, X2 | 2026-11-14 | Not done: the ring + web card on Home is a design Rayyan picked on 2026-11-12, so it stays until he says otherwise. The balance web now also exists on the weekly review. | Decided 2026-11-14: the ring + web stays on Home. |

## Round 3, look back

| Item | Date | What changed | Open |
| --- | --- | --- | --- |
| F9 | 2026-11-14 | Tapping the sync dot shows a line ("Synced 2 min ago", "Offline · 3 changes waiting", "Not signed in · this device only"); a second tap opens Sync settings. Last send time kept in localStorage `gamifying-life-last-sync`. | Check wording with a real signed-in account. |
| F2 | 2026-11-14 | `js/history.js`: every branch page ends with a 12-week grid shaded by that branch's XP, plus active days, this week vs last, best day. `xpByDay(events, from, to)` is shared with the review. | Weekly bonuses are not in the daily squares. |
| D1, D2 | 2026-11-14 | `js/prayer-week.js`: Deen shows the last 7 days of the five prayers (prayed / on time / masjid ring). D2 was mostly built already (Quran card has the countdown and pace); the top Quran bar now carries "N days to Ramadan" too. |  |
| H6 | 2026-11-14 | Home's Now card lists the next two unticked deadlines within 21 days, exams in the exam colour, linking to the Planner. |  |
| F1 | 2026-11-14 | `review.html` + `js/review-page.js` + `css/review.css`: a week at a time (‹ ›; opens on last week on a Sunday): XP by branch against the week before, balance web of days active, the week in numbers, current streaks, next two weeks, one note per week (`{ date: <Sunday>, activity: "review", note }`, no XP), earlier notes. In the nav and Home's header. | Sleep, diet and study streaks live in page files, so only Quran, Dua and Chores streaks show. Money shows days logged and payout XP, never amounts. |

## Round 6, the city builder

| Item | Date | What changed | Open |
| --- | --- | --- | --- |
| R6-1, R6-2 | 2026-11-14 | `js/city/build/catalogue.js` (19 projects, 29 slots, starters, roads, stages) and `state.js` (`cityState(events, level)`, build / move / remove). `node tests/city-state.test.js`, 22 checks. | One blueprint per overall level gained; the first comes at level 2 (decided 2026-11-14). |
| R6-7, R6-8 | 2026-11-14 | `models.js` (a 3D model per project), `scene-kit.js` (CityBuildKit), `svg.js` (flat drawings), `css/city-build.css`, `city-preview.html` playground, `docs/city-kit.md`. | Canal, dam and tunnel are modelled but locked (they change terrain). Flat drawings are simple boxes. |
| R6-3 to R6-6, R6-9, R6-10 | 2026-11-14 | City Home reads `cityState`: the two bridges and four stairs are starter projects (`CITY_BRIDGES` / `CITY_STAIRS` are now empty), a Build button turns on build mode (glowing slots, a sheet to build, move, remove, all with Undo), 3D on wide screens and the flat map on phones. The centre tower is gone (`buildings/centre.js` deleted, pad is the "Town heart" slot); the overall level shows as "Village · 2 blueprints". Event: `{ date, activity: "city-build", project, slot, at }`. sw cache v4. | Victory statues count beaten bosses; the lantern arch needs a "Ramadan completed" event that doesn't exist yet. The train runs while the Quran or Dua streak is alive. Not tried on a real phone or GPU. |
| R6 preview | 2026-11-14 | The build sheet shows the chosen blueprint turning in a small 3D window (`CityBuildKit.showcase()`, one shared WebGL renderer); tap a card to swap, Build still builds. Still frame with reduced motion; hidden without WebGL. | Wide models sit smaller than tall ones; the grass tile can clip on tall ones. |

## Round 4, Phase A: Ramadan completed

| Item | Date | What changed | Open |
| --- | --- | --- | --- |
| A | 2026-11-14 | `RAMADAN_END` (expected 2027-03-09) in `config.js`; Deen shows a quiet "Ramadan completed" button from Eid through Eid + 6 (`ramadanButtonOpen` in `deen.js`), once per Ramadan (`{ date, activity: "ramadan-complete", year }`, Undo toast, no XP). `ramadansCompleted(events)` in `state.js` counts distinct years and feeds `cityEarned`, so the lantern arch is earnable. Tests in `tests/city-state.test.js`. | Update `RAMADAN_START`/`RAMADAN_END` on sighting. No Hijri label saved (no helper exists). |

## Rewards: example perks

| Item | Date | What changed | Open |
| --- | --- | --- | --- |
| Perk starters | 2026-11-14 | `PERK_STARTERS` (five examples) in `config.js`; Rewards shows "Some ideas to start" above Perks only when there is no `perk` and no `perk-starters-done` event (`perkStartersOpen`). Edit text and level, drop rows with ×, then "Keep these" (saves normal perk events + `{ activity: "perk-starters-done" }`, one Undo) or "Start empty" (done event only). No XP, sync needs nothing special. `node tests/rewards.test.js`. | Not looked at in a browser yet. |

## Round 4 trim (Phase C)

| Item | Date | What changed | Open |
| --- | --- | --- | --- |
| Layouts | 2026-11-14 | Classic, Cockpit HUD, City supported; Orrery, Command wheel, Grimoire and Orrery 3D tilt under "Experimental" (`EXPERIMENTAL_LAYOUTS`), still selectable, saved values kept (65e5af8). | |
| Level-up effects | 2026-11-14 | Kept none, ring (default), burst, banner, hud, rpg; removed glow, toast, ringburst, lockon, unfurl; old saved values read as ring (`RETIRED_LEVEL_UPS`, `tests/settings.test.js`) (6cdae4e). | |
| Home loads one layout | 2026-11-14 | `js/home-layout.js` writes only the active layout's CSS/JS (`HOME_LAYOUT_FILES`); a synced layout change reloads Home; a failed file falls back to Classic. Classic, SW off, uncompressed: 62 → 47 requests, 681 → 558 KB (d759d1d). sw v6. | Check offline after v6 installs. |
| Palette cards | 2026-11-14 | `FEATURED_PALETTES` as swatch cards, rest under "More palettes" (opens itself when a hidden palette is active) (36d0f22). | |
| Effects Advanced fold | 2026-11-14 | Single switches under "Advanced"; glitch and boot scan default off, so only "All on" turns on glitch, boot, cursor, scanlines (5c57caf). | |

## Speed (2026-12-09)

| Item | Date | What changed | Open |
| --- | --- | --- | --- |
| Page switch | 2026-12-09 | Measured live on desktop: first paint ~0.7 s (service worker re-checked 47 files with GitHub), then the card cascade took another ~0.8-0.9 s. Scoring + render is only ~0.1 s (1,700 events). Now `sw.js` is stale-while-revalidate (sw v19: a push shows on the second load) and the cascade is 0.3 s, 30 ms apart, max 5 steps (done by ~0.45 s). | Rewards: ~0.26 s → ~0.1 s (1,722 test events, 6 levels, 5 perks). Levels computed once per render; `overallLevelDates` checks a one-pass guess before binary searching (183 → 80 ms), same days as before (`tests/level-dates.test.js`). |

## Log everything from Home (2026-12-09 → 12-10)

| Item | Date | What changed | Open |
| --- | --- | --- | --- |
| Spec + plan | 2026-12-09 | `docs/superpowers/specs/2026-12-09-home-log-everything-design.md`, plan in `docs/superpowers/plans/` (21476ed, 7e7a3f7). | |
| Stage 1: Deen | 2026-12-09 | Pure writers `js/log-deen.js`; Deen page saves through them; Home Deen column in time order, extras unfold under each ticked prayer (e3503c1–753e55c). | |
| Stage 2: Health | 2026-12-09 | `js/log-health.js`; sleep dial on Health page and Home; Health card (meals, workout, water, creatine) (1c943f3–7e60351). | |
| Stage 3: Money, People | 2026-12-10 | `js/log-money.js`, `js/log-people.js`; Home cards: budget bar, spend form, no-spend, savings; contacts, dates, calls home (268b355–3c40e5f). sw v22. | Home spends have no × yet. |
| Stage 4: Chores, Study, Personal | 2026-12-10 | `js/log-chores.js`, `log-study.js`, `log-personal.js`; Home cards that fold on phone; Quick log, Now strip and Today list removed; Classic on desktop: ring card centred above the log (3ddf893–3ca6b93). sw v23. | Book finished today drops off Home; bi-weekly chore done last week can't be unticked from Home. |

## Current status (2026-12-18)


All branches built (Deen, Chores, Health, Academics + Planner + Study, Money, Personal, People, Rewards, Sync).
History: `docs/progress.md`; plan: `docs/plan-next.md` (phases A–F; A–E done). main = round-4, sw v24; Phase E
Home scenes merged 2026-12-11 (spec `docs/superpowers/specs/2026-12-11-home-scenes-design.md`; setting `cityScene`).
Branch `round-3-city` is local, not pushed. Ring + web stays on Home; phone tabs are Home, Deen, Planner, Health,
More (decided, don't reopen). Tests: `for t in tests/*.test.js; do node $t; done`.
Lane files hold each one's details and open items. Open per lane:

| Lane | Open |
|---|---|
| Deen | 2027 masjid .ics → `PRAYER_TIMES`; Ramadan date when sighted |
| Academics | Planner back to the old layout + breaks/chores/MSA rows, Home link (14e75e6, 646c7e4, 5ded60b, 2a4f60e). ASTRO 101 final (waiting on accommodation) as a `DEADLINES` exam row `hp: 10`; Winter 2027 in January |
| UI / Appearance | Round 2 done (palettes, animations, layouts, centrepieces, Gemini city incl. 3D on phones, level-up build, 3D Orrery). Orrery phone labels fixed (74f8461). Palettes rebuilt in OKLCH on one token schema, 23 dark + 9 light + Classic, gate `node tools/contrast-check.js` (f66c205–e77b1c3). HUD Level climb overflow fixed (b37b056). Open: light-mode check of Orrery; OLED on a real phone; phone build fixes (22bab3b); DECIDE H5/X2 (radar web on Home?). Details in `ui.md` |
| PWA | Built (fa78751, b97ac0c): Spire icon, "Life", offline via `sw.js`. New/renamed files → `LOCAL_FILES` in `sw.js`, bump `CACHE_VERSION`. Open: real iPhone + Mac install test |
| Others | polish only if asked |

Not yet tested: Study page `#tab` deep links into his private guides artifact; settings sync across two devices; account-switch Replace/Cancel prompt (f18d1ec) with two real emails.

## Borrowed elements (2026-12-23)

Spec: `docs/superpowers/specs/2026-12-22-borrowed-elements-design.md`. One commit each, all on main.

| Item | Commit | What changed | Open |
| --- | --- | --- | --- |
| Prayer tiles | fcd46ab | Five fard tiles on Home, extras under the open one, chips for Tahajjud, adhkar, dua | Try on a real phone |
| Water glass | 6d77aad | Pours, sloshes, sleeps when still | |
| Instant taps | bd64864 | A tap redraws the cards at once; rings follow | |
| Chore dust | c1676cf | Finished chores blow away into a Done fold | |
| Seven dots | 7f9e06d | Week dots for Quran, workouts, study, journal; dashed = paused | |
| Type box | b055269 | "What did you do?" on Home; patterns, not AI; one undo | Words it should also know |
| Day sky | 7763717 | Planner day as a sky, prayer clashes under it | |
| Study world | see log | 3D islands per course, terms by date, replay, full screen | Speed on a real phone |
| Lanterns and Tiles | see log | `islands.html`: every page but Appearance in two new looks, picked in Settings. Facts in `js/isles/pages.js` and `places`, drawing in `view-*.js`, moving around the islands in `camera.js`, saving in `app.js`. Browser checks: `tools/isles-check.js` | Finger scrolling on a real iPhone |
| Planner day | see log | The day as pills under the hours; pull the bar to when you will start and what can move does. Rules in `js/plan.js` (tests/plan.test.js), drawing in `js/isles/view-day.js`, pulling in `pull.js`. Type things in, also classes that repeat. What you typed and didn't do goes on to the next day by itself. Slide one thing sideways to give it another time, or drop it in the trash. Classes come in from a CSV file (`js/class-file.js`) and push aside what can move. Opening the app or the Planner asks about what had its time and isn't ticked, and moves the rest on. A day runs from 3 am to 3 am (`DAY_TURNS_HOUR` in js/storage.js), so Isha stays open after midnight; Home has an arrow to yesterday for what was forgotten. Ticking a prayer asks at once what else it was (on time, jama'ah, masjid, sunnah, witr) | Next term's classes |

## Winter 2027: one app

Design: `docs/superpowers/specs/2027-01-01-winter-planner-merge-design.md`. On the branch `winter-planner`.

| Item | Date | What changed | Open |
| --- | --- | --- | --- |
| Planner | 2027-01-01 | The Winter 2027 Planner is the Planner page: its views, course tabs, lessons and practice exams, with this app's ticks, XP, bosses and sync. The old Planner page and its day sky are gone. Under Lanterns and Tiles the Planner tab opens their own Planner (`islands.html#planner`); its Courses view leads here for the courses, the month and editing deadlines. Tests: `winter.test.js`, `planner-pages.test.js` | Try on a real phone |
| Planner: the day by the hour | 2027-01-01 | The bar to pull, sliding one thing, the trash, typing a line, Not placed yet, classes from a file and "What did I do?" are on top of Today, in every look. What they do is in `js/day-moves.js`, shared with Lanterns and Tiles. Prayers that open during a class get a line in Schedule. Tests: `day-moves.test.js` | Events from Apple Calendar are in the list, not on the bar. Try on a real phone |
| Life for Mac | 2027-01-01 | Apple Calendar sync moved over from the planner's app, same calendar and keys. Tried against a stand-in calendar | First run against the real one; install |
| Prayer times | 2027-01-01 | No masjid timetable after Dec 31, 2026, so 2027 uses calculated times | Needs the 2027 timetable |
| Private | 2027-01-01 | Decided: the repo and site stay public for now | Revisit if that changes (Cloudflare, or GitHub Pro) |
