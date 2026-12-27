// Sideways on the Planner's day. On the arrow or the empty hours it pulls the bar on: "I haven't started yet, I will at...". On a pill it slides that
// one to another time; held down for a moment, or carried off downwards, it can be dropped in the trash that opens at the foot of the screen. While something is held nothing is drawn again from scratch: the pills that are there slide to their new places, so the
// finger never loses its hold. It only touches the page; js/isles/app.js decides and saves.
const IslesPull = (() => {
  const EDGE = 4, SLOP = 8, HOLD = 380, FREE = 56,  EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";
  const KEYS = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 30, PageDown: -30 };

  // Bring the day on the page to what `next` (DayView.band) says, piece by piece.
  function patch(root, next, { bar, words, on, story, upNext, holding }) { // holding: the id of the pill that slides
    const field = root.querySelector(".stairs"), band = root.querySelector(".band"), fresh = document.createElement("div");
    fresh.innerHTML = next.pills;
    const to = new Map([...fresh.children].map(p => [p.dataset.id, p]));
    for (const pill of field.querySelectorAll(".pill")) {
      const now = to.get(pill.dataset.id);
      pill.classList.toggle("off", !now);
      if (!now) continue;
      pill.className = `${now.className} ${pill.dataset.id === holding ? "held" : ""}`;
      pill.style.cssText = now.style.cssText;
      pill.setAttribute("aria-label", now.getAttribute("aria-label"));
      pill.querySelector("small").textContent = now.querySelector("small").textContent;
      to.delete(pill.dataset.id);
    }
    field.append(...to.values());
    band.style.setProperty("--tall", `${Math.max(next.tall, parseFloat(band.style.getPropertyValue("--tall")))}px`); // it only grows while held, so the page below stays still
    if (story !== undefined && root.querySelector(".story")) root.querySelector(".story").textContent = story;
    if (root.querySelector(".up-next")) root.querySelector(".up-next p").innerHTML = upNext;
    const grip = root.querySelector(".grip");
    if (!grip) return;
    const label = grip.querySelector("b"), left = `${next.x(bar).toFixed(1)}px`;
    grip.style.left = root.querySelector(".barline").style.left = left;
    grip.style.setProperty("--aside", `${next.aside.toFixed(1)}px`);
    label.textContent = words;
    label.classList.toggle("on", on);
    root.querySelector(".then").classList.toggle("on", on);
    grip.setAttribute("aria-valuenow", bar);
    grip.setAttribute("aria-valuetext", words);
  }

  // on: { geometry() → { from, per }, bar() → minutes, move(minutes), done(), and for one pill: pick(id) → { at, slides, bin }, or null when it stays (at: in minutes, bin: what the trash says); slide(id, minutes), drop(id, stuck), toss(id) }. stuck: it was slid, but has a set time.
  function listen(ui, on) {
    let held = null, waiting = null, resting = 0, holding = 0, pulled = 0, nudged = null; // nudged: the pill that is being moved with the keys
    const stopWaiting = () => { waiting = null; clearTimeout(holding); };
    const end = tossed => {
      if (!held) return;
      const { pill, what, stuck } = held, day = what.closest(".day");
      day?.classList.remove("pulling", "sliding");
      day?.querySelector(".bin")?.classList.remove("open", "over");
      held = null;
      pulled = performance.now();
      if (!pill) on.done();
      else if (tossed) on.toss(pill);
      else on.drop(pill, stuck);
    };
    ui.addEventListener("click", event => { if (performance.now() - pulled < 300) { event.stopPropagation(); event.preventDefault(); } }, true); // a pull that ends on a pill doesn't tick it
    ui.addEventListener("pointerdown", event => {
      const band = event.target.closest(".band"), grip = band?.querySelector(".grip"), pill = event.target.closest(".pill");
      if (!(grip || pill) || event.button || held) return;
      if (!event.target.closest(".grip")) { // a tap, a scroll, a slide or a pull: the first few pixels tell, and so does holding still
        waiting = { id: event.pointerId, x: event.clientX, y: event.clientY, grip, pill };
        clearTimeout(holding);
        if (pill) holding = setTimeout(() => { if (!waiting?.pill?.isConnected) return; const { x } = waiting; waiting = null; take(pill, event, x, pill.dataset.id); }, HOLD);
        return;
      }
      event.preventDefault();
      take(grip, event, event.clientX);
    });
    function take(what, event, x, pill) { // pill: the id of the one that slides
      const picked = pill ? on.pick(pill) : { at: on.bar(), slides: true };
      if (!picked) return void (pulled = performance.now());
      const { from, per } = on.geometry(), band = what.closest(".band"), left = band.querySelector(".rail").getBoundingClientRect().left + parseFloat(getComputedStyle(band).paddingLeft);
      what.setPointerCapture(event.pointerId);
      what.closest(".day").classList.add(pill ? "sliding" : "pulling");
      held = { id: event.pointerId, what, pill, slides: picked.slides, x, y: event.clientY, minutes: x => (x - left) / per + from, off: 0 };
      held.off = held.minutes(x) - picked.at;
      const bin = pill && picked.bin && what.closest(".day").querySelector(".bin");
      if (!pill) return;
      what.classList.add("held");
      if (bin) { held.bin = bin; bin.querySelector("span").textContent = picked.bin; bin.classList.add("open"); }
    }
    // iOS starts a scroll or its own text selection from the touch, whatever the pointer events say.
    ui.addEventListener("touchstart", event => { if (event.target.closest(".grip")) event.preventDefault(); }, { passive: false });
    ui.addEventListener("touchmove", event => { if (held && event.cancelable) event.preventDefault(); }, { passive: false });
    ui.addEventListener("pointermove", event => {
      if (waiting?.id !== event.pointerId) return;
      const { x, y, grip, pill } = waiting, across = Math.abs(event.clientX - x), down = Math.abs(event.clientY - y);
      if (across < SLOP && down < SLOP) return;
      stopWaiting();
      if (across > down) take(pill ?? grip, event, x, pill?.dataset.id);
    });
    ui.addEventListener("pointermove", event => {
      if (held?.id !== event.pointerId) return;
      const { clientX: x, clientY: y } = event, at = held.minutes(x) - held.off;
      if (!held.pill) return on.move(at);
      // Carried well below its row it is off the hours: its time stays what it was, and it follows the finger.
      const down = held.bin ? Math.max(0, y - held.y) : 0, free = down > FREE;
      if (free && held.left === undefined) held.left = x;
      if (!free) held.left = undefined;
      if (held.slides && !free) on.slide(held.pill, at);
      const aside = free || !held.slides ? x - (held.slides ? held.left : held.x) : 0;
      held.what.style.translate = `${held.bin ? aside : 0}px ${down > SLOP ? down : 0}px`;
      held.stuck = !held.slides && !free && Math.abs(aside) > 24;
      held.over = Boolean(held.bin) && isOver(held.bin, y);
      held.bin?.classList.toggle("over", held.over);
      held.what.classList.toggle("over", held.over);
    });
    const isOver = (bin, y) => y > bin.getBoundingClientRect().top - 12;
    ui.addEventListener("pointerup", event => { if (waiting?.id === event.pointerId) stopWaiting(); if (held?.id === event.pointerId) end(held.over); });
    ui.addEventListener("pointercancel", event => { if (waiting?.id === event.pointerId) stopWaiting(); if (held?.id === event.pointerId) end(false); });
    ui.addEventListener("contextmenu", event => { if (event.target.closest(".pill") && (held || waiting)) event.preventDefault(); }); // a long press on Android
    const rest = () => { clearTimeout(resting); if (nudged === null) return; const { id } = nudged; nudged = null; if (id) on.drop(); else on.done(); };
    ui.addEventListener("keydown", event => {
      const id = event.target.closest(".pill")?.dataset.id, by = (id || event.target.closest(".grip")) && KEYS[event.key];
      if (id && /^(Delete|Backspace)$/.test(event.key) && !held && on.pick(id)?.bin) { event.preventDefault(); rest(); return on.toss(id); }
      if (!by || held) return;
      event.preventDefault();
      if (nudged && nudged.id !== id) rest();
      if (id) {
        const picked = nudged ?? on.pick(id), at = picked?.at;
        if (!picked || (!nudged && !picked.slides)) return void (picked && on.drop());
        nudged = { id, at: on.slide(id, at + by * 3) }; // a quarter of an hour
      } else {
        nudged = {};
        on.move(by > 0 ? Math.floor(on.bar() / 5) * 5 + by : on.bar() + by);
      }
      clearTimeout(resting);
      resting = setTimeout(rest, 900); // saved once the keys rest
    });
    return { get held() { return Boolean(held || nudged); } };
  }

  // After a drawing, everything that has a new place slides there from its old one. places() before, slide(before) after.
  const places = () => new Map([...document.querySelectorAll(".stairs .pill:not(.off)")].map(p => [p.dataset.id, p.getBoundingClientRect()]));
  function slide(before) {
    for (const pill of document.querySelectorAll(".stairs .pill")) {
      const was = before.get(pill.dataset.id), now = pill.getBoundingClientRect();
      if (!was) pill.animate([{ opacity: 0, transform: "translateY(26px)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: EASE });
      else if (Math.abs(was.left - now.left) + Math.abs(was.top - now.top) > EDGE) pill.animate([{ transform: `translate(${was.left - now.left}px, ${was.top - now.top}px)` }, { transform: "none" }], { duration: 560, easing: EASE });
    }
  }
  return { listen, patch, places, slide };
})();
