// Classes from a CSV file, for the Planner. read() turns the text of a file into classes, whatever its columns are called; match() lays them beside
// what is already there, so the same file twice adds nothing and a newer one changes the times; put() saves that; around() says what it does to the
// rest of the days. No DOM, no saving: text and events in, plain values out (tests/class-file.test.js).
//
// It reads a row for each class ("MATH 125, LEC, MWF, 10:00, 10:50"), a row for each single lesson (what Google Calendar gives), and a table with the
// weekdays across the top. A class is { name, on, at: "10:00", long, days?, until?, skip?, place?, open? }, saved as something you typed (js/plan.js)
// with file: true. open: the file doesn't say when it begins or ends, so the question asks.
const ClassFile = (() => {
  const MOST = 400, LONG = 50, DAY = "sunday monday tuesday wednesday thursday friday saturday".split(" "), MONTHS = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");
  const LETTERS = [["monday", 1], ["mon", 1], ["mo", 1], ["m", 1], ["tuesday", 2], ["tues", 2], ["tue", 2], ["tu", 2], ["wednesday", 3], ["weds", 3], ["wed", 3], ["we", 3], ["w", 3], ["thursday", 4], ["thurs", 4], ["thur", 4], ["thu", 4], ["th", 4], ["r", 4], ["t", 2], ["friday", 5], ["fri", 5], ["fr", 5], ["f", 5], ["saturday", 6], ["sat", 6], ["sa", 6], ["s", 6], ["sunday", 0], ["sun", 0], ["su", 0], ["u", 0]];
  const KINDS = { lec: "lecture", lecture: "lecture", lab: "lab", laboratory: "lab", lbl: "lab", sem: "seminar", seminar: "seminar", tut: "tutorial", tutorial: "tutorial", dis: "discussion", discussion: "discussion", exam: "exam", midterm: "midterm", final: "final", quiz: "quiz" };
  // What a column can be called, the surest name first; letters only, so "Start Time" and "start_time" are one.
  const COLUMNS = {
    code: ["coursecode", "courseid", "course", "courses", "classcode", "class", "classname", "coursename", "subject", "summary", "title", "coursetitle", "eventname", "event", "name", "code", "module", "activity", "what"],
    number: ["coursenumber", "catalognumber", "catalog", "catalognbr", "coursenum", "number", "no"],
    kind: ["component", "coursecomponent", "classtype", "type", "instructiontype", "kind", "format", "section", "classsection"],
    days: ["days", "day", "weekdays", "weekday", "meetingdays", "dayofweek", "daysofweek", "dayoftheweek", "meetingday"],
    time: ["time", "times", "daystimes", "daysandtimes", "daytime", "dayandtime", "daystime", "meetingtime", "meetingtimes", "hours", "schedule", "when", "meetingpattern"],
    start: ["starttime", "start", "begintime", "begin", "begins", "from", "starts", "timestart", "timefrom"], end: ["endtime", "end", "ends", "to", "finish", "finishtime", "timeend", "timeto", "stop"],
    first: ["startdate", "date", "firstday", "datefrom", "begindate", "firstclass", "termstart", "classesstart", "startenddate", "startenddates", "meetingdates", "dates", "dateofclass"], last: ["enddate", "lastday", "until", "dateto", "lastclass", "termend", "classesend", "repeatuntil"],
    long: ["duration", "minutes", "length", "mins", "durationmin", "durationminutes"], place: ["location", "room", "place", "building", "where", "venue", "classroom", "meetingplace"],
  };
  const plain = text => text.toLowerCase().replace(/&/g, "and").replace(/[^a-z]/g, ""), tidy = text => text.replace(/\s+/g, " ").trim(), two = n => String(n).padStart(2, "0"), hhmm = m => minutesToHhmm(m);

  // ---- The text ----

  // Rows of fields. Quotes, line ends inside quotes, and commas, semicolons or tabs between the fields.
  function table(text) {
    const clean = text.replace(/^\uFEFF/, ""), top = clean.split(/\r?\n/).slice(0, 10).join("\n"), by = [",", ";", "\t"].map(c => [c, top.split(c).length]).sort((a, b) => b[1] - a[1])[0][0];
    const rows = [[]];
    let field = "", quoted = false;
    for (let i = 0; i < clean.length; i++) {
      const c = clean[i];
      if (quoted) { if (c !== '"') field += c; else if (clean[i + 1] === '"') { field += '"'; i++; } else quoted = false; } else if (c === '"' && !field.trim()) { quoted = true; field = ""; } else if (c === by) { rows.at(-1).push(tidy(field)); field = ""; } else if (c === "\n" || c === "\r") { if (c === "\r" && clean[i + 1] === "\n") i++; rows.at(-1).push(tidy(field)); field = ""; rows.push([]); } else field += c;
    }
    rows.at(-1).push(tidy(field));
    return rows;
  }

  // "MWF", "TR", "TuTh", "MoWeFr", "Mon, Wed", "Monday/Wednesday", "Mon-Fri" → [1, 3, 5]; null when it isn't days.
  function readDays(text) {
    const range = /^([a-z]+)\.? ?(?:-|–|to) ?([a-z]+)\.?$/i.exec(text.trim()), one = word => LETTERS.find(([name]) => name === word.toLowerCase())?.[1];
    if (range && range[1].length > 1 && one(range[1]) !== undefined && one(range[2]) !== undefined) { const from = one(range[1]), n = (one(range[2]) - from + 7) % 7; return Array.from({ length: n + 1 }, (_, i) => (from + i) % 7).sort(); }
    let rest = text.toLowerCase().replace(/\band\b|[^a-z]/g, " ").trim();
    const days = new Set();
    while (rest) {
      const found = LETTERS.find(([name]) => rest.startsWith(name));
      if (!found) return null;
      days.add(found[1]);
      rest = rest.slice(found[0].length).trim();
    }
    return days.size ? [...days].sort() : null;
  }

  // "10:00 AM", "10am", "14:30", "1430", "10:00:00" → { m, half, sure }. sure: nobody has to guess whether it is the morning.
  function readTime(text) {
    const t = /^(\d{1,2})(?:[:.h]?(\d\d))?(?::\d\d)? ?(?:([ap])\.? ?m?\.?)?$/i.exec(text.trim());
    if (!t || (text.trim().length < 3 && !t[3])) return null;
    const h = Number(t[1]), m = Number(t[2] ?? 0), half = t[3]?.toLowerCase();
    if (h > 23 || m > 59 || (half && (h < 1 || h > 12))) return null;
    return { m: (half ? (h % 12) + (half === "p" ? 12 : 0) : h) * 60 + m, half, sure: Boolean(half) || h > 12 || /^0/.test(text.trim()) };
  }
  // From and to. "11:30 to 1" ends in the afternoon, "9 to 10:50 pm" begins in the evening, and a class at "2:00" isn't at night.
  function settleTimes(a, b) {
    let from = a.m, to = b?.m;
    if (!a.sure && b?.half === "p" && from < 12 * 60 && from + 12 * 60 < to) from += 12 * 60;
    else if (!a.sure && from < 8 * 60 && b?.half !== "a") from += 12 * 60;
    if (b && !b.sure && to <= from && to + 12 * 60 - from <= 6 * 60) to += 12 * 60;
    return { from, to };
  }
  const RANGE = /(\d{1,2}(?:[:.h]\d\d|\d\d)?(?::\d\d)? ?(?:[ap]\.? ?m?\.?)?) ?(?:-|–|—|to|until) ?(\d{1,2}(?:[:.h]\d\d|\d\d)?(?::\d\d)? ?(?:[ap]\.? ?m?\.?)?)(?![\d/])/i;
  function readRange(text) {
    const r = RANGE.exec(text), a = r && readTime(r[1].length < 3 ? `${r[1].trim()}:00` : r[1]), b = r && readTime(r[2].length < 3 ? `${r[2].trim()}:00` : r[2]);
    return a && b ? { ...settleTimes(a, b), rest: tidy(text.replace(r[0], " ")) } : null;
  }

  // Dates with numbers only can be read two ways. dayFirst: one of them in the file can only be a day.
  const NUMBERS = /\b(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d\d)\b/;
  function readDate(text, today, dayFirst) {
    const real = (y, m, d) => { const date = `${y}-${two(m)}-${two(d)}`; return isRealDate(date) ? date : null; }, year = y => (y.length === 2 ? `20${y}` : y);
    const iso = /\b(\d{4})[/.-](\d{1,2})[/.-](\d{1,2})/.exec(text), numbers = NUMBERS.exec(text);
    if (iso) return real(iso[1], iso[2], iso[3]);
    if (numbers) return dayFirst ? real(year(numbers[3]), numbers[2], numbers[1]) : real(year(numbers[3]), numbers[1], numbers[2]);
    const words = /\b([a-z]{3})[a-z]*\.? (\d{1,2})(?:st|nd|rd|th)?,?(?: (\d{4}))?\b/i.exec(text) ?? (m => m && [m[0], m[2], m[1], m[3]])(/\b(\d{1,2})(?:st|nd|rd|th)?[ -]([a-z]{3})[a-z]*\.?,?(?:[ -](\d{4}|\d\d))?\b/i.exec(text));
    const month = words && MONTHS.indexOf(words[1].toLowerCase()) + 1;
    if (!month) return null;
    if (words[3]) return real(year(words[3]), month, words[2]);
    const soon = real(today.slice(0, 4), month, words[2]); // no year: the one that is nearest
    return soon && daysBetween(soon, today) > 180 ? real(Number(today.slice(0, 4)) + 1, month, words[2]) : soon;
  }
  const datesIn = (text, today, dayFirst) => (/^(.{6,}?) ?(?: - | – |–| to |-(?=\d{4}\/|\w{3} ))(.{6,})$/i.exec(text)?.slice(1, 3) ?? [text]).map(part => readDate(part, today, dayFirst)); // "2027/01/05 - 2027/04/09"

  // ---- The columns ----

  function columnsOf(row) {
    const names = row.map(plain), at = {}, taken = new Set();
    for (const [what, list] of Object.entries(COLUMNS)) { const name = list.find(n => names.includes(n) && !taken.has(names.indexOf(n))); if (name) { at[what] = names.indexOf(name); taken.add(at[what]); } }
    const week = DAY.map((day, i) => [i, names.findIndex((n, k) => !taken.has(k) && n.length > 1 && (n === day || n === day.slice(0, 3) || n === day.slice(0, 2) || (n.length < 6 && day.startsWith(n))))]).filter(([, k]) => k >= 0);
    return { ...at, week, isDate: names[at.first] === "date" }; // one date with a weekday beside it is one lesson
  }
  const isHead = at => at.code !== undefined && (at.days !== undefined || at.time !== undefined || at.start !== undefined || at.first !== undefined || at.week.length > 1);
  const isGrid = at => at.week.length > 2 && at.code === undefined;

  // { classes, skipped: [{ row, name, why }], why? }. why: nothing could be read at all.
  function read(text, today) {
    if (/^PK\x03\x04/.test(text) || text.includes("\u0000")) return { classes: [], skipped: [], why: "That’s a spreadsheet, not a CSV file. Open it and save or download it as CSV first." };
    const rows = table(text), heads = rows.slice(0, 15).map(columnsOf), n = heads.findIndex(isHead), g = heads.findIndex(isGrid);
    if (n < 0 && g < 0) return { classes: [], skipped: [], why: "I couldn’t find the columns. The first row should name them, like Course, Days, Start, End." };
    const useGrid = n < 0, top = useGrid ? g : n, at = heads[top], body = rows.slice(top + 1, top + 1 + MOST).map((row, i) => ({ row, n: top + i + 2 })).filter(({ row }) => row.some(Boolean));
    const dayFirst = body.some(({ row }) => row.some(f => Number(NUMBERS.exec(f)?.[1]) > 12)) && !body.some(({ row }) => row.some(f => Number(NUMBERS.exec(f)?.[2]) > 12));
    const { found, skipped } = useGrid ? fromGrid(body, at) : fromRows(body, at, today, dayFirst);
    const whole = gather(found).map(c => { const { name, place, ...rest } = c; return { name: name.slice(0, MAX_NAME_LENGTH).trim(), ...(place ? { place: place.slice(0, 60) } : {}), ...rest }; });
    const over = whole.filter(c => (c.days ? c.until && c.until < today : c.on && c.on < today));
    const classes = whole.filter(c => !over.includes(c));
    return { classes, skipped, over: over.length, ...(classes.length || skipped.length || over.length ? {} : { why: "There are no classes in that file." }) };
  }

  function fromRows(body, at, today, dayFirst) {
    const found = [], skipped = [], get = (row, what) => (at[what] === undefined ? "" : row[at[what]] ?? "");
    let before = "";
    for (const { row, n } of body) {
      const own = nameOf(row, get), name = own || before, no = why => { skipped.push({ row: n, name, why }); };
      if (own) before = own;
      const dates = [...datesIn(get(row, "first"), today, dayFirst), ...(get(row, "last") ? [readDate(get(row, "last"), today, dayFirst)] : [])].filter(Boolean);
      // "Days & Times" can hold both, and Start can be a date with a time behind it.
      const both = readRange(get(row, "time")) ?? readRange(get(row, "start")), startText = get(row, "start") || get(row, "time"), bare = t => tidy(t.replace(/\b\d{4}[/-]\d{1,2}[/-]\d{1,2}T?|\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}/g, " ").replace(/^[a-z]+ (?=\d)/i, ""));
      const a = readTime(bare(startText)), times = both ?? (a && settleTimes(a, readTime(bare(get(row, "end"))) ?? undefined)), long = Number(/^\d+/.exec(get(row, "long"))?.[0]) || 0;
      if (!dates.length) dates.push(...[get(row, "start"), get(row, "end")].map(t => readDate(t, today, dayFirst)).filter(Boolean));
      const week = at.week.filter(([, k]) => row[k] && !/^(no|n|false|0|-|–)$/i.test(row[k])), dayText = get(row, "days"), days = week.length ? week.map(([d]) => d).sort() : dayText ? readDays(dayText) : both?.rest ? readDays(both.rest) : null;
      if (!name && !days && !times) continue; // a title or a total between the rows
      if (!name) { no("no name"); continue; }
      const cells = week.map(([d, k]) => [d, readRange(row[k])]).filter(([, t]) => t);
      if (!times && !cells.length) { if (own || days) no(/online|async|tba|tbd|arr/i.test(row.join(" ")) ? "no set time" : "no time"); continue; }
      if (!days && !dates.length) { no(dayText ? `I don’t know the day “${dayText}”` : "no day"); continue; }
      const one = (days, { from, to }) => {
        const length = to > from ? to - from : to === undefined ? long || LONG : 0;
        if (length < 5 || length > 720) return no("the end isn’t after the start");
        const single = !days || (dates.length === 1 && at.last === undefined && at.isDate);
        found.push({ name, place: get(row, "place"), at: hhmm(from), long: length, ...(single ? { on: dates[0] } : { days, on: dates[0] ?? null, until: dates[1] && dates[1] > dates[0] ? dates[1] : null }) });
      };
      if (cells.length) for (const time of new Map(cells.map(([, t]) => [`${t.from}-${t.to}`, t])).values()) one(cells.filter(([, t]) => t.from === time.from && t.to === time.to).map(([d]) => d), time);
      else one(days, times);
    }
    return { found, skipped };
  }
  // "MATH" and "125" and "LEC A1" → "MATH 125 lecture".
  function nameOf(row, get) {
    const code = get(row, "code"), number = get(row, "number");
    if (!code) return "";
    const base = /^\d{2,4}[a-z]?$/i.test(number) && !code.includes(number) ? `${code} ${number}` : code, kind = get(row, "kind").toLowerCase().split(/[^a-z]+/).map(w => KINDS[w]).find(Boolean);
    return kind && !new RegExp(`\\b(${Object.keys(KINDS).filter(k => KINDS[k] === kind).join("|")})\\b`, "i").test(base) ? `${base} ${kind}` : base;
  }

  // The weekdays across the top and the hours down the side. The same name in the rows under each other is one long class.
  function fromGrid(body, at) {
    const side = Math.min(...at.week.map(([, k]) => k)) - 1, key = at.time ?? at.start ?? Math.max(0, side), found = [], skipped = [];
    const rows = body.map(({ row, n }) => { const range = readRange(row[key] ?? ""), one = range ? null : readTime(row[key] ?? ""); return { row, n, from: range?.from ?? (one && settleTimes(one).from), to: range?.to }; });
    for (const r of rows) if (r.from === null) for (const [, k] of at.week) if (r.row[k]) { skipped.push({ row: r.n, name: r.row[k], why: "no time" }); break; }
    const timed = rows.filter(r => r.from !== null), steps = timed.slice(1).map((r, i) => r.from - timed[i].from).filter(d => d > 0), step = steps.length ? Math.min(...steps, 60) : 60;
    timed.forEach((r, i) => { r.to ??= timed[i + 1]?.from > r.from ? Math.min(timed[i + 1].from, r.from + Math.max(step, 60)) : r.from + step; });
    for (const [d, k] of at.week) {
      let open = null;
      for (const r of timed) {
        const name = r.row[k] ?? "";
        if (open && name === open.name && r.from <= open.to + 10) { open.to = r.to; continue; }
        open = name && !/^[-–x]$/i.test(name) ? { name, days: [d], from: r.from, to: r.to } : null;
        if (open) found.push(open);
      }
    }
    return { found: found.map(({ name, days, from, to }) => ({ name, days, at: hhmm(from), long: to - from, on: null, until: null })), skipped };
  }

  // The same thing at the same time on more days is one class; so is a lesson that is in the file once for every week.
  function gather(found) {
    const groups = new Map(), out = [];
    for (const c of found) { const key = [c.name.toLowerCase(), c.at, c.long, c.place, c.days ? `${c.on}${c.until}` : "one by one"].join("|"); groups.set(key, [...(groups.get(key) ?? []), c]); }
    for (const list of groups.values()) {
      if (list[0].days) { out.push({ ...list[0], days: [...new Set(list.flatMap(c => c.days))].sort(), open: !list[0].until }); continue; }
      const dates = [...new Set(list.map(c => c.on))].sort(), days = [...new Set(dates.map(dayOfWeek))].sort(), all = [];
      for (let d = dates[0]; d <= dates.at(-1); d = shiftDate(d, 1)) if (days.includes(dayOfWeek(d))) all.push(d);
      const skip = all.filter(d => !dates.includes(d));
      if (dates.length > 2 && skip.length <= dates.length / 2) out.push({ ...list[0], days, on: dates[0], until: dates.at(-1), ...(skip.length ? { skip } : {}) });
      else out.push(...dates.map(on => ({ ...list[0], on })));
    }
    return out;
  }

  // ---- Beside what is there ----

  const same = (a, b) => (a ?? "") === (b ?? ""), sameDays = (a, b) => (a ?? []).join() === (b ?? []).join(), core = name => name.toLowerCase().replace(/ lecture$/, ""), called = (e, c) => core(e.name) === core(c.name); // one file says "MATH 125 lecture", the next just "MATH 125"
  const isSame = (e, c) => called(e, c) && e.at === c.at && e.long === c.long && sameDays(e.days, c.days) && (c.open || (same(e.until, c.until) && (same(e.on, c.on) || Boolean(c.days && e.on > c.on)))) && (c.days || e.on === c.on) && (!e.file || same(e.place, c.place));
  // { list: [{ c, state: "new" | "same" | "change", was }], gone }. gone: from an earlier file, still going on, and not in this one.
  function match(events, classes, today) {
    const pool = events.filter(e => Plan.isOwn(e) && e.at), list = classes.map(c => ({ c, state: "new", was: null })), use = (item, e, state) => { Object.assign(item, { was: e, state }); pool.splice(pool.indexOf(e), 1); };
    for (const item of list) { const e = pool.find(e => isSame(e, item.c)); if (e) use(item, e, "same"); }
    for (const fits of [(e, c) => sameDays(e.days, c.days), (e, c) => e.at === c.at, () => true]) for (const item of list) { if (item.was) continue; const e = pool.find(e => e.file && called(e, item.c) && Boolean(e.days) === Boolean(item.c.days) && fits(e, item.c)); if (e) use(item, e, "change"); }
    return { list, gone: pool.filter(e => e.file && (e.days ? !e.until || e.until >= today : e.on >= today)) };
  }
  // Saves them. from and until are for the classes the file gave no dates for; without holds the numbers of the ones you unticked.
  function put(events, classes, today, { from, until, without = [], tidyUp = false } = {}) {
    const { list, gone } = match(events, classes, today), at = Date.now().toString(36);
    let next = events;
    list.forEach(({ c, state, was }, i) => {
      if (state === "same" || without.includes(i)) return;
      const { open: _open, ...known } = c, thing = { ...known, on: c.on ?? was?.on ?? from ?? today, stays: true, file: true };
      if (c.days) { const last = c.until ?? (until || was?.until); if (last) thing.until = last; else delete thing.until; }
      next = was ? next.map(e => (e.id === was.id ? { id: e.id, date: e.date, activity: e.activity, ...(e.skip ? { skip: e.skip } : {}), ...thing } : e)) : [...next, { id: `class-${at}-${i}`, date: today, activity: "plan", ...thing }];
    });
    return tidyUp ? gone.reduce((left, e) => Plan.removeOwn(left, e.id), next) : next;
  }

  // What the new classes do to the days they are on: { moves: [{ name, date, at }], clashes: [{ name, date, other }] }. Looked at where something else can be: the days of what you typed, and the first week of each class.
  function around(events, next, today) {
    const old = new Set(events), fresh = next.filter(e => Plan.isOwn(e) && e.file && !old.has(e)), ids = new Set(fresh.map(e => e.id)), dates = new Set(next.filter(e => Plan.isOwn(e) && e.at && !e.days && e.on >= today).map(e => e.on)), moves = [], clashes = new Map();
    for (const e of fresh) { const from = e.on > today ? e.on : today; dates.add(from); for (let i = 0; e.days && i < 7; i++) dates.add(shiftDate(from, i)); }
    for (const date of [...dates].sort().slice(0, 80)) {
      const was = new Map(Plan.day(events, date, 0).shown.map(r => [r.id, r])), rows = Plan.day(next, date, 0).shown;
      for (const r of rows) {
        const before = was.get(r.id), over = r.own && ids.has(r.own) ? null : rows.find(o => o.own && ids.has(o.own) && o.at < r.to && o.to > r.at);
        if (before && before.at !== r.at) moves.push({ name: r.brief, date, at: r.at });
        else if (over && r.still) clashes.set(`${r.own ?? r.name}|${over.own}`, clashes.get(`${r.own ?? r.name}|${over.own}`) ?? { name: r.brief, date, other: over.brief });
      }
      const mine = rows.filter(r => r.own && ids.has(r.own));
      mine.forEach((r, i) => { for (const o of mine.slice(i + 1)) if (o.at < r.to && !clashes.has(`${r.own}|${o.own}`)) clashes.set(`${r.own}|${o.own}`, { name: r.brief, date, other: o.brief }); });
    }
    return { moves, clashes: [...clashes.values()] };
  }

  return { read, match, put, around };
})();
