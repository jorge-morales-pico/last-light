// Plays many real-time runs with bots that differ in how often they act and how well they aim.
// Run:  node prototype/vehicles/simulate.mjs [runs]
import {
  RULES as R, GIFTS, newRun, step, setLoop, take, loopTo, crosses, lapTime, stageOf, pour, pull, away,
} from "./rules.mjs";

const args = process.argv.slice(2);
const runs = Number(args.find((a) => /^\d+$/.test(a)) ?? 60);
// Try other numbers:  node prototype/vehicles/simulate.mjs 60 difficulty=1.1 grace=12
for (const a of args.filter((a) => a.includes("="))) {
  const [k, v] = a.split("=");
  if (typeof R[k] !== "number") throw new Error(`Unknown rule: ${k}`);
  R[k] = Number(v);
}
const TIPS = [];
for (let a = 0; a < 24; a++)
  for (const far of [75, 100, 125, 150, 180, 210]) {
    const t = (a / 24) * 2 * Math.PI;
    TIPS.push(loopTo(Math.cos(t) * far, Math.sin(t) * far));
  }

// Gas per second each fuel would get from a set of loops, then how badly the star lacks it.
const lack = (s, supply) => {
  let sum = 0;
  for (let f = 0; f < stageOf(s).fuels; f++) {
    const soon = s.flare?.fuel === f ? R.flare.times : 1;
    const short = Math.max(0, R.difficulty * stageOf(s).burn * Math.max(1, soon * 0.8) * 1.15 - supply[f]);
    sum += (short * 30) / (s.layers[f] + 1);
  }
  return sum;
};
const gives = (s, loop, clouds) => {
  const out = [0, 0, 0], lap = lapTime(s, loop);
  for (const c of clouds) if (c.gas > s.haul) out[c.fuel] += s.haul / lap;
  return out;
};
const add = (a, b) => a.map((v, i) => v + b[i]);

/** Uses a stream or pull on whichever fuel is lowest, when one is free and worth it. */
function help(s) {
  const order = [...Array(stageOf(s).fuels).keys()].sort((a, b) => s.layers[a] - s.layers[b]);
  for (const f of order) {
    const mine = s.clouds.filter((c) => c.fuel === f).sort((a, b) => b.gas - a.gas);
    const near = mine.find((c) => away(c) <= R.stream.reach);
    if (near && s.streams.some((v) => !v.cloud) && pour(s, near)) return true;
    if (mine[0] && s.layer - s.layers[f] > mine[0].gas * 0.6 && pull(s, mine[0])) return true;
  }
  return false;
}

/** Makes at most one change: the one that helps most. */
function act(s, oneCloud) {
  const now = s.comets.map((c) => (c.loop ? gives(s, c.loop, crosses(c.loop, s.clouds)) : [0, 0, 0]));
  const base = lack(s, now.reduce(add));
  const tips = [...TIPS, ...s.clouds.map((c) => loopTo(c.x, c.y))];
  const options = tips.map((loop) => {
    let hit = crosses(loop, s.clouds);
    if (oneCloud) hit = hit.slice(0, 1);
    return [loop, gives(s, loop, hit)];
  }).filter(([, g]) => g.some(Boolean));
  let best = null, top = base * 0.85 - 0.25; // only moves worth the lost lap
  s.comets.forEach((_, i) => {
    const rest = now.filter((_, j) => j !== i).reduce(add, [0, 0, 0]);
    for (const [loop, g] of options) {
      const v = lack(s, add(rest, g));
      if (v < top) [top, best] = [v, [i, loop]];
    }
  });
  if (best) setLoop(s, ...best);
  return !!best;
}

/** Only moves a loop once it's empty, to any cloud at all. Shows what a player gets for free. */
function drift(s) {
  const i = s.comets.findIndex((c) => !c.loop || !crosses(c.loop, s.clouds).length);
  if (i < 0 || !s.clouds.length) return false;
  const c = s.clouds[Math.floor(s.time * 997) % s.clouds.length];
  setLoop(s, i, loopTo(c.x, c.y));
  return true;
}

export function play(seed, { mindless = false, cometsOnly = false, every, oneCloud = false, gift = (o, n) => o[n % 2] }) {
  const s = newRun(seed);
  let wait = 1, moves = 0;
  const perStage = R.stages.map(() => 0);
  while (!s.ending) {
    if (s.offer) take(s, gift(s.offer, s.gifts.length + seed));
    step(s);
    wait -= R.tick;
    if (wait <= 0) {
      wait = every;
      if (mindless ? drift(s) : (!cometsOnly && help(s)) || act(s, oneCloud)) {
        moves++;
        perStage[s.stage]++;
      }
    }
  }
  return { s, moves, perStage };
}

const bots = {
  "draws two loops, then stops": { every: 1, stop: 2 },
  "any cloud, only when a loop is dry": { every: 2, mindless: true },
  "acts every 12 seconds": { every: 12 },
  "acts every 8 seconds": { every: 8 },
  "acts every 5 seconds": { every: 5 },
  "every 5, never uses streams or pulls": { every: 5, cometsOnly: true },
};
console.log("bot".padEnd(38) + "supernova  seconds  collapses by stage   moves/min by stage");
for (const [name, bot] of Object.entries(bots)) {
  let wins = 0, time = 0;
  const died = R.stages.map(() => 0), moves = R.stages.map(() => 0), lived = R.stages.map(() => 0);
  for (let i = 0; i < runs; i++) {
    const r = bot.stop ? playStop(i * 7919 + 1, bot.stop) : play(i * 7919 + 1, bot);
    wins += r.s.ending === "supernova";
    time += r.s.time;
    if (r.s.ending === "collapse") died[r.s.stage]++;
    r.perStage.forEach((n, k) => {
      moves[k] += n;
      lived[k] += k < r.s.stage ? R.stages[k].seconds : k === r.s.stage ? r.s.stageTime : 0;
    });
  }
  console.log(name.padEnd(38) + `${Math.round((100 * wins) / runs)}%`.padStart(9) +
    String(Math.round(time / runs)).padStart(9) + "  " + died.join(" ").padEnd(20) + " " +
    moves.map((n, k) => (lived[k] ? ((60 * n) / lived[k]).toFixed(0) : "-")).join(" "));
}
function playStop(seed, limit) {
  const s = newRun(seed);
  let wait = 1, moves = 0;
  while (!s.ending) {
    if (s.offer) take(s, s.offer[0]);
    step(s);
    wait -= R.tick;
    if (wait <= 0 && moves < limit) {
      wait = 1;
      if (act(s)) moves++;
    }
  }
  return { s, moves, perStage: R.stages.map(() => 0) };
}
