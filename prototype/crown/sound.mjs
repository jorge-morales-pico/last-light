// All sound is made here, live, with no audio files. It only listens to the game; it never changes it.
// A slow chord sits under each stage. Every delivery rings one note: the fuel picks the instrument,
// the size of the orbit picks the pitch (wider is lower). Many orbits together become a music box.

export const SOUND = {
  volume: 0.9,
  boost: 2.6, // how hard the mix is pushed. The limiter after it stops it distorting
  fade: 6, // seconds one chord takes to melt into the next
  voices: 8, // most notes ringing at once
  // The star starts as two notes, and every stage adds one more.
  chords: [
    ["D3", "A3"], ["G2", "D3", "B3"], ["B1", "F#2", "D3", "A3"],
    ["D2", "A2", "F3", "C4", "E4"], ["Bb1", "F2", "D3", "A3", "C4", "F4"],
  ],
  // While a stage lasts, one voice at a time steps to a neighboring note and back. [voice, note]. The root stays put.
  moves: [
    [[1, "B3"], [1, "G3"], [1, "F#3"]], [[2, "A3"], [1, "E3"], [2, "C4"]], [[2, "E3"], [3, "B3"], [1, "G2"]],
    [[2, "E3"], [3, "Bb3"], [4, "D4"]], [[2, "C3"], [3, "G3"], [5, "E4"]],
  ],
  every: [6.5, 6, 5.5, 4.8, 4], // seconds between those steps
  planets: ["A4", "D4", "A3"], // the same ratios as their orbits: 6, 9 and 12 seconds
  // The iron core: a march that climbs to the supernova, which is the home chord it has been waiting for.
  rise: [["B1", "F#2", "D3", "B3"], ["G1", "G2", "D3", "B3"], ["D2", "A2", "D3", "A3", "F#4"], ["A1", "E2", "C#3", "A3", "E4"],
    ["B1", "F#2", "D3", "B3", "F#4"], ["G1", "G2", "D3", "B3", "G4"], ["A1", "E2", "D3", "A3", "E4", "A4"], ["A1", "E2", "C#3", "A3", "E4", "A4"]],
  pulse: [104, 138], // beats a minute when the march starts, and when it ends
  nova: ["D1", "D2", "A2", "D3", "F#3", "A3", "D4", "F#4"],
  menu: ["D5", "A4", "E5", "B4", "F#5", "A4", "D5", "E4", "B4", "A5"], // a slow music box, with nothing under it but one low note
  finale: ["A3", "B3", "D4", "E4", "F#4", "A4", "B4", "D5", "E5", "F#5", "A5", "D6"], // one for each star, as the whole galaxy lights
  arms: ["D2", "A2", "D3", "F#3", "A3", "D4"], // the supernova's key, without its blow
  calls: [["D5", "A5"], ["D4", "A4"], ["D3", "A3"]], // the two notes each fuel calls with. D and A fit every chord
  scale: ["D", "E", "F#", "A", "B"], // hydrogen to carbon
  dark: ["D", "E", "F", "A", "C"], // oxygen onward
};
const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hz = (name) => {
  const [, letter, bend, octave] = name.match(/^([A-G])([#b]?)(\d)$/);
  return 440 * 2 ** ((STEP[letter] + (bend === "#" ? 1 : bend === "b" ? -1 : 0) + 12 * (octave - 4) - 9) / 12);
};

/** Builds the instruments on an audio context and returns what the game can play. */
export function makeSound(ctx) {
  const S = SOUND, now = () => ctx.currentTime;
  const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; };
  const out = ctx.createDynamicsCompressor();
  out.threshold.value = -14; out.ratio.value = 8; out.attack.value = 0.005; out.release.value = 0.3;
  const master = gain(S.volume, ctx.destination);
  const ceiling = ctx.createWaveShaper(); // rounds off the loudest peaks, so nothing crackles
  ceiling.curve = Float32Array.from({ length: 2049 }, (_, i) => Math.tanh((i / 1024 - 1) * 3));
  out.connect(gain(1 / 3, ceiling));
  ceiling.connect(master);
  const muffle = ctx.createBiquadFilter(); // closes while the game is paused
  muffle.type = "lowpass"; muffle.frequency.value = 18000; muffle.connect(gain(S.boost, out));
  const all = gain(1, muffle); // cut to nothing for the beat before a supernova

  // One long, dark room for everything.
  const noise = ctx.createBuffer(2, ctx.sampleRate * 2, ctx.sampleRate), room = ctx.createBuffer(2, ctx.sampleRate * 5, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const n = noise.getChannelData(c), r = room.getChannelData(c);
    for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
    let smooth = 0;
    for (let i = 0; i < r.length; i++) {
      const t = i / r.length, dull = 0.5 * (1 - t) ** 2 + 0.04; // the tail gets darker as it fades
      smooth += ((Math.random() * 2 - 1) - smooth) * dull;
      r[i] = smooth * (1 - t) ** 3 * Math.min(1, i / 900);
    }
  }
  const reverb = ctx.createConvolver(); reverb.buffer = room;
  const wet = gain(0.9, all); reverb.connect(wet);
  const dry = gain(0.8, all);
  // Music and effects each have their own volume, set in Settings.
  const musicLevel = [], fxLevel = [];
  const bus = (send, level) => { const g = gain(1, dry); g.connect(gain(send, reverb)); const v = gain(1, g); level.push(v.gain); return v; };
  const padBus = bus(0.5, fxLevel), noteBus = bus(0.9, fxLevel), lowBus = bus(0.25, fxLevel);
  const padMusic = bus(0.5, musicLevel), noteMusic = bus(0.9, musicLevel), lowMusic = bus(0.25, musicLevel);

  const osc = (type, f, to, at, end, bend = 0) => {
    const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.detune.value = bend; o.connect(to); o.start(at); if (end) o.stop(end); return o;
  };
  const env = (to, at, peak, attack, decay) => {
    const g = gain(0, to);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(peak, at + attack); g.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay);
    return g;
  };
  const place = (to, x) => { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-0.8, Math.min(0.8, x)); p.connect(to); return p; };
  const hiss = (to, at, length, type, from, till, q) => {
    const b = ctx.createBufferSource(), f = ctx.createBiquadFilter(); b.buffer = noise; b.loop = true;
    f.type = type; f.Q.value = q; f.frequency.setValueAtTime(from, at); f.frequency.exponentialRampToValueAtTime(till, at + length);
    b.connect(f); f.connect(to); b.start(at); b.stop(at + length + 0.2);
  };

  // ---- The chord under everything ----
  const tone = ctx.createBiquadFilter(); tone.type = "lowpass"; tone.frequency.value = 1100; tone.Q.value = 0.4;
  const padLevel = gain(1, padMusic); tone.connect(padLevel);
  const drift = gain(170, tone.frequency); osc("sine", 0.045, drift, now()); // slow breathing
  let pad = null, named = "", step = 0, moveAt = 0;
  // Firefox can't report a fading volume, so each voice remembers its own fade.
  function hush(v, fade) {
    const at = now(), level = v.peak * Math.max(0, Math.min(1, (at - v.from) / v.fade));
    v.g.gain.cancelScheduledValues(at); v.g.gain.setValueAtTime(level, at); v.g.gain.linearRampToValueAtTime(0, at + fade);
    v.os.forEach((o) => o.stop(at + fade + 0.1));
  }
  function voice(i, name, fade) {
    const old = pad.voices[i]; if (old?.name === name) return; if (old) hush(old, fade);
    const at = now(), f = hz(name), peak = i ? 0.5 : 0.3, g = gain(0, place(pad.g, (i % 2 ? 1 : -1) * i * 0.16));
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(peak, at + fade);
    pad.voices[i] = { name, g, peak, from: at, fade, os: [ // small speakers can't play low notes, so add them again higher up
      osc("sawtooth", f, g, at, 0, -6), osc("sawtooth", f * 1.0005, g, at, 0, 7),
      osc("triangle", f * 2, gain(i ? 0.5 : 1.5, g), at), osc("sine", f * 4, gain(i ? 0.16 : 0.5, g), at)] };
  }
  function chord(notes, fade = S.fade, level = 0.17) {
    pad ??= { g: gain(level, tone), voices: [] };
    notes.forEach((n, i) => voice(i, n, fade));
    pad.voices.splice(notes.length).forEach((v) => hush(v, fade));
  }
  const up = (name, by = 1) => name.replace(/\d/, (d) => Number(d) + by);
  // Two voices take turns stepping away and coming home. Every second round the top note lifts an octave,
  // and every fourth round the two top notes do.
  function wander(stage) {
    const home = S.chords[stage], n4 = home.length, round = Math.floor(step / 4), k = step % 4, m = S.moves[stage];
    const [v, n] = m[(round + (k % 2)) % 3], lift = n4 < 3 ? 0 : round % 4 === 3 ? 2 : round % 2;
    voice(v, k < 2 ? up(n, v >= n4 - lift ? 1 : 0) : up(home[v], k === 2 && v >= n4 - lift ? 1 : 0), 1.4);
    if (k === 0) for (let i = n4 - lift; i < n4; i++) if (i !== v) voice(i, up(home[i]), 2.2);
    if (k === 3) home.forEach((h, i) => voice(i, h, 2.2));
    step++;
  }

  // ---- One note per delivery ----
  let ringing = [], marching = false; // the march is in a bright key, so every note joins it
  const scaleOf = (stage) => (stage > 2 && !marching ? S.dark : S.scale);
  const pitch = (fuel, far, stage) => { const scale = scaleOf(stage), up = Math.round((1 - Math.max(0, Math.min(1, far))) * (scale.length * 1.6)); return hz(scale[up % scale.length] + ([5, 4, 3][fuel] + Math.floor(up / scale.length))); };
  function note(fuel, far, stage, x = 0, tune = 0) {
    const at = now() + 0.01; ringing = ringing.filter((t) => t > at); if (ringing.length >= S.voices) return; ringing.push(at + 1.4);
    const f = pitch(fuel, far, stage);
    const v = 0.34 / Math.sqrt(1 + ringing.length * 0.5), to = place(noteBus, x);
    if (tune) osc("sine", f * 2, env(to, at + 0.06, v * 0.5, 0.01, 1.5), at + 0.06, at + 1.8);
    play(fuel, f, at, v, to);
  }
  /** One note on a fuel's own instrument. */
  function play(fuel, f, at, v, to) {
    if (fuel === 0) { // glass
      osc("sine", f, env(to, at, v, 0.005, 1.8), at, at + 2); osc("sine", f * 2, env(to, at, v * 0.22, 0.004, 0.9), at, at + 1.2); osc("sine", f * 5.4, env(to, at, v * 0.05, 0.002, 0.18), at, at + 0.3);
    } else if (fuel === 1) { // breath
      const w = ctx.createBiquadFilter(); w.type = "lowpass"; w.frequency.value = f * 3; const g = env(to, at, v * 1.25, 0.08, 1.3); w.connect(g);
      osc("triangle", f, w, at, at + 1.6, -5); osc("triangle", f, w, at, at + 1.6, 6); hiss(env(to, at, v * 0.1, 0.06, 0.4), at, 0.5, "bandpass", f * 2, f * 2.2, 2);
    } else { // struck metal
      const o = ctx.createOscillator(), depth = env(o.frequency, at, f * 1.5, 0.002, 0.7); o.frequency.value = f; o.connect(env(to, at, v * 1.1, 0.004, 2.4)); osc("sine", f * 3.5, depth, at, at + 2.6); o.start(at); o.stop(at + 2.7);
    }
  }

  // ---- A stream pouring: filtered air that comes and goes ----
  const air = gain(0, lowBus), airTone = ctx.createBiquadFilter(), airSource = ctx.createBufferSource();
  airTone.type = "bandpass"; airTone.frequency.value = 520; airTone.Q.value = 1.1; airSource.buffer = noise; airSource.loop = true; airSource.connect(airTone); airTone.connect(air); airSource.start();
  // ---- The finale's rising wind ----
  const wind = gain(0, padBus), windTone = ctx.createBiquadFilter(), windSource = ctx.createBufferSource();
  windTone.type = "bandpass"; windTone.frequency.value = 300; windTone.Q.value = 2.2; windSource.buffer = noise; windSource.loop = true; windSource.connect(windTone); windTone.connect(wind); windSource.start();

  // ---- The rival star: two bowed notes rubbing against each other, louder as it nears ----
  const bow = gain(0, padBus), bowPan = place(bow, 0), bowTone = ctx.createBiquadFilter(); bowTone.type = "lowpass"; bowTone.frequency.value = 620; bowTone.connect(bowPan);
  let bowing = null, sipAt = 0;

  const thump = (at, f, loud, to = lowBus) => { osc("sine", f, env(to, at, loud, 0.008, 0.26), at, at + 0.4); osc("sine", f * 2, env(to, at, loud * 0.5, 0.006, 0.16), at, at + 0.3); };
  const ease = (p, v, over = 0.4) => p.setTargetAtTime(v, now(), over);
  let beat = 0, over = false;

  // ---- The march: a low pulse, chord notes climbing over it, then a drum ----
  let pulseAt = 0, pulses = 0;
  function march(iron) {
    const gap = 30 / (S.pulse[0] + (S.pulse[1] - S.pulse[0]) * iron), notes = S.rise[Math.min(S.rise.length - 1, Math.floor(iron * S.rise.length))];
    if (pulseAt < now()) { pulseAt = now() + 0.03; }
    while (pulseAt < now() + 0.12) {
      const at = pulseAt, k = pulses++ % 8, strong = k % 2 === 0, loud = 0.42 + 0.58 * iron;
      const low = ctx.createBiquadFilter(); low.type = "lowpass"; low.frequency.value = 420 + 1100 * iron; low.connect(env(lowMusic, at, (strong ? 0.4 : 0.26) * loud, 0.008, gap * 1.5));
      const root = hz(notes[0]) * 2; osc("sawtooth", root, low, at, at + gap * 1.7, -5); osc("sawtooth", root, low, at, at + gap * 1.7, 5); osc("triangle", root * 2, low, at, at + gap * 1.7);
      const high = notes.slice(2), n = high[[0, 1, 2, 3, 2, 3, 1, 2][k] % high.length], f = hz(n) * (iron > 0.5 && k > 3 ? 4 : 2);
      osc("triangle", f, env(place(noteMusic, (k % 4) * 0.3 - 0.45), at, 0.05 + 0.11 * iron, 0.006, 0.5), at, at + 0.7);
      if (strong && iron > 0.12) thump(at, 62, 0.34 + 0.3 * iron, lowMusic);
      if (iron > 0.45 && k % 4 === 2) hiss(env(lowMusic, at, 0.1 + 0.14 * iron, 0.004, 0.16), at, 0.2, "bandpass", 1900, 1300, 0.7);
      if (iron > 0.85) hiss(env(lowMusic, at + gap / 2, 0.1 * iron, 0.004, 0.07), at + gap / 2, 0.1, "bandpass", 2600, 2000, 0.8);
      pulseAt += gap;
    }
  }

  // ---- The menu: one low note and a slow music box. Leaving a run lands here, and igniting a star cuts it off ----
  let inMenu = false, drone = null, boxAt = 0, box = 0, hold = 0;
  const still = () => { for (const g of [air.gain, wind.gain, bow.gain]) { g.cancelScheduledValues(now()); ease(g, 0, 0.15); } };
  const letGo = (fade) => { if (pad) { pad.voices.forEach((v) => hush(v, fade)); pad = null; } named = ""; marching = false; };

  return {
    ctx, master, note,
    /** A comet picks up fuel: a quick sip sliding up toward the note it will ring when it gets home. */
    sip(fuel, far, stage, x) {
      const at = Math.max(now(), sipAt) + 0.005; if (at > now() + 0.2) return; sipAt = at + 0.05;
      const f = pitch(fuel, far, stage) * (fuel === 0 ? 1 : 2), to = place(noteBus, x), o = osc("triangle", f * 0.66, env(to, at, 0.17, 0.012, 0.15), at, at + 0.2);
      o.frequency.exponentialRampToValueAtTime(f, at + 0.09); hiss(env(to, at, 0.1, 0.01, 0.08), at, 0.1, "bandpass", f * 1.5, f * 3, 1.2);
    },
    /** A planet enters its bright arc: a soft bowl. All of them at once adds one more note on top. */
    beat(planet, together) {
      const at = now(), f = hz(S.planets[planet]);
      for (const [m, v, d] of [[1, 0.2, 2.6], [2.01, 0.07, 1.6], [2.98, 0.035, 0.9]]) osc("sine", f * m, env(noteBus, at, v, 0.03, d), at, at + d + 0.2);
      if (together) osc("sine", hz("D5"), env(noteBus, at + 0.12, 0.12, 0.05, 3), at + 0.12, at + 3.4);
    },
    gust() { const at = now(); for (const [x, d] of [[-0.6, 0], [0.6, 0.35]]) { const g = env(place(padBus, x), at + d, 0.5, 1.3, 2.9); hiss(g, at + d, 2, "bandpass", 300, 1200, 0.9); hiss(g, at + d + 2, 2.2, "bandpass", 1200, 300, 0.9); } },
    /** Two upgrades fuse: two notes slide into the home chord, then the low notes land under them. */
    fuse() {
      const at = now();
      for (const [from, to, d, x] of [["E4", "D4", 0.3, -0.5], ["B4", "A4", 0.6, 0.5]]) {
        const o = osc("triangle", hz(from), env(place(noteBus, x), at + d, 0.26, 0.03, 2.8), at + d, at + 3.6);
        o.frequency.setValueAtTime(hz(from), at + 0.9); o.frequency.exponentialRampToValueAtTime(hz(to), at + 1.2);
      }
      for (const [n, v] of [["D2", 0.5], ["A2", 0.34], ["D3", 0.26]]) { osc("sine", hz(n), env(lowBus, at + 1.2, v, 0.02, 2.6), at + 1.2, at + 4); osc("triangle", hz(n) * 2, env(noteBus, at + 1.2, v * 0.35, 0.02, 2), at + 1.2, at + 3.4); }
      osc("sine", hz("D5"), env(noteBus, at + 1.22, 0.24, 0.01, 2.6), at + 1.22, at + 4); hiss(env(padBus, at + 1.15, 0.16, 0.05, 1.4), at + 1.15, 1.5, "bandpass", 2600, 400, 0.7);
    },
    /** Clouds swept into the disk: one quick rising note for each. */
    swept(count) { const at = now(); hiss(env(noteBus, at, 0.13, 0.2, 0.7), at, 0.9, "bandpass", 350, 1700, 1.2); ["D4", "A4", "D5", "F#5"].slice(0, count).forEach((n, i) => osc("triangle", hz(n), env(place(noteBus, i * 0.4 - 0.4), at + i * 0.11, 0.17, 0.01, 0.9), at + i * 0.11, at + 1.3 + i * 0.11)); },
    mute(off) { ease(master.gain, off ? 0 : S.volume, 0.05); },
    /** 0 to 1 each. Squared, so the slider's middle sounds like the middle. */
    levels(music, fx) { musicLevel.forEach((p) => ease(p, music ** 2, 0.05)); fxLevel.forEach((p) => ease(p, fx ** 2, 0.05)); },
    pause(on) { ease(muffle.frequency, on ? 420 : 18000, 0.15); },
    // ---- Cues: what the game used to say in words. A fuel speaks in its own instrument: up a fifth, it has arrived. Down a fifth, it's needed ----
    call(fuel, arrived, x = 0, wait = 0) {
      const at = now() + 0.01 + wait, to = place(noteBus, x), low = hz(S.calls[fuel][0]), high = hz(S.calls[fuel][1]);
      (arrived ? [[low, 0], [high, wait > 1 ? 1.4 : 1.25]] : [[high, 0], [low, 0.22]]).forEach(([f, d]) => play(fuel, f, at + d, 0.3, to));
    },
    /** Something can't be done. */
    no() { const at = now(); for (const d of [0, 0.08]) { const w = ctx.createBiquadFilter(); w.type = "lowpass"; w.frequency.value = 420; w.connect(env(noteBus, at + d, 0.3, 0.004, 0.09)); osc("triangle", hz("D3"), w, at + d, at + d + 0.14); osc("triangle", hz("D4"), w, at + d, at + d + 0.14); } },
    /** A loop starts sliding into the black hole. */
    sink() { const at = now(), o = osc("triangle", hz("D4"), env(noteBus, at, 0.26, 0.05, 1.2), at, at + 1.4); o.frequency.exponentialRampToValueAtTime(hz("D3"), at + 1.1); },
    /** A new stage: the top note of its chord, in the music box's voice. */
    stage(n) { const at = now() + 0.02, f = hz(up(S.chords[n].at(-1))); osc("sine", f, env(noteMusic, at, 0.24, 0.004, 3), at, at + 3.2); osc("sine", f * 2.01, env(noteMusic, at, 0.04, 0.003, 1.2), at, at + 1.4); },
    /** The opening: gravity presses in, burning pushes back, the fuel runs down, clouds bloom, comets arrive. */
    press() { const at = now(); for (const [n, v] of [["D2", 0.5], ["D3", 0.16]]) osc(n === "D2" ? "sine" : "triangle", hz(n), env(lowBus, at, v, 1.6, 0.7), at, at + 2.5); },
    push() { const at = now(); for (const [n, v] of [["D3", 0.3], ["A3", 0.22], ["D4", 0.2]]) osc("triangle", hz(n), env(noteBus, at, v, 0.15, 2), at, at + 2.4); },
    heart() { const at = now(); for (const d of [0.7, 1.8]) { thump(at + d, 90, 0.5); thump(at + d + 0.17, 80, 0.34); } },
    bloom(count) { const at = now() + 0.02; for (let i = 0; i < count; i++) play(0, hz(["D5", "E5", "A5"][i % 3]), at + i * 0.25, 0.26, place(noteBus, i * 0.5 - 0.5)); },
    arrive2() { this.launch(0.5, -0.4, 0); setTimeout(() => this.launch(0.3, 0.4, 0), 300); },
    /** The five stages of a star's life, one note each. */
    five() { const at = now() + 0.2; ["D4", "E4", "F#4", "A4", "D5"].forEach((n, i) => { osc("sine", hz(n), env(noteBus, at + i * 0.4, 0.2, 0.004, 1.6), at + i * 0.4, at + i * 0.4 + 1.8); }); },
    launch(far, x, stage) { // every tap answers: a breath of air and a soft pluck at the orbit's own pitch
      const at = now(), to = place(noteBus, x), scale = scaleOf(stage), up = Math.round((1 - Math.max(0, Math.min(1, far))) * 8), f = hz(scale[up % 5] + (4 + Math.floor(up / 5)));
      hiss(env(to, at, 0.12, 0.05, 0.45), at, 0.5, "bandpass", 500, 2400 - 1200 * far, 1.6); osc("triangle", f, env(to, at, 0.16, 0.004, 0.5), at, at + 0.7);
    },
    pick() { const at = now(); ["A4", "E5"].forEach((n, i) => osc("sine", hz(n), env(noteBus, at + i * 0.07, 0.2, 0.005, 0.9), at + i * 0.07, at + 1.2)); },
    land(lost) { const at = now(), o = osc("sine", 120, env(lowBus, at, 0.6, 0.01, 1.1), at, at + 1.3); o.frequency.exponentialRampToValueAtTime(42, at + 0.6); const p = osc("triangle", 240, env(lowBus, at, 0.22, 0.01, 0.5), at, at + 0.7); p.frequency.exponentialRampToValueAtTime(90, at + 0.4); hiss(env(lowBus, at, lost ? 0.16 : 0.09, 0.01, 0.6), at, 0.7, "lowpass", 900, 160, 0.5); },
    // Two close notes, rising. They beat against each other. During the march they rise in harmony.
    flare(warn) { const at = now(), g = gain(0, noteBus); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.055, at + warn); g.gain.linearRampToValueAtTime(0, at + warn + 0.5); for (const f of [hz("A4"), hz("A4") * (marching ? 1.5 : 1.013)]) { const o = osc("triangle", f, g, at, at + warn + 0.6); o.frequency.linearRampToValueAtTime(f * 1.335, at + warn); } },
    swell() { const at = now(); hiss(env(padBus, at, 0.12, 0.9, 2.6), at, 3.4, "bandpass", 180, 1500, 0.8); thump(at + 0.85, 62, 0.5); },
    /** Called every frame with what's true right now. Returns true on each heartbeat, so the picture can beat with it. */
    live({ stage, iron, low, empty, pouring, orbits, quiet, waiting, rival, hush: dip, hole }) {
      if (over || inMenu || now() < hold) return;
      if (hole) iron = 0.99; // the black hole holds the march on its last chord, until the quasar resolves it
      marching = iron > 0;
      if (marching && !quiet && !waiting) march(iron);
      const key = iron > 0 ? `iron${Math.min(S.rise.length - 1, Math.floor(iron * S.rise.length))}` : `stage${stage}`;
      if (key !== named) {
        chord(iron > 0 ? S.rise[Number(key.slice(4))] : S.chords[stage], iron > 0 ? 0.35 : named ? S.fade : 1.2);
        named = key; step = 0; moveAt = now() + S.every[stage] + 2;
      } else if (!iron && now() > moveAt) { wander(stage); moveAt = now() + S.every[stage]; }
      if (rival && !bowing) bowing = [["Eb3", 0], ["Eb3", 1.5], ["Bb2", 0.6]].map(([n, off]) => osc("sawtooth", hz(n) + off, gain(0.33, bowTone), now()));
      if (!rival && bowing) { const gone = bowing; bowing = null; gone.forEach((o) => o.stop(now() + 2.5)); }
      ease(bow.gain, rival && !quiet ? 0.1 + 0.34 * rival.near : 0, 0.5); if (rival) ease(bowPan.pan, Math.max(-0.8, Math.min(0.8, rival.x)), 0.3);
      ease(tone.frequency, 950 + 110 * stage + 60 * Math.min(8, orbits) + 2600 * iron ** 2, 0.8);
      ease(padLevel.gain, ((quiet ? 0.6 : 1) * (iron ? 1 : 1.35 - 0.09 * S.chords[stage].length) + 0.35 * iron) * (dip ? 0.45 : 1), 0.8);
      ease(air.gain, quiet ? 0 : Math.min(0.16, pouring * 0.07), 0.25);
      ease(wind.gain, quiet ? 0 : 0.16 * iron ** 2, 0.4); ease(windTone.frequency, 260 + 2400 * iron ** 2, 0.4);
      if (!quiet && (marching ? empty : low || empty) && now() > beat) { beat = now() + 60 / (empty ? 110 : 55); thump(now() + 0.01, 90, empty ? 0.5 : 0.3); thump(now() + 0.17, 80, empty ? 0.34 : 0.2); return true; }
    },
    supernova(silence) {
      over = true; marching = false; const at = now(), boom = at + silence;
      all.gain.cancelScheduledValues(at); all.gain.setValueAtTime(1, at); all.gain.linearRampToValueAtTime(0, at + 0.22); all.gain.setValueAtTime(0, boom - 0.02); all.gain.linearRampToValueAtTime(1, boom);
      air.gain.cancelScheduledValues(at); wind.gain.cancelScheduledValues(at); ease(air.gain, 0, 0.05); ease(wind.gain, 0, 0.05);
      ease(bow.gain, 0, 0.05); if (pad) { pad.voices.forEach((v) => hush(v, 0.3)); pad = null; }
      tone.frequency.cancelScheduledValues(at); tone.frequency.setValueAtTime(4200, boom); tone.frequency.setTargetAtTime(1100, boom + 0.3, 2.6); padLevel.gain.cancelScheduledValues(at); padLevel.gain.setValueAtTime(1, boom);
      const sub = osc("sine", 110, env(lowBus, boom, 0.9, 0.01, 2.6), boom, boom + 3); sub.frequency.exponentialRampToValueAtTime(32, boom + 1.4);
      hiss(env(lowBus, boom, 0.5, 0.01, 3.2), boom, 3.4, "lowpass", 5000, 120, 0.4);
      setTimeout(() => { if (over) chord(S.nova, 0.25, 0.22); }, silence * 1000);
      ["D4", "F#4", "A4", "D5", "F#5", "A5"].forEach((n, i) => osc("triangle", hz(n), env(place(noteMusic, i * 0.24 - 0.6), boom + 0.12 + i * 0.13, 0.17, 0.008, 2.2), boom + 0.12 + i * 0.13, boom + 2.8 + i * 0.13));
      ["D5", "A5", "F#5", "E5", "D6", "A5"].forEach((n, i) => osc("sine", hz(n), env(noteMusic, boom + 1.2 + i * 0.42, 0.1, 0.01, 2.6), boom + 1.2 + i * 0.42, boom + 4.5 + i * 0.42));
    },
    dark() { // the chord sags, dims and leaves one low note
      over = true; const at = now(); for (const g of [air.gain, wind.gain]) { g.cancelScheduledValues(at); ease(g, 0, 0.2); }
      ease(bow.gain, 0, 0.3); if (pad) { pad.voices.forEach((v) => { v.os.forEach((o) => { o.detune.setValueAtTime(0, at); o.detune.linearRampToValueAtTime(-500, at + 3); }); hush(v, 4); }); pad = null; }
      tone.frequency.cancelScheduledValues(at); tone.frequency.setTargetAtTime(160, at, 1.2); thump(at, 70, 0.7); named = "";
      osc("sine", hz("D3"), env(padMusic, at + 2.4, 0.12, 1.4, 5), at + 2.4, at + 9);
    },
    /** The galaxy: whatever was playing dies away, a breath, then the music box. */
    menu(fade = 1.4) {
      if (inMenu) return; inMenu = true; over = false; letGo(fade); still();
      const at = now(); hiss(env(padBus, at, 0.1, 0.5, 1.6), at, 2.2, "bandpass", 1300, 220, 0.8);
      const g = gain(0, padMusic); g.gain.setValueAtTime(0, at + 1.2); g.gain.linearRampToValueAtTime(0.04, at + 4.5);
      drone = { g, os: [osc("sine", hz("D3"), g, at), osc("sine", hz("D3") * 2.003, gain(0.22, g), at), osc("sine", hz("D2"), gain(0.8, g), at)] };
      boxAt = at + 1.9; box = 0; ease(tone.frequency, 1100, 0.5);
    },
    /** Called every frame while the galaxy is showing. */
    idle() {
      if (!inMenu || now() < boxAt) return;
      const at = now() + 0.02, f = hz(S.menu[box++ % S.menu.length]), to = place(noteMusic, Math.sin(box * 2.4) * 0.6);
      osc("sine", f, env(to, at, 0.17, 0.004, 3), at, at + 3.2); osc("sine", f * 2.01, env(to, at, 0.03, 0.003, 1.2), at, at + 1.4); osc("sine", f * 5.4, env(to, at, 0.008, 0.002, 0.2), at, at + 0.3);
      boxAt = now() + [1.15, 1.15, 2.3, 0.6, 1.7][box % 5];
    },
    /** A star is lit: everything stops, a breath in, one deep beat, and its first two notes. */
    again() {
      const at = now(); over = false; inMenu = false; letGo(0.25); still(); hold = at + 0.75;
      if (drone) { const d = drone; drone = null; d.g.gain.cancelScheduledValues(at); d.g.gain.setTargetAtTime(0, at, 0.06); d.os.forEach((o) => o.stop(at + 0.6)); }
      hiss(env(padBus, at + 0.05, 0.3, 0.6, 0.12), at + 0.05, 0.7, "bandpass", 260, 2600, 0.9); thump(at + 0.75, 58, 0.8);
      for (const [n, v] of [["D3", 0.3], ["A3", 0.2], ["D4", 0.12]]) osc("triangle", hz(n), env(noteMusic, at + 0.75, v, 0.01, 2.4), at + 0.75, at + 3.4);
    },
    /** The galaxy's ending begins: whatever was playing dies away. */
    finale() { over = true; inMenu = false; letGo(1); still(); ease(tone.frequency, 1100, 0.3); padLevel.gain.cancelScheduledValues(now()); ease(padLevel.gain, 1, 0.3); },
    /** Star n catches fire: the music box, climbing, left to ring. */
    finaleNote(n) {
      const at = now() + 0.01, f = hz(S.finale[n]), last = n === S.finale.length - 1, to = place(noteMusic, Math.sin(n * 2.4) * 0.6), v = last ? 0.24 : 0.17, long = last ? 5 : 4;
      osc("sine", f, env(to, at, v, 0.004, long), at, at + long + 0.2); osc("sine", f * 2.01, env(to, at, v * 0.18, 0.003, 1.4), at, at + 1.6); osc("sine", f * 5.4, env(to, at, v * 0.05, 0.002, 0.2), at, at + 0.3);
      if (last) osc("sine", hz("D3"), env(lowMusic, at, 0.3, 0.02, 3), at, at + 3.2);
    },
    /** The embers drift inward: one low note and a dry rustle, like sand. */
    finaleEmbers() { const at = now(); osc("sine", hz("D2"), env(lowMusic, at, 0.34, 0.6, 3), at, at + 3.8); osc("triangle", hz("D3"), env(lowMusic, at, 0.06, 0.6, 2.6), at, at + 3.4); hiss(env(padBus, at, 0.035, 1, 1.4), at, 2.4, "highpass", 4200, 6000, 0.5); },
    /** The arms light up: one held chord, until the galaxy's own music takes over. */
    finaleChord() { over = true; inMenu = false; letGo(0.5); still(); padLevel.gain.cancelScheduledValues(now()); ease(padLevel.gain, 1, 0.1); ease(tone.frequency, 2200, 1); chord(S.arms, 1.5, 0.2); },
    /** Carries on from a supernova into endless mode. */
    carryOn() { over = false; letGo(2); },
  };
}
