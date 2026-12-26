// The "Edit chores" fold on chores.html. The list's writers are in log-chores.js.

// ---- The editor on the page ----

function saveChores(change, message) {
  const undo = commitWithUndo(change);
  render();
  drawChoreEditor();
  showUndo(message, undo, () => { render(); drawChoreEditor(); });
}

function choreField(label, input) {
  const wrap = document.createElement("label");
  wrap.className = "chore-field";
  const text = document.createElement("span");
  text.textContent = label;
  wrap.append(text, input);
  return wrap;
}

function choreInput(type, name, value, attrs = {}) {
  const input = document.createElement("input");
  input.type = type;
  input.name = name;
  input.value = value;
  Object.entries(attrs).forEach(([k, v]) => input.setAttribute(k, v));
  return input;
}

function choreDaySelect(current) {
  const select = document.createElement("select");
  select.name = "hint";
  ["", ...CHORE_DAYS].forEach(day => select.append(new Option(day || "none", day, false, day === (current ?? ""))));
  return select;
}

function choreButton(text, onClick, type = "button") {
  const button = document.createElement("button");
  button.type = type;
  button.className = "chore-btn";
  button.textContent = text;
  if (onClick) button.addEventListener("click", onClick);
  return button;
}

function choreEditRow(chore) {
  const form = document.createElement("form");
  form.className = "chore-edit-row";
  const number = (name, value, max) => choreInput("number", name, value, { min: 1, max, inputmode: "numeric" });
  form.append(
    choreField("Name", choreInput("text", "name", chore.name, { maxlength: 40, required: "" })),
    choreField("XP", number("xp", chore.xp, CHORE_LIMITS.xp)),
    choreField("Times a week", number("times", chore.times ?? 1, CHORE_LIMITS.times)),
    choreField("Every N weeks", number("everyWeeks", chore.everyWeeks ?? 1, CHORE_LIMITS.everyWeeks)),
    choreField("Usual day", choreDaySelect(chore.hint)),
  );
  const actions = document.createElement("div");
  actions.className = "chore-actions";
  actions.append(choreButton("Save", null, "submit"), choreButton("Archive", () => archiveChore(chore.id)));
  form.append(actions);
  form.addEventListener("submit", event => {
    event.preventDefault();
    saveEditedChore(chore, Object.fromEntries(new FormData(form)));
  });
  return form;
}

function saveEditedChore(chore, fields) {
  saveChores(events => logSaveChore(events, chore, fields), `${fields.name.trim() || chore.name} saved`);
}

const choreName = choreId => choreListAll(loadEvents()).find(c => c.id === choreId).name;

function archiveChore(choreId) {
  saveChores(events => logArchiveChore(events, choreId), `${choreName(choreId)} archived`);
}

function restoreChore(choreId) {
  saveChores(events => logRestoreChore(events, choreId), `${choreName(choreId)} restored`);
}

function addNewChore(name) {
  saveChores(events => logNewChore(events, { name }), `${name} added`);
}

function choreAddForm() {
  const form = document.createElement("form");
  form.className = "chore-add";
  form.append(choreInput("text", "name", "", { maxlength: 40, placeholder: "New chore", "aria-label": "New chore name", required: "" }), choreButton("Add", null, "submit"));
  form.addEventListener("submit", event => {
    event.preventDefault();
    const name = new FormData(form).get("name").trim();
    if (name) addNewChore(name);
  });
  return form;
}

function archivedRow(chore) {
  const row = document.createElement("div");
  row.className = "chore-archived";
  const name = document.createElement("span");
  name.textContent = chore.name;
  row.append(name, choreButton("Restore", () => restoreChore(chore.id)));
  return row;
}

function drawChoreEditor() {
  const events = loadEvents();
  const archived = choreArchivedIds(events);
  const all = choreListAll(events);
  const heading = text => Object.assign(document.createElement("h3"), { textContent: text });
  const parts = [
    ...all.filter(c => !archived.includes(c.id)).map(choreEditRow),
    choreAddForm(),
    ...(archived.length > 0 ? [heading("Archived"), ...all.filter(c => archived.includes(c.id)).map(archivedRow)] : []),
  ];
  document.getElementById("chore-editor-body").replaceChildren(...parts);
}

if (typeof document !== "undefined" && document.getElementById("chore-editor-body")) drawChoreEditor();
