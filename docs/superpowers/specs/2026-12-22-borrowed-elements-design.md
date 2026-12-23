# Borrowed elements: seven pieces for Home, Planner and Academics

Approved by Rayyan 2026-12-22 from the mockup `.claude/mockups/in-place.html` (island: `study-world.html`).

## Why
He liked parts of five planner clips. He wants Home to feel better to log in, and studying to build something he can see.

## Rules
- No new event types, no scoring changes. Everything saves through `js/log-*.js` with `homeCommit`, so Undo and sync work.
- Pieces go into the current pages. Not a new layout (Dec 11 decision). Ring + web stays on Home.
- 3D only on the study island. Everything he taps daily stays flat and instant; no animation delays a tap.
- Misses are never punished. Money amounts stay out of toasts. Motion None and reduce-motion: still pictures.

## Approaches
A new Home layout (rejected: parked layouts already), one big release (rejected: hard to check), or **one piece per
commit inside the existing cards (picked)**.

## Build order, one commit each
1. **Prayer tiles** (`js/home-tiles.js`, `css/home-tiles.css`): five fard tiles, extras under the open tile, chips for
   Tahajjud, adhkar and personal dua. Replaces those rows in Home's Deen card.
2. **Water glass** (`js/home-glass.js`): replaces the Water row in Home's Health card.
3. **Ticks to dust**: Home's Chores card, with a Done fold.
4. **Seven dots**: Quran, workout, study, journal. Quran pauses come from its own streak rule.
5. **Type box** (`js/home-say.js`): pure parser with its own test; shows what it understood before saving.
6. **Day as a sky** (`js/planner-sky.js`): top of the Planner's day, from `scheduleFor` and the prayer times.
7. **Study island** (`js/study-world/`): Academics. Three.js loads only when the card is on screen; a pure placement file
   with a test (same blocks give the same island, old tiles never move). Open: which term a block belongs to.
