# Gamifying Life + Winter 2027 Planner, as one app

Approved by Rayyan 2027-01-01. Branch `winter-planner`, from the live `main`. Not pushed while the repo is public.

## Why
Classes start Jan 4. Gamifying Life has XP, sync and the phone, but only knows Fall 2026. The Winter planner has the courses,
lessons, practice exams, grades and Apple Calendar, but no XP and no phone. One app should do both, and the Planner should
stay as easy to read as the Winter planner is.

## What it is
- Gamifying Life is the base. The Planner page (`planner.html`) is the Winter planner's: Today, Week, Month, Deadlines, and
  a button per course with Plan, Crash course, Study guide, Practice, Practice exams, Exam review and Grade.
- One set of data: every tick, edit, mark and quiz answer is an event in Gamifying Life, so it syncs and earns XP.
  Study blocks: 10 XP per half hour. Deadlines: XP by kind. Exams: bosses that study wears down. Prayers tick into Deen.
- Same Planner in every look. Under Lanterns and Tiles the pulling-the-day view stays, one tap away ("Move today around").
- One Mac app, Life, which gains the planner's Apple Calendar sync.

## Approaches
1. **Planner pages on Gamifying Life's events (picked).** One source of truth; the planner keeps its look.
2. Embed the old planner in a frame. Quick, but two sets of data and no XP.
3. Move Gamifying Life into the planner. Loses sync and the phone, and most of the code.

## How the pieces join
- `ACADEMICS.terms` holds courses by term; `ACADEMICS.courses` is today's term, so Fall's XP and ticks still count.
- `js/config-winter.js`: courses, class times, deadlines, chores. Loaded on every page. `js/schedule-winter.js` builds the days.
- `data/courses/<id>.js`: lessons and practice. Loaded by the Planner only.
- `js/planner/`: the page. `store.js` saves through events, `days.js` turns `Plan.day` into rows.
- The planner's own "edits" list is gone: + Add saves what typing in the Planner already saves (`activity: "plan"`), a
  removed timetable block goes in `planOff`, a changed deadline in the synced config `deadlineEdits`.

## Kept out
- No study timetable is made up. The weekly template is empty until he says what he wants.
- The Winter planner folder and app stay as they are until he is happy with this one.
- The Fall planner's placeholder prayer times are dropped: prayers come from Gamifying Life's real times.
