// The four pages under More: Weekly review, Study guides, Rewards and Settings, in lanterns or in tiles. Each is a function of the model
// and keeps nothing; the facts come from js/isles/pages.js. Styles: css/pages.css. Buttons say what they do: data-wk (another week),
// data-open and data-jump (a branch's row), data-edit (the note), data-exam, data-course, data-had, data-idea, data-ideas, data-set, data-copy, data-sync...
// help: the pieces of views.js these share, { dueRow, dueDays, FLOWER }.
const PageViews = (() => {
  const { icon, esc, HEX, BRANCH_ICON } = IslesDraw, { plural, longDay } = Pages;
  const askFor = (what, words, css = "quiet") => `<button type="button" class="${css}" data-ask="${esc(what)}" aria-haspopup="dialog">${words}</button>`;
  // One of a few, as words in a row. [[id, name]...]
  const views = (key, all, now, label) => `<div class="views" role="group" aria-label="${label}">${all.map(([id, name]) => `<button type="button" data-${key}="${esc(id)}" aria-pressed="${id === now}">${esc(name)}</button>`).join("")}</div>`;
  const page = (name, { title, line, side = "<i></i>", below = "" }, body) => `<div class="page leaf at-${name}"><header class="sub"><a class="back" href="#more" aria-label="Back to More">${icon("back", 28)}</a><div class="words"><h1>${title}</h1><p>${line}</p></div>${side}${below}</header>${body}</div>`;
  const two = (left, right) => `<div class="two"><div>${left}</div><div>${right}</div></div>`;

  // ---- Weekly review ----

  function review(kit, model, { dueDays, FLOWER }) {
    const { page: w, open, editing } = model;
    const byId = new Map(w.branches.map(b => [b.id, b])), days = n => plural(n, "day");
    const one = ({ id, name, count }) => place => kit.object({ attrs: `data-jump="${id}" aria-label="${name}, ${count} of ${w.so} days"`, branch: id, level: kit.tile ? Math.min(0.999, Math.max(0.001, count / w.so)) : count / w.so, icon: BRANCH_ICON[id], name, note: days(count) }, place);
    const pic = kit.tile ? kit.honeycomb(Object.keys(FLOWER).map(id => one(byId.get(id))), Object.values(FLOWER), "flower", 2.72) : kit.string(w.branches.slice(0, 4).map(one)) + kit.string(w.branches.slice(4).map(one));
    const beads = b => `<div class="beads">${w.days.map((d, i) => `<span class="${b.active[i] ? "on" : ""}">${kit.bead}<b aria-hidden="true">${dayLabel(d, { weekday: "narrow" })}</b><span class="sr">${dayLabel(d, { weekday: "long" })}, ${b.active[i] ? "something done" : "nothing"}</span></span>`).join("")}</div>`;
    const row = b => `<li data-land="${b.id}"><button type="button" class="week-row" data-open="${b.id}" aria-expanded="${open === b.id}">${kit.small(b.id, 0, BRANCH_ICON[b.id])}<span class="what"><b>${b.name}</b>${b.did ? `<small>${esc(b.did)}</small>` : ""}</span><span class="xp">${b.xp} XP${w.closed ? `<small>${b.diff ? `${Math.abs(b.diff)} ${b.diff > 0 ? "more" : "less"}` : "the same"}</small>` : ""}</span></button>${open === b.id ? `<div class="opened">${beads(b)}${b.more ? `<p class="say">${esc(b.more)}.</p>` : ""}<a class="quiet" href="#${b.id}">Go to ${b.name}</a></div>` : ""}</li>`;
    const step = (to, name) => `<button type="button" data-wk="${to ?? ""}" aria-label="${name}" ${to ? "" : "disabled"}>${icon("back", 24)}</button>`;
    const kept = w.note && !editing;
    const note = kept ? `<p class="kept">${esc(w.note)}</p><button type="button" class="quiet" data-edit>Change it</button>`
      : `<form data-note="${w.week}"><textarea class="write" name="note" rows="2" maxlength="${MAX_REVIEW_NOTE}" aria-label="One thing to change" placeholder="One line is enough">${esc(w.note)}</textarea><div class="foot"><button type="submit" class="go">Save</button></div></form>`;
    return page("review", { title: w.title, line: `${w.span}${w.closed ? "" : ", so far"}`, side: `<div class="step">${step(w.back, "Week before")}${step(w.on, "Week after")}</div>` }, two(
      `<p class="lead">${w.lead}</p><div class="pic">${pic}</div><section class="sec"><h2>${kept && w.closed ? "What you wanted to change" : "One thing to change next week"}</h2>${note}</section>`,
      `<section><h2>What you did</h2><ul class="rows">${w.branches.map(row).join("")}</ul>${w.streaks.length ? `<p class="say streaks">Streaks today: ${w.streaks.join(", ")}.</p>` : ""}</section>
      <div class="ahead"><section class="sec"><h2>The next two weeks</h2><p class="say">${esc(w.due.line)}</p></section>${w.due.days.length ? `<details data-fold="ahead" ${model.folds.has("ahead") ? "open" : ""}><summary class="quiet">Day by day</summary>${dueDays(kit, model, w.due.days)}</details>` : ""}</div>
      ${w.notes.length ? `<section class="sec past"><h2>Notes from other weeks</h2><ul>${w.notes.map(n => `<li><button type="button" data-wk="${n.week}">${esc(n.note)}<small>${n.span}</small></button></li>`).join("")}</ul></section>` : ""}`));
  }

  // ---- Study guides ----

  const kindName = id => STUDY_GUIDE_KINDS.find(k => k.id === id)?.name ?? id;
  const link = g => `href="${esc(g.url)}" target="_blank" rel="noopener"`;
  function study(kit, { page: s }) {
    const { exam } = s;
    const pick = g => place => kit.object({ tag: "a", attrs: `${link(g)} aria-label="${esc(g.title)}, opens in a new tab"`, branch: "academics", level: kit.tile ? 0 : 1, icon: g.kind, name: kindName(g.kind) }, place);
    const row = g => `<li><a class="row due" data-land="academics" ${link(g)}>${kit.small("academics", 0, g.kind)}<span class="what"><b>${esc(g.title)}</b><small>${kindName(g.kind)}, ${longDay(g.updated)}</small></span></a></li>`;
    const kinds = s.kinds.length > 1 || s.kind ? `<label class="which"><span class="sr">Kind of guide</span><select name="guide-kind"><option value="">Every kind</option>${s.kinds.map(k => `<option value="${k.id}" ${k.id === s.kind ? "selected" : ""}>${esc(k.name)}</option>`).join("")}${s.kind && !s.kinds.some(k => k.id === s.kind) ? `<option value="${s.kind}" selected>${esc(kindName(s.kind))}</option>` : ""}</select></label>` : "";
    return page("study", { title: "Study guides", line: exam ? "For the exam that’s next" : "By exam and course", below: s.exams.length > 1 ? views("exam", s.exams.map(e => [e.id, e.name]), exam.id, "Exam") : "" }, two(
      exam ? `<p class="lead"><b>${esc(exam.name)}</b><br>${esc(exam.when)}</p>${exam.guides.length ? `<div class="pic">${kit.choices(exam.guides.map(pick))}</div>` : ""}${exam.note ? `<p class="lead say">${esc(exam.note)}</p>` : ""}` : '<p class="lead">No exams left this term.</p>',
      `<section class="sec"><h2>Everything, by course</h2>${views("course", s.courses.map(c => [c.id, c.name]), s.course, "Course")}</section><div class="count-line"><p class="say">${s.count}</p>${kinds}<button type="button" class="quiet" data-course="${Pages.ANY}" aria-pressed="${s.course === Pages.ANY}">Every course</button></div>${s.list.length ? `<ul class="rows">${s.list.map(row).join("")}</ul>` : '<p class="empty">None of that kind yet.</p>'}`));
  }

  // ---- Rewards: the Planner's cord, but the distance along it is levels ----

  const landOf = branch => (branch === "overall" ? "deen" : branch);
  function rewards(kit, { page: r }) {
    const row = (p, words, level, { act = "", gap = 0, attrs }) => `<li style="margin-top: ${gap.toFixed(0)}px"><button type="button" class="row gift ${level >= 1 ? "lit" : level > 0 && level < 0.99 ? "part" : ""}" data-land="${landOf(p.branch)}" ${attrs}><time>${p.togo ? plural(p.togo, "level") : ""}</time>${kit.small(landOf(p.branch), level, "gift", true)}<span class="what"><b>${esc(p.text)}</b><small>${words}</small>${act ? `<small class="act">${act}</small>` : ""}</span></button></li>`;
    const ready = r.ready.map(p => row(p, `${p.where}, reached`, kit.tile ? 0.999 : 1, { act: "I’ve had this", attrs: `data-had="${p.id}"` })).join("");
    const next = r.next.map((p, i) => row(p, `${p.where}${p.togo === 1 ? `, ${p.left.toLocaleString("en-US")} XP to go` : ""}`, p.togo === 1 ? p.share : 0, { gap: Math.min(72, (p.far - (r.next[i - 1]?.far ?? 0)) * 26), attrs: `data-ask="reward:${p.id}" aria-haspopup="dialog"` })).join("");
    const cord = `<ol class="cordline climb">${ready}<li class="nowline"><time></time><i></i><span>You are here</span></li>${next || '<li class="nothing">Add something you’d like, and the level that earns it.</li>'}</ol>`;
    const ideas = r.ideas.length ? `<section class="sec ideas"><h2>Some ideas to start</h2><p class="say">Tap the ones you don’t want. You can change them once they’re yours.</p><ul class="rows">${r.ideas.map(p => `<li><button type="button" class="row gift ${p.kept && !kit.tile ? "lit" : ""}" data-land="${landOf(p.branch)}" data-idea="${p.i}" aria-pressed="${p.kept}">${kit.small(landOf(p.branch), p.kept ? (kit.tile ? 0.999 : 1) : 0, p.kept ? "gift" : "none", true)}<span class="what"><b>${esc(p.text)}</b><small>${p.where}</small></span></button></li>`).join("")}</ul><div class="foot"><button type="button" class="go" data-ideas="keep">Keep these</button><button type="button" class="quiet" data-ideas="none">Start empty</button></div></section>` : "";
    const moon = on => (on ? `<span class="${kit.tile ? "" : "lit"}" data-land="personal">${kit.small("personal", kit.tile ? 0.999 : 1, "moon", true)}</span>` : `<span data-land="personal">${kit.tile ? HEX : kit.small("personal", 0, "moon")}</span>`);
    const rest = `<section class="sec"><h2>Rest days</h2><div class="rest" role="img" aria-label="${r.held} of ${r.max} saved">${Array.from({ length: r.max }, (_, i) => moon(i < r.held)).join("")}</div><p class="say">${r.held ? `${r.held} saved. ` : ""}Spend one when a streak pauses: the button is on that branch’s page. ${r.nextRest ? `The next comes at level ${r.nextRest}.` : "That’s as many as you can keep."}</p></section>`;
    const had = r.had.length ? `<section class="sec past"><h2>Already had</h2><ul>${r.had.map(p => `<li><button type="button" data-ask="reward:${p.id}" aria-haspopup="dialog">${esc(p.text)}<small>${p.where}, ${p.when}</small></button></li>`).join("")}</ul></section>` : "";
    return page("rewards", { title: "Rewards", line: `Level ${r.level}, ${r.left.toLocaleString("en-US")} XP to level ${r.level + 1}` }, two(ideas || cord, `<section class="sec">${askFor("new-reward", "Add a reward", r.ideas.length ? "quiet" : "go")}</section>${rest}${had}`));
  }

  // ---- Settings ----

  const LOOKS = [["lantern", "Lanterns"], ["tile", "Tiles"], ["classic", "Classic"]], CHOICES = [["size", "Text size"], ["motion", "Motion"], ["startPage", "Opens on"]];
  function settings(kit, { settings: now }) {
    const looks = LOOKS.map(([id, name]) => `<button type="button" data-set="look:${id}" aria-pressed="${now.look === id}"><img src="assets/looks/${id}.jpg" alt="" width="360" height="779"><span>${name}</span></button>`).join("");
    const row = ([key, name]) => `<div class="pick-row"><span>${name}</span>${views("set", SETTING_CHOICES[key].options.map(o => [`${key}:${o.value}`, o.label]), `${key}:${now[key]}`, name)}</div>`;
    return page("settings", { title: "Settings", line: "How the app looks and opens" }, two(
      `<section class="sec"><h2>Look</h2><div class="looks" role="group" aria-label="Look">${looks}</div></section>`,
      `<section class="sec"><h2>This app</h2>${CHOICES.map(row).join("")}</section>
      <section class="sec"><h2>Your devices</h2><div id="sync-body"><p class="say">One moment.</p></div></section>
      <section class="sec"><h2>Your copy</h2><p class="say">Everything you’ve logged, in one file you keep.</p><div class="foot"><button type="button" class="go" data-copy>Save a copy</button>${askFor("spreadsheet", "One branch as a spreadsheet")}</div></section>`));
  }

  return { review, study, rewards, settings };
})();
