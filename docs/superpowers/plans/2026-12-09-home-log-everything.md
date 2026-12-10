# Home: Log Everything — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tick every daily log from Home (Deen column + one card per branch + sleep dial), with the same events the branch pages save.

**Architecture:** Each branch's "change today" code becomes pure functions `(events, …) => newEvents` in `js/log-<branch>.js`. Branch pages and Home both call them through `commitWithUndo` + `showUndo`, then redraw. Home gets one `#home-log` area drawn by `js/home-log.js` (shared row helpers) and one `js/home-<branch>.js` per card. The sleep dial is `js/sleep-dial.js`, used by Home and the Health page. The old Quick log (`quick-log.js`, `quick-log-ui.js`, `today-items.js`) goes in the last task.

**Tech Stack:** Plain HTML/CSS/JS, ordered `<script>` globals, no build step; node `vm` tests in `tests/`.

**Spec:** `docs/superpowers/specs/2026-12-09-home-log-everything-design.md` (read it with this plan). Mockup: `.claude/mockups/home-log-everything-v2.html`.

## Global Constraints

- No XP loss, ever. Streak rules unchanged. No change to event shapes.
- A Home tick and the same branch-page tick produce identical events (fields, `backfillFields`, ids via `withIds`).
- Writers in `js/log-*.js` touch no DOM, never mutate an event or array, never call `render`/`saveEvents`.
- Home must not load branch page scripts (`*-page.js`, `deen.js`).
- Colours from palette tokens only; `node tools/contrast-check.js` passes.
- New/removed files update `sw.js` `LOCAL_FILES`; bump `CACHE_VERSION` (now `"v19"`) once per stage (Tasks 3, 6, 8, 10).
- Tests: `for t in tests/*.test.js; do node $t; done` all pass after every task.
- Commit per task with `git add <files by name>`; never `git add .`/`-A`; no attribution lines; push after each stage.
- `CLAUDE.md`, `ARCHITECTURE.md`, `.claude/` stay untracked; update `ARCHITECTURE.md` file map at the end of each stage.

## Review Focus

1. Untick on one surface after ticking on the other (Home ↔ Deen page) leaves no orphan sunnah/flag events and clamps dua-after-prayers — Task 1 tests.
2. Yesterday backfill on the Deen page still writes `backfilled: true`; Home (today only) never does — Task 1 test.
3. Steppers at their limits (rakah 0..set.rakah, dua 0..fards ticked, juz ≥ 0, water ≥ 0, weekly counters ≥ 0) return the events unchanged, not a broken event — Tasks 1, 4, 9 tests.
4. Sleep across midnight (bed 23:30 → wake 07:00 = 450 min; bed 00:15 → 07:00 = 405; a handle dragged past 12am) — Task 5 tests.
5. Empty setup: no book, no contacts, no chores due, no deadlines → each card shows a short empty line with a link to its branch page, never a crash — Task 9 test for `currentBook`, manual check in Tasks 8 and 10.

---

## Stage 1 — Deen

### Task 1: Pure Deen writers

**Files:**
- Create: `js/log-deen.js`
- Modify: `js/storage.js` (receive `backfillFields` moved from `js/ui.js:127-129`), `js/ui.js` (remove it)
- Test: `tests/log-deen.test.js` (vm-load `config.js, prayer-times.js, scoring.js, score-*.js, storage.js, dua.js, log-deen.js`; override `todayString` to `"2026-12-09"`)

**Interfaces:**
- Consumes: `mainSet`, `clampAfterPrayerDua` (dua.js), `backfillFields(date)` (now storage.js), `RAMADAN_END`/`ramadanYear` as deen.js uses them.
- Produces (all return a new events array):
  - `logTogglePrayer(events, prayerId, setId, date)` — same rules as `deen.js toggleDone` body (untick of the main set drops that prayer's other events that day; clamp dua).
  - `logUpdatePrayer(events, prayerId, setId, date, change)` — `change(event) => event`; no event → unchanged.
  - `logToggleFlag(events, prayerId, setId, date, flag)`, `logToggleJamaah(…, date)`, `logToggleOnTime(…, date)`, `logToggleDua(…, date)` — bodies from deen.js:59-76.
  - `logStepRakah(events, prayerId, set, date, delta)` — deen.js:78-93 without mutation.
  - `logSetTodayAmount(events, activity, amount)` — one event or none (deen.js:41-48).
  - `logToggleToday(events, matches, newEvent)` and `logTogglePersonalLong(events)` — dua-view.js:32-48.
  - `logToggleRamadan(events)` — deen.js:118-122 change part.

- [ ] **Step 1: Write failing tests** in `tests/log-deen.test.js`:
  - `tick then untick fard removes its sunnah and flags` — tick dhuhr main, step dhuhr sunnah +2, toggle masjid; untick main → no dhuhr events left that day.
  - `untick clamps dua-after-prayers` — 2 fards + `logSetTodayAmount(_, "dua-after-prayers", 2)`; untick one → amount 1.
  - `yesterday tick is backfilled, today is not` — `logTogglePrayer(…, "2026-12-08")` event has `backfilled: true`; today's has no `backfilled`.
  - `rakah stays within 0..set.rakah` — stepping −1 from none and + past max returns `===` same array.
  - `jamaah ticks onTime; onTime off clears jamaah`.
  - `amount 0 removes the event` and `adhkar toggles on then off`.
  - `writers never mutate input` — `Object.freeze` each event and the array; calls don't throw.
- [ ] **Step 2: Run** `node tests/log-deen.test.js` → FAIL (`logTogglePrayer is not defined`).
- [ ] **Step 3: Implement** the functions above in `js/log-deen.js`; move `backfillFields` to storage.js.
- [ ] **Step 4: Run** all tests → PASS.
- [ ] **Step 5: Commit** `feat: pure Deen writers shared by Home and the Deen page`.

### Task 2: Deen page and dua view use the shared writers

**Files:**
- Modify: `js/deen.js:18-93,118-122`, `js/dua-view.js:32-48`, `deen.html` (add `js/log-deen.js` before `js/deen.js`), `index.html`/`sw.js` (add `js/log-deen.js` to LOCAL_FILES)

**Interfaces:**
- Consumes: Task 1 writers.
- Produces: nothing new; existing page functions keep their names and become thin: open-check (`prayerOpen`) stays in `toggleDone`, then `const undo = commitWithUndo(e => logX(e, …)); render(); showUndo(label, undo, render)`.

- [ ] **Step 1:** Rewrite each page writer as above (every change now has an undo toast).
- [ ] **Step 2: Run** all tests → PASS.
- [ ] **Step 3: Browser check** (`preview_start`, `deen.html`): tick/untick Fajr, step Dhuhr sunnah, toggle masjid/jama'ah, juz +/−, dua counter, adhkar, yesterday backfill tick; each shows the undo toast and undo restores.
- [ ] **Step 4: Commit** `refactor: Deen page saves through the shared writers`.

### Task 3: Home shell + Deen column

**Files:**
- Create: `js/home-log.js`, `js/home-deen.js`, `css/home-log.css`
- Modify: `index.html:36-40` (add `<section id="home-log">` in `.home-grid`; remove `#now-strip`), `js/today-items.js` (drop the Deen group), `js/quick-log-ui.js` (drop now-strip drawing), `js/home.js` (call `drawHomeLog()`), `sw.js` (add files, `CACHE_VERSION = "v20"`), layout CSS that references `#now-strip`

**Interfaces:**
- Produces in `js/home-log.js`:
  - `drawHomeLog()` — draws all registered cards into `#home-log`; called on load, after every commit, on `storage` events and on the minute tick.
  - `homeCommit(change, label)` — `commitWithUndo(change)`, `drawHomeLog()`, `showUndo(label, undo, drawHomeLog)`.
  - `homeCard(branchId, title, count, { foldOnPhone = false })` → `<section>` with branch-colour dot, title, count; fold toggles class `open`.
  - Row helpers returning elements: `tickRow(label, on, onTap, { time, note, dim })`, `stepperRow(label, value, text, onStep, note)`, `pillGroup(options, onTap)` where options are `{ label, on }`.
  - `registerHomeCard(drawFn)` — card files push their draw function; order = script order.
- Produces in `js/home-deen.js`: `drawHomeDeen(events)` per spec "Deen column" (order Tahajjud, Fajr, Morning adhkar, Dhuhr, Asr, Evening adhkar, Maghrib, Isha; next fard stripe + "in N min"; closed prayer tap → hint "opens at h:mm" via `clock12(prayerOpensAt(id))`; pills per set from `PRAYERS`; Dhuhr sunnah "n/6 ＋"; bottom rows dua-after-prayers stepper 0..`fardsPrayedToday`, juz stepper step `QURAN.step`, personal dua tick + 10+ min pill; Ramadan tick when `ramadanButtonOpen(today)` — move it and `RAMADAN_BUTTON_DAYS` (deen.js:109-116) into `log-deen.js`).

- [ ] **Step 1:** Build `home-log.js` + `css/home-log.css` (desktop: Deen column left, cards right; ≤ 760px one column; `.fold` cards hide body on phone unless `.open`).
- [ ] **Step 2:** Build `home-deen.js`; wire into `index.html` after `js/log-deen.js`.
- [ ] **Step 3: Run** all tests → PASS; `node tools/contrast-check.js` → PASS.
- [ ] **Step 4: Browser check** Home in classic + every layout (hud, orrery, city, wheel, codex), desktop and mobile preset, light and dark: same ticks as Task 2 from Home; the Deen page then shows the same state; closed prayer shows hint; no console errors.
- [ ] **Step 5: Commit** `feat: Deen column on Home`; push; tell Rayyan what to check.

## Stage 2 — Health

### Task 4: Pure Health writers

**Files:** Create `js/log-health.js`; Modify `js/health-page.js:13-20,122-135,202-211`, `health.html`; Test `tests/log-health.test.js`

**Interfaces:**
- Produces: `logSaveSleep(events, date, changes)` (merge into that date's sleep event), `logClearSleep(events, date)`, `logSaveDiet(events, date, changes)` (adds `backfillFields` only when new), `logAddSession(events, date)`, `logRemoveSession(events, today)` (latest this week), `logStepWater(events, date, delta)` (floor 0).

- [ ] **Step 1: Failing tests:** `sleep merge keeps other fields`, `clear removes the night`, `diet new day gets backfill fields only for past dates`, `water never below 0` (returns same array at 0, −1), `remove session with none this week returns same array`, `no mutation` (frozen input).
- [ ] **Step 2:** `node tests/log-health.test.js` → FAIL.
- [ ] **Step 3:** Implement; Health page functions call them through `commitWithUndo` + `showUndo`.
- [ ] **Step 4:** All tests PASS; Health page browser check (sleep fields, meals, water, creatine, sessions + undo).
- [ ] **Step 5: Commit** `refactor: Health saves through shared writers`.

### Task 5: Sleep dial

**Files:** Create `js/sleep-dial.js`, styles in `css/home-log.css` (loaded by health.html too); Modify `js/health-page.js` (`drawSleep` uses the dial; remove `timeField`), `health.html`; Test `tests/sleep-dial.test.js`

**Interfaces:**
- Pure: `dialMinutesFromPoint(x, y, cx, cy)` → 0..1435 (midnight at top, clockwise, snapped to 5); `minutesInBedBetween(bed, wake)` → wraps past midnight; `dialStart(events, date)` → `{ bed, wake }` from saved night, else `usualBedtime` (score-health.js:32), else `SLEEP.bedBy` and bed + `SLEEP.hours`.
- UI: `sleepDial({ bed, wake, fajr, onChange })` → SVG element; handles have `tabindex="0"`, `role="slider"`, `aria-valuetext`, arrows ±5 min.
- `drawSleepBlock(events, container, commit)` — dial + times + Fajr-gap stepper + "Save last night" (`logSaveSleep` with `bed`, `wake` as "HH:MM" via `minutesToHhmm`, `fajrGap`); once saved: one-line summary + Edit + Clear (`logClearSleep`). Fajr gap saves immediately once the night exists. `commit` = `homeCommit` on Home, page commit on Health.

- [ ] **Step 1: Failing tests:** `23:30→07:00 is 450`, `00:15→07:00 is 405`, `point at top is 0, right is 360, bottom 720`, `snap 7:03 → 7:05`, `dialStart uses saved night first, then usual, then config`.
- [ ] **Step 2:** FAIL → implement → PASS.
- [ ] **Step 3: Browser check** Health page: drag both handles (mouse + mobile preset touch), arrow keys, save, edit, clear, undo.
- [ ] **Step 4: Commit** `feat: sleep dial on the Health page`.

### Task 6: Home Health card

**Files:** Create `js/home-health.js`; Modify `index.html` (scripts `log-health.js`, `score-health` already loaded, `sleep-dial.js`, `home-health.js`), `js/today-items.js` (drop Health), `sw.js` (`"v21"`)

**Interfaces:** `drawHomeHealth(events)` — full-width card: `drawSleepBlock(…, homeCommit)`; breakfast/lunch/dinner pills healthy/okay/junk (`logSaveDiet`, tapping the picked one clears it, as the page does); workout stepper with "n of `EXERCISE.perWeek` this week" (use the config name health-page.js uses); water stepper; creatine tick.

- [ ] **Step 1:** Build card; **Step 2:** tests + contrast PASS; **Step 3:** browser check Home ↔ Health page agree; **Step 4: Commit** `feat: Health card with sleep dial on Home`; push.

## Stage 3 — Money and People

### Task 7: Pure Money and People writers

**Files:** Create `js/log-money.js`, `js/log-people.js`; Modify `js/money-page.js:135-170,244-253,323-338`, `js/people-page.js:67-76,118-143`; Tests `tests/log-money.test.js`, `tests/log-people.test.js`

**Interfaces:**
- Money: `logAddSpend(events, date, cents, category, note)`, `logToggleNoSpend(events, date)`, `logAddDeposit(events, date, cents)`, `logSetBudget(events, cents)`; move `parseCents(text)` → `log-money.js` (quick-log's `qlParseCents` and money-page share it).
- People: `logToggleContact(events, personName, kind, date)`, `logToggleWished(events, upcoming)`; move the rule `personRow` uses for its due tag into `personDue(events, person, today) → boolean`.

- [ ] **Step 1: Failing tests:** spend shape equals money-page's; no-spend toggles; `parseCents("14.5") === 1450`, rejects > `MAX_SPEND_DOLLARS`; contact toggle on/off same day; `personDue` true after rhythm passes.
- [ ] **Step 2–4:** FAIL → implement + pages switch → PASS; browser check both pages.
- [ ] **Step 5: Commit** `refactor: Money and People save through shared writers`.

### Task 8: Home Money and People cards

**Files:** Create `js/home-money.js`, `js/home-people.js`; Modify `index.html`, `js/today-items.js` (drop Money/People), `sw.js` (`"v22"`)

**Interfaces:** `drawHomeMoney(events)` — budget bar + left this week (same numbers as money-page `drawWeek`), category pills from `MONEY` categories, amount + note + Add (`parseCents`; invalid → inline error, as money-page), today's spends, No spend, ＋ Deposit (folded amount form) with goal progress. `drawHomePeople(events)` — contacts with call/text/visit pills (kinds each contact allows), due tag via `personDue`, upcoming dates within 14 days with tick, calls home this week vs `PEOPLE.callsHomePerWeek`; no contacts → "Add people on the People page →".

- [ ] Build → tests + contrast → browser check (incl. empty state) → **Commit** `feat: Money and People cards on Home`; push.

## Stage 4 — Chores, Study, Personal; retire the Quick log

### Task 9: Pure Chores, Study, Personal writers

**Files:** Create `js/log-chores.js`, `js/log-study.js`, `js/log-personal.js`; Modify `js/chores-page.js:4-18`, `js/academics-page.js:9-24`, `js/deadline-list.js:~10`, `js/personal-page.js:19-72,148-156,281-286`; Tests `tests/log-chores.test.js`, `tests/log-study.test.js`, `tests/log-personal.test.js`

**Interfaces:**
- `logAddChore(events, date, choreId)`, `logRemoveChore(events, today, choreId)`, `choresThisWeek(events, today)` → `[{ chore, count, target, done, dueToday }]`, not-done first with `dueToday` first.
- `logAddBlock(events, date, courseId)`, `logRemoveBlock(events, today, courseId)`, `logToggleDeadline(events, id)`.
- `logToggleJournal(events, date, on)`, `logSavePage(events, today, bookId, page)` (personal-page.js:64-71), `logAddWeekly(events, date, activity)`, `logRemoveLatest(events, today, activity)`; move `currentBook(events)` here (returns `null` with no books).

- [ ] **Step 1: Failing tests:** chore add/remove latest this week; `choresThisWeek` ordering and done excluded from "not-done"; block remove with none returns same array; savePage to the previous page removes today's read event; `currentBook([])` is `null`; weekly remove with none returns same array.
- [ ] **Step 2–4:** FAIL → implement + pages switch → PASS; browser check the three pages.
- [ ] **Step 5: Commit** `refactor: Chores, Study and Personal save through shared writers`.

### Task 10: Home Chores, Study, Personal cards; remove the Quick log

**Files:** Create `js/home-chores.js`, `js/home-study.js`, `js/home-personal.js`; Delete `js/quick-log.js`, `js/quick-log-ui.js`, `js/today-items.js` and `#quick-log`, `#today-list`, `#ql-sheet` from `index.html`; move the `.ql-sheet` / `.ql-toast` rules still in `css/quick-log.css` into `css/base.css` (the toast mostly lives there already; `css/city-build.css:59` relies on `.ql-sheet`), then delete `css/quick-log.css` and its `<link>`; remove `.home-side`/`#quick-log`/`#today-list` rules in layout CSS; `sw.js` (`"v23"`, remove deleted files); `ARCHITECTURE.md`

**Interfaces:** all three cards use `homeCard(…, { foldOnPhone: true })`.
- `drawHomeChores(events)` — first 4 of `choresThisWeek` (tick or stepper, due-day tag), "＋ N more" opens the rest in place; count "done / total this week".
- `drawHomeStudy(events)` — block stepper per `ACADEMICS` course, total vs `blocksPerDay`; deadlines due today (tick via `logToggleDeadline`); exam tag within 7 days.
- `drawHomePersonal(events)` — journal tick; current book "now on page" box + pages today vs 20 (no book → link); alone and friends steppers with week bars vs `PERSONAL.alone.perWeek` / `PERSONAL.friends.perWeek`.

- [ ] **Step 1:** Build cards; **Step 2:** remove old files and references (`grep -rn "ql[A-Z]\|quick-log\|todayItems\|today-list\|now-strip" js css *.html` → only the kept toast/sheet names); **Step 3:** tests + contrast PASS; **Step 4:** browser check every layout, phone fold open/close, city dialog (`.ql-sheet`) still styled, undo toast still shows; **Step 5: Commit** `feat: every branch loggable from Home; Quick log retired`; push; update `docs/progress.md` and `CLAUDE.md` "where things stand".
