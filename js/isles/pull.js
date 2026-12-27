// Sideways on the Planner's day. On the arrow or the empty hours it pulls the bar on: "I haven't started yet, I will at...". On a pill it slides that
// one to another time. While something is held nothing is drawn again from scratch: the pills that are there slide to their new places, so the
// finger never loses its hold. It only touches the page; js/isles/app.js decides and saves.
const IslesPull = (() => {
  const EDGE = 4, SLOP = 8, EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";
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

  // on: { geometry() → { from, per }, bar() → minutes, move(minutes), done(), and for one pill: pick(id) → where it is in minutes, or null when it stays; slide(id, minutes), drop() }.
  function listen(ui, on) {
    let held = null, waiting = null, resting = 0, pulled = 0, nudged = null; // nudged: the pill that is being moved with the keys
    const end = () => { if (!held) return; const { pill, what } = held; what.closest(".day")?.classList.remove("pulling", "sliding"); held = null; pulled = performance.now(); if (pill) on.drop(); else on.done(); };
    ui.addEventListener("click", event => { if (performance.now() - pulled < 300) { event.stopPropagation(); event.preventDefault(); } }, true); // a pull that ends on a pill doesn't tick it
    ui.addEventListener("pointerdown", event => {
      const band = event.target.closest(".band"), grip = band?.querySelector(".grip"), pill = event.target.closest(".pill");
      if (!(grip || pill) || event.button || held) return;
      if (!event.target.closest(".grip")) return void (waiting = { id: event.pointerId, x: event.clientX, y: event.clientY, grip, pill }); // a tap, a scroll, a slide or a pull: the first few pixels tell
      event.preventDefault();
      take(grip, event, event.clientX);
    });
    function take(what, event, x, pill) { // pill: the id of the one that slides
      const at = pill ? on.pick(pill) : on.bar();
      if (at === null) return void (pulled = performance.now());
      const { from, per } = on.geometry(), band = what.closest(".band"), left = band.querySelector(".rail").getBoundingClientRect().left + parseFloat(getComputedStyle(band).paddingLeft);
      what.setPointerCapture(event.pointerId);
      what.closest(".day").classList.add(pill ? "sliding" : "pulling");
      held = { id: event.pointerId, what, pill, minutes: x => (x - left) / per + from, off: 0 };
      held.off = held.minutes(x) - at;
    }
    // iOS starts a scroll or its own text selection from the touch, whatever the pointer events say.
    ui.addEventListener("touchstart", event => { if (event.target.closest(".grip")) event.preventDefault(); }, { passive: false });
    ui.addEventListener("touchmove", event => { if (held && event.cancelable) event.preventDefault(); }, { passive: false });
    ui.addEventListener("pointermove", event => {
      if (waiting?.id !== event.pointerId) return;
      const { x, y, grip, pill } = waiting, across = Math.abs(event.clientX - x), down = Math.abs(event.clientY - y);
      if (across < SLOP && down < SLOP) return;
      waiting = null;
      if (across > down) take(pill ?? grip, event, x, pill?.dataset.id);
    });
    ui.addEventListener("pointermove", event => { if (held?.id === event.pointerId) { const at = held.minutes(event.clientX) - held.off; if (held.pill) on.slide(held.pill, at); else on.move(at); } });
    for (const kind of ["pointerup", "pointercancel"]) ui.addEventListener(kind, event => { if (waiting?.id === event.pointerId) waiting = null; if (held?.id === event.pointerId) end(); });
    const rest = () => { clearTimeout(resting); if (nudged === null) return; const { id } = nudged; nudged = null; if (id) on.drop(); else on.done(); };
    ui.addEventListener("keydown", event => {
      const id = event.target.closest(".pill")?.dataset.id, by = (id || event.target.closest(".grip")) && KEYS[event.key];
      if (!by || held) return;
      event.preventDefault();
      if (nudged && nudged.id !== id) rest();
      if (id) {
        const at = nudged?.at ?? on.pick(id);
        if (at === null) return;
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
