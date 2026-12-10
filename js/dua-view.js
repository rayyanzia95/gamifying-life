// Dua screens on the Deen page: the tile and the detail card.
// Uses makeCheckbox, makeStepper and streakBadge from ui.js, and makeTile, saveTodayAmount, commitDeen, streakLabel
// and render from deen.js, and log-deen.js for the writers. Fine, because they only run after every script loads.

// Dua tile (full row): adhkar and personal dua ticks, plus the after-prayers counter.
function duaTile(events) {
  const done = `${adhkarDoneToday(events)} / ${DUA.adhkar.length} adhkar`;
  const streak = duaStreak(events);
  const summary = streak.days > 0 || streak.rest ? [done + " · ", streakBadge(streak)] : [done];
  const controls = [...adhkarTicks(events), personalTick(events), afterPrayerStepper(events)];
  return makeTile("dua", "Dua", summary, controls);
}

function personalTick(events) {
  return makeCheckbox("Made my own dua", Boolean(todayEvent(events, isPersonalDua)),
    () => toggleToday("Own dua", isPersonalDua, { activity: "dua" }));
}

// − 2 / 5 +: + stops at the number of fards ticked today.
function afterPrayerStepper(events) {
  return makeStepper("after prayers", afterPrayerDuaToday(events), fardsPrayedToday(events),
    delta => {
      const next = afterPrayerDuaToday(loadEvents()) + delta;
      saveTodayAmount("dua-after-prayers", next, `Dua after prayers ${next}`);
    },
    { step: 1, target: DAILY_FARDS, unit: "dua after prayers" });
}

function adhkarTicks(events) {
  return DUA.adhkar.map(a => makeCheckbox(a.name, Boolean(todayEvent(events, e => isAdhkar(e, a.id))),
    () => toggleToday(a.name, e => isAdhkar(e, a.id), { activity: "adhkar", time: a.id })));
}

// Tick or untick a once-a-day activity for today; label is the toast text, e.g. "Morning adhkar".
function toggleToday(label, matches, newEvent) {
  const isOn = Boolean(todayEvent(loadEvents(), matches));
  commitDeen(`${label} ${isOn ? "unticked" : "ticked"}`, events => logToggleToday(events, matches, newEvent));
}

function togglePersonalLong() {
  const isOn = Boolean(todayEvent(loadEvents(), isPersonalDua)?.long);
  commitDeen(`Dua 10+ min ${isOn ? "unticked" : "ticked"}`, logTogglePersonalLong);
}

// Dua detail: adhkar, the dua-after-prayers counter, personal dua (+ 10+ min).
function drawDua(events) {
  const card = document.getElementById("dua");
  const streak = duaStreak(events);

  const header = document.createElement("div");
  header.className = "card-row";
  header.innerHTML = `<span class="card-title">Dua</span>`;
  const streakText = document.createElement("span");
  streakText.className = "muted";
  streakText.textContent = streakLabel(streak, "Make dua");
  header.append(streakText);

  const personal = todayEvent(events, isPersonalDua);
  const personalTicks = [personalTick(events)];
  if (personal) {
    personalTicks.push(makeCheckbox("10+ min", Boolean(personal.long), togglePersonalLong));
  }

  card.replaceChildren(
    header,
    duaGroup(`Adhkar · ${DUA.adhkarXp} XP each`, adhkarTicks(events)),
    duaGroup(`After prayers · ${DUA.afterFardXp} XP each`, [afterPrayerStepper(events)]),
    duaGroup(`Personal dua · ${DUA.personal.base} XP, +${DUA.personal.long} for 10+ min`, personalTicks)
  );
}

function duaGroup(title, ticks) {
  const group = document.createElement("div");
  group.className = "dua-group";
  const heading = document.createElement("p");
  heading.textContent = title;
  const row = document.createElement("div");
  row.className = "tick-row";
  row.append(...ticks);
  group.append(heading, row);
  return group;
}
