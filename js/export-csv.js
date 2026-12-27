// Settings → Backup → "Export CSV": one branch's events as a spreadsheet file.
// Pure helpers (tests/export.test.js), and saveFile, which hands any text over as a download. Used by settings-page.js and the new looks (js/isles/app.js).

const CSV_COLUMNS = ["date", "activity", "xp", "details"];

// RFC 4180: wrap a field in quotes when it holds a comma, quote or line break, and double its quotes.
function csvField(value) {
  const text = String(value ?? "");
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

// Header + one line per row ({date, activity, xp, details}), CRLF between lines as the RFC says.
function eventsToCsv(rows) {
  return [CSV_COLUMNS, ...rows.map(r => CSV_COLUMNS.map(c => r[c]))]
    .map(line => line.map(csvField).join(","))
    .join("\r\n");
}

// Everything but date / activity / id, as "key=value; key=value".
function eventDetails(event) {
  const { date, activity, id, ...rest } = event;
  return Object.entries(rest)
    .map(([key, value]) => `${key}=${typeof value === "object" ? JSON.stringify(value) : value}`)
    .join("; ");
}

// The events scoring.js counts for this branch, oldest first. xp is core + extra from scoreEvent,
// so events that score nothing (a planned tick, a perk) aren't in any branch's file.
function branchCsvRows(events, branchId) {
  return events
    .map(event => ({ event, score: scoreEvent(event, events) }))
    .filter(({ score }) => score && score.branch === branchId)
    .map(({ event, score }) => ({
      date: event.date, activity: event.activity, xp: score.core + score.extra, details: eventDetails(event),
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

// Download text as a file: a Blob is a chunk of data in memory, createObjectURL gives it a URL, and a temporary link to that is clicked.
function saveFile(name, text, type) {
  const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([text], { type })), download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000); // give the download a moment to start
}

// { name, text, type } for saveFile: everything as one backup file, or one branch as a spreadsheet.
const backupFile = (events, today) => ({ name: `gamifying-life-events-${today}.json`, text: JSON.stringify(events, null, 2), type: "application/json" });
const branchFile = (events, branch, today) => ({ name: `gamifying-life-${branch}-${today}.csv`, text: eventsToCsv(branchCsvRows(events, branch)), type: "text/csv" });
