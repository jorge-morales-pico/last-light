// "Crown": a star that really grows, a sky that widens a lot, two more comets every stage,
// a frantic last act while the core turns to iron, and an endless mode after a supernova.
// Stellar wind blows all the fuel outward.
// Switched off for now: planets that keep a beat, and a rival star that steals fuel (see planets and rival in RULES).
// docs/game-design.md is the contract for these rules. Every number lives here, in RULES.
// A comet flies a loop and scoops a little from every cloud it passes, and comes home
// once its loop has nothing left. A stream pours one
// nearby cloud straight in (players see "Siphon"). A pull ("Freefall") drops a whole cloud in at once, then rests.
// Let a layer of the star stay empty and it collapses.
// Some upgrades are halves of a pair. Own both and they fuse into something new.
// Positions are measured from the star, in board units. The state is changed in place.

export const RULES = {
  difficulty: 1, // the one dial: every fuel burns this many times as fast
  tick: 1 / 30, // seconds per step, so the same seed and moves always give the same run
  halfWidth: 168, // the board at the start, measured from the star
  halfHeight: 240,
  nearest: 0.56, // how close a comet passes to the star's center, as a share of its radius
  clear: 58, // a loop reaches at least this far past the star's edge. Grows with the clouds
  tug: 1.5, // how much faster comets fly in a wider sky. 1.5 keeps laps about as long in every stage
  pace: 0.015, // lap time = pace * (loop size) ^ 1.5, as real orbits do
  cloudSize: 17,
  cloudGas: 5,
  firstGas: 5, // the first clouds run dry early, to teach moving a loop
  cloudGap: 52, // clouds keep this far apart
  layer: 10, // gas a full layer holds
  start: 8,
  grace: 8, // seconds a layer can stay empty before the star collapses. Won back at the same rate
  comets: 2,
  bulge: 0.9, // seconds the star takes to swell when a stage begins
  widen: 3.6, // seconds until the view has pulled back to match
  swell: 0.6, // how much of the widening the star and clouds keep up with
  stream: { reach: 112, touch: 23, flow: 0.95, speed: 130 }, // reach from the star's edge, how far a cloud spreads from its middle, gas a second, how fast it extends
  pull: { speed: 45, rest: 10 }, // how fast a cloud falls, seconds of rest after it lands
  // What each stage adds, and what choosing one more of something gives.
  brings: [{}, { comet: 2, stream: 1 }, { comet: 2, pull: 1 }, { comet: 2 }, { comet: 2 }],
  gives: { comet: 1, stream: 1, pull: 1 },
  haul: 1, // gas taken from each cloud on each pass
  fuels: 3,
  // view: how wide the sky is. star: its radius. clouds: how many of each fuel the sky aims for.
  // every: seconds between new clouds.
  stages: [
    { name: "Hydrogen", seconds: 55, fuels: 1, burn: 0.17, view: 1, star: 39, clouds: 3, every: 3 },
    { name: "Helium", seconds: 80, fuels: 2, burn: 0.19, view: 1.45, star: 71, clouds: 3, every: 2.4 },
    { name: "Carbon", seconds: 95, fuels: 3, burn: 0.3, view: 2.1, star: 118, clouds: 3, every: 2 },
    { name: "Oxygen", seconds: 110, fuels: 3, burn: 0.49, view: 2.9, star: 188, clouds: 3, every: 1.8 },
    { name: "Silicon", seconds: 110, fuels: 3, burn: 0.75, view: 4, star: 292, clouds: 4, every: 1.6 },
  ],
  // The end of the last stage: the core turns to iron, and everything speeds up until it blows.
  iron: { lasts: 35, burn: 0.7, speed: 0.5, flareEvery: 7, warn: 3, flares: 5 },
  // periods: seconds per orbit, in simple ratios so the planets keep meeting. arcs: the share of each orbit that's bright.
  // more: extra fuel a comet carries for each planet in its arc when it left. out: how far past the star the first
  // one circles. gaps: how much wider each next orbit is, as the periods demand. arrive: the stage each turns up in, halfway.
  planets: { periods: [6, 9, 12], arcs: [0.333, 0.278, 0.25], more: 0.5, out: 52, gaps: [1, 1.31, 1.587], arrive: [] }, // arrive was [1, 3, 4]. Switched off for now
  hazards: { from: 2, first: 25, every: [0, 0, 30, 26, 22], iron: 10, endless: 18 }, // seconds between them
  rival: { on: false, warn: 5, lasts: 20, reach: 90, flow: 0.5, off: 0.64 }, // off: how far out it passes, as a share of the board
  wind: { from: 3, warn: 4, lasts: 4, push: 17 }, // how fast it blows fuel outward
  flare: { from: 1, every: 34, oftenEvery: 15, times: 2.2, warn: 8, lasts: 14 },
  endless: { climb: 0.009, points: 10 }, // how much faster the star burns each second, score for each unit of fuel burned
  rerolls: 2, // for the whole run
  convoy: { more: 0.2, most: 3 }, // extra carried for each other comet on the same loop, and how many count
  split: { at: 2, share: 0.5, gap: 0.05, drain: 0.4 }, // clouds crossed before it breaks, what the fragment copies, how far behind it flies
  meteor: { at: 1, most: 2, share: 0.75, drain: 0.2, cost: 0.6, speed: 1.7 }, // clouds between breaks, fragments each comet can keep
  siphon: { reach: 130, flow: 1, rich: 2 }, // how far past its cloud a stream reaches, how fast it pours that one, how much further that gas goes
  whirl: { reach: 150, speed: 20, stop: 44, far: 0.4 }, // how far it's felt, how fast clouds move, how close they get, extra stream reach
  disk: { near: 2, reach: 150, most: 7, rich: 1.2, out: 45, speed: 55, turn: 0.5, flow: 0.4 }, // neighbors swept in, clouds it holds, how much richer they get, distance from the star's edge, flow per cloud
  // A second star. It circles the first and burns one fuel of its own, whatever comets bring.
  // burn: its share of the stage's burn. sip: what a comet takes from the main star for it. spare: the share a layer must keep.
  mate: { on: false, layer: 10, start: 7, period: 110, size: 19, burn: 0.4, sip: 1.5, spare: 0.3 },
  shock: 4, // seconds the rush lasts after a pull lands
  after: { comets: 1.6, streams: 2 }, // how many times as fast things go in that rush
  cluster: { reach: 130, share: 0.6 }, // how far from the pulled cloud a second one can be, and how much of it arrives
  chain: { links: 1, share: 0.35, rest: 12 }, // clouds that follow each pull in, one after another
  sail: { speed: 1.6, every: 24, lasts: 6, warn: 2 }, // comets in the wind, and how often it blows once you have a sail
  slip: 4, // most comets the wind sends out at once
  catalyst: 0.35, // extra from fuel that goes to the lowest layer
  flareGain: 0.7, // gas a second a flaring layer gains with Flare star
  flareSoon: 2, // seconds of notice for a flare that helps, instead of flare.warn
  spill: 0.5, // how much of the fuel that doesn't fit turns into the next fuel, with Overflow
  watch: { flow: 0.05, most: 8, hold: 3 }, // gas a second each resting comet gathers with Night watch, how many count, and the least seconds before it turns to another fuel
  // Two whole stars, side by side, each burning its own fuel. Every comet, siphon and freefall serves the star nearer its cloud.
  // gap: each star's distance from the middle, as a share of the board's half height. size: radius next to a lone star.
  // burn: how fast each one burns, next to a lone star.
  pair: { on: false, gap: 0.47, size: 0.68, burn: 0.62 },
  // The last star: so massive that its iron core collapses into a black hole, which only shines while it's fed.
  // short: how much of each stage before the last it lives, since the most massive stars have the shortest lives.
  // calm: seconds before it starts to fade. seconds: how long it must shine. light: what it starts with, and holds.
  // drain: light lost a second, climbing each second by climb. pull: how fast it drags clouds in. swallowed: the share of a
  // swallowed cloud that becomes light. size: its radius. every: seconds between new clouds.
  // The nursery: a cloud nothing takes from grows by grow times its starting gas each second, up to most times it.
  // A comet takes up to 1 + haul times more from a fully ripe cloud, and a ripe cloud is wider by up to size.
  // Clouds there start with only start times the usual gas.
  nursery: { on: false, start: 0.4, grow: 0.04, most: 2.5, haul: 1, size: 0.44 },
  hole: { on: false, short: 0.7, calm: 3, seconds: 50, start: 20, most: 30, drain: 6, climb: 0.022, pull: 11, swallowed: 0.15, size: 46, every: 0.8,
    // The point of no return. Comets bring up to 1 + hot times the light from loops that end close in, inside zone times the
    // hole's size, but gravity drags every loop's end in at drag times a cloud's pace, and a comet whose loop reaches the hole is lost.
    // warn: how close to the hole, in its sizes past the nearest a loop can be, a loop's end counts as falling in.
    // hold: seconds after the collapse before its light starts to fade, so the first comets can reach it.
    // mend: how many dark seconds it wins back for each second it shines.
    hot: 2, zone: 4, drag: 0.3, warn: 1.2, hold: 5, mend: 2,
    // Each unit of light it takes widens it by this share, and its pull grows with it.
    grow: 0.0025 },
  swirl: 0, // how fast the wind carries fuel around the star, in radians a second. Only on some stars
};

// A twist is hardest while you own little, so these begin gentler and end harsher.
const soften = (R) => R.stages.forEach((g, i) => { g.burn *= [0.85, 0.8, 0.95, 1.1, 1.12][i]; });
// Each kind of star changes one thing. A star on the map has one or two of these.
export const TWISTS = {
  cold: { text: "Comets fly much slower, but carry more", set(R) { R.pace *= 1.6; R.haul *= 1.7; soften(R); } },
  windy: { text: "The wind never rests", set(R) { R.wind.from = 0; R.wind.push = 22; R.hazards.first = 12; R.hazards.every = [17, 17, 16, 15, 14]; soften(R); } },
  wild: { text: "Flares come one after another", set(R) { R.flare.every = 15; R.flare.oftenEvery = 9; } },
  giant: { text: "Big and hungry, and every stage is short", set(R) {
    R.comets = 4;
    R.stages.forEach((g, i) => { g.seconds = Math.round(g.seconds * 0.65); g.burn *= 1.25; if (!i) Object.assign(g, { star: 58, view: 1.25 }); });
  } },
  sparse: { text: "Few clouds, but each one is rich", set(R) { R.cloudGas *= 2.1; R.firstGas *= 2; R.stages.forEach((g) => { g.clouds -= 1; g.every *= 1.9; }); soften(R); } },
  twin: { text: "A second star to feed. Tap it to send comets there", set(R) { R.mate.on = true; R.comets = 3; soften(R); } },
  // Loops become nets: they stay out, and catch whatever drifts through them.
  swirl: { text: "The wind blows in circles and carries the fuel around the star", set(R) { R.swirl = 0.03; R.haul *= 1.15; soften(R); } },
  pair: { text: "Two stars, each with its own fuel. Whatever you send goes to the nearer one", set(R) {
    R.pair.on = true; R.comets = 3; R.stages.forEach((g) => { g.star = Math.round(g.star * R.pair.size); g.clouds += 1; g.every *= 0.85; }); soften(R);
  } },
  nursery: { text: "Clouds you leave alone grow richer", set(R) { R.nursery.on = true; } },
  hole: { text: "So massive that its iron core collapses into a black hole", set(R) { R.hole.on = true; R.stages.forEach((g, i) => { if (i < R.stages.length - 1) g.seconds = Math.round(g.seconds * R.hole.short); }); } },
};
// Second light: once every star is alight, each can be lit again with one more twist on top of its own.
// First light has none of its own, so it gets two. Listed by the star's own twists.
export const SECOND = {
  "": ["cold", "sparse"], cold: ["giant"], windy: ["wild"], wild: ["cold"], giant: ["windy"], twin: ["windy"], sparse: ["nursery"],
  swirl: ["wild"], nursery: ["windy"], "sparse,windy": ["wild"], pair: ["wild"], hole: ["cold"],
};
/** Every twist a star has the second time it's lit. */
export const secondOf = (twists) => [...twists, ...SECOND[twists.join()]];
const PLAIN = structuredClone(RULES);
/** Puts the rules back to normal, then adds these twists. Call it before newRun. */
export function useTwists(twists = []) {
  Object.assign(RULES, structuredClone(PLAIN));
  for (const t of twists) TWISTS[t].set(RULES);
}

// once: can only be taken one time. needs: only offered once you own that vehicle.
// pairs: upgrades that make each other stronger.
export const GIFTS = {
  comet: { name: "Another comet", text: "One more to send around the clouds." },
  stream: { name: "Another siphon", text: "One more to pour in nearby clouds.", needs: "stream" },
  pull: { name: "Another freefall", text: "One more to drop in whole clouds.", needs: "pull" },

  convoy: { name: "Convoy", text: "When loops pass through the same cloud, each comet carries more from it.", once: true, pairs: ["mixed"] },
  split: { name: "Split", text: "Comets break in two after crossing 2 clouds.", once: true, pairs: ["mixed"] },
  mixed: { name: "Mixed cargo", text: "Extra fuel from laps through 2 or more clouds.", once: true, pairs: ["convoy", "split"] },
  boom: { name: "Boomerang", text: "Comets with nothing left find one more loop themselves.", once: true, pairs: [] },
  sail: { name: "Solar sail", text: "Wind comes often, speeds up comets and leaves fuel alone.", once: true, later: true, pairs: [] },
  siphon: { name: "Twin siphon", text: "Siphons also pour a second cloud, which counts double.", once: true, needs: "stream", pairs: ["after"] },
  whirl: { name: "Whirlpool", text: "Siphons reach farther and drag clouds closer.", once: true, needs: "stream", pairs: ["after"] },
  cluster: { name: "Cluster", text: "Each freefall drops in a second cloud too.", once: true, needs: "pull", pairs: ["overflow"] },
  after: { name: "Aftershock", text: "Comets and siphons rush after a freefall lands.", once: true, needs: "pull", pairs: ["siphon", "whirl"] },
  often: { name: "Stormy star", text: "Far more flares. Risky on its own.", once: true, flares: true, pairs: [] },
  harvest: { name: "Flare harvest", text: "Flaring fuels gain extra from every delivery.", once: true, flares: true, pairs: ["overflow"] },
  overflow: { name: "Overflow", text: "Half of what doesn’t fit turns into the next fuel: hydrogen to helium, helium to carbon.", once: true, later: true, pairs: ["cluster", "harvest"] },
  catalyst: { name: "Catalyst", text: "Your lowest fuel gains extra from everything.", once: true, later: true, pairs: ["overflow"] },
  watch: { name: "Night watch", text: "Comets at rest gather stray gas for your lowest fuel.", once: true, pairs: ["catalyst"] },
  gasp: { name: "Last gasp", text: "Comets, siphons and freefalls double in speed while a fuel is empty.", once: true, pairs: [] },
};

// Own both halves and they fuse.
export const FUSIONS = {
  meteor: { name: "Meteor shower", text: "Faster comets split at every cloud and use less fuel.", of: ["convoy", "split"] },
  disk: { name: "Accretion disk", text: "Pour one cloud and its neighbors follow it into a ring that feeds the star.", of: ["siphon", "whirl"] },
  chain: { name: "Chain reaction", text: "After a freefall lands, a cloud of your lowest fuel follows it in. Freefall then rests 12 seconds instead of 10.", of: ["cluster", "after"] },
  flare: { name: "Flare star", text: "Flares fill their fuel instead of burning it.", of: ["often", "harvest"] },
  slip: { name: "Slipstream", text: "Wind sends waiting comets out by itself.", of: ["sail", "boom"] },
};
/** The fusion an upgrade is half of, with its other half. */
export function fusionOf(gift) {
  const id = Object.keys(FUSIONS).find((f) => FUSIONS[f].of.includes(gift));
  return id ? { id, ...FUSIONS[id], other: FUSIONS[id].of.find((g) => g !== gift) } : null;
}

// [what an upgrade adds alone, what each partner you own adds on top]. 0.5 means half as much again.
export const POWER = {
  mixed: [0.25, 0.25], harvest: [0.5, 0.5],
};

// Small seeded generator, so the same seed always gives the same run.
function random(s) {
  const n = (s.seed = (s.seed + 0x6d2b79f5) | 0);
  let t = Math.imul(n ^ (n >>> 15), 1 | n);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** How big the star and clouds are drawn, next to the start. They grow slower than the sky. */
export const sizeAt = (view, R = RULES) => view ** R.swell;

/** How far the board reaches from the star, sideways and up. Turning the phone swaps them. */
export const halfW = (s, R = RULES) => (s.turned ? R.halfHeight : R.halfWidth) * s.view;
export const halfH = (s, R = RULES) => (s.turned ? R.halfWidth : R.halfHeight) * s.view;
const quarter = (x, y, n) => (n > 0 ? [y, -x] : n < 0 ? [-y, x] : [x, y]);
/** Turns the whole board with the phone: 0 is upright, 1 and -1 are on its sides. Nothing about the run changes. */
export function turnBoard(s, to) {
  while (s.turned !== to) {
    const n = Math.sign(to - s.turned), spin = (o) => { [o.x, o.y] = quarter(o.x, o.y, n); };
    const loops = new Map(), turned = (l) => {
      if (!loops.has(l)) { const [x, y] = quarter(l.x, l.y, n), [ux, uy] = quarter(l.ux, l.uy, n), [ox, oy] = quarter(l.ox ?? 0, l.oy ?? 0, n); loops.set(l, { ...l, x, y, ux, uy, ox: ox + 0, oy: oy + 0 }); }
      return loops.get(l);
    };
    [...s.clouds, ...s.falling, ...s.disk, ...s.pulls.map((p) => p.cloud).filter(Boolean)].forEach(spin);
    if (s.mate) spin(s.mate);
    for (const o of s.suns ?? []) spin(o);
    for (const c of s.disk) c.angle -= (n * Math.PI) / 2;
    for (const c of [...s.comets, ...s.shards]) if (c.loop) c.loop = turned(c.loop);
    for (const c of s.comets) if (c.pending?.loop) c.pending.loop = turned(c.pending.loop);
    s.turned += n;
  }
}

/** Where each star is. A lone star sits in the middle. A pair sits along the board's long side, and spreads as the sky widens. */
function placeSuns(s, R) {
  if (!s.suns || s.suns.length < 2) return;
  const d = R.pair.gap * R.halfHeight * s.view;
  [[0, -d], [0, d]].forEach(([x, y], i) => { [s.suns[i].x, s.suns[i].y] = quarter(x, y, s.turned); });
}
/** Which star is nearer this point. */
export const nearSun = (s, x, y) => (s.suns?.length > 1 && Math.hypot(x - s.suns[1].x, y - s.suns[1].y) < Math.hypot(x - s.suns[0].x, y - s.suns[0].y) ? 1 : 0);
const sunOf = (s, i = 0) => s.suns?.[i] ?? { x: 0, y: 0 };
/** A star's fuel: its layers and how long each has been empty. */
export const fuelsOf = (s, i = 0) => (i && s.suns ? s.suns[i] : s);

/** The closest a loop's end or a cloud can sit to the star. */
export const rim = (s, R = RULES) => s.star + R.clear * sizeAt(s.view, R);

/** The loop whose far end is at (x, y), kept on the board. The star sits at one focus. */
export function loopTo(s, x, y, R = RULES, sun = nearSun(s, x, y)) {
  const { x: ox, y: oy } = sunOf(s, sun);
  let far = Math.hypot(x - ox, y - oy) || 1;
  const ux = (x - ox) / far, uy = (y - oy) / far;
  // New clouds already fill the stage's full sky while the view is still pulling back, so loops can reach that far too.
  const ahead = stageOf(s, R).view / s.view;
  far = Math.min(Math.max(far, rim(s, R)),
    (halfW(s, R) * ahead - Math.sign(ux) * ox) / Math.max(Math.abs(ux), 1e-6),
    (halfH(s, R) * ahead - Math.sign(uy) * oy) / Math.max(Math.abs(uy), 1e-6));
  const near = s.star * R.nearest, size = (far + near) / 2;
  return { x: ox + ux * far, y: oy + uy * far, far, size, e: (far - near) / (far + near), ux, uy, ox, oy, sun };
}

/** Where a comet is at a share of its lap. 0 is at the star, 0.5 at the far end. */
export function along(loop, lap) {
  const M = (lap % 1) * 2 * Math.PI;
  let E = M + loop.e * Math.sin(M);
  for (let i = 0; i < 6; i++) E -= (E - loop.e * Math.sin(E) - M) / (1 - loop.e * Math.cos(E));
  const near = loop.size * (Math.cos(E) - loop.e);
  const side = loop.size * Math.sqrt(1 - loop.e ** 2) * Math.sin(E);
  return [(loop.ox ?? 0) - loop.ux * near - loop.uy * side, (loop.oy ?? 0) - loop.uy * near + loop.ux * side];
}

/** Points along a loop, evenly spread around its curve. */
export const outline = (loop, n = 64) => Array.from({ length: n }, (_, i) => {
  const E = (i / n) * 2 * Math.PI;
  const near = loop.size * (Math.cos(E) - loop.e);
  const side = loop.size * Math.sqrt(1 - loop.e ** 2) * Math.sin(E);
  return [(loop.ox ?? 0) - loop.ux * near - loop.uy * side, (loop.oy ?? 0) - loop.uy * near + loop.ux * side];
});

/** The clouds a loop passes through. */
export function crosses(loop, clouds, view = 1, R = RULES) {
  const points = outline(loop);
  return clouds.filter((c) => points.some(([x, y]) => Math.hypot(x - c.x, y - c.y) < R.cloudSize * sizeAt(view, R) * (1 + R.nursery.size * ripeOf(c, R))));
}

export const stageOf = (s, R = RULES) => R.stages[s.stage];
export const has = (s, gift) => s.gifts.includes(gift) || s.fused.includes(gift);
/** How many upgrades you own that work with this one. */
export const partners = (s, gift) =>
  s.gifts.filter((g) => g !== gift && (GIFTS[gift].pairs?.includes(g) || GIFTS[g].pairs?.includes(gift))).length;
/** What an upgrade adds right now, in percent, for those where a number helps. */
export const strength = (s, gift) =>
  POWER[gift] ? Math.round(100 * (POWER[gift][0] + POWER[gift][1] * partners(s, gift))) : null;
/** An upgrade's bonus: its own share, plus more for each partner. 0 if you don't own it. */
const bonus = (s, gift) => (has(s, gift) ? POWER[gift][0] + POWER[gift][1] * partners(s, gift) : 0);
/** How far into the iron act the star is: 0 before it, 1 at the supernova. */
export const ironOf = (s, R = RULES) =>
  s.hole || s.endless !== null || s.stage < R.stages.length - 1 ? 0
    : Math.max(0, Math.min(1, 1 - (stageOf(s, R).seconds - s.stageTime) / R.iron.lasts));
/** Where a planet is in its orbit, from 0 to 1. 0 is the middle of its bright arc. */
export const turnOf = (s, i, R = RULES) => (s.beat / R.planets.periods[i]) % 1;
export const inArc = (s, i, R = RULES) => Math.abs(((turnOf(s, i, R) + 0.5) % 1) - 0.5) < R.planets.arcs[i] / 2;
/** How many planets are in their arcs right now. */
export const inTune = (s, R = RULES) => Array.from({ length: s.planets }, (_, i) => inArc(s, i, R)).filter(Boolean).length;
export const orbitOf = (s, i, R = RULES) => (s.star + R.planets.out * sizeAt(s.view, R)) * R.planets.gaps[i];
export const rivalReach = (s, R = RULES) => R.rival.reach * sizeAt(s.view, R);
export const flaring = (s) => !!s.flare && s.flare.wait <= 0;
export const reachOf = (s, R = RULES) =>
  s.star + R.stream.reach * sizeAt(s.view, R) * (has(s, "whirl") ? 1 + R.whirl.far : 1);

/** A siphon can take a cloud if any part of it is in range. */
export const inReach = (s, cloud, R = RULES) => away(cloud, s) - R.stream.touch * sizeAt(s.view, R) <= reachOf(s, R);

// Everything that speeds a vehicle up, multiplied together.
const gasping = (s) => (has(s, "gasp") && (s.hole ? s.hole.light <= 0 : (s.suns ?? [s]).some((o) => o.layers.some((v, f) => f < stageOf(s).fuels && v <= 0))) ? 2 : 1);
export const cometSpeed = (s, R = RULES) => gasping(s) * (has(s, "meteor") ? R.meteor.speed : 1) * (1 + R.iron.speed * ironOf(s, R)) *
  (has(s, "after") && s.shock > 0 ? R.after.comets : 1) *
  (has(s, "sail") && s.wind && s.wind.wait <= 0 ? R.sail.speed : 1);
/** How many other comets and fragments visit this cloud too. With no cloud, how many fly the same loop. */
export const matesOf = (s, loop, R = RULES, cloud = null) =>
  [...s.comets, ...s.shards].filter((c) => c.loop && (cloud ? crosses(c.loop, [cloud], s.view, R).length
    : Math.hypot(c.loop.x - loop.x, c.loop.y - loop.y) < R.cloudSize * sizeAt(s.view, R))).length - 1;
/** Gas a comet on this loop takes from a cloud. */
/** How ripe a cloud in the nursery is, from 0 when fresh to 1. */
export const ripeOf = (c, R = RULES) => (R.nursery.on ? Math.min(1, Math.max(0, (c.gas / c.full - 1) / (R.nursery.most - 1))) : 0);
export const haulOf = (s, loop, R = RULES, cloud = null) =>
  R.haul * (cloud ? 1 + R.nursery.haul * ripeOf(cloud, R) : 1) * (has(s, "convoy") && loop ? 1 + R.convoy.more * Math.max(0, Math.min(R.convoy.most, matesOf(s, loop, R, cloud))) : 1);
export const streamFlow = (s, R = RULES) => R.stream.flow * gasping(s) * (has(s, "after") && s.shock > 0 ? R.after.streams : 1);

// A bigger star pulls harder, so laps of the same length get quicker as the sky widens.
export const lapTime = (s, loop, R = RULES) =>
  (R.pace * loop.size ** 1.5) / s.view ** R.tug / cometSpeed(s, R);

/** Let players extend their routes before demand reaches the new stage's peak.
 * Existing layers start at the previous rate. A new layer starts at zero.
 * Use the same curve on short giant stages and finish before the iron rush. */
export function stageBurn(s, fuel, R = RULES) {
  const stage = stageOf(s, R);
  if (fuel >= stage.fuels) return 0;
  if (!s.stage) return stage.burn;
  const previous = R.stages[s.stage - 1];
  const start = fuel < previous.fuels ? previous.burn : 0;
  const t = s.stageTime / (stage.seconds * 0.4);
  if (t >= 1) return stage.burn;
  return start + (stage.burn - start) * t * t * (3 - 2 * t);
}

// Introduce the first few flares as smaller surges while players learn new fuels.
export const flareFactor = (s, R = RULES) =>
  1 + (R.flare.times - 1) * (s.stage === 1 ? 0.35 : s.stage === 2 ? 0.65 : 1);

/** How fast one fuel burns right now, in gas per second. */
export const burnOf = (s, fuel, R = RULES, sun = 0) =>
  fuel >= stageOf(s, R).fuels ? 0
    : R.difficulty * (s.suns?.length > 1 ? R.pair.burn : 1) * stageBurn(s, fuel, R) * (1 + R.endless.climb * (s.endless ?? 0)) * (1 + R.iron.burn * ironOf(s, R))
      * (s.flare?.fuel === fuel && (s.flare.sun ?? 0) === sun && s.flare.wait <= 0 ? (has(s, "flare") ? 1 : flareFactor(s, R)) : 1);

/** Where the circling wind takes a point in this many seconds. Its path is an oval that fits the board. */
export function drifted(s, x, y, seconds, R = RULES) {
  const tall = halfH(s, R) / halfW(s, R), a = (R.swirl / s.view ** 0.4) * seconds, c = Math.cos(a), d = Math.sin(a);
  return [x * c - (y / tall) * d, (x * d + (y / tall) * c) * tall];
}
/** How wide the oval through a point is, at its narrowest. */
const ovalOf = (s, x, y, R) => {
  const tall = halfH(s, R) / halfW(s, R);
  return Math.min(1, tall) * Math.hypot(x, y / tall);
};
/** The loop that meets a cloud. When the fuel is moving, it aims for where the cloud will be. */
export function aimAt(s, cloud, R = RULES) {
  const loop = loopTo(s, cloud.x, cloud.y, R);
  return R.swirl ? loopTo(s, ...drifted(s, cloud.x, cloud.y, lapTime(s, loop, R) / 2, R), R) : loop;
}

function addCloud(s, fuel, R) {
  for (let i = 0; i < 60; i++) {
    const { view, star } = stageOf(s, R), size = sizeAt(view, R), from = star + (R.clear + 8) * size;
    let x = (random(s) * 2 - 1) * (R.halfWidth * view - R.cloudSize * size);
    let y = (random(s) * 2 - 1) * (R.halfHeight * view - R.cloudSize * size);
    [x, y] = quarter(x, y, s.turned);
    if (R.swirl && (ovalOf(s, x, y, R) < from || ovalOf(s, x, y, R) > R.halfWidth * view - R.cloudSize * size)) continue;
    if (away({ x, y }, s) < from || (s.mate && Math.hypot(x - s.mate.x, y - s.mate.y) < R.cloudGap * size)) continue;
    if (s.clouds.some((c) => Math.hypot(c.x - x, c.y - y) < R.cloudGap * size)) continue;
    const gas = R.cloudGas * view ** 0.25 * (R.nursery.on ? R.nursery.start : 1); // farther clouds are richer
    s.clouds.push({ id: s.nextId++, x, y, fuel, gas, full: gas });
    return;
  }
}

/** locked: upgrades this player hasn't opened yet. */
export function newRun(seed = 1, { locked = [], turned = 0 } = {}, R = RULES) {
  const s = {
    seed, time: 0, stage: 0, stageTime: 0, nextId: 1,
    layers: Array.from({ length: R.fuels }, () => R.start),
    empty: Array(R.fuels).fill(0), // how close each layer is to collapse, in seconds
    layer: R.layer, view: R.stages[0].view, star: R.stages[0].star, shock: 0,
    endless: null, score: 0, // seconds into endless mode, or null
    total: 0, locked, turned, mate: null, suns: null, hole: null, watched: null, watchedAt: 0, watchedSun: 0, // points for fuel burned all run long, and the second star
    clouds: [], cloudWait: R.stages[0].every, streams: [], pulls: [],
    comets: Array.from({ length: R.comets }, newComet),
    shards: [], disk: [], rerolls: R.rerolls, // fragments of comets, clouds circling the star
    flare: null, flareIn: R.flare.every * 0.6, halfway: false, iron: false,
    planets: 0, beat: R.planets.periods[0] / 2, rival: null, wind: null, hazardIn: R.hazards.first, hazards: 0,
    offer: null, shown: [], falling: [], // clouds on their way in without a pull
    gifts: [], fused: [], ending: null, lost: null,
  };
  if (R.mate.on) {
    s.mate = { level: R.mate.start, empty: 0, x: 0, y: 0 };
    placeMate(s, R);
  }
  if (R.pair.on) {
    s.suns = [{ x: 0, y: 0, layers: s.layers, empty: s.empty }, { x: 0, y: 0, layers: [...s.layers], empty: [...s.empty] }];
    placeSuns(s, R);
  }
  for (let i = 0; i < R.stages[0].clouds; i++) addCloud(s, 0, R);
  for (const c of s.clouds) c.gas = R.firstGas * (R.nursery.on ? R.nursery.start : 1);
  return s;
}

/** The second star's place: an oval between the first star and the board's edge. */
function placeMate(s, R) {
  const a = (s.time / R.mate.period) * 2 * Math.PI - 0.6, near = rim(s, R), mid = (half) => near + (Math.max(near, half * s.view - R.mate.size * 1.6 * sizeAt(s.view, R)) - near) * 0.5;
  [s.mate.x, s.mate.y] = quarter(mid(R.halfWidth) * Math.cos(a), mid(R.halfHeight) * Math.sin(a), s.turned);
}

const newComet = () => ({ loop: null, lap: 0, cargo: [], seen: [], tune: 0, mate: false });

/** Send a comet around a new loop, or bring it home with null. It starts again from the star. */
export function setLoop(s, comet, loop, mate = false) {
  const c = s.comets[comet];
  // A loaded comet finishes the lap first. A null loop queues a recall.
  if (c.cargo.length) {
    c.pending = { loop, mate };
    return;
  }
  c.pending = null;
  for (const c of s.shards) if (c.of === comet) c.last = true; // its fragments finish their lap
  Object.assign(s.comets[comet], { auto: false, mate, loop, lap: 0, cargo: [], seen: [], tune: loop ? inTune(s) : 0 });
}

/** Send a comet to the second star. It carries fuel there from the first, and follows it round until you move it. */
export function sendToMate(s, comet, R = RULES) {
  setLoop(s, comet, loopTo(s, s.mate.x, s.mate.y, R), true);
}

/** A loop a comet would pick for itself: the richest cloud of whichever fuel is lowest, sharing the work out. */
function wander(s, R) {
  const busy = (c) => s.comets.filter((o) => o.loop && Math.hypot(o.loop.x - c.x, o.loop.y - c.y) < R.cloudSize * sizeAt(s.view, R)).length;
  // With a pair, every star's fuels are in the running, and only clouds nearer that star can feed it.
  const slots = (s.suns ?? [s]).flatMap((o, i) => [...Array(stageOf(s, R).fuels).keys()].map((f) => ({ i, f, v: o.layers[f] })));
  for (const { i, f } of slots.sort((a, b) => a.v - b.v)) {
    const best = s.clouds.filter((c) => (s.hole || c.fuel === f) && (!s.suns || nearSun(s, c.x, c.y) === i) && c.gas > busy(c) * 2).sort((a, b) => busy(a) - busy(b) || b.gas - a.gas)[0];
    if (best) {
      if (!has(s, "slip")) return aimAt(s, best, R);
      // Prefer short laps through several clouds, avoiding already covered routes.
      let route, score = -1;
      for (const target of s.clouds) {
        const loop = aimAt(s, target, R);
        const hit = crosses(loop, s.clouds, s.view, R);
        if (!hit.some(c => c.fuel === f && c.gas > busy(c) * 2)) continue;
        const value = hit.reduce((sum, c) => sum + Math.min(c.gas, R.haul) *
          (c.fuel === f ? 2 : 1) / (1 + busy(c)), 0) / lapTime(s, loop, R);
        if (value > score) { score = value; route = loop; }
      }
      return route ?? loopTo(s, best.x, best.y, R);
    }
  }
  return null;
}

/** How far a cloud is from the star, or from the nearer one of a pair. */
export const away = (cloud, s = null) => { const o = s ? sunOf(s, nearSun(s, cloud.x, cloud.y)) : { x: 0, y: 0 }; return Math.hypot(cloud.x - o.x, cloud.y - o.y); };
/** How far a cloud is from one star in particular. */
const awayFrom = (s, cloud, i) => { const o = sunOf(s, i); return Math.hypot(cloud.x - o.x, cloud.y - o.y); };

/** Pour a cloud into the star. A free stream goes first, or else the one with least left to pour. */
export function pour(s, cloud, R = RULES) {
  if (!s.streams.length || !inReach(s, cloud, R)) return false;
  if (s.streams.some((v) => v.cloud === cloud.id)) return false;
  const left = (v) => s.clouds.find((c) => c.id === v.cloud)?.gas ?? -1;
  const v = [...s.streams].sort((a, b) => left(a) - left(b))[0];
  Object.assign(v, { cloud: cloud.id, length: 0, pouring: false, sun: nearSun(s, cloud.x, cloud.y) });
  return true;
}

/** Drop a whole cloud into the star. Nothing else can use it once it falls. */
export function pull(s, cloud) {
  const v = s.pulls.find((p) => !p.cloud && p.rest <= 0);
  if (!v) return false;
  drop(s, cloud, v);
  return true;
}

/** Starts a cloud falling. With Cluster, another nearby one falls too. */
function drop(s, cloud, v, links = RULES.chain.links, R = RULES) {
  const take = (c) => { s.clouds = s.clouds.filter((o) => o !== c); return c; };
  const sun = nearSun(s, cloud.x, cloud.y);
  if (v) { v.cloud = take(cloud); v.sun = sun; }
  else s.falling.push(Object.assign(take(cloud), { links, gas: cloud.gas * R.chain.share, sun }));
  if (!has(s, "cluster") || !v) return;
  const used = stageOf(s, R).fuels, room = (f) => fuelsOf(s, sun).layers[f] / s.layer;
  const near = s.clouds.filter((c) => Math.hypot(c.x - cloud.x, c.y - cloud.y) < R.cluster.reach * sizeAt(s.view, R))
    .sort((a, b) => (a.fuel < used && b.fuel < used ? room(a.fuel) - room(b.fuel) : 0))[0];
  if (near) s.falling.push(Object.assign(take(near), { links: -1, gas: near.gas * R.cluster.share, sun }));
}

function addVehicles(s, kinds) {
  for (let i = 0; i < (kinds.comet ?? 0); i++) s.comets.push(newComet());
  for (let i = 0; i < (kinds.stream ?? 0); i++) s.streams.push({ cloud: null, length: 0, pouring: false });
  for (let i = 0; i < (kinds.pull ?? 0); i++) s.pulls.push({ cloud: null, rest: 0 });
}

export function take(s, gift, R = RULES) {
  if (!s.offer?.includes(gift)) throw new Error("Not on offer.");
  if (R.gives[gift]) addVehicles(s, { [gift]: R.gives[gift] });
  if (gift === "sail") s.hazardIn = Math.min(s.hazardIn, 4);
  s.gifts.push(gift);
  s.offer = null;
  const fusion = fusionOf(gift);
  if (!fusion || !has(s, fusion.other)) return null;
  s.fused.push(fusion.id);
  return fusion.id; // the two halves just fused
}

/** The black hole's size on the board: it grows with everything it takes. */
export const holeSize = (s, R = RULES) => R.hole.size * sizeAt(s.view, R) * (1 + R.hole.grow * (s.hole?.fed ?? 0));
/** How much more light a comet brings from a loop ending this far from the black hole: more the closer it gets. */
export const heatAt = (s, far, R = RULES) => 1 + R.hole.hot * Math.min(1, Math.max(0, (R.hole.zone * s.star - far) / (R.hole.zone * s.star - rim(s, R))));

/** Is this comet's loop being dragged in, close to the point of no return? */
export const falling = (s, c, R = RULES) => !!(s.hole && c.loop && c.loop.far < rim(s, R) + s.star * R.hole.warn);

/** The star's core collapses into a black hole in the middle, and loops, siphons and freefalls all serve it now. */
function startHole(s, R) {
  s.hole = { light: R.hole.start, empty: 0, time: -R.hole.calm, fed: 0, lost: 0, from: [{ x: 0, y: 0, r: s.star }] }; // fed: light taken so far. lost: comets it took. from: where the star was, for drawing
  s.suns = null;
  s.flare = null;
  s.wind = null;
  s.star = holeSize(s, R);
  for (const c of [...s.comets, ...s.shards]) if (c.loop) c.loop = loopTo(s, c.loop.x, c.loop.y, R, 0);
  for (const c of s.comets) if (c.pending?.loop) c.pending.loop = loopTo(s, c.pending.loop.x, c.pending.loop.y, R, 0);
  for (const c of s.clouds) if (Math.hypot(c.x, c.y) < rim(s, R)) { const d = Math.hypot(c.x, c.y) || 1; c.x *= rim(s, R) / d; c.y *= rim(s, R) / d; }
}

/** After a supernova, keep the same star and loadout burning for a score. Nothing more is offered. */
export function keepBurning(s) {
  if (s.ending !== "supernova") throw new Error("Only after a supernova.");
  s.ending = null;
  s.endless = 0;
  s.score = 0;
}

/** Adds gas to a layer of one star. Returns how much didn't fit anywhere. A black hole takes any fuel as light. */
function feed(s, fuel, gas, R, sun = 0) {
  if (s.hole) {
    const got = Math.min(R.hole.most - s.hole.light, gas);
    s.hole.light += got;
    s.hole.fed += got;
    return gas - got;
  }
  const L = fuelsOf(s, sun).layers;
  if (flaring(s) && s.flare.fuel === fuel && (s.flare.sun ?? 0) === sun) gas *= 1 + bonus(s, "harvest");
  if (has(s, "catalyst") && L.every((v, f) => f >= stageOf(s, R).fuels || v >= L[fuel])) gas *= 1 + R.catalyst;
  const fill = (f) => {
    const got = Math.min(s.layer - L[f], gas);
    L[f] += got;
    gas -= got;
  };
  fill(fuel);
  // A star turns each fuel into the next one, so only that one can gain.
  if (gas > 0 && has(s, "overflow") && fuel + 1 < stageOf(s, R).fuels) {
    gas *= R.spill;
    fill(fuel + 1);
  }
  return gas;
}

/** Upgrades that work with something you own. */
export const fits = (s, gift) => GIFTS[gift].once && (partners(s, gift) > 0 || has(s, fusionOf(gift)?.other));

/** Offers three cards, at most one of them a vehicle. Later on, at least one fits what you own. */
function offer(s) {
  const owned = { stream: s.streams.length, pull: s.pulls.length };
  let open = Object.keys(GIFTS).filter((g) => {
    const { once, needs, flares, later } = GIFTS[g];
    return !(once && has(s, g)) && (!needs || owned[needs]) && !((flares || later) && s.stage < RULES.flare.from) && !s.shown.includes(g) && !s.locked.includes(g);
  });
  const picks = [], pick = (list) => {
    const g = list[Math.floor(random(s) * list.length)];
    if (!g) return;
    picks.push(g);
    open = open.filter((o) => o !== g && (GIFTS[g].once || GIFTS[o].once));
  };
  if (s.stage >= 2) pick(open.filter((g) => fits(s, g)));
  while (picks.length < 3 && open.length) pick(open);
  // With little left to offer, cards can come back, so there are always three.
  for (const g of Object.keys(GIFTS)) {
    const { once, needs, later, flares } = GIFTS[g];
    if (picks.length < 3 && !picks.includes(g) && !(once && has(s, g)) && (!needs || owned[needs]) && !((flares || later) && s.stage < RULES.flare.from) && !s.locked.includes(g)) picks.push(g);
  }
  s.offer = picks;
}

/** Swap all three cards for new ones. Cards you turned down don't come back this time. */
export function reroll(s) {
  if (!s.offer || s.rerolls < 1) return false;
  s.rerolls -= 1;
  s.shown.push(...s.offer);
  offer(s);
  if (s.offer.length < 3) { s.shown = [...s.shown.slice(-3)]; offer(s); } // nearly everything has been seen
  return true;
}
const deal = (s) => { s.shown = []; offer(s); };

/** One small step of time. Returns what happened, for drawing and sound. */
export function step(s, R = RULES) {
  const events = [];
  if (s.ending || s.offer) return events;
  const dt = R.tick;
  s.time += dt;
  s.stageTime += dt;
  s.shock = Math.max(0, s.shock - dt);
  if (s.hole && s.hole.time < 0) { s.hole.time += dt; return events; } // the collapse: everything holds still
  const was = R.stages[Math.max(0, s.stage - 1)], size = sizeAt(s.view, R), grown = Math.min(1, s.stageTime / R.widen);
  const smooth = (t, over) => { const v = Math.max(0, Math.min(1, t / over)); return v * v * (3 - 2 * v); };
  s.view = was.view + (stageOf(s, R).view - was.view) * smooth(s.stageTime - R.bulge, R.widen - R.bulge);
  s.star = was.star + (stageOf(s, R).star - was.star) * smooth(s.stageTime, R.bulge);
  if (s.hole) s.star = holeSize(s, R);
  if (s.endless !== null) s.endless += dt;
  placeSuns(s, R);

  // The star swells first, then the view pulls back. A growing star pushes nearby clouds outward, and its comets' loops grow with it.
  if (grown < 1) {
    for (const c of s.clouds) {
      const o = sunOf(s, nearSun(s, c.x, c.y)), push = Math.max(1, rim(s, R) / (R.swirl ? ovalOf(s, c.x, c.y, R) : away(c, s)));
      c.x = o.x + (c.x - o.x) * push;
      c.y = o.y + (c.y - o.y) * push;
    }
    for (const c of [...s.comets, ...s.shards]) c.loop &&= loopTo(s, c.loop.x, c.loop.y, R, s.hole ? 0 : c.loop.sun);
  }

  if (s.mate) {
    placeMate(s, R);
    for (const c of s.comets) if (c.mate) c.loop = loopTo(s, s.mate.x, s.mate.y, R);
    const burned = Math.min(s.mate.level, R.mate.burn * R.difficulty * stageBurn(s, 0, R) * (1 + R.endless.climb * (s.endless ?? 0)) * (1 + R.iron.burn * ironOf(s, R)) * dt);
    s.mate.level -= burned;
    s.total += burned * R.endless.points;
    if (s.endless !== null) s.score += burned * R.endless.points;
    s.mate.empty = Math.max(0, s.mate.empty + (s.mate.level > 0 ? -dt : dt));
    if (s.mate.empty >= R.grace) {
      s.ending = "collapse";
      s.lost = "mate";
      return events;
    }
  }

  // Planets keep the beat.
  const before = Array.from({ length: s.planets }, (_, i) => inArc(s, i, R));
  s.beat += dt * (1 + R.iron.speed * ironOf(s, R));
  before.forEach((was, i) => { if (!was && inArc(s, i, R)) events.push({ type: "beat", planet: i }); });

  // Now and then a rival star or a gust of wind. Always announced first.
  const sail = has(s, "sail");
  // A black hole has no stellar wind.
  if (!s.hole && (sail || s.stage >= (R.rival.on ? R.hazards.from : R.wind.from)) && s.stageTime > (sail ? 4 : 10) && !s.rival && !s.wind && (s.hazardIn -= dt) <= 0) {
    s.hazardIn = (sail ? R.sail.every : s.endless !== null ? R.hazards.endless : ironOf(s, R) > 0 ? R.hazards.iron : R.hazards.every[s.stage]) * (0.8 + 0.4 * random(s));
    const windy = !R.rival.on || s.stage >= R.wind.from && (s.hazards === 1 || (s.hazards > 1 && random(s) < 0.5));
    s.hazards += 1;
    if (windy) s.wind = sail ? { wait: R.sail.warn, left: R.sail.lasts } : { wait: R.wind.warn, left: R.wind.lasts };
    else s.rival = { wait: R.rival.warn, at: 0, upright: random(s) < 0.5, side: random(s) < 0.5 ? -1 : 1, way: random(s) < 0.5 ? -1 : 1, x: 0, y: 0, taking: [] };
    events.push({ type: windy ? "wind" : "rival" });
  }
  if (s.rival) {
    const v = s.rival;
    if (v.wait > 0) v.wait -= dt;
    else v.at += dt / R.rival.lasts;
    const span = v.upright ? 1.8 : 1.25, on = v.way * span * (v.at * 2 - 1), off = v.side * R.rival.off * (1 + 0.12 * on);
    [v.x, v.y] = v.upright ? [off * R.halfWidth * s.view, on * R.halfHeight * s.view] : [on * R.halfWidth * s.view, off * R.halfHeight * s.view];
    v.taking = v.wait > 0 ? [] : s.clouds.filter((c) => Math.hypot(c.x - v.x, c.y - v.y) < rivalReach(s, R));
    for (const c of v.taking) c.gas = Math.max(0, c.gas - R.rival.flow * dt);
    if (v.at >= 1) s.rival = null;
  }
  if (s.wind) {
    if (s.wind.wait > 0) {
      if ((s.wind.wait -= dt) <= 0) events.push({ type: "gust" });
      if (s.wind.wait <= 0 && has(s, "slip")) {
        for (const c of s.comets.filter((c) => !c.loop).slice(0, R.slip)) {
          const loop = wander(s, R);
          if (!loop) break;
          setLoop(s, s.comets.indexOf(c), loop);
          c.auto = true;
          events.push({ type: "auto", loop });
        }
      }
    } else {
      for (const c of sail ? [] : s.clouds) {
        const push = 1 + (R.wind.push * size * dt) / away(c);
        if (Math.abs(c.x * push) < halfW(s, R) - R.cloudSize * size && Math.abs(c.y * push) < halfH(s, R) - R.cloudSize * size) {
          c.x *= push;
          c.y *= push;
        }
      }
      if ((s.wind.left -= dt) <= 0) s.wind = null;
    }
  }

  if (R.swirl) for (const c of s.clouds) [c.x, c.y] = drifted(s, c.x, c.y, dt, R);

  // Comets at rest keep watch. Whatever speeds comets up makes them gather faster too.
  // Once they turn to a fuel they stay on it a few seconds, so two fuels close together don't swap back and forth.
  if (has(s, "watch")) {
    const all = (s.suns ?? [s]).flatMap((o, i) => [...Array(stageOf(s, R).fuels).keys()].map((f) => [i, f, o.layers[f]]));
    const [sun, low] = all.reduce((a, b) => (b[2] < a[2] ? b : a));
    if (s.watched == null || ((low !== s.watched || sun !== s.watchedSun) && s.time - s.watchedAt >= R.watch.hold)) Object.assign(s, { watched: low, watchedSun: sun, watchedAt: s.time });
    feed(s, s.watched, Math.min(R.watch.most, s.comets.filter((c) => !c.loop).length) * R.watch.flow * cometSpeed(s, R) * dt, R, s.watchedSun);
  }

  // Comets fly, scoop and deliver.
  const meteor = has(s, "meteor"), born = [];
  const fragment = meteor ? R.meteor : R.split;
  const breaks = (c) => !c.mate && !c.shard && (meteor
    ? c.cargo.length % R.meteor.at === 0 && s.shards.concat(born).filter((b) => b.of === s.comets.indexOf(c) && !b.last).length < R.meteor.most
    : has(s, "split") && c.cargo.length === R.split.at);
  for (const c of [...s.comets, ...s.shards]) {
    if (!c.loop) continue;
    if (c.mate && c.lap === 0) { // load up from the fullest layer
      const full = s.layers.indexOf(Math.max(...s.layers.slice(0, stageOf(s, R).fuels))), room = R.mate.layer - s.mate.level;
      const got = Math.max(0, Math.min(R.mate.sip, room, s.layers[full] - s.layer * R.mate.spare));
      if (got > 0.05) {
        s.layers[full] -= got;
        c.cargo.push({ fuel: full, gas: got });
      }
    }
    c.lap += dt / lapTime(s, c.loop, R);
    if (c.mate && c.cargo.length) { // only comets sent to it feed it
      const [x, y] = along(c.loop, c.lap);
      if (Math.hypot(x - s.mate.x, y - s.mate.y) < (R.mate.size + 8) * size) {
        const gas = c.cargo.reduce((n, b) => n + b.gas, 0), got = Math.min(gas, R.mate.layer - s.mate.level);
        if (got > 0.05) {
          s.mate.level += got;
          events.push({ type: "fed", fuel: c.cargo[0].fuel, loop: c.loop });
          c.cargo = got >= gas - 0.05 ? [] : c.cargo.map((b) => ({ ...b, gas: b.gas * (1 - got / gas) }));
        }
      }
    }
    if (c.lap >= 1) {
      c.lap -= 1;
      const more = c.cargo.length > 1 ? 1 + bonus(s, "mixed") : 1;
      const heat = s.hole ? heatAt(s, c.loop.far, R) : 1;
      for (const { fuel, gas } of c.cargo) feed(s, fuel, gas * more * heat, R, c.loop.sun ?? 0);
      if (c.cargo.length) events.push({ type: "deliver", cargo: c.cargo, loop: c.loop, tune: c.tune, shard: c.shard });
      c.cargo = [];
      c.seen = [];
      if (c.pending) {
        const { loop, mate } = c.pending;
        const next = mate ? s.mate : loop;
        setLoop(s, s.comets.indexOf(c), next && loopTo(s, next.x, next.y, R, mate || s.hole ? 0 : next.sun), mate);
        continue;
      }
      if (c.mate) {
        c.lap = 0;
        continue;
      }
      const none = !crosses(c.loop, s.clouds, s.view, R).length, dry = none && !R.swirl;
      const again = none && !c.shard && !c.auto && has(s, "boom") && wander(s, R);
      if (again) { // it finds one more loop by itself
        setLoop(s, s.comets.indexOf(c), again);
        c.auto = true;
        events.push({ type: "auto", loop: again });
        continue;
      }
      if (dry || c.last || (c.shard && !meteor)) {
        c.loop = null;
        if (!c.shard) { // nothing left out there, so wait at the star
          for (const b of s.shards) if (b.of === s.comets.indexOf(c)) b.last = true;
          events.push({ type: "home" });
        }
        continue;
      }
    }
    const [x, y] = along(c.loop, c.lap);
    for (const cloud of s.clouds) {
      if (cloud.gas <= 0 || c.seen.includes(cloud.id) || Math.hypot(x - cloud.x, y - cloud.y) >= R.cloudSize * size) continue;
      c.seen.push(cloud.id);
      // Charge only for the gas harvested, including the last partial scoop.
      const cost = c.shard ? fragment.drain : meteor ? R.meteor.cost : 1;
      const got = Math.min(haulOf(s, c.loop, R, cloud) * (1 + R.planets.more * c.tune) * (c.shard ? fragment.share : 1), cloud.gas / cost);
      cloud.gas = Math.max(0, cloud.gas - got * cost);
      c.cargo.push({ fuel: cloud.fuel, gas: got });
      events.push({ type: "scoop", fuel: cloud.fuel, loop: c.loop, tune: c.tune });
      if (breaks(c)) {
        const lane = s.shards.concat(born).some((b) => b.of === s.comets.indexOf(c) && b.lane === 1) ? -1 : 1; // which side it drifts to, for drawing
        born.push({ ...c, lane, since: s.time, shard: true, last: false, of: s.comets.indexOf(c), lap: Math.max(0, c.lap - R.split.gap * (1 + born.length)), seen: [...c.seen],
          pending: null, cargo: c.cargo.map((b) => ({ ...b, gas: b.gas * fragment.share })) });
        events.push({ type: "split", x, y, fuel: cloud.fuel });
      }
    }
  }
  s.shards = [...s.shards.filter((c) => c.loop), ...born];

  // Streams reach out, then pour until their cloud is gone.
  const flow = streamFlow(s, R), apart = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  for (const v of s.streams) {
    v.pouring = false;
    const cloud = s.clouds.find((c) => c.id === v.cloud && c.gas > 0);
    if (!cloud) {
      v.cloud = null;
      continue;
    }
    if (s.hole) v.sun = 0;
    const d = awayFrom(s, cloud, v.sun ?? 0);
    if (d - R.stream.touch * size > reachOf(s, R) * 1.05) { // blown out of reach
      v.cloud = null;
      continue;
    }
    v.length = Math.min(d, v.length + R.stream.speed * size * dt);
    if (v.length < d) continue;
    if (has(s, "disk") && s.disk.length < R.disk.most) { // sweep it and its neighbors into the ring
      const near = s.clouds.filter((c) => c !== cloud && apart(c, cloud) < R.disk.reach * size && !s.streams.some((o) => o.cloud === c.id))
        .sort((a, b) => apart(a, cloud) - apart(b, cloud)).slice(0, Math.min(R.disk.near, R.disk.most - 1 - s.disk.length));
      const o = sunOf(s, v.sun ?? 0);
      for (const c of [cloud, ...near]) s.disk.push({ ...c, gas: c.gas * R.disk.rich, full: c.gas * R.disk.rich, angle: Math.atan2(c.y - o.y, c.x - o.x), far: awayFrom(s, c, v.sun ?? 0), sun: v.sun ?? 0 });
      s.clouds = s.clouds.filter((c) => c !== cloud && !near.includes(c));
      events.push({ type: "swept", count: 1 + near.length });
      v.cloud = null;
      continue;
    }
    v.pouring = true;
    const draw = (c, share, rich = 1) => {
      const got = Math.min(c.gas, (flow * share * dt) / rich);
      c.gas -= got;
      feed(s, c.fuel, got * rich, R, v.sun ?? 0);
    };
    draw(cloud, 1);
    if (has(s, "whirl")) {
      for (const c of s.clouds) {
        const d = apart(c, cloud);
        if (c === cloud || d > R.whirl.reach * size || d < R.whirl.stop * size || s.streams.some((o) => o.cloud === c.id)) continue;
        const x = c.x + ((cloud.x - c.x) / d) * R.whirl.speed * size * dt, y = c.y + ((cloud.y - c.y) / d) * R.whirl.speed * size * dt;
        if (away({ x, y }, s) > rim(s, R) && !s.clouds.some((o) => o !== c && apart(o, { x, y }) < Math.min(apart(o, c), R.whirl.stop * size))) [c.x, c.y] = [x, y];
      }
    }
    if (has(s, "siphon")) {
      const taken = (c) => s.streams.some((o) => o !== v && (o.cloud === c.id || o.next === c.id));
      const next = s.clouds.find((c) => c.id === v.next && c !== cloud && c.gas > 0 && apart(c, cloud) < R.siphon.reach * size * 1.1)
        ?? s.clouds.filter((c) => c !== cloud && c.gas > 0 && !taken(c) && apart(c, cloud) < R.siphon.reach * size).sort((a, b) => apart(a, cloud) - apart(b, cloud))[0];
      v.next = next?.id ?? null;
      if (next) draw(next, R.siphon.flow, R.siphon.rich);
      if (cloud.gas <= 0.01 && next && inReach(s, next, R)) v.cloud = next.id; // move on to it
    }
  }
  s.clouds = s.clouds.filter((c) => c.gas > 0.01);

  // The disk: clouds spiral in to a ring and feed the star whatever it has room for.
  for (const c of s.disk) {
    const ring = s.star + R.disk.out * size;
    c.far = c.far > ring ? Math.max(ring, c.far - R.disk.speed * size * dt) : ring;
    c.angle += R.disk.turn * (1 + 2 * Math.max(0, 1 - Math.abs(c.far - ring) / (90 * size))) * dt;
    if (s.hole) c.sun = 0;
    const o = sunOf(s, c.sun ?? 0);
    c.x = o.x + Math.cos(c.angle) * c.far;
    c.y = o.y + Math.sin(c.angle) * c.far;
    if (c.far > ring) continue;
    const got = Math.min(c.gas, R.disk.flow * gasping(s) * (has(s, "after") && s.shock > 0 ? R.after.streams : 1) * dt, s.hole ? 9 : s.layer - fuelsOf(s, c.sun ?? 0).layers[c.fuel]);
    c.gas -= got;
    feed(s, c.fuel, got, R, c.sun ?? 0);
  }
  s.disk = s.disk.filter((c) => c.gas > 0.01);

  // Pulled clouds fall straight in. What doesn't fit is lost.
  // Only a player-directed pull refreshes Aftershock. Bonus clouds still deliver fuel.
  const landed = (fuel, lost, links, sun = 0) => {
    if (has(s, "after") && links === R.chain.links) s.shock = R.shock;
    events.push({ type: "land", fuel, lost, sun });
    if (!has(s, "chain") || links < 1) return;
    const L = fuelsOf(s, sun).layers, low = [...Array(stageOf(s, R).fuels).keys()].sort((a, b) => L[a] - L[b]);
    const next = low.map((f) => s.clouds.filter((c) => c.fuel === f).sort((a, b) => awayFrom(s, a, sun) - awayFrom(s, b, sun))[0]).find(Boolean);
    if (next) drop(s, next, null, links, R);
  };
  for (const v of s.pulls) {
    if (!v.cloud) {
      v.rest = Math.max(0, v.rest - dt);
      continue;
    }
    if (s.hole) v.sun = 0;
    const o = sunOf(s, v.sun ?? 0), d = awayFrom(s, v.cloud, v.sun ?? 0) || 1, next = Math.max(0, d - R.pull.speed * size * gasping(s) * dt);
    v.cloud.x = o.x + (v.cloud.x - o.x) * next / d;
    v.cloud.y = o.y + (v.cloud.y - o.y) * next / d;
    if (next > s.star * 0.8) continue;
    const lost = feed(s, v.cloud.fuel, v.cloud.gas, R, v.sun ?? 0);
    landed(v.cloud.fuel, lost, R.chain.links, v.sun ?? 0);
    v.cloud = null;
    // Store the duration at landing so a mid-cooldown fusion cannot move the meter.
    v.duration = has(s, "chain") ? R.chain.rest : R.pull.rest;
    v.rest = v.duration;
  }
  for (const c of [...s.falling]) {
    if (s.hole) c.sun = 0;
    const o = sunOf(s, c.sun ?? 0), d = awayFrom(s, c, c.sun ?? 0) || 1, next = Math.max(0, d - R.pull.speed * 1.4 * size * gasping(s) * dt);
    c.x = o.x + (c.x - o.x) * next / d;
    c.y = o.y + (c.y - o.y) * next / d;
    if (next > s.star * 0.8) continue;
    s.falling = s.falling.filter((f) => f !== c);
    landed(c.fuel, feed(s, c.fuel, c.gas, R, c.sun ?? 0), c.links - 1, c.sun ?? 0);
  }

  // In the nursery, a cloud left alone ripens: no loop crosses it and nothing pours from it. c.full stays the gas it started with.
  // Checked every quarter second, since looking up every loop's clouds is slow.
  s.ripening = R.nursery.on ? (s.ripening ?? 0) + dt : 0;
  if (s.ripening >= 0.25) {
    const used = new Set([...s.streams.map((v) => v.cloud), ...s.pulls.map((p) => p.cloud)]);
    for (const c of [...s.comets, ...s.shards]) if (c.loop) for (const o of crosses(c.loop, s.clouds, s.view, R)) used.add(o.id);
    for (const c of s.clouds) if (!used.has(c.id)) c.gas = Math.min(c.full * R.nursery.most, c.gas + R.nursery.grow * c.full * s.ripening);
    s.ripening = 0;
  }

  // New clouds drift in, of whichever fuel is scarcest.
  s.cloudWait -= dt;
  if (s.cloudWait <= 0) {
    s.cloudWait = s.hole ? R.hole.every : stageOf(s, R).every;
    const count = (fuel) => s.clouds.filter((c) => c.fuel === fuel).length;
    const fuel = [...Array(stageOf(s, R).fuels).keys()].sort((a, b) => count(a) - count(b))[0];
    if (count(fuel) < stageOf(s, R).clouds + (s.hole ? 2 : 0)) addCloud(s, fuel, R);
  }

  // The black hole: it drags every cloud round and in, and swallows what reaches it. It shines only while fed.
  if (s.hole) {
    const h = s.hole;
    h.time += dt;
    {
      const pull = R.hole.pull * size * (1 + h.time / R.hole.seconds) * (1 + R.hole.grow * h.fed) * dt;
      const fallen = (d, k = 1) => ({ turn: (pull * k * 1.6) / d, near: Math.max(0, d - pull * k * (1 + 60 * size / d)) });
      for (const c of s.clouds) {
        const d = Math.hypot(c.x, c.y) || 1, { turn, near } = fallen(d), a = Math.atan2(c.y, c.x) + turn;
        c.x = Math.cos(a) * near;
        c.y = Math.sin(a) * near;
      }
      // Loops are dragged in too. One that reaches the hole takes its comet with it, cargo and all.
      for (const c of [...s.comets, ...s.shards]) {
        if (!c.loop) continue;
        const { turn, near } = fallen(c.loop.far, R.hole.drag), a = Math.atan2(c.loop.uy, c.loop.ux) + turn;
        if (near <= rim(s, R)) {
          if (c.shard) s.shards.splice(s.shards.indexOf(c), 1);
          else { s.comets.splice(s.comets.indexOf(c), 1); h.lost += 1; events.push({ type: "fell" }); }
          continue;
        }
        c.loop = loopTo(s, Math.cos(a) * near, Math.sin(a) * near, R, 0);
      }
      for (const c of s.clouds.filter((c) => Math.hypot(c.x, c.y) < s.star)) {
        feed(s, c.fuel, c.gas * R.hole.swallowed, R);
        events.push({ type: "swallow", fuel: c.fuel });
      }
      s.clouds = s.clouds.filter((c) => Math.hypot(c.x, c.y) >= s.star);
      if (h.time > R.hole.hold) h.light = Math.max(0, h.light - R.difficulty * R.hole.drain * (1 + R.hole.climb * h.time) * dt);
      h.empty = Math.max(0, h.empty + (h.light > 0 ? -R.hole.mend * dt : dt));
      if (h.empty >= R.grace) {
        s.ending = "collapse";
        s.lost = "hole";
        return events;
      }
      if (h.time >= R.hole.seconds) {
        s.ending = "supernova";
        s.quasar = true;
        return events;
      }
    }
    return events;
  }

  // The last act begins.
  if (!s.iron && ironOf(s, R) > 0) {
    s.iron = true;
    s.flareIn = Math.min(s.flareIn, 2);
    events.push({ type: "iron" });
  }

  // A flare makes one layer burn much faster for a while. It's always announced first.
  if (!s.flare && s.stage >= R.flare.from && (s.flareIn -= dt) <= 0) {
    const iron = ironOf(s, R) > 0;
    s.flareIn = (iron ? R.iron.flareEvery : has(s, "often") ? R.flare.oftenEvery : R.flare.every) * (0.8 + 0.4 * random(s));
    s.flare = {
      sun: s.suns?.length > 1 ? Math.floor(random(s) * 2) : 0, fuel: Math.floor(random(s) * stageOf(s, R).fuels), wait: has(s, "flare") ? R.flareSoon : iron ? R.iron.warn : R.flare.warn, left: iron ? R.iron.flares : R.flare.lasts,
    };
    events.push({ type: "flare" });
  }
  if (s.flare) {
    if (s.flare.wait > 0) s.flare.wait -= dt;
    else {
      const L = fuelsOf(s, s.flare.sun ?? 0).layers;
      if (has(s, "flare")) L[s.flare.fuel] = Math.min(s.layer, L[s.flare.fuel] + R.flareGain * dt + burnOf(s, s.flare.fuel, R, s.flare.sun ?? 0) * dt);
      if ((s.flare.left -= dt) <= 0) s.flare = null;
    }
  }

  // Each star burns every layer in use.
  for (const [sun, o] of (s.suns ?? [s]).entries()) for (let fuel = 0; fuel < stageOf(s, R).fuels; fuel++) {
    const burned = Math.min(o.layers[fuel], burnOf(s, fuel, R, sun) * dt);
    o.layers[fuel] -= burned;
    s.total += burned * R.endless.points;
    if (s.endless !== null) s.score += burned * R.endless.points;
    o.empty[fuel] = Math.max(0, o.empty[fuel] + (o.layers[fuel] > 0 ? -dt : dt));
    if (o.empty[fuel] >= R.grace) {
      s.ending = "collapse";
      s.lost = fuel;
      s.lostSun = sun;
      return events;
    }
  }

  // Halfway through a stage, choose an upgrade.
  if (!s.halfway && s.stageTime >= (stageOf(s, R).seconds - (s.stage === R.stages.length - 1 ? R.iron.lasts : 0)) / 2) {
    s.halfway = true;
    const planet = R.planets.arrive.includes(s.stage);
    if (planet) s.planets += 1;
    deal(s);
    events.push({ type: "halfway", planet });
    return events;
  }

  // The next stage brings a vehicle, a wider sky, another choice, and often a new fuel.
  if (s.endless === null && s.stageTime >= stageOf(s, R).seconds) {
    if (s.stage === R.stages.length - 1) {
      if (R.hole.on) { startHole(s, R); events.push({ type: "collapse" }); return events; }
      s.ending = "supernova";
      return events;
    }
    s.stage += 1;
    s.stageTime = 0;
    s.halfway = false;
    const count = (fuel) => s.clouds.filter((c) => c.fuel === fuel).length;
    for (let fuel = 0; fuel < stageOf(s, R).fuels; fuel++) if (!count(fuel)) addCloud(s, fuel, R);
    addVehicles(s, R.brings[s.stage]);
    deal(s);
    events.push({ type: "stage" });
  }
  return events;
}
