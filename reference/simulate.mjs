// Plays many runs with simple bots, to check that the rules leave a real choice.
// Run:  node reference/simulate.mjs [runs]
// Try other numbers:  node reference/simulate.mjs 300 burnBase=10 thaw=2
import {
  RULES, newRun, playYear, blocked, place, shed, shedBlocked, product, burn,
} from "./rules.mjs";

const args = process.argv.slice(2);
const runs = Number(args.find((a) => /^\d+$/.test(a)) ?? 300);
const R = { ...RULES };
for (const a of args.filter((a) => a.includes("="))) {
  const [k, v] = a.split("=");
  if (!(k in RULES)) throw new Error(`Unknown rule: ${k}`);
  R[k] = Number(v);
}

// Worth of a system over the rest of the run, knowing the inner orbit will go.
function worth(planets, year, swollen) {
  const now = product(planets, swollen, R);
  if (swollen) return now;
  const later = product(planets.filter((p) => p.orbit), true, R);
  return now * (R.turnYear - year + 1) + later * 2;
}

function bestOrbit(s) {
  let best = null, top = -1;
  for (const mass of new Set(s.hand)) {
    const card = s.hand.indexOf(mass);
    for (let orbit = 0; orbit < 3; orbit++)
      for (let spot = 0; spot < R.spots; spot++) {
        const a = { type: "orbit", card, orbit, spot };
        if (blocked(s, a, R)) continue;
        const v = worth(place(s.planets, orbit, spot, mass), s.year, s.swollen);
        if (v > top) [top, best] = [v, a];
      }
  }
  return best;
}
const heaviest = (s) => ({ type: "feed", card: s.hand.indexOf(Math.max(...s.hand)) });
const light = (s) => s.starMass < R.goalMass;
const feedWhen = (test) => (s) => (test(s) ? heaviest(s) : bestOrbit(s));

// Feeds when the tank can take it, and always in time for the mass check.
function careful(s, goal = R.goalMass) {
  if (s.starMass < goal) {
    const feed = heaviest(s);
    const m = s.starMass + s.hand[feed.card];
    const cost = burn(s.year, m, R);
    const left = s.fuel + product(s.planets, s.swollen, R) * m - cost;
    const yearsLeft = R.turnYear - s.year + 1;
    const mustFeed = (goal - s.starMass) / 2.4 >= yearsLeft - 1;
    if (left > cost * 0.5 || (mustFeed && !s.swollen)) return feed;
  }
  return bestOrbit(s);
}
// Same, but aims heavier, then sheds just before the star swells.
const shedder = (s) =>
  careful(s, s.swollen || s.hasShed ? R.goalMass : R.goalMass + R.shedMass);
shedder.shed = (s) =>
  s.year === R.turnYear && s.starMass - R.shedMass >= R.goalMass;
// Doesn't plan for it, but sheds if the star happens to be heavy enough.
const chancer = (s) => careful(s);
chancer.shed = shedder.shed;

const bots = {
  "never feeds": (s) => bestOrbit(s),
  "always feeds": heaviest,
  "feeds from year 1": feedWhen(light),
  "feeds from year 3": feedWhen((s) => light(s) && s.year >= 3),
  "feeds from year 5": feedWhen((s) => light(s) && s.year >= 5),
  "feeds from year 7": feedWhen((s) => light(s) && s.year >= 7),
  "feeds when it can": (s) => careful(s),
  "same, sheds if it can": chancer,
  "feeds extra, then sheds": shedder,
};

console.log(`${runs} runs each`);
console.log("bot".padEnd(26) + "supernova  starved  too light  avg year  sheds");
for (const [name, bot] of Object.entries(bots)) {
  const n = { supernova: 0, starved: 0, tooLight: 0 };
  let years = 0, sheds = 0;
  for (let i = 0; i < runs; i++) {
    let s = newRun(i * 7919 + 1, R);
    while (!s.ending) {
      if (bot.shed?.(s) && !shedBlocked(s, R)) {
        s = shed(s, R);
        sheds++;
      }
      s = playYear(s, bot(s), R).state;
    }
    n[s.ending]++;
    years += s.year;
  }
  const pc = (x) => `${Math.round((100 * x) / runs)}%`;
  console.log(
    name.padEnd(26) + pc(n.supernova).padStart(9) + pc(n.starved).padStart(9) +
    pc(n.tooLight).padStart(11) + (years / runs).toFixed(1).padStart(10) +
    pc(sheds).padStart(7));
}
