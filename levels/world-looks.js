/* Reading Quest world and game looks: a banner for each world's start screen and a
   title card that opens each game in its own colours. Pure decoration: it never blocks
   taps and never touches game logic or scores. */
window.LL_THEME = (() => {
  const ART = Object.fromEntries(["level1","level2","level3","level4","arcade"].map(id => [id, `<span class="world-poster world-${id}" aria-hidden="true"></span>`]));
  // world look per page: banner art, accent and the start-card tint
  const WORLD = {
    level2: { art: "level2", tag: "Redrock Ridge", a: "#F59E0B", b: "#7C2D12", tint: "rgba(58,22,14,.82)" },
    level3: { art: "level3", tag: "Starfall Harbour", a: "#38BDF8", b: "#1E1B4B", tint: "rgba(10,20,44,.82)" },
    level4: { art: "level4", tag: "Big Screen City", a: "#F97316", b: "#3B0764", tint: "rgba(30,14,44,.82)" },
    arcade: { art: "arcade", tag: "The Arcade", a: "#E879F9", b: "#1E1B4B", tint: "rgba(18,12,46,.84)" },
  };
  const ring = (a, b, inner) => `<svg viewBox="0 0 120 120" aria-hidden="true"><defs><radialGradient id="llt-g" cx="50%" cy="35%" r="70%"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs><circle cx="60" cy="60" r="56" fill="url(#llt-g)"/><circle cx="60" cy="60" r="56" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3"/><circle cx="60" cy="60" r="47" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="2" stroke-dasharray="3 6"/><g transform="translate(28 28)">${inner}</g></svg>`;
  // each game: its own colours and emblem (64x64 drawings inside a badge)
  const GAME = {
    "l2-moto": { a: "#FBBF24", b: "#9A3412", sky: ["#F6A65A", "#5B1F12"], art: '<circle cx="14" cy="44" r="10" fill="none" stroke="#1c1917" stroke-width="5"/><circle cx="50" cy="44" r="10" fill="none" stroke="#1c1917" stroke-width="5"/><path d="M14 44l12-16h14l10 16M26 28l-4-8h8M40 28l6-8" stroke="#fff7ed" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="34" cy="14" r="5" fill="#fff7ed"/><path d="M2 58h14M20 60h10" stroke="#fde68a" stroke-width="3" stroke-linecap="round"/>' },
    "l2-search": { a: "#FDBA74", b: "#7C2D12", sky: ["#D9885A", "#3F1A12"], art: '<path d="M10 54L42 22" stroke="#7c4a2a" stroke-width="6" stroke-linecap="round"/><path d="M30 10c12-2 22 4 26 14-8-6-18-8-28-4z" fill="#e7e5e4" stroke="#44403c" stroke-width="2"/><path d="M44 40l8-8 8 8-8 16z" fill="#67e8f9" stroke="#0e7490" stroke-width="2"/><path d="M52 32v24" stroke="#cffafe" stroke-width="2"/>' },
    "l2-stack": { a: "#FCD34D", b: "#B45309", sky: ["#F3B04F", "#4A1D0E"], art: '<rect x="6" y="38" width="22" height="22" rx="4" fill="#fff7ed" stroke="#9a3412" stroke-width="3"/><rect x="30" y="38" width="22" height="22" rx="4" fill="#fde68a" stroke="#9a3412" stroke-width="3"/><rect x="18" y="8" width="22" height="22" rx="4" fill="#fff" stroke="#9a3412" stroke-width="3" transform="rotate(12 29 19)"/><text x="17" y="55" font-family="Lexend,sans-serif" font-weight="700" font-size="15" text-anchor="middle" fill="#9a3412">c</text><text x="41" y="55" font-family="Lexend,sans-serif" font-weight="700" font-size="15" text-anchor="middle" fill="#9a3412">a</text><text x="29" y="25" font-family="Lexend,sans-serif" font-weight="700" font-size="15" text-anchor="middle" fill="#9a3412" transform="rotate(12 29 19)">t</text>' },
    "l3-boat": { a: "#5EEAD4", b: "#0F4C5C", sky: ["#6FB6C8", "#0B2233"], art: '<path d="M4 40h44l12-10H14z" fill="#fff" stroke="#0f172a" stroke-width="3" stroke-linejoin="round"/><path d="M22 30l6-10h12l4 10" fill="#f97316" stroke="#0f172a" stroke-width="3" stroke-linejoin="round"/><path d="M0 50c6-4 10-4 16 0s10 4 16 0 10-4 16 0 10 4 16 0" stroke="#a5f3fc" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M0 60c6-4 10-4 16 0s10 4 16 0" stroke="#67e8f9" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>' },
    "l3-rocket": { a: "#A78BFA", b: "#1E1B4B", sky: ["#4C3D91", "#070A1F"], art: '<path d="M32 4c10 8 14 20 12 34H20C18 24 22 12 32 4z" fill="#f1f5f9" stroke="#1e1b4b" stroke-width="3"/><circle cx="32" cy="22" r="6" fill="#38bdf8" stroke="#1e1b4b" stroke-width="3"/><path d="M20 30l-8 12h8M44 30l8 12h-8" fill="#f43f5e" stroke="#1e1b4b" stroke-width="3" stroke-linejoin="round"/><path d="M24 40c2 10 6 16 8 20 2-4 6-10 8-20z" fill="#fbbf24"/><circle cx="8" cy="10" r="2" fill="#fff"/><circle cx="56" cy="18" r="1.6" fill="#fff"/><circle cx="54" cy="52" r="2" fill="#fff"/>' },
    "l3-crack": { a: "#FDE047", b: "#312E81", sky: ["#3B3A8C", "#0A0A26"], art: '<g font-family="Lexend,sans-serif" font-weight="700" font-size="11" text-anchor="middle"><rect x="1" y="34" width="11" height="14" rx="2" fill="#22c55e"/><rect x="13.5" y="34" width="11" height="14" rx="2" fill="#eab308"/><rect x="26" y="34" width="11" height="14" rx="2" fill="#64748b"/><rect x="38.5" y="34" width="11" height="14" rx="2" fill="#22c55e"/><rect x="51" y="34" width="11" height="14" rx="2" fill="#22c55e"/><text x="6.5" y="45" fill="#fff">s</text><text x="19" y="45" fill="#fff">t</text><text x="31.5" y="45" fill="#fff">a</text><text x="44" y="45" fill="#fff">r</text><text x="56.5" y="45" fill="#fff">s</text></g><path d="M32 4l5 10 11 1-8 7 3 11-11-6-11 6 3-11-8-7 11-1z" fill="#fde047" stroke="#713f12" stroke-width="2" stroke-linejoin="round"/>' },
    "l4-flight": { a: "#38BDF8", b: "#7C2D12", sky: ["#E8834A", "#1B1036"], art: '<path d="M4 30c14-2 22-10 28-22 4 10 4 18 0 24 10-4 20-2 28 4-12 0-20 4-26 12l-2 12-6-10C18 46 10 40 4 30z" fill="#0ea5e9" stroke="#0c4a6e" stroke-width="3" stroke-linejoin="round"/><path d="M26 44c4-2 6-2 10 0" stroke="#f97316" stroke-width="4" stroke-linecap="round"/><circle cx="34" cy="22" r="2.6" fill="#fff"/><path d="M40 24l10 2-10 2" fill="#1c1917"/>' },
    "l4-dash": { a: "#FB923C", b: "#7F1D1D", sky: ["#F0784A", "#2A0E1E"], art: '<path d="M36 4L14 36h14l-6 24 26-34H34z" fill="#fde047" stroke="#7c2d12" stroke-width="3" stroke-linejoin="round"/><path d="M2 20h10M0 32h8M4 44h8" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>' },
    "l4-board": { a: "#4ADE80", b: "#14532D", sky: ["#3E9E62", "#0A2316"], art: '<path d="M8 54c10 0 10-12 20-12s10 12 20 12 10-14 10-22" stroke="#fef3c7" stroke-width="6" fill="none" stroke-linecap="round" stroke-dasharray="1 9"/><rect x="18" y="12" width="28" height="18" rx="3" fill="#f59e0b" stroke="#78350f" stroke-width="3"/><path d="M18 18h28" stroke="#78350f" stroke-width="3"/><rect x="29" y="16" width="6" height="7" rx="1" fill="#fde68a" stroke="#78350f" stroke-width="2"/><path d="M6 10c6 0 8 6 8 10M58 8c-6 2-8 6-8 10" stroke="#86efac" stroke-width="4" stroke-linecap="round"/>' },
    "l4-climb": { a: "#A3E635", b: "#3F2A1E", sky: ["#B76B4A", "#24120E"], art: '<g fill="#9a4a32" stroke="#4a2218" stroke-width="2"><rect x="0" y="0" width="30" height="14"/><rect x="32" y="0" width="32" height="14"/><rect x="-14" y="16" width="30" height="14"/><rect x="18" y="16" width="30" height="14"/><rect x="50" y="16" width="30" height="14"/><rect x="0" y="32" width="30" height="14"/><rect x="32" y="32" width="32" height="14"/><rect x="-14" y="48" width="30" height="16"/><rect x="18" y="48" width="30" height="16"/><rect x="50" y="48" width="30" height="16"/></g><path d="M32 8c6 6 6 14 0 22s-6 16 0 24" stroke="#84cc16" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M28 18l-8-4M36 18l8-4M28 40l-8 4M36 40l8 4" stroke="#84cc16" stroke-width="4" stroke-linecap="round"/><circle cx="30" cy="9" r="1.6" fill="#1a2e05"/><circle cx="35" cy="9" r="1.6" fill="#1a2e05"/>' },
    "l4-crew": { a: "#2DD4BF", b: "#134E4A", sky: ["#2C8C88", "#08201F"], art: '<rect x="14" y="16" width="36" height="30" rx="8" fill="#e2e8f0" stroke="#0f172a" stroke-width="3"/><circle cx="25" cy="30" r="5" fill="#22d3ee" stroke="#0f172a" stroke-width="2"/><circle cx="39" cy="30" r="5" fill="#22d3ee" stroke="#0f172a" stroke-width="2"/><path d="M24 40h16" stroke="#0f172a" stroke-width="3" stroke-linecap="round"/><path d="M32 16V8" stroke="#0f172a" stroke-width="3"/><circle cx="32" cy="6" r="4" fill="#fbbf24" stroke="#0f172a" stroke-width="2"/><path d="M8 28h6M50 28h6" stroke="#0f172a" stroke-width="4" stroke-linecap="round"/><rect x="20" y="48" width="24" height="10" rx="3" fill="#64748b"/>' },
    "a-maze": { a: "#22D3EE", b: "#1E1B4B", sky: ["#2C2A7A", "#06061A"], art: '<rect x="4" y="4" width="56" height="56" rx="8" fill="none" stroke="#5eead4" stroke-width="4"/><path d="M4 22h22M38 4v20M18 40h28M46 22v18M26 40v20" stroke="#5eead4" stroke-width="4"/><circle cx="14" cy="13" r="5" fill="#fbbf24"/><circle cx="52" cy="52" r="5" fill="#f472b6"/>' },
    "a-quiz": { a: "#FBBF24", b: "#581C87", sky: ["#6B2C8F", "#140826"], art: '<rect x="8" y="28" width="48" height="30" rx="5" fill="#f59e0b" stroke="#78350f" stroke-width="3"/><path d="M8 32c0-14 48-14 48 0" fill="#fbbf24" stroke="#78350f" stroke-width="3"/><rect x="28" y="26" width="8" height="12" rx="2" fill="#fde68a" stroke="#78350f" stroke-width="2"/><path d="M14 18l-4-6M32 12V4M50 18l4-6" stroke="#fde047" stroke-width="3" stroke-linecap="round"/>' },
    "a-sky": { a: "#93C5FD", b: "#1E3A8A", sky: ["#5B8FD8", "#101A44"], art: '<path d="M6 34h52l-10 14H16z" fill="#7c5a3a" stroke="#3b2414" stroke-width="3" stroke-linejoin="round"/><path d="M6 34h52" stroke="#4ade80" stroke-width="5"/><rect x="22" y="14" width="20" height="20" fill="#e2e8f0" stroke="#334155" stroke-width="3"/><path d="M22 14v-4h5v4h5v-4h5v4h5v-4" stroke="#334155" stroke-width="3" fill="none"/><path d="M32 4v6" stroke="#334155" stroke-width="2"/><path d="M32 4l8 3-8 3" fill="#f43f5e"/><path d="M28 48l4 10 4-10" fill="#5eead4"/>' },
  };
  let css = false;
  function style() {
    if (css) return;
    css = true;
    const st = document.createElement("style");
    st.textContent = `
.llt-banner{margin:-24px -24px 16px;height:132px;border-radius:18px 18px 0 0;overflow:hidden;position:relative}
.llt-banner svg{display:block;width:100%;height:100%}
.llt-banner::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 45%,var(--llt-tint) 100%)}
.llt-banner .llt-tag{position:absolute;left:18px;bottom:12px;z-index:1;font-weight:700;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:#fff;padding:5px 12px;border-radius:999px;background:var(--llt-a);color:#1b1206;box-shadow:0 3px 0 rgba(0,0,0,.25)}
${Object.keys(WORLD).map((k) => `.ll-card:has(.llt-w-${k}){--llt-a:${WORLD[k].a};--llt-tint:${WORLD[k].tint}}`).join("\n")}
.ll-card:has(.llt-banner){background:var(--llt-tint);border-color:color-mix(in srgb,var(--llt-a) 35%,transparent)}
.ll-card:has(.llt-banner) .ll-kick{color:var(--llt-a)}
.ll-card:has(.llt-banner) .ll-btn[data-a="play"]{background:var(--llt-a);color:#1b1206;box-shadow:0 4px 0 color-mix(in srgb,var(--llt-a) 55%,#000)}
.llt-splash{position:fixed;inset:0;z-index:2147483000;pointer-events:none;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:10px;text-align:center;padding:24px;font-family:var(--font,'Lexend',sans-serif);color:#fff;background:radial-gradient(120% 90% at 50% 20%,var(--s1) 0%,var(--s2) 78%);clip-path:circle(150% at 50% 50%);animation:llt-out .55s cubic-bezier(.6,0,.4,1) 1.75s forwards}
.llt-splash .llt-badge{width:min(150px,34vw);height:min(150px,34vw);filter:drop-shadow(0 14px 24px rgba(0,0,0,.35));animation:llt-pop .6s cubic-bezier(.2,1.4,.4,1) both}
.llt-splash .llt-badge svg{width:100%;height:100%;display:block}
.llt-splash .llt-k{font-size:13px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;opacity:.85;animation:llt-up .5s .15s both}
.llt-splash .llt-n{font-size:clamp(34px,8vw,64px);font-weight:700;line-height:1.02;letter-spacing:-.01em;text-shadow:0 4px 0 rgba(0,0,0,.25);animation:llt-up .5s .22s both}
.llt-splash .llt-b{max-width:30em;font-size:16px;opacity:.9;animation:llt-up .5s .3s both}
.llt-splash .llt-bar{width:120px;height:6px;border-radius:9px;background:var(--a);margin-top:6px;transform-origin:left;animation:llt-bar 1.6s .2s linear both}
.llt-splash::before,.llt-splash::after{content:"";position:absolute;border-radius:50%;background:var(--a);opacity:.14}
.llt-splash::before{width:60vmax;height:60vmax;left:-20vmax;bottom:-30vmax}
.llt-splash::after{width:40vmax;height:40vmax;right:-14vmax;top:-18vmax}
@keyframes llt-pop{from{transform:scale(.3) rotate(-25deg);opacity:0}to{transform:none;opacity:1}}
@keyframes llt-up{from{transform:translateY(16px);opacity:0}to{transform:none;opacity:1}}
@keyframes llt-bar{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes llt-out{to{clip-path:circle(0% at 50% 50%);visibility:hidden}}
@media (prefers-reduced-motion:reduce){.llt-splash{animation:llt-fade .3s 1.2s forwards}.llt-splash *{animation:none!important}@keyframes llt-fade{to{opacity:0;visibility:hidden}}}`;
    document.head.appendChild(st);
  }
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  // the art strip at the top of a world's start card
  function banner(page) {
    const w = WORLD[page];
    if (!w || !ART[w.art]) return "";
    style();
    return `<div class="llt-banner llt-w-${page}" style="--llt-a:${w.a};--llt-tint:${w.tint}">${ART[w.art]}<span class="llt-tag">${esc(w.tag)}</span></div>`;
  }
  // a title card in the game's own colours, then a circle wipe into the game
  function splash(station, cfg) {
    const g = station && GAME[station.id];
    if (!g) return;
    style();
    const old = document.querySelector(".llt-splash");
    if (old) old.remove();
    const list = (cfg && cfg.stations) || [];
    const i = list.findIndex((s) => s.id === station.id);
    const where = (cfg && cfg.page === "arcade" ? "The Arcade" : (WORLD[cfg && cfg.page] || {}).tag || "") + (i >= 0 && list.length > 1 ? ` · Game ${i + 1} of ${list.length}` : "");
    const el = document.createElement("div");
    el.className = "llt-splash";
    el.dataset.station = station.id;
    el.setAttribute("aria-hidden", "true");
    el.style.cssText = `--s1:${g.sky[0]};--s2:${g.sky[1]};--a:${g.a}`;
    el.innerHTML = `<div class="llt-badge">${ring(g.a, g.b, g.art)}</div><div class="llt-k">${esc(where)}</div><div class="llt-n">${esc(station.name)}</div><div class="llt-b">${esc(station.blurb || "")}</div><div class="llt-bar"></div>`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }
  return { banner, splash, games: Object.keys(GAME) };
})();
