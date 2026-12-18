/* Reading Quest adventure music: original tunes, generated live with Web Audio (no audio files).
   Each theme is an 8-bar loop: heroic lead melody, chords, bass and drums.
   LL_ADV.bpm(theme) gives the tempo; LL_ADV.step(ctx, out, theme, step, time, mix) plays one eighth note.
   LL_ADV.pickup(size) plays a bright collect sound that cuts through the music. */
window.LL_ADV = (() => {
  const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10], MIX = [0, 2, 4, 5, 7, 9, 10], DOR = [0, 2, 3, 5, 7, 9, 10], LYD = [0, 2, 4, 6, 7, 9, 11], HMIN = [0, 2, 3, 5, 7, 8, 11];
  // melody: one token per eighth note. number = scale step (7 = octave up), "-" = hold, "." = rest
  const T = {
    // Level 1 island: the main Reading Quest theme, a march
    island: { bpm: 112, root: 62, scale: MAJ, prog: [0, 4, 5, 3, 0, 4, 3, 4], drums: "march", bass: "bounce", lead: "square",
      mel: "0 - 2 4 7 - 6 4 | 4 - - 2 1 - 2 4 | 5 - 4 5 7 - 9 7 | 5 - - - 3 4 5 6 | 7 - 7 6 7 - 9 - | 8 - 7 6 4 - 6 7 | 5 - 6 5 3 - 4 5 | 4 - - - - . 4 6" },
    // Level 1 Sky Run: bouncy and bright
    sky: { bpm: 132, root: 65, scale: MAJ, prog: [0, 3, 5, 4, 0, 3, 1, 4], drums: "bounce", bass: "bounce", lead: "square",
      mel: "4 . 4 5 4 . 2 0 | 3 . 3 4 5 - 7 - | 5 . 5 4 2 . 0 2 | 4 - 1 - 2 . 4 . | 4 . 4 5 7 . 9 7 | 8 . 7 5 7 - 5 - | 5 . 4 2 4 . 5 6 | 7 - - - 4 . 6 ." },
    // Level 1 kart race and every race game: driving minor-key chase
    kart: { bpm: 150, root: 57, scale: MIN, prog: [0, 5, 2, 6, 0, 5, 3, [4, "M"]], drums: "drive", bass: "drive", lead: "sawtooth",
      mel: "7 . 7 6 7 . 4 . | 5 - 4 5 7 - 5 4 | 2 . 2 4 6 . 4 2 | 3 - 4 3 1 - . . | 7 . 7 9 10 . 9 7 | 9 - 7 5 7 - 9 - | 10 . 9 7 8 . 7 5 | 4 - - - 1 . 4 ." },
    // Level 1 underground cave: mysterious, echoing, still moving
    cave: { bpm: 100, root: 64, scale: DOR, prog: [0, 0, 6, 5, 0, 0, 3, 4], drums: "cave", bass: "pulse", lead: "triangle", echo: true,
      mel: "0 . 3 . 4 . 7 . | 6 - 4 - 3 . . . | 0 . 3 . 4 . 6 7 | 9 - 7 - 6 . . . | 7 . 7 . 9 7 6 4 | 6 - - - 4 . 3 . | 3 . 4 . 6 . 4 3 | 4 - - - . . . ." },
    // Level 2 Redrock Ridge: frontier adventure
    ridge: { bpm: 124, root: 62, scale: MIX, prog: [0, 6, 3, 0, 0, 6, 3, 4], drums: "bounce", bass: "bounce", lead: "square", swing: 0.1,
      mel: "4 . 4 5 4 . 2 . | 6 - 5 4 5 - . 4 | 3 . 4 5 7 - 5 3 | 4 - - - . . 2 3 | 4 . 7 . 7 6 5 4 | 6 - 7 6 5 - 4 5 | 3 . 3 4 5 . 7 5 | 4 - - - - . 0 2" },
    // Level 3 Starfall Harbour: sea-going voyage
    harbour: { bpm: 108, root: 58, scale: MAJ, prog: [0, 3, 4, 0, 5, 3, 4, 4], drums: "sail", bass: "sail", lead: "triangle",
      mel: "0 - 2 4 - 2 4 5 | 7 - 5 3 - 4 5 - | 4 - 2 1 - 2 4 - | 0 - - - . . 4 5 | 7 - 7 9 - 7 5 4 | 5 - 3 5 - 7 8 - | 7 - 5 4 - 2 1 2 | 4 - - - . . . ." },
    // space missions: big heroic synth
    space: { bpm: 116, root: 60, scale: MIN, prog: [0, 5, 6, [4, "M"], 0, 5, 3, [4, "M"]], drums: "march", bass: "pulse", lead: "sawtooth",
      mel: "0 . 4 . 7 . 6 4 | 5 - - 4 2 . 4 . | 6 . 6 5 6 . 9 . | 8 - - - 7 . 6 . | 7 . 7 9 10 . 9 7 | 9 - 7 5 7 - 5 4 | 5 . 7 5 3 . 2 3 | 1 - - - . . 4 ." },
    // the Arcade: fast chiptune hero
    arcade: { bpm: 140, root: 72, scale: MAJ, prog: [0, 5, 3, 4, 0, 5, 3, 4], drums: "drive", bass: "pulse", lead: "square",
      mel: "7 4 7 9 11 - 9 7 | 9 - 5 7 9 - 10 9 | 7 5 4 5 7 - 4 2 | 3 - 4 - 5 - 6 - | 7 4 7 9 11 - 12 11 | 9 - 7 9 10 - 9 7 | 8 - 7 5 3 - 5 6 | 6 - - - 4 . 6 ." },
    // ---- one tune per game, so every game has its own sound ----
    // Ridge Rally: dirt-bike gallop rock
    rally: { bpm: 156, root: 64, scale: MIX, prog: [0, 6, 3, 0, 0, 6, 3, 4], drums: "gallop", bass: "gallop", lead: "sawtooth",
      mel: "0 . 0 2 4 . 4 . | 6 . 5 4 2 - 4 . | 3 . 3 4 5 . 7 . | 6 - 4 - 2 . . . | 7 . 7 6 7 . 9 . | 10 - 9 7 6 - 7 . | 5 . 6 7 9 . 7 6 | 7 - - - 4 . 6 ." },
    // Quarry Word Hunt: slow, curious digging
    quarry: { bpm: 96, root: 62, scale: DOR, prog: [0, 3, 0, 4, 5, 3, 6, 4], drums: "dig", bass: "walk", lead: "triangle", stab: false,
      mel: "0 - 2 - 3 . 4 . | 3 - 2 - 0 - . . | 4 - 5 - 6 . 7 . | 6 - 4 - 3 - . . | 7 - 6 4 3 - 4 . | 2 - 3 4 5 - . . | 4 . 3 . 2 . 1 . | 0 - - - . . . ." },
    // Letter Drop: bouncy puzzle
    drop: { bpm: 128, root: 67, scale: MAJ, prog: [0, 4, 5, 3, 0, 4, 3, 4], drums: "bounce", bass: "octave", lead: "square", pluck: true,
      mel: "4 . 2 . 4 5 7 . | 5 . 4 . 2 - . . | 3 . 1 . 3 4 6 . | 4 . 2 . 1 - . . | 4 . 7 . 9 . 7 . | 8 . 7 . 5 - 4 . | 3 4 5 . 6 5 4 . | 2 - - - 0 . . ." },
    // Canyon Jet: surf rock with a twangy echo
    canyon: { bpm: 148, root: 59, scale: DOR, prog: [0, 0, 6, 6, 5, 5, 6, 4], drums: "surf", bass: "drive", lead: "square", echo: true,
      mel: "7 - 7 6 4 . 2 . | 4 - 3 2 0 - . . | 6 - 6 5 3 . 1 . | 3 - 2 1 6 - . . | 7 . 9 . 10 . 9 7 | 9 - 7 6 4 - 6 . | 5 . 4 . 3 . 2 3 | 4 - - - 2 . 0 ." },
    // Rocket Run: wide-open lift-off
    orbit: { bpm: 120, root: 60, scale: LYD, prog: [0, 1, 0, 1, 5, 3, 1, 4], drums: "halftime", bass: "pulse", lead: "sawtooth", stab: false,
      mel: "0 - - 4 7 - 6 - | 4 - - - 3 - 1 - | 0 - - 4 7 - 8 - | 9 - - - . . . . | 10 - 9 - 7 - 6 - | 7 - 4 - 3 - 4 - | 5 - 6 - 7 - 8 - | 7 - - - . . 4 ." },
    // Star Code: ticking, thinking music
    code: { bpm: 92, root: 57, scale: MIN, prog: [0, 5, 3, 4, 0, 5, 6, 4], drums: "tick", bass: "pulse", lead: "triangle", echo: true, pluck: true, stab: false,
      mel: "0 . 2 . 4 . . . | 3 . 2 . 0 . . . | 2 . 4 . 6 . . . | 4 - - - . . . . | 7 . 6 . 4 . 2 . | 3 . 4 . 2 . . . | 1 . 2 . 3 . 6 . | 4 - - - . . . ." },
    // Level 4 Big Screen City: bright city strut
    city: { bpm: 118, root: 60, scale: MIX, prog: [0, 3, 6, 3, 0, 3, 6, 4], drums: "funk", bass: "walk", lead: "square", swing: 0.12,
      mel: "4 . 4 2 4 . 6 . | 7 - 6 4 2 - . . | 3 . 3 1 3 . 5 . | 6 - 5 3 1 - . . | 4 . 4 6 7 . 9 . | 10 - 9 7 6 - 4 . | 5 . 6 . 7 . 6 5 | 4 - - - . . . ." },
    // Kingfisher Flight: superhero march
    hero: { bpm: 112, root: 53, scale: MIN, prog: [0, 5, 2, [4, "M"], 0, 5, 6, [4, "M"]], drums: "march", bass: "pulse", lead: "sawtooth",
      mel: "0 . . 0 4 - 7 - | 6 . 5 4 5 - - . | 2 . . 2 5 - 9 - | 8 . 7 6 7 - - . | 7 . . 7 10 - 9 7 | 8 . 7 5 7 - 4 . | 5 . 6 7 9 - 8 7 | 7 - - - . . 4 ." },
    // City Dash: fast runner
    dash: { bpm: 160, root: 63, scale: MAJ, prog: [0, 5, 3, 4, 0, 5, 1, 4], drums: "drive", bass: "drive", lead: "square",
      mel: "0 2 4 7 4 2 4 . | 5 4 2 4 2 - . . | 1 3 5 8 5 3 5 . | 6 5 4 5 4 - . . | 7 . 7 9 7 . 4 . | 5 . 5 7 5 . 2 . | 3 4 5 6 7 . 9 . | 7 - - - . . . ." },
    // Wild Board: jungle drums and marimba
    jungle: { bpm: 118, root: 67, scale: DOR, prog: [0, 3, 0, 3, 6, 3, 4, 4], drums: "jungle", bass: "bounce", lead: "triangle", pluck: true, stab: false,
      mel: "0 . 4 . 3 4 . 2 | 0 . . . 4 . 3 . | 0 . 4 . 3 4 . 6 | 7 . . . 6 . 4 . | 7 . 7 . 6 7 . 4 | 3 . . . 4 . 6 . | 7 . 6 4 3 . 2 3 | 0 - - - . . . ." },
    // Gecko's Climb: sneaky creeping
    gecko: { bpm: 104, root: 64, scale: HMIN, prog: [0, 0, 5, 4, 0, 0, 3, 4], drums: "sneak", bass: "walk", lead: "triangle", swing: 0.12, pluck: true, stab: false,
      mel: "0 . . 2 3 . . 4 | 3 . 2 . 0 . . . | 0 . . 2 3 . . 6 | 4 . . . . . . . | 7 . . 6 7 . . 4 | 5 . 4 . 3 . . . | 2 . 3 . 4 . 6 . | 7 - - - . . . ." },
    // Sparkbot Workshop: robot funk
    workshop: { bpm: 126, root: 72, scale: MAJ, prog: [0, 3, 0, 4, 5, 3, 1, 4], drums: "funk", bass: "octave", lead: "square", pluck: true,
      mel: "7 . 5 . 7 . 4 . | 5 4 2 . 4 . . . | 8 . 6 . 8 . 5 . | 6 5 3 . 5 . . . | 9 . 8 . 7 . 5 . | 6 . 5 . 4 . 2 . | 3 . 4 . 5 . 6 . | 7 - - - . . 4 ." },
    // Glow Maze: arpeggio chiptune chase
    glow: { bpm: 136, root: 69, scale: MIN, prog: [0, 5, 6, 4, 0, 5, 3, 4], drums: "drive", bass: "octave", lead: "square", pluck: true,
      mel: "0 2 4 7 9 7 4 2 | 3 - 2 - 0 - . . | 0 2 4 7 9 7 4 2 | 4 - - - . . . . | 5 4 5 7 9 - 7 5 | 6 5 6 7 8 - 7 6 | 4 . 4 . 6 . 6 . | 7 - - - . . . ." },
    // Quiz Raid: treasure-hunt shanty
    raid: { bpm: 124, root: 62, scale: HMIN, prog: [0, 3, 4, 0, 5, 3, 4, 4], drums: "raid", bass: "bounce", lead: "triangle", swing: 0.15,
      mel: "0 . 4 . 4 3 4 . | 5 . 4 3 2 . . . | 1 . 3 . 3 2 3 . | 4 . 3 2 0 . . . | 7 . 7 . 6 5 4 . | 5 . 6 7 8 . 7 . | 6 . 4 . 3 . 1 . | 0 - - - . . 4 ." },
    // Sky Forts: soaring sky battle
    forts: { bpm: 144, root: 65, scale: MAJ, prog: [0, 3, 4, 5, 0, 3, 1, 4], drums: "bounce", bass: "drive", lead: "sawtooth",
      mel: "4 - 5 - 7 - 9 - | 7 - 5 - 4 - . . | 3 - 4 - 5 - 7 - | 5 - 4 - 2 - . . | 7 . 9 . 11 - 9 . | 10 . 9 7 9 - 7 . | 5 . 6 . 7 . 8 . | 9 - - - . . 7 ." },
  };
  T.race = Object.assign({}, T.kart, { root: 59 }); // the race games: the chase theme in a new key
  for (const k in T) {
    const toks = T[k].mel.replace(/\|/g, " ").trim().split(/\s+/);
    T[k].notes = toks.map((x, i) => {
      if (x === "-" || x === ".") return null;
      let len = 1;
      while (toks[i + len] === "-") len++;
      return { d: +x, len };
    });
  }
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const deg = (th, d) => th.root + th.scale[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);
  function chordOf(th, bar) {
    const c = th.prog[bar % th.prog.length];
    const d = Array.isArray(c) ? c[0] : c;
    const r = deg(th, d), fifth = deg(th, d + 4);
    let third = deg(th, d + 2);
    if (Array.isArray(c) && c[1] === "M") third = r + 4;
    return [r, third, fifth];
  }
  const noiseBufs = new WeakMap();
  function noise(ctx) {
    let b = noiseBufs.get(ctx);
    if (!b) {
      b = ctx.createBuffer(1, ctx.sampleRate * 0.4, ctx.sampleRate);
      const d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      noiseBufs.set(ctx, b);
    }
    return b;
  }
  function tone(ctx, out, t, midi, dur, gain, wave, cutoff, detune) {
    const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = wave;
    o.frequency.value = hz(midi);
    if (detune) o.detune.value = detune;
    f.type = "lowpass";
    f.frequency.value = cutoff;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.012);
    g.gain.setValueAtTime(gain * 0.8, t + Math.max(0.02, dur * 0.6));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f).connect(g).connect(out);
    o.start(t);
    o.stop(t + dur + 0.05);
  }
  function hit(ctx, out, t, kind, mix) {
    if (kind === "kick" || kind === "tom") {
      const o = ctx.createOscillator(), g = ctx.createGain();
      const f0 = kind === "kick" ? 140 : 190, f1 = kind === "kick" ? 45 : 90;
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f1, t + 0.12);
      g.gain.setValueAtTime((kind === "kick" ? 0.5 : 0.3) * mix, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (kind === "kick" ? 0.22 : 0.3));
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + 0.35);
      return;
    }
    const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    n.buffer = noise(ctx);
    const P = { snare: ["bandpass", 1800, 0.2, 0.16], hat: ["highpass", 7000, 0.05, 0.045], open: ["highpass", 6000, 0.045, 0.2], rim: ["bandpass", 3200, 0.12, 0.05], shaker: ["highpass", 5000, 0.035, 0.07] }[kind];
    f.type = P[0];
    f.frequency.value = P[1];
    g.gain.setValueAtTime(P[2] * mix, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + P[3]);
    n.connect(f).connect(g).connect(out);
    n.start(t);
    n.stop(t + P[3] + 0.02);
    if (kind === "snare") tone(ctx, out, t, 50, 0.08, 0.12 * mix, "triangle", 900);
  }
  // drum patterns over one bar of 8 eighths
  const DR = {
    march: { kick: [0, 4], snare: [2, 6], hat: [0, 1, 2, 3, 4, 5, 6, 7], fill: true },
    bounce: { kick: [0, 3, 4], snare: [2, 6], hat: [1, 3, 5, 7], fill: true },
    drive: { kick: [0, 2, 4, 6], snare: [2, 6], hat: [0, 1, 2, 3, 4, 5, 6, 7], open: [1, 5], fill: true },
    sail: { kick: [0, 3], snare: [4], hat: [0, 2, 4, 6], fill: false },
    cave: { tom: [0, 3, 5], rim: [4], shaker: [1, 3, 5, 7], fill: false },
    gallop: { kick: [0, 3, 4, 7], snare: [2, 6], hat: [0, 2, 4, 6], open: [1, 5], fill: true },
    dig: { kick: [4], tom: [0, 6], rim: [2, 5], shaker: [0, 1, 2, 3, 4, 5, 6, 7], fill: false },
    surf: { kick: [0, 3, 4], snare: [2, 6], open: [1, 3, 5, 7], fill: true },
    halftime: { kick: [0, 3], snare: [4], hat: [0, 1, 2, 3, 4, 5, 6, 7], fill: true },
    tick: { kick: [0], rim: [0, 3, 6], shaker: [0, 2, 4, 6], fill: false },
    jungle: { kick: [0, 4], tom: [0, 2, 3, 5, 6], shaker: [1, 3, 5, 7], fill: false },
    sneak: { kick: [0], rim: [3, 6], hat: [1, 5], fill: false },
    funk: { kick: [0, 3, 5], snare: [2, 6], hat: [0, 1, 2, 3, 4, 5, 6, 7], open: [7], fill: true },
    raid: { kick: [0, 4], tom: [3, 7], snare: [2, 6], shaker: [1, 5], fill: true },
  };
  function step(ctx, out, name, n, t, mix) {
    const th = T[name];
    if (!th || !out) return;
    mix = mix == null ? 1 : mix;
    const e = 60 / th.bpm / 2;
    const s = n % 8, bar = Math.floor(n / 8) % 8;
    if (th.swing && s % 2) t += th.swing * e;
    const ch = chordOf(th, bar);
    // chords: soft brass-like pad
    if (s === 0) for (const m of ch) tone(ctx, out, t, m - 12, e * 7.8, 0.06 * mix, th.lead === "sawtooth" ? "sawtooth" : "triangle", 1100, (Math.random() - 0.5) * 10);
    // offbeat chord stabs give it a forward push
    if ((th.stab != null ? th.stab : th.drums === "drive" || th.drums === "bounce") && s % 2 === 1) for (const m of ch) tone(ctx, out, t, m, e * 0.5, 0.025 * mix, "square", 1800);
    // bass
    const b = ch[0] - 24;
    const B = {
      bounce: { 0: b, 3: b + 7, 4: b, 6: b + 12 },
      drive: { 0: b, 1: b, 2: b + 12, 3: b, 4: b, 5: b, 6: b + 12, 7: b + 7 },
      pulse: { 0: b, 2: b, 4: b, 6: b + 7 },
      sail: { 0: b, 3: b + 7, 6: b + 12 },
      walk: { 0: b, 2: b + 7, 4: b + 12, 6: b + 7 },
      octave: { 0: b, 1: b + 12, 2: b, 3: b + 12, 4: b, 5: b + 12, 6: b, 7: b + 12 },
      gallop: { 0: b, 1: b, 3: b, 4: b, 5: b, 7: b },
    }[th.bass];
    if (B && s in B) tone(ctx, out, t, B[s], e * 0.9, 0.3 * mix, "triangle", 700);
    // drums
    const D = DR[th.drums];
    const fill = D.fill && bar === 7 && s >= 4;
    for (const k of ["kick", "snare", "hat", "open", "tom", "rim", "shaker"]) if (D[k] && D[k].includes(s) && !(fill && k === "snare")) hit(ctx, out, t, k, mix);
    if (fill) { hit(ctx, out, t, "snare", mix * 0.8); hit(ctx, out, t + e / 2, "snare", mix * 0.6); }
    // lead melody, doubled a few cents apart for a fuller sound
    const nt = th.notes[bar * 8 + s];
    if (nt) {
      const m = deg(th, nt.d) + (th.root < 66 ? 12 : 0);
      const dur = th.pluck ? Math.min(e * nt.len * 0.95, e * 0.8) : e * nt.len * 0.95;
      const cut = th.lead === "triangle" ? 3000 : 2600;
      tone(ctx, out, t, m, dur, 0.15 * mix, th.lead, cut, -6);
      tone(ctx, out, t, m, dur, 0.08 * mix, th.lead === "triangle" ? "sine" : th.lead, cut, 7);
      if (th.echo) {
        tone(ctx, out, t + e * 3, m, dur, 0.06 * mix, th.lead, 1800);
        tone(ctx, out, t + e * 6, m, dur, 0.025 * mix, th.lead, 1400);
      }
    }
  }
  // a bright two- or three-note sparkle for coins and pickups, on its own channel above the music
  let pc = null;
  function pickup(size) {
    try {
      if (!pc) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; pc = new AC(); }
      if (pc.state !== "running" && pc.resume) pc.resume();
      const t = pc.currentTime + 0.01;
      const ns = size > 1 ? [84, 88, 91, 96] : [88, 95];
      ns.forEach((m, i) => {
        const o = pc.createOscillator(), g = pc.createGain();
        o.type = i % 2 ? "sine" : "triangle";
        o.frequency.value = hz(m);
        g.gain.setValueAtTime(0.0001, t + i * 0.06);
        g.gain.linearRampToValueAtTime(0.22, t + i * 0.06 + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.06 + 0.28);
        o.connect(g).connect(pc.destination);
        o.start(t + i * 0.06);
        o.stop(t + i * 0.06 + 0.32);
      });
    } catch (e) {}
  }
  return { bpm: (name) => (T[name] ? T[name].bpm : 110), has: (name) => !!T[name], step, pickup, themes: Object.keys(T) };
})();
