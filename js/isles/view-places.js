// The Lanterns look's own pages: the sky (More) and a place for each branch. Like js/isles/views.js, which calls these, each is a function
// of the model and keeps nothing. model.place is what js/isles/places.js worked out; model.just is the id of the thing ticked this moment.
// help: the pieces of views.js they share, { draw, attrs, week, sleepCord, missing, LINKS }.
const PlaceViews = (() => {
  const { icon, esc } = IslesDraw;
  const nameOf = id => BRANCHES.find(b => b.id === id).name;
  const whole = cents => (cents % 100 ? dollars(cents) : `$${cents / 100}`); // "$300"
  const list = names => (names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0]);
  const section = (title, body, css = "") => `<section class="sec ${css}"><h2>${title}</h2>${body}</section>`;
  const under = (title, words) => `<div class="under"><h2>${title}</h2><p>${words}</p></div>`;
  const shortName = name => name.split(" ").map((word, i) => (i > 0 && word.length > 7 ? `${word[0]}.` : word)).join(" ");

  // ---- The picture and the words under it ----

  const PICTURE = {
    deen: ({ place, scene }) => {
      const { juz, of } = place;
      return Scenes.deen(place, scene) + under(juz >= of ? "Full moon" : juz ? `Juz ${juz} of ${of}` : "New moon", `The moon grows as you go through the Quran, and it’s full at Juz ${of}. The windows below it are today’s prayers.`);
    },
    health: ({ place, scene }) => {
      const { holds, of, climbed } = place;
      return Scenes.health(place, scene) + under(holds >= of ? "You’re at the top" : holds ? `${holds} of ${of} holds` : "At the foot of the cliff", holds >= of ? "The next workout starts a new cliff." : `Each workout is one hold, and a gap never costs you one. ${climbed ? `You’ve climbed ${climbed} cliff${climbed > 1 ? "s" : ""} before this.` : "The valley drops away as you climb."}`);
    },
    academics: ({ place, scene }) => {
      const { piles, exams } = place;
      const names = piles.map(p => `<button type="button" data-log="${esc(p.id)}" aria-label="${esc(`${p.name}, ${p.title}, ${p.when}, ${p.done}${p.exam ? ` of ${p.of}` : ""}. Add half an hour`)}"><b>${esc(p.name)}</b><small>${p.when}</small><small>${!p.exam ? `${p.done * ACADEMICS.blockMinutes / 60} h` : p.done >= p.of ? "ready" : `${p.done} of ${p.of}`}</small></button>`).join("");
      return `${StudyScene.desk(place, scene)}<div class="stacks" style="--piles: ${piles.length}">${names}</div>${exams ? under("A book for every half hour", "Tap a pile after you study. The gold outline is how high it needs to be, and the closest pile is the closest exam.") : under("No exams coming up", "So the piles are this week’s study. Tap one for every half hour.")}`;
    },
    money: ({ place, scene }) => {
      const { goal, share } = place;
      return Scenes.money(place, scene) + (goal ? under(share >= 1 ? "The jar is full" : `${whole(goal.saved)} of ${whole(goal.cents)}`, `For ${esc(goal.name)}. ${share >= 1 ? "You’ve saved all of it." : "The jar fills as you save."}`) : under("An empty jar", "It fills as you save, once there is something to save for."));
    },
    people: ({ place, scene }, { attrs }) => {
      const button = t => `<button type="button" class="${t.lit ? "lit" : ""}" ${attrs({ ...t, done: 0, note: t.lit ? "talked to this week" : t.note })}><span ${t.name.split(" ").some(word => word.length > 8) ? 'class="long"' : ""}>${esc(shortName(t.name))}</span></button>`;
      const windows = ({ windows: all }) => all.map(button).join("") + "<i></i>".repeat(Math.max(4, all.length + all.length % 2) - all.length);
      return Scenes.people(place, { ...scene, windows }) + under(`It’s ${clock12(place.at)} in ${PEOPLE.home.name}`, `${place.awake ? "A good time to call." : "Not a good time to call, so a text may be better."} A window lights when you talk to someone, and stays lit until Sunday.`);
    },
    chores: ({ place, scene, today }, { attrs }) => {
      const { rooms, done } = place, day = shortWeekday(today), usual = rooms.filter(r => r.hint === day && !Isles.isFull(r)).map(r => esc(r.name));
      const button = (r, css) => `<button type="button" ${attrs(r)} style="${css}"><span class="${r.name.length > 11 ? "long" : ""}">${esc(r.name)}${r.of > 1 ? ` <small>${r.done} of ${r.of}</small>` : ""}</span></button>`;
      return HouseScene.house(place, { ...scene, button }) + under(done === rooms.length ? "Every room is done" : `${done} of ${rooms.length} rooms done`, `Tap a room when its chore is done and the light comes on. ${usual.length ? `${list(usual)} ${usual.length > 1 ? "are" : "is"} usually today.` : "They start again on Sunday."}`);
    },
    personal: ({ place, scene }) => {
      const { book, page, pages, share } = place;
      return Scenes.personal(place, scene) + (book ? under(share >= 1 ? "Finished" : `Page ${page} of ${pages}`, `${esc(book)}. ${share >= 1 ? "The whole scene is standing and the sun is up." : "More of the scene stands up as you read, and the sun comes up on the last page."}`) : under("No book open", "Pick one, and the scene in it stands up as you read."));
    },
  };

  // ---- What else belongs to one branch only ----

  const MORE = {
    academics: ({ place, just }) => StudyScene.island(place.term, Boolean(just?.startsWith("pile-") || just?.startsWith("study-"))),
    money: ({ place: { lines, spent, left } }) => (lines.length ? section("This week’s receipt", `<div class="curl"><ul class="receipt">${lines.map(l => `<li><span>${l.name}</span><span>${(l.cents / 100).toFixed(2)}</span></li>`).join("")}<li><span>${left === null ? "Spent" : "Left for the week"}</span><span>${((left ?? spent) / 100).toFixed(2)}</span></li></ul></div>`) : ""),
    people: ({ place: { wishes } }, { attrs, kit }) => (wishes.length ? section("Coming up", `<ul class="rows">${wishes.map(t => `<li><button type="button" class="row due ${Isles.isFull(t) ? "lit" : ""}" data-land="people" ${attrs(t)}>${kit.small("people", t.done, "gift")}<span class="what"><b>${esc(t.name)}</b><small>${esc(t.note)}</small></span></button></li>`).join("")}</ul>`) : ""),
  };

  function place(kit, model, help) {
    const { branch } = model, own = model.levels[branch], extra = help.missing(model);
    const shown = { ...model, scene: { just: model.just, lit: model.sky.lit[branch] } }, inPicture = ["people", "chores"].includes(branch); // there the picture has a button for each
    const tiles = inPicture ? [] : Isles.thingsOn(branch, model.events, model.today, model.now).map(t => help.draw(kit, t)), strings = branch === "deen" ? [tiles.slice(0, 5), tiles.slice(5)] : kit.rows(tiles);
    const today = tiles.length ? section("Today", strings.map(kit.string).join("") + (branch === "health" ? help.sleepCord(kit, model.night) : ""), "strings") : "";
    return `<div class="page place at-${branch}" data-land="${branch}"><header class="sub"><a class="back" href="${model.backTo}" aria-label="Back">${icon("back", 28)}</a><div class="words"><h1>${nameOf(branch)}</h1><p>Level ${own.level}, ${Math.ceil(own.cost - own.into)} XP to level ${own.level + 1}</p></div>${IslesSky.figure(branch, own)}</header>
      <div class="two"><div>${PICTURE[branch](shown, help)}${extra ? `<div class="ask extra"><a class="quiet" href="${extra[0]}">${extra[1]}</a></div>` : ""}</div><div>${today}${MORE[branch]?.(shown, { ...help, kit }) ?? ""}${branch === "people" && !model.place.of ? "" : section("This week", help.week(kit, model))}</div></div></div>`;
  }

  // ---- The sky, with today's lanterns hanging in it ----

  const ORDER = ["deen", "health", "academics", "people", "money", "chores", "personal"]; // two, three, two
  // Seven islands far below; the further ones are paler. Each has its light on once its branch has something today.
  const ROCK = ["M4 37Q24 30 50 31T96 37L87 45 81 46 75 56 66 59 60 72 55 75 50 89 44 75 37 70 32 57 22 54 15 45z", "M3 36Q28 31 54 31T97 35L90 44 82 45 77 53 70 55 62 74 57 71 48 84 41 66 33 63 27 52 17 50 12 43z"];
  const ON = { deen: "M50 32v-9c0-5 6-7 9-11 3 4 9 6 9 11v9zM73 33V13l2-5 2 5v20zM22 34l6-15 6 15z", home: "M52 32V21l10-8 10 8v12zM20 35l6-17 6 17zM31 33l5-12 5 12z", hall: "M46 32V18h26v15zM43 18l16-8 16 8zM22 34l5-13 5 13z", trees: "M22 34l7-19 7 19zM34 32l5-14 5 14zM70 33l6-16 6 16zM52 32v-9h10v9z" };
  // id, middle (% across), height above the edge, width, which rock, what stands on it
  const FAR_BELOW = [["academics", 15, 66, 40, 0, "hall"], ["deen", 45, 84, 34, 1, "deen"], ["people", 73, 70, 42, 0, "home"], ["money", 93, 92, 30, 1, "home"], ["health", 4, -16, 104, 1, "trees"], ["chores", 50, -30, 92, 0, "home"], ["personal", 96, -12, 112, 0, "trees"]];
  const isles = lit => `<div class="isles" aria-hidden="true">${FAR_BELOW.map(([id, x, y, w, rock, on]) => `<svg class="${y > 0 ? "far" : "near"}" viewBox="0 0 100 90" style="left: ${x}%; bottom: ${y}px; width: ${w}px"><path d="${ROCK[rock]}"/><path d="${ON[on]}"/><path class="rim" d="${ROCK[rock].split("L")[0]}"/>${lit[id] ? '<path class="light" d="M57 24h5v6h-5z"/>' : ""}</svg>`).join("")}</div>`;
  const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
  function sky(kit, model, { LINKS }) {
    const { levels, sky: { days, lit } } = model, stars = BRANCHES.reduce((n, { id }) => n + levels[id].level, 0);
    const lanterns = ORDER.map(id => { const share = lit[id], says = share >= 1 ? "full" : share ? `${Math.round(share * 100)}% lit` : "not lit yet"; return `<a href="#${id}" draggable="false" data-fly="${id}" data-land="${id}" aria-label="${nameOf(id)}, level ${levels[id].level}, today ${says}"><span class="slot" data-fig="${id}"></span><span class="hung ${share >= 1 ? "lit" : share ? "part" : ""}" style="--lit: ${share.toFixed(2)}">${IslesDraw.paper(id, share)}${icon(IslesDraw.BRANCH_ICON[id], 20)}</span><b>${nameOf(id)}</b></a>`; }).join("");
    return `<div class="page skyview"><div class="heaven"><canvas class="deep" aria-hidden="true"></canvas>${isles(lit)}<div class="title"><h1>Your sky</h1><p>Level ${levels.overall.level}. ${plural(stars, "star")} for your levels, and ${days ? `${plural(days, "day")}, the newest closest` : "your first day joins them tomorrow"}.</p></div><div class="map">${lanterns}</div></div><ul class="links">${LINKS.map(([href, name, line]) => `<li><a href="${href}"><b>${name}</b><small>${line}</small></a></li>`).join("")}</ul></div>`;
  }

  return { place, sky };
})();
