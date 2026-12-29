// Moving around the islands by hand, the way a maps app does it. One finger drags the scene, two pinch to zoom where they are,
// twist to turn and slide up or down together to tilt. With a mouse: drag, wheel to zoom at the pointer, right-drag to turn.
// IslesCamera.create(options) returns { target, step, stop }. js/isles/engine.js owns the camera and draws; step() runs before each frame.

const IslesCamera = (() => {
  const NEAR = 12;             // as close as a zoom goes to the spot under the fingers
  const CLEAR = 9;             // the camera never comes closer to the middle of an island, so it can't end up inside one
  const FAR = 340;             // and as far out, unless all the islands need about that already
  const TILT = [0.35, 1.55];   // from nearly overhead to nearly level, in radians from straight up
  const EDGE = 4;              // how far past the outermost islands the middle of the view may go
  const GIVE = 0.35;           // past that it still follows the finger this much, and springs back when let go
  const SLOP = 6;              // pixels a finger may wander and still be a tap
  const TWIST = 0.16;          // radians two fingers turn before the view does, so a pinch doesn't tip it
  const TURN = 0.006;          // radians per pixel

  // camera, stage: what is moved and what is touched. over: the selector of what lies over the stage and counts as it. size() → { w, h }. places() → the middle of each island, as Vector3s.
  // under(x, y) → the point on an island there, if any. homeAway() → how far off the camera is when all of them are in view.
  // onMove: the first time a touch moves something. onTap(x, y). wake: draw again.
  function create({ camera, stage, over, size, places, under, homeAway, calm, onMove, onTap, wake }) {
    const target = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3(), back = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
    const fingers = new Map(); // id → { x, y, x0, y0 }
    let grip = null, moved = false, loose = false, glide = null, wheel = null, trail = [], pinchedAt = -Infinity, usual = FAR / 2, far = FAR;

    // ---- The four ways the view moves. Each leaves the point p where it is on the screen, except slide, which brings it to x, y ----

    function axes() {
      camera.lookAt(target);
      camera.updateMatrixWorld();
      camera.matrixWorld.extractBasis(right, up, back);
    }
    const both = change => { change(camera.position); change(target); };
    const shift = by => both(v => v.add(by));
    function onScreen(p) {
      const { w, h } = size(), at = p.clone().project(camera);
      return [(at.x + 1) / 2 * w, (1 - at.y) / 2 * h];
    }
    const depth = p => -p.clone().sub(camera.position).dot(back);
    const perPixel = away => 2 * away * Math.tan(camera.fov * Math.PI / 360) / size().h;

    function slide(p, x, y) {
      axes();
      const [px, py] = onScreen(p), step = perPixel(Math.max(1, depth(p)));
      shift(right.clone().multiplyScalar((px - x) * step).addScaledVector(up, (y - py) * step));
    }
    function zoom(p, by) {
      const away = camera.position.distanceTo(p), out = camera.position.distanceTo(target);
      const least = Math.min(1, NEAR / away), most = Math.max(1, far / out), scale = Math.min(most, Math.max(least, by));
      both(v => v.sub(p).multiplyScalar(scale).add(p));
    }
    function turn(p, yaw, tilt) {
      axes();
      const now = Math.acos(Math.min(1, Math.max(-1, back.y))), wanted = Math.min(Math.max(TILT[1], now), Math.max(Math.min(TILT[0], now), now + tilt));
      both(v => v.sub(p).applyAxisAngle(right, wanted - now).applyAxisAngle(Y, yaw).add(p));
    }

    // How far the middle of the view is past the outermost islands, as the way back. Zoomed far out there is less room to go, so
    // the islands come back to the middle on their own.
    function past() {
      axes();
      const list = places().map(p => p.clone().sub(target)), way = new THREE.Vector3(), room = Math.min(1, Math.max(0, (far - camera.position.distanceTo(target)) / (far - usual)));
      for (const axis of [right, up]) {
        const at = list.map(p => p.dot(axis)), middle = (Math.min(...at) + Math.max(...at)) / 2, reach = ((Math.max(...at) - Math.min(...at)) / 2 + EDGE) * room, least = middle - reach, most = middle + reach;
        way.addScaledVector(axis, Math.max(0, least) + Math.min(0, most));
      }
      return way;
    }
    function keepClear() {
      for (const p of places()) {
        const away = camera.position.clone().sub(p), gap = away.length();
        if (gap < CLEAR) shift(away.multiplyScalar(CLEAR / Math.max(gap, 0.01) - 1));
      }
    }

    // ---- What a finger or the pointer has hold of: the island there, or the air as far away as the nearest island ----

    function pointAt(x, y) {
      axes();
      const hit = under(x, y);
      if (hit) return hit.clone();
      const near = places().map(p => { const [px, py] = onScreen(p); return { p, gap: Math.hypot(px - x, py - y) + (depth(p) < 1 ? 1e6 : 0) }; }).reduce((a, b) => (b.gap < a.gap ? b : a)).p;
      const { w, h } = size(), ray = new THREE.Vector3(x / w * 2 - 1, 1 - y / h * 2, 0.5).unproject(camera).sub(camera.position).normalize();
      return camera.position.clone().addScaledVector(ray, Math.max(NEAR, depth(near)) / Math.max(0.2, -ray.dot(back)));
    }

    // ---- Touches ----

    const measure = () => { usual = homeAway(); far = Math.min(usual * 1.4, Math.max(usual * 1.1, FAR)); };

    const pair = ([a, b]) => {
      return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, apart: Math.max(24, Math.hypot(b.x - a.x, b.y - a.y)), angle: Math.atan2(b.y - a.y, b.x - a.x) };
    };
    // A new hold, a few pixels on from where the fingers came down, so nothing jumps, and nothing is lost when drawing is slow.
    function take(way) {
      const from = [...fingers.values()].map(f => { const x = f.x - f.x0, y = f.y - f.y0, part = Math.min(1, SLOP / Math.max(1, Math.hypot(x, y))); return { x: f.x0 + x * part, y: f.y0 + y * part }; });
      const at = from.length > 1 ? pair(from) : from[0];
      grip = { way, p: pointAt(at.x, at.y), ...at, two: from.length > 1, twisted: 0 };
    }
    // Two fingers going up or down side by side tilt; anything else they do is a pinch, a twist or a drag.
    function wayOfTwo() {
      const [a, b] = [...fingers.values()], went = [a, b].map(f => [f.x - f.x0, f.y - f.y0]), far = went.map(([x, y]) => Math.hypot(x, y));
      if (Math.max(...far) < SLOP || (Math.min(...far) < SLOP / 2 && Math.max(...far) < SLOP * 3)) return null;
      const upright = went.every(([x, y]) => Math.abs(y) > Math.abs(x) * 1.5), together = went[0][1] * went[1][1] > 0 && Math.min(...far) > Math.max(...far) * 0.4;
      return upright && together && Math.abs(a.x0 - b.x0) > Math.abs(a.y0 - b.y0) ? "tilt" : "pinch";
    }
    // moved: this touch is no longer a tap. loose: the view is where a hand left it, not where the app put it.
    function begin() {
      moved = true;
      if (loose) return;
      loose = true;
      onMove();
    }

    // Once a frame: what the fingers did since the last one.
    function follow() {
      if (fingers.size > 1) {
        if (!grip?.two) {
          const way = wayOfTwo();
          if (!way) return;
          begin();
          take(way);
        }
        const now = pair([...fingers.values()]);
        if (grip.way === "tilt") turn(grip.p, 0, (grip.y - now.y) * TURN);
        else {
          const by = Math.atan2(Math.sin(now.angle - grip.angle), Math.cos(now.angle - grip.angle));
          grip.twisted += by;
          zoom(grip.p, grip.apart / now.apart);
          if (grip.turning) turn(grip.p, by, 0);
          grip.turning ||= Math.abs(grip.twisted) > TWIST;
          slide(grip.p, now.x, now.y);
        }
        Object.assign(grip, now);
        return;
      }
      const [one] = fingers.values();
      if (!moved && Math.hypot(one.x - one.x0, one.y - one.y0) <= SLOP) return;
      begin();
      if (!grip) take(one.turns ? "turn" : "drag");
      if (grip.way === "turn") { turn(grip.p, (grip.x - one.x) * TURN, (grip.y - one.y) * TURN); Object.assign(grip, { x: one.x, y: one.y }); }
      else slide(grip.p, one.x, one.y);
    }

    const local = event => { const box = stage.getBoundingClientRect(); return { x: event.clientX - box.left, y: event.clientY - box.top }; };
    const regrip = () => { grip = null; trail = []; for (const f of fingers.values()) { f.x0 = f.x; f.y0 = f.y; } };
    const mine = event => stage.contains(event.target) || Boolean(event.target.matches?.(over)); // at Home the page lies over the stage
    window.addEventListener("pointerdown", event => {
      if (!mine(event) || (event.pointerType === "mouse" && event.button > 2)) return;
      if (event.isPrimary) fingers.clear(); // the first finger down, so any other was lost
      if (fingers.size === 0) { moved = false; measure(); }
      if (fingers.size === 2) return; // a third finger, or a palm
      const at = local(event);
      glide = wheel = null;
      if (fingers.size > 0) follow();
      fingers.set(event.pointerId, { ...at, x0: at.x, y0: at.y, turns: event.button > 0 || event.shiftKey || event.ctrlKey });
      regrip();
      wake();
    });
    // On the window, so a finger that slides onto the lanterns keeps its hold.
    window.addEventListener("pointermove", event => {
      const finger = fingers.get(event.pointerId);
      if (!finger) return;
      Object.assign(finger, local(event));
      if (fingers.size === 1) { trail.push({ x: finger.x, y: finger.y, at: event.timeStamp }); trail = trail.filter((t, i) => event.timeStamp - t.at < 90 || i >= trail.length - 2); }
      wake();
    });
    function lift(event) {
      const finger = fingers.get(event.pointerId);
      if (!finger) return;
      if (event.type === "pointerup") Object.assign(finger, local(event));
      follow();
      fingers.delete(event.pointerId);
      if (fingers.size > 0) { pinchedAt = event.timeStamp; moved = true; return regrip(); }
      const first = trail[0], last = trail.at(-1), took = first && last.at - first.at;
      if (moved && grip?.way === "drag" && !calm && took > 15 && event.timeStamp - last.at < 100 && event.timeStamp - pinchedAt > 250) {
        const speed = [(last.x - first.x) / took * 1000, (last.y - first.y) / took * 1000];
        if (Math.hypot(...speed) > 60) glide = { p: grip.p, x: finger.x, y: finger.y, speed };
      }
      if (!moved && event.type === "pointerup" && !finger.turns) onTap(finger.x, finger.y, event);
      grip = null;
      wake();
    }
    window.addEventListener("pointerup", lift);
    window.addEventListener("pointercancel", lift);
    stage.addEventListener("click", event => { if (moved && event.detail > 0) { event.stopPropagation(); event.preventDefault(); } }, true); // a drag that began on a name isn't a tap on it
    window.addEventListener("contextmenu", event => { if (mine(event)) event.preventDefault(); });
    window.addEventListener("wheel", event => {
      if (!mine(event)) return;
      event.preventDefault();
      const { x, y } = local(event), lines = [1, 18, 200][event.deltaMode] ?? 1;
      if (!wheel || Math.hypot(wheel.x - x, wheel.y - y) > 4) { if (!wheel) measure(); wheel = { x, y, p: pointAt(x, y), left: 0 }; }
      wheel.left = Math.max(-1.6, Math.min(1.6, wheel.left + event.deltaY * lines * (event.ctrlKey ? 0.011 : 0.0016))); // ctrl is how a trackpad pinch arrives
      glide = null;
      loose = true;
      onMove();
      wake();
    }, { passive: false });

    // Before each frame. seconds is the time since the last one. True while there is still something to finish.
    function step(seconds) {
      const share = rate => (calm ? 1 : 1 - Math.exp(-seconds * rate));
      if (fingers.size > 0) follow();
      if (wheel) {
        const now = Math.abs(wheel.left) < 0.002 ? wheel.left : wheel.left * share(13);
        zoom(wheel.p, Math.exp(now));
        wheel.left -= now;
        if (Math.abs(wheel.left) < 0.0005) wheel = null;
      }
      if (glide) {
        glide.x += glide.speed[0] * seconds;
        glide.y += glide.speed[1] * seconds;
        slide(glide.p, glide.x, glide.y);
        glide.speed = glide.speed.map(v => v * Math.exp(-seconds * 4.2));
        if (Math.hypot(...glide.speed) < 8) glide = null;
      }
      let springing = false;
      if (loose) {
        const way = past(), gap = way.length();
        if (gap > 0.01) {
          const dragging = fingers.size > 0 && grip && (grip.way === "drag" || grip.way === "pinch");
          if (glide) glide = null;
          shift(way.multiplyScalar(dragging ? 1 - GIVE : share(9)));
          springing = !dragging;
        }
        keepClear();
      }
      camera.lookAt(target);
      return Boolean(wheel || glide || springing);
    }

    return { target, step, stop() { glide = wheel = null; loose = false; } };
  }

  return { create };
})();
