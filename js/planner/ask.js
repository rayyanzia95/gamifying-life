// Two questions from js/isles/sheets.js in the Planner's own dialog: which classes of a file to put in, and what you did of what had its time.
// Sheets says what to ask and what an answer changes; this draws the fields those two use, and saves with an Undo.

const ASK_FIELD = {
  rows: f => `<fieldset class="askrows">${f.label ? `<legend>${esc(f.label)}</legend>` : ""}${f.options.map(o => `<label class="ck"><input type="checkbox" name="${f.name}${esc(o.id)}"${o.off ? "" : " checked"}><span><b>${esc(o.name)}</b>${o.notes.map(n => `<small>${esc(n)}</small>`).join("")}</span></label>`).join("")}</fieldset>`,
  date: f => `<label>${esc(f.label)}<input type="date" name="${f.name}" value="${esc(f.value)}"></label>`,
  choice: f => `<label>${esc(f.label)}<select name="${f.name}">${f.options.map(o => `<option value="${o.id}"${o.id === f.value ? " selected" : ""}>${esc(o.name)}</option>`).join("")}</select></label>`,
};
let asked = null; // { kind, found } while the dialog is open
const askModel = () => ({ events: loadEvents(), today: TODAY, now: nowMinutes(), asking: asked });

function openAsk(kind, more = {}) {
  asked = { kind, ...more };
  const { title, say = [], fields, save: saveWord, done: close } = Sheets[kind].ask(askModel());
  $("askf").innerHTML = `<h3 id="askh">${esc(title)}</h3>${[say].flat().map(line => `<p class="cnote">${esc(line)}</p>`).join("")}${fields.map(f => ASK_FIELD[f.type](f)).join("")}
    <p class="cerr" id="ask-msg" aria-live="polite"></p>
    <div class="acts"><span class="sp2"></span><button type="button" class="btn" id="ask-close">${esc(close ?? "Cancel")}</button>${fields.length ? `<button type="submit" class="btn primary">${esc(saveWord)}</button>` : ""}</div>`;
  $("ask").showModal();
}
$("ask").addEventListener("click", e => { if (e.target.id === "ask-close") $("ask").close(); });
$("askf").addEventListener("submit", e => {
  e.preventDefault();
  const { wrong, field, step, words, day: firstDay } = Sheets[asked.kind].answer(askModel(), undefined, Object.fromEntries(new FormData(e.target)));
  if (wrong) { $("ask-msg").textContent = wrong; e.target.elements[field]?.focus(); return; }
  $("ask").close();
  if (firstDay) { sel = firstDay; month = sel.slice(0, 7); } // the first day something new is on
  saveDayChange(step, words);
});
