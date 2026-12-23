// Home's Personal card: the journal tick, the book you're on ("now on page" box, pages today against
// PERSONAL.reading.dayPages) and the weekly counters (time alone, friends) with a bar each. It writes through the same
// pure writers as the Personal page (log-personal.js) and reads the same numbers (currentBook, pagesRead).
// Needs home-log.js (card + row helpers, homeBar from home-money.js), log-personal.js, score-personal.js, config.js.

const pageKey = book => `page-${book.id}`; // per book, so a draft never shows under another book

// Pages read today, across every book.
const homePagesToday = (events, today) =>
  events.filter(e => isRead(e) && e.date === today).reduce((total, e) => total + pagesRead(e, events), 0);

// How many of an activity ("alone", "friends") this week.
const homeWeekCount = (events, today, activity) => events.filter(e => e.activity === activity && e.date >= weekStart(today)).length;

// The page typed in: a whole number from 0 to the book's last page, else null.
function homeParsePage(text, book) {
  const value = Number(text.trim());
  return text.trim() !== "" && Number.isInteger(value) && value >= 0 && value <= book.pages ? value : null;
}

function homePageForm(book, page) {
  const form = document.createElement("form");
  form.className = "hl-form";
  const input = Object.assign(document.createElement("input"), {
    className: "hl-input", inputMode: "numeric", placeholder: "Page you're on", value: homeDraft(pageKey(book)) || (page || ""),
  });
  input.setAttribute("aria-label", `Page you're on in ${book.title}`);
  input.dataset.key = pageKey(book);
  input.addEventListener("input", () => setHomeDraft(pageKey(book), input.value));
  const save = Object.assign(homeButton("hl-btn", "Save", () => {}, "page-save"), { type: "submit" });
  const error = Object.assign(document.createElement("p"), { className: "hl-error", hidden: true });
  error.setAttribute("role", "alert");
  form.addEventListener("submit", event => {
    event.preventDefault();
    const value = homeParsePage(input.value, book);
    error.hidden = value !== null;
    error.textContent = value === null ? `Type a page from 0 to ${book.pages}` : "";
    if (value === null) return input.focus();
    setHomeDraft(pageKey(book), "");
    homeCommit(events => logSavePage(events, todayString(), book.id, value), `Page ${value} saved`);
  });
  form.append(input, save, error);
  return form;
}

function homeBookBlock(events, today) {
  const book = currentBook(events);
  const block = document.createElement("div");
  if (!book) {
    block.append(Object.assign(document.createElement("a"), { className: "hl-link", href: "personal.html", textContent: "Add a book on the Personal page →" }));
    return block;
  }
  const page = currentPage(events, book.id);
  const row = document.createElement("div");
  row.className = "hl-row";
  row.append(homeText("hl-t", ""), homeText("hl-label", book.title),
    homeText("muted hl-note", `p. ${page} / ${book.pages} · ${homePagesToday(events, today)} / ${PERSONAL.reading.dayPages} today`));
  block.append(row, homePageForm(book, page));
  return block;
}

function homeWeeklyRow(label, activity, rule, events, today) {
  const count = homeWeekCount(events, today, activity);
  const onStep = delta => homeCommit(
    all => (delta > 0 ? logAddWeekly(all, todayString(), activity) : logRemoveLatest(all, todayString(), activity)),
    `${label} ${delta > 0 ? "+" : "-"}1`);
  const row = stepperRow(label, count, `${count} / ${rule.perWeek}`, onStep, "this week", { key: activity });
  const block = document.createElement("div");
  block.append(row, homeBar(count / rule.perWeek));
  return block;
}

function drawHomePersonal(events) {
  const today = todayString();
  const journalled = events.some(e => e.activity === "journal" && e.date === today);
  const card = homeCard("personal", "Personal", `${homePagesToday(events, today)} / ${PERSONAL.reading.dayPages} pages`, { foldOnPhone: true });
  card.append(withDots(tickRow("Journalled today", journalled, () => homeCommit(
    events => logToggleJournal(events, todayString(), !journalled), `Journal ${journalled ? "unticked" : "ticked"}`), { key: "journal" }), journalDots(events)),
  homeBookBlock(events, today),
  homeWeeklyRow("Time alone", "alone", PERSONAL.alone, events, today),
  homeWeeklyRow("Friends", "friends", PERSONAL.friends, events, today));
  return card;
}

registerHomeCard(drawHomePersonal);
