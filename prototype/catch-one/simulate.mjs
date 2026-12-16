// Plays many "Catch one" runs with bots.
// Run:  node prototype/catch-one/simulate.mjs [runs]
// Try other numbers:  node prototype/catch-one/simulate.mjs 200 goalMass=16 burnBase=6
import {
  RULES, newRun, playYear, choices, caught, lineups, burn, nextRandom,
} from "./rules.mjs";

const args = process.argv.slice(2);
const runs = Number(args.find((a) => /^\d+$/.test(a)) ?? 200);
const R = { ...RULES };
for (const a of args.filter((a) => a.includes("="))) {
  const [k, v] = a.split("=");
  if (!(k in RULES)) throw new Error(`Unknown rule: ${k}`);
  R[k] = Number(v);
}

let dice = 7;
const random = () => {
  let v;
  [v, dice] = nextRandom(dice);
  return v;
};
const light = (planets, swollen) =>
  lineups(planets, swollen, R).reduce((n, l) => n + l.product, 0);
const best = (list, value) => {
  let top = -Infinity, pick;
  for (const x of list) {
    const v = value(x);
    if (v > top) [top, pick] = [v, x];
  }
  return pick;
};
const bigger = (s) => (s.hand[0].mass > s.hand[1].mass ? 0 : 1);

// Catches the body it's told to, on the orbit that pays best up to and after the Turn.
const habit = (wantsBigger) => (s) => {
  const card = wantsBigger(s) ? bigger(s) : 1 - bigger(s);
  return best(choices(s).filter((c) => c.card === card), (c) => {
    const { planets } = caught(s, c);
    if (s.swollen) return light(planets, true);
    return light(planets, false) * (R.turnYear - s.year + 1) +
      2 * light(planets.filter((p) => p.orbit), true);
  });
};

// Quick and a little random: keeps the tank up and the mass on schedule.
const quick = (s) => best(choices(s), (c) => {
  const { planets, starMass } = caught(s, c);
  const cost = burn(s.year, starMass, R);
  const left = (s.fuel + light(planets, s.swollen) * starMass - cost) / cost;
  const short = s.swollen ? 0 : Math.max(0, R.goalMass - starMass);
  return (left < 0 ? left - 50 : Math.min(left, 2)) - short * (0.12 + s.year * 0.05) +
    c.orbit * 0.15 + random() * 0.5;
});

// Plans ahead: finishes the run several times from each choice, with made-up future deals.
const chances = (s, tries = 24) => choices(s).map((c) => {
  let wins = 0;
  for (let i = 0; i < tries; i++) {
    let q = playYear({ ...s, seed: (i * 7907 + s.year * 131) | 0 }, c, R).state;
    while (!q.ending) q = playYear(q, quick(q), R).state;
    wins += q.ending === "supernova" ? 1 : q.year / 100;
  }
  return { ...c, chance: wins / tries };
});

const bots = {
  "random": [400, (s) => choices(s)[Math.floor(random() * choices(s).length)]],
  "always the bigger": [400, habit(() => true)],
  "always the smaller": [400, habit(() => false)],
  "most light this year": [400, (s) => best(choices(s), (c) => {
    const { planets, starMass } = caught(s, c);
    return light(planets, s.swollen) * starMass;
  })],
  "bigger to year 4, then smaller": [400, habit((s) => s.year <= 4 || s.swollen)],
  "smaller to year 4, then bigger": [400, habit((s) => s.year > 4)],
  "quick judgment": [400, quick],
  "plans ahead": [runs, (s) => {
    const all = chances(s), pick = best(all, (c) => c.chance);
    const gap = pick.chance - Math.min(...all.map((c) => c.chance));
    for (const t of s.swollen ? [every, late] : [every]) {
      t.years++;
      t.bigger += pick.card === bigger(s);
      t.matters += gap > 0.25;
    }
    return pick;
  }],
};
const every = { years: 0, bigger: 0, matters: 0 }, late = { years: 0, bigger: 0, matters: 0 };

console.log("bot".padEnd(34) + "runs  supernova  starved  too light");
for (const [name, [count, bot]] of Object.entries(bots)) {
  const n = { supernova: 0, starved: 0, tooLight: 0 };
  for (let i = 0; i < count; i++) {
    let s = newRun(i * 7919 + 1, R);
    while (!s.ending) s = playYear(s, bot(s), R).state;
    n[s.ending]++;
  }
  const pc = (x) => `${Math.round((100 * x) / count)}%`;
  console.log(name.padEnd(34) + String(count).padStart(4) + pc(n.supernova).padStart(11) +
    pc(n.starved).padStart(9) + pc(n.tooLight).padStart(11));
}
const pc = (a, b) => `${Math.round((100 * a) / b)}%`;
console.log("\nWhen planning ahead:");
for (const [name, t] of [["all years", every], ["after the Turn", late]])
  console.log(`  ${name}: caught the bigger body ${pc(t.bigger, t.years)} of the time; ` +
    `best and worst choice were over 25 points apart in ${pc(t.matters, t.years)} of years`);
