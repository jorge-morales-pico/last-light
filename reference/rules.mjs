// Reference rules for Last Light. Pure functions, no dependencies.
// A planet is { orbit: 0|1|2, spot: 0-11, mass }. Orbit 0 is the inner one.

export const RULES = {
  spots: 12,
  speed: [4, 2, 1],
  orbitCap: 3,
  handSize: 3,
  maxBodyMass: 3,
  stages: [
    { name: "Hydrogen", years: 5 },
    { name: "Helium", years: 3 },
    { name: "Carbon", years: 2 },
    { name: "Oxygen", years: 1 },
    { name: "Silicon", years: 1 },
  ],
  startMass: 2,
  goalMass: 8,
  turnYear: 8, // after this year: mass check, then the star swells
  thaw: 3, // outer planets count this many times their mass after the Turn
  burnBase: 6,
  burnGrowth: 1.45,
  burnPower: 1.2, // above 1, so a heavier star is hungrier than it is brighter
  tankYears: 2,
  shedMass: 2,
};

export const lastYear = (R = RULES) => R.stages.reduce((n, s) => n + s.years, 0);

export function stageOf(year, R = RULES) {
  let end = 0;
  for (let i = 0; i < R.stages.length; i++) {
    end += R.stages[i].years;
    if (year <= end) return i;
  }
  return R.stages.length - 1;
}

// Small seeded generator, so the same seed always gives the same run.
export function nextRandom(seed) {
  const s = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return [((t ^ (t >>> 14)) >>> 0) / 4294967296, s];
}
const int = (seed, n) => {
  const [v, s] = nextRandom(seed);
  return [Math.floor(v * n), s];
};

export const burn = (year, starMass, R = RULES) =>
  R.burnBase * R.burnGrowth ** (year - 1) * starMass ** R.burnPower;

function deal(seed, R) {
  const hand = [];
  for (let i = 0; i < R.handSize; i++) {
    let m;
    [m, seed] = int(seed, R.maxBodyMass);
    hand.push(m + 1);
  }
  return [hand, seed];
}

export function newRun(seed = 1, R = RULES) {
  let a, b, hand;
  [a, seed] = int(seed, R.spots);
  [b, seed] = int(seed, R.spots);
  [hand, seed] = deal(seed, R);
  return {
    year: 1,
    starMass: R.startMass,
    fuel: R.tankYears * burn(1, R.startMass, R),
    swollen: false,
    hasShed: false,
    planets: [
      { orbit: 0, spot: a, mass: 1 },
      { orbit: 2, spot: b, mass: 2 },
    ],
    hand,
    seed,
    ending: null,
  };
}

export const planetAt = (planets, orbit, spot) =>
  planets.find((p) => p.orbit === orbit && p.spot === spot);

/** Returns null if the action is allowed, or the reason it isn't. */
export function blocked(state, action, R = RULES) {
  if (state.ending) return "The run is over.";
  if (state.hand[action.card] === undefined) return "No such body.";
  if (action.type === "feed") return null;
  if (action.type !== "orbit") return "Unknown action.";
  if (state.swollen && action.orbit === 0) return "The star has swallowed this orbit.";
  if (planetAt(state.planets, action.orbit, action.spot)) return null;
  return state.planets.filter((p) => p.orbit === action.orbit).length < R.orbitCap
    ? null
    : "This orbit is full. Merge with a planet on it.";
}

/** Add a planet, merging with one already in that spot. */
export function place(planets, orbit, spot, mass) {
  const hit = planetAt(planets, orbit, spot);
  return hit
    ? planets.map((p) => (p === hit ? { ...p, mass: p.mass + mass } : p))
    : [...planets, { orbit, spot, mass }];
}

/** Every planet moves out one orbit. Outer planets stay put, and any that meet merge. */
export const driftOut = (planets) =>
  planets.reduce(
    (out, p) => place(out, Math.min(2, p.orbit + 1), p.spot, p.mass), []);

/** Returns null if the star can shed mass now, or the reason it can't. */
export function shedBlocked(state, R = RULES) {
  if (state.ending) return "The run is over.";
  if (state.hasShed) return "A star can shed mass only once.";
  return state.starMass > R.shedMass ? null : "The star is too light to shed mass.";
}

/** Shed mass, once per run, before that year's action. It doesn't use up the year. */
export function shed(state, R = RULES) {
  const why = shedBlocked(state, R);
  if (why) throw new Error(why);
  return {
    ...state,
    starMass: state.starMass - R.shedMass,
    planets: driftOut(state.planets),
    hasShed: true,
  };
}

/** Every lineup in one year, in order. */
export function lineups(planets, swollen, R = RULES) {
  const out = [];
  for (let tick = 0; tick < R.spots; tick++) {
    const at = Array.from({ length: R.spots }, () => []);
    for (const p of planets) at[(p.spot + R.speed[p.orbit] * tick) % R.spots].push(p);
    at.forEach((group, spot) => {
      if (group.length < 2) return;
      const product = group.reduce(
        (n, p) => n * p.mass * (swollen && p.orbit === 2 ? R.thaw : 1), 1);
      out.push({ tick, spot, planets: group, product });
    });
  }
  return out;
}
export const product = (planets, swollen, R = RULES) =>
  lineups(planets, swollen, R).reduce((n, l) => n + l.product, 0);

/** Play one whole year. Returns the next state and what happened. */
export function playYear(state, action, R = RULES) {
  const why = blocked(state, action, R);
  if (why) throw new Error(why);

  // 1. Act.
  let { planets, starMass } = state;
  if (action.type === "orbit")
    planets = place(planets, action.orbit, action.spot, state.hand[action.card]);
  if (action.type === "feed") starMass += state.hand[action.card];

  // 2. The year turns. Lineups make light, multiplied by the star's mass.
  const lines = lineups(planets, state.swollen, R).map((l) => ({
    ...l, light: l.product * starMass,
  }));
  const light = lines.reduce((n, l) => n + l.light, 0);

  // 3. Refuel, burn, then trim to the size of the tank.
  const burned = burn(state.year, starMass, R);
  let fuel = state.fuel + light - burned;
  let ending = fuel < 0 ? "starved" : null;
  fuel = Math.max(0, Math.min(fuel, R.tankYears * burned));

  // 4. The Turn: mass check first, then the star swells.
  let swollen = state.swollen;
  let swallowed = [];
  if (!ending && state.year === R.turnYear) {
    if (starMass < R.goalMass) ending = "tooLight";
    else {
      swollen = true;
      swallowed = planets.filter((p) => p.orbit === 0);
      planets = planets.filter((p) => p.orbit !== 0);
    }
  }

  // 5. The end of the last year.
  if (!ending && state.year === lastYear(R))
    ending = starMass >= R.goalMass ? "supernova" : "tooLight";

  const [hand, seed] = deal(state.seed, R);
  return {
    state: {
      year: ending ? state.year : state.year + 1,
      starMass, fuel, swollen, planets, hasShed: state.hasShed,
      hand: ending ? [] : hand, seed, ending,
    },
    events: { lines, light, burned, swallowed },
  };
}
