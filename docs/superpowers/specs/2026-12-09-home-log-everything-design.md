# Home: log everything from one page — design

Date: 2026-12-09 · Mockup: `.claude/mockups/home-log-everything-v2.html` (untracked)

## Why

Rayyan mostly tracks prayers (all of them: fard, sunnah, on time, jama'ah, masjid…), money, health and people, and
skips the other branches because switching tabs is a hassle. He wants to tick **everything** from Home: "just cuz im
lazy with them doesnt mean i dont need to see and tick them". Sleep entry today (two typed time fields saved on blur,
no Enter-to-next) is annoying; he wants an Apple-style sleep dial.

## Goals

- Every daily log a branch page offers can be done from Home, with the same result as on the branch page.
- Prayers in time order with their extras right under each ticked prayer (mockup column A).
- One card per other branch (mockup B), with full detail, not just chips.
- Sleep dial on Home **and** on the Health page.
- Works in every Home layout (classic, hud, orrery, city, wheel, codex) on desktop and phone.

## Non-goals

- No change to scoring, XP, levels or event shapes (beyond what already exists).
- Branch pages stay; they keep history, setup, editors and past-day views. Home logs **today** only.
- No new branches, no new settings screens.

## Anti-goals (a failure even if it works)

- A tick on Home that means something different from the same tick on the branch page (today's
  `qlTogglePrayer` vs `deen.js toggleDone` drift must end, not grow).
- Home getting slow again (Home must not load whole branch page scripts).
- Loud XP feedback; any XP loss.

## Approaches considered

1. **Grow the Quick log** (`today-items.js`, `quick-log-ui.js`). Smallest first step, but the files balloon and Home
   keeps its own copy of every writer. Rejected.
2. **New Home log, one small file per card, shared writers.** Picked by Rayyan.
3. **Mount branch-page renderers on Home.** Least new code, but those are full-page layouts and Home would load every
   branch script (undoes the speed work). Rejected.

## Decided design

### Layout
- The centrepiece (`#home-card`, ring + web) stays — decided earlier, not reopened.
- `#now-strip`, `#quick-log`, `#today-list` and the Quick log sheet are replaced by one `#home-log` area:
  Deen column on the left, cards on the right (desktop); one column on phone.
- Card order: Health (full width), Money, People, Chores, Study, Personal (full width).
- **Phone:** Chores, Study and Personal start folded to one line (title + count + ▸); tap the header to open.
  Deen, Health, Money, People always open. (Rayyan: "Fold them on phone".)

### Deen column (from A)
- Rows in time order with times: Tahajjud (bonus), Fajr, Morning adhkar, Dhuhr, Asr, Evening adhkar, Maghrib, Isha.
- Next prayer gets a left accent stripe and "in N min"; future prayers are dimmed.
- Ticking a fard shows pills under it: sunnah, on time, jama'ah, masjid (whatever the Deen page offers for that
  prayer). The Dhuhr sunnah (rakah count) is a tap-to-step pill ("2/6 ＋"). Tahajjud ticked shows its dua and 10+ min
  pills. *(Call: the mockup's per-fard "dua" pill doesn't exist in the data; dua after prayers stays the existing
  day-wide 0–5 counter, shown as a stepper row. No event change.)*
- Bottom rows: Dua after prayers stepper (0–5), Quran juz stepper (0.5 steps, target 1), Personal dua tick.
- Ramadan completed tick appears at the top while the Deen page shows it (7 days from Eid).
- Row order: Tahajjud (no time), Fajr, Morning adhkar (slot after Fajr), Dhuhr, Asr, Evening adhkar (slot after
  Asr), Maghrib, Isha. "Next" = next fard by `prayerOpensAt`.
- Prayers not yet open behave as on the Deen page: can't be ticked; a tap shows a short "opens at 3:35" hint.

### Cards (from B, fuller)
- **Health:** sleep dial block; breakfast / lunch / dinner each healthy / okay / junk; workout stepper with week
  count; water stepper; creatine tick.
- **Money:** weekly budget bar + amount left; category pills (from `MONEY` categories); amount + note + Add;
  today's spends; No spend; ＋ Deposit with savings goal progress.
- **People:** each contact with call / text / visit pills and a "due" tag by the People page's existing rule (moved to shared code); upcoming dates (tick when done);
  calls home this week vs `PEOPLE.callsHomePerWeek`.
- **Chores:** this week's chores with due-day tags; tick for one-offs, stepper for counted ones; "＋ N more".
  Not-done chores, due today first, first 4 shown, rest behind "＋ N more".
- **Study:** block stepper per course, total vs `ACADEMICS.blocksPerDay`; deadlines due today (tick), exams tagged.
- **Personal:** journal tick; current book with a "now on page" box (saves the existing `{activity:"read", book, page}`; pages today
  vs 20 shown beside it; no book → link to set one up on Personal); alone and friends weekly steppers with bars.

### Sleep dial
- 24 h ring, midnight at top; 🌙 bed handle and ☀️ wake handle, drag to move, snap to 5 min; arc shows time in bed,
  total in the centre; Fajr marked on the ring.
- Starts at his usual times (existing "usual over 7 nights" logic, else `SLEEP.bedBy` / wake from `SLEEP.hours`).
- Fajr marker = today's Fajr from `prayerOpensAt`; starting times from `usualBedtime` (score-health.js). Bed and
  wake can be any time; time in bed wraps past midnight.
- Fajr-gap stepper and "Save last night" below; after saving, the dial folds to a one-line summary with Edit.
- Same component on the Health page, replacing the two time fields. Keyboard: handles focusable, arrow keys ±5 min.
- Before the first save nothing is written; the Fajr-gap stepper saves with "Save last night", and saves
  immediately once the night exists. A small "Clear" link keeps the page's ability to remove a night.
- Saves through the existing `saveSleep` shape: `{ date, activity: "sleep", bed, wake, fajrGap }`.

### Code shape (approach 2)
- **Shared writers:** each branch's "change today" functions move out of the page files into small shared files
  (e.g. `js/log-deen.js`, `js/log-health.js`, …). Branch pages and Home both call them. All go through
  `commitWithUndo` so Home shows the existing undo toast.
  Writers are pure `(events, …) => newEvents` (no DOM, no render, no mutation) so they can be tested in the
  existing `vm` tests; pages and Home wrap them with `commitWithUndo`, then re-render. They keep the `date`
  argument and `backfillFields`, so the Deen page's yesterday backfill still works and Home and page events
  are identical. Undo: Home and pages both get the toast.
- **Home cards:** one file per card (`js/home-deen.js`, `js/home-health.js`, `js/home-money.js`, `js/home-people.js`,
  `js/home-chores.js`, `js/home-study.js`, `js/home-personal.js`) plus `js/sleep-dial.js`.
- `quick-log.js`, `quick-log-ui.js`, `today-items.js` are removed once nothing uses them. The toast (`#ql-toast`,
  used by `showUndo`) and `.ql-sheet` styles (used by city-home.js) are shared: keep them, moving the CSS to a shared
  file. Check every layout's CSS for `.home-side`, `#now-strip`, `#quick-log`, `#today-list` before removing.
- New files go in `sw.js` `LOCAL_FILES`, removed ones out; bump `CACHE_VERSION` each shipped stage.

### Build stages (one commit each, Rayyan checks between)
1. Shared Deen writers + Deen column on Home (fixes the untick drift).
2. Sleep dial (Health page + Home) + rest of Health card.
3. Money and People cards.
4. Chores, Study, Personal cards + phone folding; remove the old Quick log files.

## Constraints

- Plain HTML/CSS/JS, ordered `<script>` globals, no build step. Events in localStorage are the source of truth.
- No XP loss. Streak rules unchanged. Subtle XP display.
- Colours from palette tokens (branch colours / `--action`), must pass `node tools/contrast-check.js` in light + dark.
- Tests: `for t in tests/*.test.js; do node $t; done`; add tests for the shared writers.

## Left to the builder

- Exact markup/CSS class names; how the layouts' CSS places `#home-log` around `#home-card`.
- Which helper (if any) renders shared rows (tick row, stepper, pill group).
