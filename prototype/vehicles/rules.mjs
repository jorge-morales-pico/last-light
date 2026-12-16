// "Vehicles": the real-time experiment with three ways to feed the star. It has with different rules. Not the contract; that is still
// docs/game-design.md and reference/rules.mjs.
// A comet flies a loop and scoops a little from every cloud it passes. A stream pours one
// nearby cloud straight in. A pull drops a whole cloud in at once, then rests.
// Let a layer of the star stay empty and it collapses.
// Positions are measured from the star, in board units. The state is changed in place.

export const RULES = {
  difficulty: 1, // the one dial: every fuel burns this many times as fast
  tick: 1 / 30, // seconds per step, so the same seed and moves always give the same run
  halfWidth: 168, // the board, measured from the star
  halfHeight: 214,
  nearest: 22, // how close a comet passes to the star's center
  minReach: 85,
  pace: 0.0085, // lap time = pace * (loop size) ^ 1.5, as real orbits do
  cloudSize: 17,
  cloudGas: 14,
  firstGas: 5, // the first clouds run dry early, to teach moving a loop
  cloudNear: 92,
  cloudGap: 52, // clouds keep this far apart
  cloudsEach: 2, // the sky aims for this many clouds of each fuel in use
  cloudEvery: 3.5, // seconds between new clouds
  layer: 10, // gas a full layer holds
  start: 8,
  grace: 8, // seconds a layer can stay empty before the star collapses. Won back at the same rate
  comets: 2,
  stream: { reach: 150, flow: 0.65, speed: 130 }, // reach from the star, gas a second, how fast it extends
  pull: { speed: 45, rest: 16 }, // how fast a cloud falls, seconds of rest after it lands
  brings: [null, "stream", "pull", "comet", "comet"], // the vehicle each stage adds
  haul: 1, // gas taken from each cloud on each pass
  fuels: 3,
  stages: [
    { name: "Hydrogen", seconds: 40, fuels: 1, burn: 0.225 },
    { name: "Helium", seconds: 60, fuels: 2, burn: 0.25 },
    { name: "Carbon", seconds: 55, fuels: 3, burn: 0.27 },
    { name: "Oxygen", seconds: 50, fuels: 3, burn: 0.38 },
    { name: "Silicon", seconds: 45, fuels: 3, burn: 0.5 },
  ],
  flare: { from: 1, times: 2.5, warn: 8, lasts: 14 },
};

export const GIFTS = {
  comet: { name: "Another comet", text: "Steady. Loops through many clouds" },
  stream: { name: "Another stream", text: "Fast. One nearby cloud", needs: "stream" },
  pull: { name: "Another pull", text: "A whole cloud at once", needs: "pull" },
  haul: { name: "Bigger comets", text: "Each scoops twice as much" },
  swift: { name: "Faster comets", text: "Every lap is a third shorter" },
  deep: { name: "Bigger reserves", text: "Every ring holds 50% more fuel" },
};

// Small seeded generator, so the same seed always gives the same run.
function random(s) {
  const n = (s.seed = (s.seed + 0x6d2b79f5) | 0);
  let t = Math.imul(n ^ (n >>> 15), 1 | n);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** The loop whose far end is at (x, y), kept on the board. The star sits at one focus. */
export function loopTo(x, y, R = RULES) {
  let far = Math.hypot(x, y) || 1;
  const ux = x / far, uy = y / far;
  far = Math.min(Math.max(far, R.minReach),
    R.halfWidth / Math.max(Math.abs(ux), 1e-6), R.halfHeight / Math.max(Math.abs(uy), 1e-6));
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
export function crosses(loop, clouds, R = RULES) {
  const points = outline(loop);
  return clouds.filter((c) => points.some(([x, y]) => Math.hypot(x - c.x, y - c.y) < R.cloudSize));
}

export const lapTime = (s, loop, R = RULES) => R.pace * loop.size ** 1.5 * s.swift;
export const stageOf = (s, R = RULES) => R.stages[s.stage];

/** How fast one fuel burns right now, in gas per second. */
export const burnOf = (s, fuel, R = RULES) =>
  fuel >= stageOf(s, R).fuels ? 0
    : R.difficulty * stageOf(s, R).burn * (s.flare?.fuel === fuel && s.flare.wait <= 0 ? R.flare.times : 1);

function addCloud(s, fuel, R) {
  for (let i = 0; i < 60; i++) {
    const x = (random(s) * 2 - 1) * (R.halfWidth - R.cloudSize);
    const y = (random(s) * 2 - 1) * (R.halfHeight - R.cloudSize);
    if (Math.hypot(x, y) < R.cloudNear) continue;
    if (s.clouds.some((c) => Math.hypot(c.x - x, c.y - y) < R.cloudGap)) continue;
    s.clouds.push({ id: s.nextId++, x, y, fuel, gas: s.cloudGas, full: s.cloudGas });
    return;
  }
}

export function newRun(seed = 1, R = RULES) {
  const s = {
    seed, time: 0, stage: 0, stageTime: 0, nextId: 1,
    layers: Array.from({ length: R.fuels }, () => R.start),
    empty: Array(R.fuels).fill(0), // how close each layer is to collapse, in seconds
    layer: R.layer, cloudGas: R.cloudGas, haul: R.haul, swift: 1,
    clouds: [], cloudWait: R.cloudEvery, streams: [], pulls: [],
    comets: Array.from({ length: R.comets }, newComet),
    flare: null, flareAt: null, offer: null, gifts: [], ending: null, lost: null,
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
  if (!s.streams.length || away(cloud) > R.stream.reach) return false;
  if (s.streams.some((v) => v.cloud === cloud.id)) return false;
  const left = (v) => s.clouds.find((c) => c.id === v.cloud)?.gas ?? -1;
  const v = [...s.streams].sort((a, b) => left(a) - left(b))[0];
  Object.assign(v, { cloud: cloud.id, length: 0 });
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
  if (kind === "stream") s.streams.push({ cloud: null, length: 0 });
  if (kind === "pull") s.pulls.push({ cloud: null, rest: 0 });
}

export function take(s, gift, R = RULES) {
  if (!s.offer?.includes(gift)) throw new Error("Not on offer.");
  addVehicle(s, gift);
  if (gift === "haul") s.haul *= 2;
  if (gift === "swift") s.swift *= 0.67;
  if (gift === "deep") {
    s.layers = s.layers.map((v) => v + s.layer / 2); // the new room comes filled
    s.layer *= 1.5;
  }
  s.gifts.push(gift);
  s.offer = null;
}

/** Adds gas to a layer. Returns how much didn't fit. */
function feed(s, fuel, gas) {
  const room = s.layer - s.layers[fuel];
  s.layers[fuel] += Math.min(room, gas);
  return Math.max(0, gas - room);
}

/** One small step of time. Returns what happened, for drawing and sound. */
export function step(s, R = RULES) {
  const events = [];
  if (s.ending || s.offer) return events;
  const dt = R.tick;
  s.time += dt;
  s.stageTime += dt;

  // Comets fly, scoop and deliver.
  for (const c of s.comets) {
    if (!c.loop) continue;
    c.lap += dt / lapTime(s, c.loop, R);
    if (c.lap >= 1) {
      c.lap -= 1;
      for (const { fuel, gas } of c.cargo) feed(s, fuel, gas);
      if (c.cargo.length) events.push({ type: "deliver", cargo: c.cargo });
      c.cargo = [];
      c.seen = [];
    }
    const [x, y] = along(c.loop, c.lap);
    for (const cloud of s.clouds) {
      if (c.seen.includes(cloud.id) || Math.hypot(x - cloud.x, y - cloud.y) >= R.cloudSize) continue;
      c.seen.push(cloud.id);
      const got = Math.min(s.haul, cloud.gas);
      cloud.gas -= got;
      c.cargo.push({ fuel: cloud.fuel, gas: got });
    }
  }

  // Streams reach out, then pour until their cloud is gone.
  for (const v of s.streams) {
    const cloud = s.clouds.find((c) => c.id === v.cloud && c.gas > 0);
    if (!cloud) {
      v.cloud = null;
      continue;
    }
    v.length = Math.min(away(cloud), v.length + R.stream.speed * dt);
    if (v.length < away(cloud)) continue;
    const got = Math.min(cloud.gas, R.stream.flow * dt);
    cloud.gas -= got;
    feed(s, cloud.fuel, got);
  }
  s.clouds = s.clouds.filter((c) => c.gas > 0.01);

  // Pulled clouds fall straight in. What doesn't fit is lost.
  for (const v of s.pulls) {
    if (!v.cloud) {
      v.rest = Math.max(0, v.rest - dt);
      continue;
    }
    const d = away(v.cloud), next = Math.max(0, d - R.pull.speed * dt);
    v.cloud.x *= next / d;
    v.cloud.y *= next / d;
    if (next > 30) continue;
    const lost = feed(s, v.cloud.fuel, v.cloud.gas);
    events.push({ type: "land", fuel: v.cloud.fuel, lost });
    v.cloud = null;
    v.rest = R.pull.rest;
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
  if (s.flareAt !== null && s.stageTime >= s.flareAt) {
    s.flareAt = null;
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

  // The next stage brings a vehicle, a choice of gift, and often a new fuel.
  if (s.stageTime >= stageOf(s, R).seconds) {
    if (s.stage === R.stages.length - 1) {
      s.ending = "supernova";
      return events;
    }
    s.stage += 1;
    s.stageTime = 0;
    s.flare = null;
    if (s.stage >= R.flare.from) {
      const room = stageOf(s, R).seconds - R.flare.warn - R.flare.lasts - 12;
      s.flareAt = 10 + random(s) * Math.max(0, room);
    }
    const count = (fuel) => s.clouds.filter((c) => c.fuel === fuel).length;
    for (let fuel = 0; fuel < stageOf(s, R).fuels; fuel++) if (!count(fuel)) addCloud(s, fuel, R);
    addVehicle(s, R.brings[s.stage]);
    const owned = { stream: s.streams.length, pull: s.pulls.length };
    const all = Object.keys(GIFTS).filter((g) => !GIFTS[g].needs || owned[GIFTS[g].needs]);
    s.offer = [0, 0].map(() => all.splice(Math.floor(random(s) * all.length), 1)[0]);
    events.push({ type: "stage" });
  }
  return events;
}
