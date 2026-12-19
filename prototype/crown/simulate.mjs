// Plays many real-time runs with bots that differ in how often they act and how well they aim.
// Run:  node prototype/crown/simulate.mjs [runs]
import {
  RULES as R, GIFTS, newRun, step, setLoop, take, loopTo, crosses, lapTime, stageOf, stageBurn, flareFactor, pour, pull, away, inReach, aimAt, haulOf, keepBurning, ironOf, rim, heatAt, falling, reroll, fits, fusionOf, has, useTwists, TWISTS, sendToMate, nearSun, fuelsOf,
} from "./rules.mjs";

const args = process.argv.slice(2);
const runs = Number(args.find((a) => /^\d+$/.test(a)) ?? 60);
// offset=20 starts a second batch after the first 20 deterministic seeds.
const offset = Number(args.find(a => a.startsWith("offset="))?.slice(7) ?? 0);
if (!Number.isSafeInteger(offset) || offset < 0) throw new Error("Expected a nonnegative seed offset");
const seedAt = i => (i + offset) * 7919 + 1;
// Try other numbers:  node prototype/crown/simulate.mjs 60 difficulty=1.1 grace=12
// star=cold,windy plays a star with those twists
const twists = args.find((a) => a.startsWith("star="))?.slice(5).split(",").filter(Boolean) ?? [];
useTwists(twists);
// new=1 plays like someone's very first run, before any upgrades are opened
const locked = args.includes("new=1") ? ["cluster", "after", "often", "harvest", "sail", "boom", "catalyst"] : [];
for (const a of args.filter((a) => a.includes("=") && !a.startsWith("star=") && a !== "new=1")) {
  const [k, v] = a.split("=");
  if (!["star", "only", "offset", "burn", "every"].includes(k) && !Number.isFinite(Number(v))) throw new Error(`Not a number: ${a}`);
  if (k === "burn") { v.split(",").forEach((b, i) => (R.stages[i].burn = Number(b))); continue; } // burn=0.2,0.26,...
  if (k === "every") { v.split(",").forEach((b, i) => (R.stages[i].every = Number(b))); continue; }
  if (k === "iron") { R.iron.burn = Number(v); continue; }
  if (k === "offset") continue;
  if (k === "only") continue; // only=steady plays just the bots with that word
  if (k === "hazards" && v === "0") { R.hazards.from = 9; continue; } // hazards=0 turns them off
  if (k === "more") { R.planets.more = Number(v); continue; }
  if (k === "gift") { R.gives.comet = Number(v); continue; }
  if (k.includes(".")) { const [a, b] = k.split("."); if (typeof R[a]?.[b] !== "number") throw new Error(`Unknown rule: ${k}`); R[a][b] = Number(v); continue; } // disk.flow=0.4
  if (typeof R[k] !== "number") throw new Error(`Unknown rule: ${k}`);
  R[k] = Number(v);
}
const tipsAt = (s) => [...Array(24).keys()].flatMap((a) =>
  [75, 100, 125, 150, 180, 210].map((far) => {
    const t = (a / 24) * 2 * Math.PI;
    return loopTo(s, Math.cos(t) * far * s.view, Math.sin(t) * far * s.view);
  }));

// Gas per second each fuel of each star would get from a set of loops, then how badly the stars lack it.
// Slot sun * 3 + fuel. A black hole takes any fuel, so it only counts the total.
const lack = (s, supply) => {
  if (s.hole) {
    const drain = R.difficulty * R.hole.drain * (1 + R.hole.climb * Math.max(0, s.hole.time));
    return (Math.max(0, drain * 1.3 - supply.reduce((a, b) => a + b, 0)) * 30) / (s.hole.light + 1);
  }
  let sum = 0;
  for (let sun = 0; sun < (s.suns?.length ?? 1); sun++) for (let f = 0; f < stageOf(s).fuels; f++) {
    const soon = s.flare?.fuel === f && (s.flare.sun ?? 0) === sun ? flareFactor(s) : 1;
    const short = Math.max(0, R.difficulty * (s.suns ? R.pair.burn : 1) * stageBurn(s, f) * (1 + R.iron.burn * ironOf(s)) * Math.max(1, soon * 0.8) * 1.15 - supply[sun * 3 + f]);
    sum += (short * 30) / (fuelsOf(s, sun).layers[f] + 1);
  }
  return sum;
};
const gives = (s, loop, clouds) => {
  const out = [0, 0, 0, 0, 0, 0], lap = lapTime(s, loop) / (s.hole ? heatAt(s, loop.far) : 1);
  for (const c of clouds) if (c.gas > R.haul) out[(loop.sun ?? 0) * 3 + c.fuel] += (haulOf(s, loop) * (has(s, "meteor") ? 1.8 : has(s, "split") && clouds.length > 1 ? 1.4 : 1)) / lap;
  return out;
};
const add = (a, b) => a.map((v, i) => v + b[i]);

/** Gas of one fuel waiting in the disk. */
const held = (s, f) => s.disk.reduce((sum, c) => sum + (c.fuel === f ? c.gas : 0), 0);

/** Uses a stream or pull on whichever fuel is lowest, when one is free and worth it. */
function help(s) {
  if (s.hole) { // anything will do: the richest cloud, before it's swallowed
    const best = [...s.clouds].sort((a, b) => b.gas - a.gas), near = best.find((c) => inReach(s, c));
    if (near && s.streams.some((v) => !v.cloud) && pour(s, near)) return true;
    return !!best[0] && R.hole.most - s.hole.light > best[0].gas * 0.6 && pull(s, best[0]);
  }
  const order = (s.suns ?? [s]).flatMap((o, sun) => [...Array(stageOf(s).fuels).keys()].map((f) => [sun, f, o.layers[f]])).sort((a, b) => a[2] - b[2]);
  for (const [sun, f, level] of order) {
    const mine = s.clouds.filter((c) => c.fuel === f && nearSun(s, c.x, c.y) === sun).sort((a, b) => b.gas - a.gas);
    const near = mine.find((c) => inReach(s, c));
    const stored = held(s, f), enough = has(s, "disk") && (stored > s.layer * 0.8 || level + stored > s.layer * 1.2);
    if (near && !enough && s.streams.some((v) => !v.cloud) && pour(s, near)) return true;
    if (mine[0] && s.layer - level > mine[0].gas * 0.6 && pull(s, mine[0])) return true;
  }
  return false;
}

/** Near a black hole, pulls out a loop that is about to be dragged in, to the best loop that is still safe. */
function rescue(s, oneCloud) {
  const risky = s.hole.time > 0 ? s.comets.findIndex((c) => falling(s, c)) : -1;
  if (risky < 0) return false;
  const now = s.comets.map((c) => (c.loop ? gives(s, c.loop, crosses(c.loop, s.clouds, s.view)) : [0, 0, 0, 0, 0, 0]));
  const rest = now.filter((_, j) => j !== risky).reduce(add, [0, 0, 0, 0, 0, 0]);
  const safe = [...tipsAt(s), ...s.clouds.map((c) => aimAt(s, c))].filter((loop) => loop.far > rim(s) + s.star * 2.2)
    .map((loop) => [loop, gives(s, loop, oneCloud ? crosses(loop, s.clouds, s.view).slice(0, 1) : crosses(loop, s.clouds, s.view))])
    .sort((a, b) => lack(s, add(rest, a[1])) - lack(s, add(rest, b[1])))[0];
  setLoop(s, risky, safe ? safe[0] : null);
  return true;
}

/** Makes at most one change: the one that helps most. */
function act(s, oneCloud) {
  const now = s.comets.map((c) => (c.loop ? gives(s, c.loop, crosses(c.loop, s.clouds, s.view)) : [0, 0, 0, 0, 0, 0]));
  const ring = [0, 1, 2, 0, 1, 2].map((f, i) => Math.min(held(s, f) / 12, s.disk.filter((c) => c.fuel === f && (c.sun ?? 0) === Math.floor(i / 3)).length * R.disk.flow));
  const base = lack(s, add(ring, now.reduce(add, [0, 0, 0, 0, 0, 0])));
  const tips = [...tipsAt(s), ...s.clouds.map((c) => aimAt(s, c))];
  const options = tips.map((loop) => {
    let hit = crosses(loop, s.clouds, s.view);
    if (oneCloud) hit = hit.slice(0, 1);
    return [loop, gives(s, loop, hit)];
  }).filter(([, g]) => g.some(Boolean));
  let best = null, top = base * 0.85 - 0.25; // only moves worth the lost lap
  s.comets.forEach((_, i) => {
    const rest = now.filter((_, j) => j !== i).reduce(add, ring);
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
  const i = s.comets.findIndex((c) => !c.loop || !crosses(c.loop, s.clouds, s.view).length);
  if (i < 0 || !s.clouds.length) return false;
  const c = s.clouds[Math.floor(s.time * 997) % s.clouds.length];
  setLoop(s, i, aimAt(s, c));
  return true;
}

export function play(seed, { mindless = false, cometsOnly = false, every, oneCloud = false, gift = (o, n) => o[n % o.length], wants, endless = false }) {
  const s = newRun(seed, { locked });
  let wait = 1, moves = 0, idle = 0, ticks = 0, rolls = 0;
  const fusions = [];
  const perStage = R.stages.map(() => 0);
  while (!s.ending || (endless && s.ending === "supernova")) {
    if (s.ending) keepBurning(s);
    if (s.offer) {
      while (wants && s.rerolls && !wants(s) && reroll(s)) rolls++;
      const fused = take(s, gift(s.offer, s.gifts.length * 7 + seed, s));
      if (fused) fusions.push(fused);
    }
    step(s);
    if (s.stage === 4 && s.endless === null) { idle += s.comets.filter((c) => !c.loop).length / s.comets.length; ticks++; }
    wait -= R.tick;
    if (wait <= 0) {
      wait = every;
      const idleOne = s.comets.findIndex((c) => !c.loop), going = s.comets.filter((c) => c.mate).length;
      if (s.mate && going < Math.min(6, s.comets.length - 1) && s.mate.level < R.mate.layer * (0.75 - going * 0.1)) {
        sendToMate(s, idleOne >= 0 ? idleOne : s.comets.findIndex((c) => !c.mate));
        moves++;
      } else if (mindless ? drift(s) : s.hole ? rescue(s, oneCloud) || act(s, oneCloud) || (!cometsOnly && help(s)) : (!cometsOnly && help(s)) || act(s, oneCloud)) {
        moves++;
        perStage[s.stage]++;
      }
    }
  }
  return { s, moves, perStage, fusions, rolls, idle: ticks ? idle / ticks : null };
}

// Ways of choosing upgrades. A builder takes whatever works best with what it has, and rerolls when nothing does.
const hunt = (...want) => ({ gift: (o, n) => want.find((g) => o.includes(g)) ?? o[n % o.length], wants: (s) => want.some((g) => s.offer.includes(g)) });
const worth = (g, s) => (!GIFTS[g].once ? 0.9 : has(s, fusionOf(g)?.other) ? 9 : 1 + (fusionOf(g) ? 0.5 : 0) + s.gifts.filter((h) => GIFTS[h].once && (GIFTS[h].pairs.includes(g) || GIFTS[g].pairs.includes(h))).length);
const build = { gift: (o, n, s) => [...o].sort((a, b) => worth(b, s) - worth(a, s))[0], wants: (s) => s.offer.some((g) => (s.gifts.some((h) => fusionOf(h)) ? has(s, fusionOf(g)?.other) || fits(s, g) : fusionOf(g))) };
const bots = {
  "any cloud at all (3s)": { every: 3, mindless: true },
  "slow (8s), random upgrades": { every: 8 },
  "slow (8s), builds combinations": { every: 8, ...build },
  "steady (5s), random upgrades": { every: 5 },
  "steady (5s), builds combinations": { every: 5, ...build },
  "sharp (3s), random upgrades": { every: 3 },
  "sharp (3s), builds combinations": { every: 3, ...build },
  "expert (1.2s), random upgrades": { every: 1.2 },
  "expert (1.2s), builds combinations": { every: 1.2, ...build },
  "sharp, flare build": { every: 3, ...hunt("often", "harvest", "overflow") },
  "sharp, meteor build": { every: 3, ...hunt("convoy", "split", "mixed", "comet") },
  "sharp, disk build": { every: 3, ...hunt("siphon", "whirl", "after", "stream") },
  "expert, meteor build": { every: 1.2, ...hunt("convoy", "split", "mixed", "comet") },
  "expert, disk build": { every: 1.2, ...hunt("siphon", "whirl", "after", "stream") },
  "expert, pull build": { every: 1.2, ...hunt("cluster", "after", "overflow", "pull") },
  "sharp, pull build": { every: 3, ...hunt("cluster", "after", "overflow", "pull") },
  "sharp, wind build": { every: 3, ...hunt("sail", "boom", "comet") },
  "expert, flare build": { every: 1.2, ...hunt("often", "harvest", "overflow") },
  "expert, wind build": { every: 1.2, ...hunt("sail", "boom", "comet") },
  "sharp, watch build": { every: 3, ...hunt("watch", "catalyst", "comet") },
  "sharp, overflow": { every: 3, ...hunt("overflow", "stream", "pull") },
  "sharp, only adds vehicles": { every: 3, ...hunt("comet", "stream", "pull") },
};
console.log("bot".padEnd(38) + "supernova  seconds  score  collapses by stage   moves/min by stage");
const only = args.find((a) => a.startsWith("only="))?.slice(5) ?? "";
for (const [name, bot] of Object.entries(bots)) {
  if (!name.includes(only)) continue;
  let wins = 0, points = 0, time = 0, rolled = 0, reached = 0, fell = 0; const waits = [], fused = {};
  const died = R.stages.map(() => 0), moves = R.stages.map(() => 0), lived = R.stages.map(() => 0);
  for (let i = 0; i < runs; i++) {
    const r = bot.stop ? playStop(seedAt(i), bot.stop) : play(seedAt(i), bot);
    wins += r.s.ending === "supernova";
    time += r.s.time;
    points += r.s.total;
    rolled += r.rolls ?? 0;
    for (const f of r.fusions ?? []) (fused[f] ??= [0, 0])[0]++, (fused[f][1] += r.s.ending === "supernova");
    if (r.idle !== null) waits.push(r.idle);
    if (r.s.ending === "collapse") died[r.s.stage]++;
    if (r.s.hole) reached++, (fell += r.s.hole.lost);
    r.perStage.forEach((n, k) => {
      moves[k] += n;
      lived[k] += k < r.s.stage ? R.stages[k].seconds : k === r.s.stage ? r.s.stageTime : 0;
    });
  }
  if (R.hole.on) console.log(`HOLE ${name} | ${runs} ${wins} ${reached} | comets lost ${fell}`);
  console.log(name.padEnd(38) + `${Math.round((100 * wins) / runs)}%`.padStart(9) +
    String(Math.round(time / runs)).padStart(9) + String(Math.round(points / runs)).padStart(8) + "  " + died.join(" ").padEnd(20) + " " +
    moves.map((n, k) => (lived[k] ? ((60 * n) / lived[k]).toFixed(0) : "-")).join(" ") + (waits.length ? `   ${Math.round((100 * waits.reduce((a, b) => a + b)) / waits.length)}% waiting` : "") +
    Object.entries(fused).map(([f, [n, w]]) => `   ${f} ${Math.round((100 * n) / runs)}% of runs, wins ${Math.round((100 * w) / n)}%`).join("") + (rolled ? `   ${(rolled / runs).toFixed(1)} rerolls` : ""));
}
function playStop(seed, limit) {
  const s = newRun(seed, { locked });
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

// Endless mode: how long winners last, and what they score. Building well should pay.
const mid = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
console.log("\nendless, winners only".padEnd(39) + "runs  middle seconds  longest  middle score  best");
for (const name of ["steady (5s), random upgrades", "steady (5s), builds combinations", "sharp (3s), random upgrades", "sharp (3s), builds combinations", "expert (1.2s), random upgrades", "expert (1.2s), builds combinations"]) {
  if (!name.includes(only)) continue;
  const won = Array.from({ length: runs }, (_, i) => play(seedAt(i), { ...bots[name], endless: true }).s).filter((s) => s.endless !== null);
  if (won.length) console.log(name.padEnd(38) + String(won.length).padStart(4) + String(Math.round(mid(won.map((s) => s.endless)))).padStart(16) +
    String(Math.round(Math.max(...won.map((s) => s.endless)))).padStart(9) + String(Math.round(mid(won.map((s) => s.score)))).padStart(14) +
    String(Math.round(Math.max(...won.map((s) => s.score)))).padStart(6));
}
