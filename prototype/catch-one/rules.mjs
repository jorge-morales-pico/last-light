// "Catch one": an experiment with different rules. Not the contract; that is still
// docs/game-design.md and reference/rules.mjs.
// Each year two bodies arrive. You catch one into orbit, and the other falls into the star.
// A planet is { orbit: 0|1|2, spot: 0-11, mass }. A body in hand is { mass, spot }.

export const RULES = {
  spots: 12,
  speed: [4, 2, 1],
  maxBodyMass: 3,
  stages: [
    { name: "Hydrogen", years: 5 },
    { name: "Helium", years: 3 },
    { name: "Carbon", years: 2 },
    { name: "Oxygen", years: 1 },
    { name: "Silicon", years: 1 },
  ],
  startMass: 2,
  goalMass: 18,
  turnYear: 8, // after this year: mass check, then the star swells
  thaw: 3, // outer planets count this many times their mass after the Turn
  burnBase: 5,
  burnGrowth: 1.45,
  burnPower: 1.2,
  startYears: 3, // years of fuel at the start
  tankYears: 2, // years of fuel the tank can hold after that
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

/** Two bodies that never share a mass or a direction. */
function deal(seed, R) {
  let m, dm, s, ds;
  [m, seed] = int(seed, R.maxBodyMass);
  [dm, seed] = int(seed, R.maxBodyMass - 1);
  [s, seed] = int(seed, R.spots);
  [ds, seed] = int(seed, R.spots - 1);
  return [[
    { mass: m + 1, spot: s },
    { mass: ((m + 1 + dm) % R.maxBodyMass) + 1, spot: (s + 1 + ds) % R.spots },
  ], seed];
}

export function newRun(seed = 1, R = RULES) {
  let a, b, hand;
  [a, seed] = int(seed, R.spots);
  [b, seed] = int(seed, R.spots);
  [hand, seed] = deal(seed, R);
  return {
    year: 1,
    starMass: R.startMass,
    fuel: R.startYears * burn(1, R.startMass, R),
    swollen: false,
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

/** Every choice this year: which body to catch, and on which orbit. */
export const choices = (state) =>
  state.ending ? [] : [0, 1].flatMap((card) =>
    (state.swollen ? [1, 2] : [0, 1, 2]).map((orbit) => ({ card, orbit })));

/** Add a planet, merging with one already in that spot. */
export function place(planets, orbit, spot, mass) {
  const hit = planetAt(planets, orbit, spot);
  return hit
    ? planets.map((p) => (p === hit ? { ...p, mass: p.mass + mass } : p))
    : [...planets, { orbit, spot, mass }];
}

/** The planets and the star right after a catch, before the year turns. */
export const caught = (state, { card, orbit }) => ({
  planets: place(state.planets, orbit, state.hand[card].spot, state.hand[card].mass),
  starMass: state.starMass + state.hand[1 - card].mass,
});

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

/** Play one whole year. Returns the next state and what happened. */
export function playYear(state, choice, R = RULES) {
  if (!choices(state).some((c) => c.card === choice.card && c.orbit === choice.orbit))
    throw new Error("Not a choice this year.");

  // 1. Catch one. The other falls into the star.
  let { planets, starMass } = caught(state, choice);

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

  // 4. The Turn: mass check first, then the star swells over the inner orbit.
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

  // 5. The star never loses mass, so lasting the final year is enough.
  if (!ending && state.year === lastYear(R)) ending = "supernova";

  const [hand, seed] = deal(state.seed, R);
  return {
    state: {
      year: ending ? state.year : state.year + 1,
      starMass, fuel, swollen, planets,
      hand: ending ? [] : hand, seed, ending,
    },
    events: { lines, light, burned, swallowed },
  };
}
