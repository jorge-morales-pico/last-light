// "Wider": the vehicles experiment, with a sky that widens and upgrades that combine. It has with different rules. Not the contract; that is still
// docs/game-design.md and reference/rules.mjs.
// A comet flies a loop and scoops a little from every cloud it passes. A stream pours one
// nearby cloud straight in. A pull drops a whole cloud in at once, then rests.
// Let a layer of the star stay empty and it collapses.
// Positions are measured from the star, in board units. The state is changed in place.

export const RULES = {
  difficulty: 1, // the one dial: every fuel burns this many times as fast
  tick: 1 / 30, // seconds per step, so the same seed and moves always give the same run
  halfWidth: 168, // the board at the start, measured from the star
  halfHeight: 214,
  nearest: 22, // how close a comet passes to the star's center
  minReach: 85,
  pace: 0.0085, // lap time = pace * (loop size) ^ 1.5, as real orbits do
  cloudSize: 17,
  cloudGas: 14,
  firstGas: 5, // the first clouds run dry early, to teach moving a loop
  cloudGap: 52, // clouds keep this far apart
  cloudsEach: 2, // the sky aims for this many clouds of each fuel in use
  cloudEvery: 3, // seconds between new clouds
  layer: 10, // gas a full layer holds
  start: 8,
  grace: 8, // seconds a layer can stay empty before the star collapses. Won back at the same rate
  comets: 2,
  widen: 8, // seconds the view takes to widen
  swell: 0.6, // how much of the widening the star and clouds keep up with
  stream: { reach: 150, flow: 0.65, speed: 130 }, // reach from the star, gas a second, how fast it extends
  pull: { speed: 45, rest: 16 }, // how fast a cloud falls, seconds of rest after it lands
  brings: [null, "stream", "pull", "comet", "comet"], // the vehicle each stage adds
  haul: 1, // gas taken from each cloud on each pass
  fuels: 3,
  // view: how wide the sky is. from: how close to the star new clouds can appear.
  stages: [
    { name: "Hydrogen", seconds: 50, fuels: 1, burn: 0.2, view: 1, from: 92 },
    { name: "Helium", seconds: 70, fuels: 2, burn: 0.22, view: 1.2, from: 112 },
    { name: "Carbon", seconds: 75, fuels: 3, burn: 0.29, view: 1.45, from: 135 },
    { name: "Oxygen", seconds: 70, fuels: 3, burn: 0.43, view: 1.7, from: 158 },
    { name: "Silicon", seconds: 65, fuels: 3, burn: 0.58, view: 1.95, from: 180 },
  ],
  flare: { from: 1, every: 34, oftenEvery: 12, times: 2.2, warn: 8, lasts: 14 },
  shock: 8, // seconds streams run faster after a pull lands
};

// once: can only be taken one time. needs: only offered once you own that vehicle.
// pairs: upgrades that make each other stronger.
export const GIFTS = {
  comet: { name: "Another comet", text: "Steady. Loops through many clouds" },
  stream: { name: "Another stream", text: "Fast. Pours one nearby cloud", needs: "stream" },
  pull: { name: "Another pull", text: "Drops a whole cloud in at once", needs: "pull" },

  haul: { name: "Bigger comets", text: "Comets scoop more from each cloud", once: true, pairs: ["mixed", "riders"] },
  swift: { name: "Faster comets", text: "Comets finish laps sooner", once: true, pairs: ["haul", "mixed"] },
  mixed: { name: "Mixed cargo", text: "Comets that visit 2 or more clouds in a lap deliver extra", once: true, pairs: ["haul", "swift"] },
  reach: { name: "Longer streams", text: "Streams reach farther", once: true, needs: "stream", pairs: ["tailwind", "shock"] },
  tailwind: { name: "Tailwind", text: "Comets fly faster for each stream that's pouring", once: true, needs: "stream", pairs: ["reach", "haul"] },
  rest: { name: "Restless pulls", text: "Pulls are ready again sooner", once: true, needs: "pull", pairs: ["shock", "overflow"] },
  shock: { name: "Shock wave", text: "When a pull lands, streams pour much faster for 8 seconds", once: true, needs: "pull", pairs: ["rest", "reach"] },
  deep: { name: "Bigger reserves", text: "Every ring holds 50% more fuel", once: true, pairs: ["harvest"] },
  overflow: { name: "Overflow", text: "Fuel that doesn't fit spills into your emptiest ring", once: true, pairs: ["rest", "harvest"] },
  riders: { name: "Flare riders", text: "Comets fly much faster during flares", once: true, flares: true, pairs: ["often", "harvest"] },
  often: { name: "Stormy star", text: "Flares come much more often", once: true, flares: true, pairs: ["riders", "harvest"] },
  harvest: { name: "Flare harvest", text: "A flaring ring gets extra from everything you bring it", once: true, flares: true, pairs: ["often", "riders", "overflow"] },
  gasp: { name: "Last gasp", text: "While any ring is empty, everything works twice as fast", once: true, pairs: [] },
};

// [what an upgrade adds alone, what each partner you own adds on top]. 0.5 means half as much again.
export const POWER = {
  haul: [0.3, 0.3], swift: [0.15, 0.2], mixed: [0.25, 0.25],
  reach: [0.4, 0.15], tailwind: [0.2, 0.15], shock: [1, 0.75],
  rest: [0.4, 0.4], riders: [1, 0.4], harvest: [0.5, 0.5],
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

/** The loop whose far end is at (x, y), kept on the board. The star sits at one focus. */
export function loopTo(x, y, view = 1, R = RULES) {
  let far = Math.hypot(x, y) || 1;
  const ux = x / far, uy = y / far;
  far = Math.min(Math.max(far, R.minReach * sizeAt(view, R)),
    (R.halfWidth * view) / Math.max(Math.abs(ux), 1e-6),
    (R.halfHeight * view) / Math.max(Math.abs(uy), 1e-6));
  const size = (far + R.nearest) / 2;
  return { x: ux * far, y: uy * far, far, size, e: (far - R.nearest) / (far + R.nearest), ux, uy };
}

/** Where a comet is at a share of its lap. 0 is at the star, 0.5 at the far end. */
export function along(loop, lap) {
  const M = (lap % 1) * 2 * Math.PI;
  let E = M + loop.e * Math.sin(M);
  for (let i = 0; i < 6; i++) E -= (E - loop.e * Math.sin(E) - M) / (1 - loop.e * Math.cos(E));
  const near = loop.size * (Math.cos(E) - loop.e);
  const side = loop.size * Math.sqrt(1 - loop.e ** 2) * Math.sin(E);
  return [-loop.ux * near - loop.uy * side, -loop.uy * near + loop.ux * side];
}

/** Points along a loop, evenly spread around its curve. */
export const outline = (loop, n = 64) => Array.from({ length: n }, (_, i) => {
  const E = (i / n) * 2 * Math.PI;
  const near = loop.size * (Math.cos(E) - loop.e);
  const side = loop.size * Math.sqrt(1 - loop.e ** 2) * Math.sin(E);
  return [-loop.ux * near - loop.uy * side, -loop.uy * near + loop.ux * side];
});

/** The clouds a loop passes through. */
export function crosses(loop, clouds, view = 1, R = RULES) {
  const points = outline(loop);
  return clouds.filter((c) => points.some(([x, y]) => Math.hypot(x - c.x, y - c.y) < R.cloudSize * sizeAt(view, R)));
}

export const stageOf = (s, R = RULES) => R.stages[s.stage];
export const has = (s, gift) => s.gifts.includes(gift);
/** How many upgrades you own that work with this one. */
export const partners = (s, gift) =>
  s.gifts.filter((g) => g !== gift && (GIFTS[gift].pairs?.includes(g) || GIFTS[g].pairs?.includes(gift))).length;
/** What an upgrade adds right now, in percent, for those where a number helps. */
export const strength = (s, gift) =>
  POWER[gift] ? Math.round(100 * (POWER[gift][0] + POWER[gift][1] * partners(s, gift))) : null;
/** An upgrade's bonus: its own share, plus more for each partner. 0 if you don't own it. */
const bonus = (s, gift) => (has(s, gift) ? POWER[gift][0] + POWER[gift][1] * partners(s, gift) : 0);
export const flaring = (s) => !!s.flare && s.flare.wait <= 0;
export const reachOf = (s, R = RULES) =>
  R.stream.reach * sizeAt(s.view, R) * (1 + bonus(s, "reach"));

// Everything that speeds a vehicle up, multiplied together.
const gasping = (s) => (has(s, "gasp") && s.layers.some((v, f) => f < stageOf(s).fuels && v <= 0) ? 2 : 1);
export const cometSpeed = (s) => gasping(s) *
  (1 + bonus(s, "swift")) *
  (flaring(s) ? 1 + bonus(s, "riders") : 1) *
  (1 + bonus(s, "tailwind") * s.streams.filter((v) => v.pouring).length);
export const haulOf = (s, R = RULES) => R.haul * (1 + bonus(s, "haul"));
export const streamFlow = (s, R = RULES) => R.stream.flow * gasping(s) * (s.shock > 0 ? 1 + bonus(s, "shock") : 1);

// A bigger star pulls harder, so laps of the same size get shorter.
export const lapTime = (s, loop, R = RULES) =>
  (R.pace * loop.size ** 1.5) / sizeAt(s.view, R) / cometSpeed(s);

/** How fast one fuel burns right now, in gas per second. */
export const burnOf = (s, fuel, R = RULES) =>
  fuel >= stageOf(s, R).fuels ? 0
    : R.difficulty * stageOf(s, R).burn * (s.flare?.fuel === fuel && s.flare.wait <= 0 ? R.flare.times : 1);

function addCloud(s, fuel, R) {
  for (let i = 0; i < 60; i++) {
    const { view, from } = stageOf(s, R), size = sizeAt(view, R);
    const x = (random(s) * 2 - 1) * (R.halfWidth * view - R.cloudSize * size);
    const y = (random(s) * 2 - 1) * (R.halfHeight * view - R.cloudSize * size);
    if (Math.hypot(x, y) < from) continue;
    if (s.clouds.some((c) => Math.hypot(c.x - x, c.y - y) < R.cloudGap * size)) continue;
    const gas = R.cloudGas * Math.sqrt(view); // farther clouds are richer
    s.clouds.push({ id: s.nextId++, x, y, fuel, gas, full: gas });
    return;
  }
}

export function newRun(seed = 1, R = RULES) {
  const s = {
    seed, time: 0, stage: 0, stageTime: 0, nextId: 1,
    layers: Array.from({ length: R.fuels }, () => R.start),
    empty: Array(R.fuels).fill(0), // how close each layer is to collapse, in seconds
    layer: R.layer, view: 1, shock: 0,
    clouds: [], cloudWait: R.cloudEvery, streams: [], pulls: [],
    comets: Array.from({ length: R.comets }, newComet),
    flare: null, flareIn: R.flare.every * 0.6, halfway: false, offer: null, gifts: [], ending: null, lost: null,
  };
  for (let i = 0; i < R.cloudsEach; i++) addCloud(s, 0, R);
  for (const c of s.clouds) c.gas = R.firstGas;
  return s;
}

const newComet = () => ({ loop: null, lap: 0, cargo: [], seen: [] });

/** Send a comet around a new loop, or bring it home with null. It starts again from the star. */
export function setLoop(s, comet, loop) {
  Object.assign(s.comets[comet], { loop, lap: 0, cargo: [], seen: [] });
}

/** How far a cloud is from the star. */
export const away = (cloud) => Math.hypot(cloud.x, cloud.y);

/** Pour a cloud into the star. A free stream goes first, or else the one with least left to pour. */
export function pour(s, cloud, R = RULES) {
  if (!s.streams.length || away(cloud) > reachOf(s, R)) return false;
  if (s.streams.some((v) => v.cloud === cloud.id)) return false;
  const left = (v) => s.clouds.find((c) => c.id === v.cloud)?.gas ?? -1;
  const v = [...s.streams].sort((a, b) => left(a) - left(b))[0];
  Object.assign(v, { cloud: cloud.id, length: 0, pouring: false });
  return true;
}

/** Drop a whole cloud into the star. Nothing else can use it once it falls. */
export function pull(s, cloud) {
  const v = s.pulls.find((p) => !p.cloud && p.rest <= 0);
  if (!v) return false;
  v.cloud = cloud;
  s.clouds = s.clouds.filter((c) => c !== cloud);
  return true;
}

function addVehicle(s, kind) {
  if (kind === "comet") s.comets.push(newComet());
  if (kind === "stream") s.streams.push({ cloud: null, length: 0, pouring: false });
  if (kind === "pull") s.pulls.push({ cloud: null, rest: 0 });
}

export function take(s, gift, R = RULES) {
  if (!s.offer?.includes(gift)) throw new Error("Not on offer.");
  addVehicle(s, gift);
  if (gift === "deep") {
    s.layers = s.layers.map((v) => v + s.layer / 2); // the new room comes filled
    s.layer *= 1.5;
  }
  s.gifts.push(gift);
  s.offer = null;
}

/** Adds gas to a layer. Returns how much didn't fit anywhere. */
function feed(s, fuel, gas, R) {
  if (flaring(s) && s.flare.fuel === fuel) gas *= 1 + bonus(s, "harvest");
  const fill = (f) => {
    const got = Math.min(s.layer - s.layers[f], gas);
    s.layers[f] += got;
    gas -= got;
  };
  fill(fuel);
  if (gas > 0 && has(s, "overflow")) {
    const used = [...Array(stageOf(s, R).fuels).keys()];
    fill(used.reduce((a, b) => (s.layers[b] < s.layers[a] ? b : a)));
  }
  return gas;
}

/** Offers one vehicle and two upgrades. */
function offer(s) {
  const owned = { stream: s.streams.length, pull: s.pulls.length };
  const open = Object.keys(GIFTS).filter((g) => {
    const { once, needs, flares } = GIFTS[g];
    return !(once && has(s, g)) && (!needs || owned[needs]) && !(flares && s.stage < RULES.flare.from);
  });
  const pick = (list) => list.splice(Math.floor(random(s) * list.length), 1)[0];
  const upgrades = open.filter((g) => GIFTS[g].once);
  s.offer = [pick(open.filter((g) => !GIFTS[g].once)), pick(upgrades), pick(upgrades)].filter(Boolean);
}

/** One small step of time. Returns what happened, for drawing and sound. */
export function step(s, R = RULES) {
  const events = [];
  if (s.ending || s.offer) return events;
  const dt = R.tick;
  s.time += dt;
  s.stageTime += dt;
  s.shock = Math.max(0, s.shock - dt);
  const was = R.stages[Math.max(0, s.stage - 1)].view, size = sizeAt(s.view, R);
  s.view = was + (stageOf(s, R).view - was) * Math.min(1, s.stageTime / R.widen);

  // Comets fly, scoop and deliver.
  const scoop = haulOf(s, R);
  for (const c of s.comets) {
    if (!c.loop) continue;
    c.lap += dt / lapTime(s, c.loop, R);
    if (c.lap >= 1) {
      c.lap -= 1;
      const more = c.cargo.length > 1 ? 1 + bonus(s, "mixed") : 1;
      for (const { fuel, gas } of c.cargo) feed(s, fuel, gas * more, R);
      if (c.cargo.length) events.push({ type: "deliver", cargo: c.cargo });
      c.cargo = [];
      c.seen = [];
    }
    const [x, y] = along(c.loop, c.lap);
    for (const cloud of s.clouds) {
      if (c.seen.includes(cloud.id) || Math.hypot(x - cloud.x, y - cloud.y) >= R.cloudSize * size) continue;
      c.seen.push(cloud.id);
      const got = Math.min(scoop, cloud.gas);
      cloud.gas -= got;
      c.cargo.push({ fuel: cloud.fuel, gas: got });
    }
  }

  // Streams reach out, then pour until their cloud is gone.
  const flow = streamFlow(s, R);
  for (const v of s.streams) {
    v.pouring = false;
    const cloud = s.clouds.find((c) => c.id === v.cloud && c.gas > 0);
    if (!cloud) {
      v.cloud = null;
      continue;
    }
    v.length = Math.min(away(cloud), v.length + R.stream.speed * size * dt);
    if (v.length < away(cloud)) continue;
    v.pouring = true;
    const got = Math.min(cloud.gas, flow * dt);
    cloud.gas -= got;
    feed(s, cloud.fuel, got, R);
  }
  s.clouds = s.clouds.filter((c) => c.gas > 0.01);

  // Pulled clouds fall straight in. What doesn't fit is lost.
  for (const v of s.pulls) {
    if (!v.cloud) {
      v.rest = Math.max(0, v.rest - dt);
      continue;
    }
    const d = away(v.cloud), next = Math.max(0, d - R.pull.speed * size * gasping(s) * dt);
    v.cloud.x *= next / d;
    v.cloud.y *= next / d;
    if (next > 30 * size) continue;
    const lost = feed(s, v.cloud.fuel, v.cloud.gas, R);
    if (has(s, "shock")) s.shock = R.shock;
    events.push({ type: "land", fuel: v.cloud.fuel, lost });
    v.cloud = null;
    v.rest = R.pull.rest / (1 + bonus(s, "rest"));
  }

  // New clouds drift in, of whichever fuel is scarcest.
  s.cloudWait -= dt;
  if (s.cloudWait <= 0) {
    s.cloudWait = R.cloudEvery;
    const count = (fuel) => s.clouds.filter((c) => c.fuel === fuel).length;
    const fuel = [...Array(stageOf(s, R).fuels).keys()].sort((a, b) => count(a) - count(b))[0];
    if (count(fuel) < R.cloudsEach) addCloud(s, fuel, R);
  }

  // A flare makes one layer burn much faster for a while. It's always announced first.
  if (!s.flare && s.stage >= R.flare.from && (s.flareIn -= dt) <= 0) {
    s.flareIn = (has(s, "often") ? R.flare.oftenEvery : R.flare.every) * (0.8 + 0.4 * random(s));
    s.flare = {
      fuel: Math.floor(random(s) * stageOf(s, R).fuels), wait: R.flare.warn, left: R.flare.lasts,
    };
    events.push({ type: "flare" });
  }
  if (s.flare) {
    if (s.flare.wait > 0) s.flare.wait -= dt;
    else if ((s.flare.left -= dt) <= 0) s.flare = null;
  }

  // The star burns every layer in use.
  for (let fuel = 0; fuel < stageOf(s, R).fuels; fuel++) {
    s.layers[fuel] = Math.max(0, s.layers[fuel] - burnOf(s, fuel, R) * dt);
    s.empty[fuel] = Math.max(0, s.empty[fuel] + (s.layers[fuel] > 0 ? -dt : dt));
    if (s.empty[fuel] >= R.grace) {
      s.ending = "collapse";
      s.lost = fuel;
      return events;
    }
  }

  // Halfway through a stage, choose an upgrade.
  if (!s.halfway && s.stageTime >= stageOf(s, R).seconds / 2) {
    s.halfway = true;
    offer(s);
    events.push({ type: "halfway" });
    return events;
  }

  // The next stage brings a vehicle, a wider sky, another choice, and often a new fuel.
  if (s.stageTime >= stageOf(s, R).seconds) {
    if (s.stage === R.stages.length - 1) {
      s.ending = "supernova";
      return events;
    }
    s.stage += 1;
    s.stageTime = 0;
    s.halfway = false;
    const count = (fuel) => s.clouds.filter((c) => c.fuel === fuel).length;
    for (let fuel = 0; fuel < stageOf(s, R).fuels; fuel++) if (!count(fuel)) addCloud(s, fuel, R);
    addVehicle(s, R.brings[s.stage]);
    offer(s);
    events.push({ type: "stage" });
  }
  return events;
}
