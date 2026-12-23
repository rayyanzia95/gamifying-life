# Redesign direction: Kashi

Branch `redesign` only. Chosen by the main chat while Rayyan slept (he asked for a full redesign that doesn't look generic
or AI-made); he decides whether it goes live. Evidence: `docs/research-daily-use.md`.

## The idea in one line
Every day is a star tile. What you do glazes a piece of it; what you don't stays clay. Seven tiles make a week, a year a wall.

## Why this world
Kashi-kari is Lahore's glazed tilework (Wazir Khan Mosque, the Fort's picture wall): cobalt, turquoise, ochre yellow, leaf
green, manganese purple and white, set in brick. Its star patterns are built on fives and tens, and his day is built on five
prayers. Geometry only: no script, no religious text, no domes as decoration. Clay is a finished-looking material, so an
unlogged thing never looks like a failure.

## Rules
1. **The day comes first, by prayer.** Home opens on now: what is due in this part of the day, one tap each. Then the rest
   of the day in five parts (Fajr, Dhuhr, Asr, Maghrib, Isha), each with the habits that hang on it. Ring + web stays, below.
2. **One signature.** The day tile. It appears on Home (large), in the week strip, in Review as the wall, and small as the
   mark for a finished thing. Nothing else is decorated with patterns.
3. **Colour is glaze.** Seven branch colours, each a real kashi pigment. They fill things that are done and mark whose thing it
   is. Backgrounds and text stay in the cobalt/lime ground. Gold is only for prayer extras and "now".
4. **Two grounds.** Dark: night cobalt, a blue you can see, not black. Light: lime plaster, a cool white, never cream.
5. **Type.** Display: Reem Kufi (drawn from Kufic, with a Latin that has the same cut). Text: Readex Pro. Figures tabular.
   No capitals-with-tracking labels, no small label above a heading.
6. **Things you press look pressed-able.** Buttons are glazed slabs: a lit top edge, a darker bottom edge, and they sink 2 px
   when pressed. Things you read have no face. 44 px or more; the most-used controls low on a phone.
7. **Fewer boxes.** Sections sit on the ground, split by space and one hairline of grout. A box only for something that is
   an object (the tile, a sheet, a dialog). No coloured stripe down a card's side.
8. **Feedback in proportion.** Press: at once. A tick: the piece glazes (about 400 ms). All five prayers: the centre star lights.
   A full tile: one sweep of light. A level: the biggest, and rare. Motion None and reduce-motion: no movement.
9. **Say what is left, never what was lost.** "2 to go", "1 spare day this week". No broken streaks, no red, no zeros with flames.
10. Everything keeps working: every palette, layout and setting, all event shapes, all tests, offline.

## Pigments (branch: dark ground / light ground)
Deen turquoise #2fb8ad / #0b7f78 · Health leaf #7cb35a / #47782a · Academics cobalt #6b9cf0 / #2a5fc0 · Money ochre #e0ac3a / #8a6300
· Personal manganese #b08be0 / #7547ad · People madder #e5826f / #b04a37 · Chores slip white #c9d3df / #5b6b7d

## Build order
1 tile + tokens + type · 2 shared pieces (`css/site.css`) · 3 Home · 4 week strip + Review wall · 5 every other page, one commit each
