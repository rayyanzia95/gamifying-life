// The pure Personal writers (js/log-personal.js): events in, new events out, no DOM, no mutation.
// Run: node tests/log-personal.test.js
const fs = require("fs"), vm = require("vm"), path = require("path"), assert = require("assert");
const load = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const same = (a, b) => assert.deepStrictEqual(JSON.parse(JSON.stringify(a)), b);
const ok = (name, fn) => { fn(); console.log("ok -", name); };

const TODAY = "2026-12-09";
const ctx = { console, localStorage: { getItem: () => null, setItem() {} } };
vm.createContext(ctx);
const files = ["config.js", "config-academics.js", "prayer-times.js", "scoring.js", "score-chores.js", "score-health.js",
  "score-academics.js", "score-money.js", "score-personal.js", "score-people.js", "score-levels.js",
  "storage.js", "log-personal.js"];
vm.runInContext(files.map(f => load("js/" + f)).join("\n") +
  `\nfunction todayString() { return "${TODAY}"; }` +
  "\nthis.api = { logToggleJournal, logSavePage, logAddWeekly, logRemoveLatest, currentBook, isFinished, currentPage, logAddBook, logRemoveBook, logToggleSession, pagesByDay };", ctx);
const A = ctx.api;

const YESTERDAY = "2026-12-08", SUN = "2026-12-06", LAST_WEEK = "2026-12-04";
const book = (id, pages) => ({ date: "2026-11-01", activity: "book", id, title: id, pages });
const read = (bookId, page, date, id) => ({ date, activity: "read", book: bookId, page, ...(id ? { id } : {}) });

ok("journalling today has the shape the Personal page saves, with no backfilled flag", () => {
  same(A.logToggleJournal([], TODAY, true), [{ date: TODAY, activity: "journal" }]);
});

ok("journalling yesterday is marked backfilled", () => {
  same(A.logToggleJournal([], YESTERDAY, true), [{ date: YESTERDAY, activity: "journal", backfilled: true }]);
});

ok("journal off removes only that day, and with none returns the same array", () => {
  const events = [{ date: TODAY, activity: "journal", id: "a" }, { date: YESTERDAY, activity: "journal", id: "b" }];
  same(A.logToggleJournal(events, TODAY, false).map(e => e.id), ["b"]);
  const none = [{ date: YESTERDAY, activity: "journal" }];
  assert.strictEqual(A.logToggleJournal(none, TODAY, false), none);
});

ok("saving a page replaces today's read event", () => {
  const events = [book("b1", 300), read("b1", 40, YESTERDAY), read("b1", 50, TODAY, "x")];
  same(A.logSavePage(events, TODAY, "b1", 60).filter(e => e.activity === "read").map(e => e.page), [40, 60]);
});

ok("saving the page it was on before today removes today's read event", () => {
  const events = [book("b1", 300), read("b1", 40, YESTERDAY), read("b1", 50, TODAY, "x")];
  same(A.logSavePage(events, TODAY, "b1", 40).map(e => e.activity), ["book", "read"]);
});

ok("saving the same page again with no entry today returns the same array", () => {
  const events = [book("b1", 300), read("b1", 40, YESTERDAY)];
  assert.strictEqual(A.logSavePage(events, TODAY, "b1", 40), events);
});

ok("currentBook is null with no books, and skips finished ones", () => {
  assert.strictEqual(A.currentBook([]), null);
  const events = [book("b1", 100), book("b2", 200), read("b1", 100, YESTERDAY)];
  assert.strictEqual(A.currentBook(events).id, "b2");
  assert.strictEqual(A.currentBook([book("b1", 100), read("b1", 100, YESTERDAY)]), null);
});

ok("currentBook prefers the book read last", () => {
  const events = [book("b1", 100), book("b2", 200), read("b1", 10, YESTERDAY)];
  assert.strictEqual(A.currentBook(events).id, "b1");
});

ok("a weekly counter adds one event and removes this week's latest one", () => {
  same(A.logAddWeekly([], TODAY, "alone"), [{ date: TODAY, activity: "alone" }]);
  const events = [{ date: SUN, activity: "alone", id: "a" }, { date: TODAY, activity: "alone", id: "b" }, { date: TODAY, activity: "friends", id: "c" }];
  same(A.logRemoveLatest(events, TODAY, "alone").map(e => e.id), ["a", "c"]);
});

ok("a weekly counter at zero returns the same array", () => {
  const events = [{ date: LAST_WEEK, activity: "alone" }];
  assert.strictEqual(A.logRemoveLatest(events, TODAY, "alone"), events);
});

ok("writers do not mutate their input", () => {
  const events = [book("b1", 300), read("b1", 50, TODAY), { date: TODAY, activity: "journal" }, { date: TODAY, activity: "alone" }];
  const before = JSON.stringify(events);
  A.logToggleJournal(events, TODAY, true); A.logToggleJournal(events, TODAY, false); A.logSavePage(events, TODAY, "b1", 70);
  A.logSavePage(events, TODAY, "b1", 0); A.logAddWeekly(events, TODAY, "alone"); A.logRemoveLatest(events, TODAY, "alone"); A.currentBook(events);
  assert.strictEqual(JSON.stringify(events), before);
});

ok("a book can be removed until a page of it is logged", () => {
  const [book] = A.logAddBook([], "Dune", 612), read = { date: TODAY, activity: "read", book: book.id, page: 30 };
  same(A.logRemoveBook([book], book.id), []);
  const started = [book, read];
  assert.strictEqual(A.logRemoveBook(started, book.id), started);
  assert.equal(A.pagesByDay([book, { ...read, date: "2026-12-08", page: 12 }, read]).get(TODAY), 18);
});

ok("one quiet session a week, on and off", () => {
  const on = A.logToggleSession([]);
  same(on, [{ date: TODAY, activity: "session" }]);
  same(A.logToggleSession(on), []);
});
