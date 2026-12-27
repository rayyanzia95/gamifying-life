// Draws settings.html: one group of radio buttons per general setting (choice-form.js).
// The look of the app has its own page, appearance.html.

// Backup and Export CSV: the files come from export-csv.js.
function downloadEvents() {
  const events = loadEvents(), { name, text, type } = backupFile(events, todayString());
  saveFile(name, text, type);
  document.getElementById("backup-note").textContent = `Saved ${events.length} events.`;
}

document.getElementById("backup").addEventListener("click", downloadEvents);

function downloadBranchCsv() {
  const branch = document.getElementById("export-branch").value;
  const events = loadEvents(), { name, text, type } = branchFile(events, branch, todayString());
  saveFile(name, text, type);
  document.getElementById("backup-note").textContent = `Exported ${branchCsvRows(events, branch).length} ${branch} events.`;
}

document.getElementById("export-branch").append(...BRANCHES.map(b => new Option(b.name, b.id)));
document.getElementById("export-csv").addEventListener("click", downloadBranchCsv);

// sync.js calls render() again when the other device changed a setting.
function render() {
  applyAppearance(); // sync may have brought a new look from the other device
  document.getElementById("settings").replaceChildren(...groupsFor(Object.keys(GENERAL_CHOICES), loadSettings()));
}

// Lanterns and Tiles have a Settings page of their own, so picking one of them goes there. (Each radio saves first: choice-form.js.)
document.getElementById("settings").addEventListener("change", () => {
  if (onIslands()) location.href = pageInLook("settings.html");
});

render();
