// Home's People card: each contact with call / text / visit pills (and a quiet "due" tag), birthdays and other dates
// coming up with a tick, and calls home this week. It writes through the same pure writers as the People page
// (log-people.js) and reads the same numbers (personDue, upcomingDates, peopleParts).
// Needs home-log.js (card + row helpers), log-people.js, score-people.js, config.js.

// Contacts in the People page's order: group by group.
const homeContacts = events => {
  const people = peopleList(events);
  return PEOPLE.groups.flatMap(group => people.filter(p => p.group === group.id));
};

// Dates close enough to tick (the People page offers "Wished" from PEOPLE.wishWindowDays before).
const homeCloseDates = (events, today) => upcomingDates(events, today).filter(d => d.days <= PEOPLE.wishWindowDays);

// Letters and digits only, so a name or label is safe inside a data-key selector.
const homeKeyPart = text => text.replace(/[^A-Za-z0-9]+/g, "-");

function homePersonRow(person, events, today) {
  const row = document.createElement("div");
  row.className = "hl-row";
  row.append(homeText("hl-t", ""), homeText("hl-label", person.name));
  if (personDue(events, person, today)) row.append(homeText("hl-due", "due"));
  const kinds = personKinds(person);
  const done = kind => events.some(e => isContact(e) && e.date === today && e.name === person.name && e.kind === kind.id);
  const options = kinds.map(kind => ({ label: kind.name, on: done(kind), key: `${homeKeyPart(person.name)}-${kind.id}` }));
  const pills = pillGroup(options, (_, index) => homeCommit(
    all => logToggleContact(all, person.name, kinds[index].id, todayString()),
    `${kinds[index].name} ${person.name}${options[index].on ? " removed" : ""}`));
  pills.classList.add("hl-right");
  row.append(pills);
  return row;
}

function homeDateRow(upcoming, events, today) {
  const done = events.some(e => isWished(e) && e.label === upcoming.label && e.on === upcoming.on);
  return tickRow(upcoming.label, done, () => homeCommit(
    all => logToggleWished(all, upcoming, todayString()), `${upcoming.label} ${done ? "unticked" : "wished"}`),
  { note: `· ${countdownLabel(today, upcoming.on)}`, key: `date-${homeKeyPart(upcoming.label)}-${upcoming.on}` });
}

function drawHomePeople(events) {
  const today = todayString();
  const people = homeContacts(events);
  const dates = homeCloseDates(events, today);
  const talked = new Set(events.filter(e => isContact(e) && e.date === today).map(e => e.name)).size;
  const card = homeCard("people", "People", `${talked} today`);
  if (people.length === 0) {
    card.append(Object.assign(document.createElement("a"), { className: "hl-link", href: "people.html", textContent: "Add people on the People page →" }));
  }
  card.append(...people.map(p => homePersonRow(p, events, today)), ...dates.map(d => homeDateRow(d, events, today)));
  if (people.length > 0) {
    card.append(homeText("muted hl-foot", `Calls home this week ${peopleParts(events, today).week.count} / ${PEOPLE.callsHomePerWeek}`));
  }
  return card;
}

registerHomeCard(drawHomePeople);
