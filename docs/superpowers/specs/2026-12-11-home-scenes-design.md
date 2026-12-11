# Home scenes (Phase E signature) — short design

Approved by Rayyan 2026-12-11 (asleep for the build; calls marked *call* are the main chat's).

## What he said
- Loves I1 living city + I2 constellation on phone ("both perfect"); on desktop wants all 3: A Big sky, B City, C City + stars.
- Default City + stars. Yes to "a new home screen". "Real 3D overall". Then polish until it looks good and is productive.

## Where it lives
- New setting `cityScene`: `citystars` (City + stars, default) · `city` (City) · `sky` (Big sky). Shown in
  Appearance under Layout ("Home scene (when Layout is City)"). Scenes are a sub-choice of the City layout, not new layouts.
  The default layout stays Classic (ring + web stays on Home); he picks Layout = City to get them.
- `<html data-scene="…">` set beside `data-layout`. Peek: `index.html?view=city&scene=sky` (scene alone implies view=city).
- No new events. Data comes from what Home already has (`branches` with level + `share` today, `xpByDay`).

## Shell (all three scenes)
- Desktop ≥900px: the scene fills the left of the page (sticky, full viewport height under the header); `#home-log` is a
  right rail (~400px, scrolls on its own). A HUD floats over the scene: date, next prayer + countdown, overall ring + level,
  Quran/Dua streaks, Build button (city scenes only). The old `.city-side` column goes away on desktop.
- Phone <900px: compact scene card on top (about 260px tall), the log right under it so Deen stays above the fold at 375px
  (the mockup phones). Scene held still (one frame), as today.
- Tapping a building / cluster / tag goes to that branch's Home card (scroll + unfold) (*call*: no second tick UI).

## Scenes
- **City**: today's 3D city (`CityScene`) at full size, tags over buildings, hover tooltip with level + % today.
- **City + stars** (*call*: real 3D replaces the drawn skyline of mockup C): the same city with a lower, front-on camera,
  a sky behind (night in dark, dusk/day gradient in light), and per branch a constellation above its building
  (stars = fixed count by level, lit = round(share × count), lines join lit stars). Ticks light stars and windows.
- **Big sky**: a 3D starfield with one cluster per branch spread across the screen, slow drift; each cluster has a glass
  card (ring, level, x% today); a week strip (7 days of XP from `xpByDay`); a shooting star once all five prayers are done.
  No Build bar; `cityBuildDue` is not consumed here.

## Rules kept
Log first (works before three.js loads) · transform/opacity animation only · one WebGL canvas per page ·
still mode on phones + reduced motion (a tick redraws one frame) · no WebGL → the flat SVG map for all three (*call*) ·
usable at 375px · light + dark · no libraries beyond three.js r128 already pinned.

## Approaches considered
1. Three new layouts — rejected: triples Appearance tiles and loader entries for one idea.
2. Scenes as a sub-choice of City, one shared shell + one renderer — **picked**.
3. Big sky as Classic centrepiece — rejected: centrepieces are a small card, he wants full screen.

## Build order
1 setting + shell + City full size · 2 City + stars · 3 Big sky · 4 polish (phone, light/dark, reduced motion, no WebGL).
