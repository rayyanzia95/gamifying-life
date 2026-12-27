// A finger on the islands at Home. Up and down scrolls the page, which the browser does by itself (touch-action: pan-y); sideways turns the
// islands, two fingers zoom, and a tap goes to an island. The page lies over the canvas, so those three are handed on to it, as a mouse would do them.
// A real mouse goes straight to the canvas (css/isles.css: .window).
const IslesSwipe = (() => {
  const SLOP = 7, PINCH = 1.05;
  function listen(ui, over, canvas) { // over: the selector of what lies over the islands; canvas(): the islands' canvas, or null
    const fingers = new Map();
    let start = null, turning = false, spread = 0;
    const pass = (type, e, more = {}) => canvas()?.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerType: "mouse", pointerId: 1, button: 0, buttons: type === "pointerup" ? 0 : 1, clientX: e.clientX, clientY: e.clientY, ...more }));
    const apart = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); };
    const letGo = e => { if (turning) pass("pointerup", e); turning = false; };

    ui.addEventListener("pointerdown", e => {
      if (e.pointerType === "mouse" || !e.target.matches(over)) return;
      fingers.set(e.pointerId, e);
      start = fingers.size === 1 ? e : null;
      if (fingers.size === 2) { letGo(e); spread = apart(); }
    });
    ui.addEventListener("pointermove", e => {
      if (!fingers.has(e.pointerId)) return;
      fingers.set(e.pointerId, e);
      if (fingers.size === 2) {
        const now = apart(), by = now / spread;
        if (by < PINCH && by > 1 / PINCH) return;
        spread = now;
        canvas()?.dispatchEvent(new WheelEvent("wheel", { bubbles: true, cancelable: true, deltaY: by > 1 ? -100 : 100 }));
      } else if (turning) pass("pointermove", e);
      else if (start && Math.abs(e.clientX - start.clientX) > SLOP) { turning = true; pass("pointerdown", start); pass("pointermove", e); }
    });
    const end = e => {
      if (!fingers.delete(e.pointerId)) return;
      if (start && !turning && e.type === "pointerup" && Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) <= SLOP) {
        const name = document.elementsFromPoint(e.clientX, e.clientY).find(el => el.closest(".sw-label"))?.closest(".sw-label");
        if (name) name.click(); else { pass("pointerdown", e); pass("pointerup", e); }
      }
      letGo(e);
      start = null;
    };
    ui.addEventListener("pointerup", end);
    ui.addEventListener("pointercancel", end);
  }
  return { listen };
})();
