/* Reading Quest touch joystick: on phones and tablets, swaps a game's arrow buttons for a
   thumb joystick in the same spot. It drives the game through the same arrow keys a keyboard
   uses, so game logic and scoring are untouched. Games: Glow Maze, City Dash (4 ways),
   Sky Run and the cave (left and right; the Jump button stays). */
window.LL_STICK = (() => {
  const GROUPS = [
    { g: ".wm-touch", pads: ["left", "right", "up", "down"], sel: ".wm-pad", off: (el) => el.classList.contains("wm-off"), ways: 4 },
    { g: ".sr-touch", pads: ["left", "right"], sel: ".sr-tb", ways: 2 },
    { g: ".cv-touch", pads: ["left", "right"], sel: ".cv-tb", ways: 2 },
  ];
  const KEY = { left: ["ArrowLeft", 37], right: ["ArrowRight", 39], up: ["ArrowUp", 38], down: ["ArrowDown", 40] };
  const live = new Map(); // group element -> stick state
  let css = false;
  function style() {
    if (css) return;
    css = true;
    const s = document.createElement("style");
    s.textContent = `
.ll-stick{position:fixed;z-index:2147482000;border-radius:50%;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;
background:radial-gradient(circle at 50% 40%,rgba(160,220,255,.16),rgba(9,16,30,.62) 70%);border:2px solid rgba(244,239,230,.32);box-shadow:0 8px 24px rgba(0,0,0,.35),inset 0 0 0 6px rgba(244,239,230,.05);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
.ll-stick.on{border-color:rgba(45,212,191,.85)}
.ll-stick .k{position:absolute;left:50%;top:50%;width:44%;height:44%;margin:-22% 0 0 -22%;border-radius:50%;background:radial-gradient(circle at 40% 35%,#fff,#d9e2dc 60%,#aebbb3);box-shadow:0 4px 12px rgba(0,0,0,.4);will-change:transform}
.ll-stick.on .k{background:radial-gradient(circle at 40% 35%,#ccfbf1,#5eead4 60%,#0f766e)}
.ll-stick svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:.55}
.ll-stick.two{border-radius:999px}`;
    document.head.appendChild(s);
  }
  function send(type, dir) {
    const [k, c] = KEY[dir];
    try { document.dispatchEvent(new KeyboardEvent(type, { key: k, code: k, keyCode: c, which: c, bubbles: true, cancelable: true })); } catch (e) {}
  }
  function arrows(ways) {
    const a = (r) => `<path d="M50 9l6 7H44z" fill="#F4EFE6" transform="rotate(${r} 50 50)"/>`;
    return `<svg viewBox="0 0 100 100" aria-hidden="true">${ways === 4 ? a(0) + a(90) + a(180) + a(270) : a(90) + a(270)}</svg>`;
  }
  function make(cfg, group) {
    style();
    const el = document.createElement("div");
    el.className = "ll-stick" + (cfg.ways === 2 ? " two" : "");
    el.setAttribute("role", "application");
    el.setAttribute("aria-label", cfg.ways === 2 ? "Joystick: push left or right to move" : "Joystick: push to steer");
    el.innerHTML = arrows(cfg.ways) + '<div class="k"></div>';
    document.body.appendChild(el);
    const st = { el, knob: el.querySelector(".k"), cfg, group, dir: null, id: null };
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const rad = Math.min(r.width, r.height) / 2;
      let dx = e.clientX - cx, dy = cfg.ways === 2 ? 0 : e.clientY - cy;
      const max = (cfg.ways === 2 ? r.width / 2 : rad) * 0.62;
      const len = Math.hypot(dx, dy);
      if (len > max) { dx *= max / len; dy *= max / len; }
      st.knob.style.transform = `translate(${dx}px,${dy}px)`;
      const dead = rad * 0.22;
      let dir = null;
      if (Math.hypot(dx, dy) > dead) dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up";
      set(st, dir);
    };
    el.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      st.id = e.pointerId;
      try { el.setPointerCapture(e.pointerId); } catch (_) {}
      el.classList.add("on");
      move(e);
    });
    el.addEventListener("pointermove", (e) => { if (e.pointerId === st.id) { e.preventDefault(); move(e); } });
    const end = (e) => {
      if (e.pointerId !== st.id) return;
      st.id = null;
      el.classList.remove("on");
      st.knob.style.transform = "";
      set(st, null);
    };
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
    el.addEventListener("lostpointercapture", end);
    return st;
  }
  function set(st, dir) {
    if (dir === st.dir) return;
    if (st.dir) send("keyup", st.dir);
    st.dir = dir;
    if (dir) send("keydown", dir);
  }
  function drop(group) {
    const st = live.get(group);
    if (!st) return;
    set(st, null);
    st.el.remove();
    live.delete(group);
  }
  function tick() {
    for (const [group] of live) if (!group.isConnected) drop(group);
    for (const cfg of GROUPS) {
      for (const group of document.querySelectorAll(cfg.g)) {
        const pads = cfg.pads.map((k) => group.querySelector(`${cfg.sel}[data-k="${k}"]`)).filter(Boolean);
        if (!pads.length) continue;
        // measure with the pads still in place (they are hidden by visibility, which keeps their size)
        let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
        for (const p of pads) {
          const q = p.getBoundingClientRect();
          if (!q.width || !q.height) continue;
          l = Math.min(l, q.left); t = Math.min(t, q.top); r = Math.max(r, q.right); b = Math.max(b, q.bottom);
        }
        const shown = r > l && b > t && !(cfg.off && cfg.off(group)) && getComputedStyle(group).display !== "none" && getComputedStyle(group).visibility !== "hidden";
        if (!shown) { drop(group); for (const p of pads) p.style.visibility = ""; continue; }
        for (const p of pads) p.style.visibility = "hidden";
        const st = live.get(group) || live.set(group, make(cfg, group)).get(group);
        const w = r - l, h = b - t, cx = l + w / 2, cy = t + h / 2;
        let sw, sh;
        if (cfg.ways === 4) { sw = sh = Math.max(120, Math.min(170, Math.max(w, h) * 0.95)); }
        else { sh = Math.max(84, Math.min(110, h * 1.05)); sw = Math.max(sh * 1.7, Math.min(w, 240)); }
        const s = st.el.style;
        s.width = sw + "px"; s.height = sh + "px";
        s.left = Math.max(6, Math.min(innerWidth - sw - 6, cx - sw / 2)) + "px";
        s.top = Math.max(6, Math.min(innerHeight - sh - 6, cy - sh / 2)) + "px";
      }
    }
  }
  setInterval(tick, 250);
  addEventListener("resize", tick);
  return { tick };
})();
