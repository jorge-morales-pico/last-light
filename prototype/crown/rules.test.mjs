import test from 'node:test';
import assert from 'node:assert/strict';
import { RULES, stageBurn, burnOf, take, newRun, useTwists, loopTo, setLoop, step, turnBoard, sendToMate, pour, reachOf, sizeAt, reroll, GIFTS, aimAt, along, crosses, matesOf, haulOf, nearSun, away , heatAt, falling, rim} from './rules.mjs';

function loaded() {
  useTwists();
  const s = newRun(1), cloud = s.clouds[0];
  setLoop(s, 0, loopTo(s, cloud.x, cloud.y));
  for (let i = 0; i < 400 && !s.comets[0].cargo.length; i++) step(s);
  assert.ok(s.comets[0].cargo.length);
  return s;
}

for (const recall of [true, false]) {
  test('cargo arrives before ' + (recall ? 'recall' : 'rerouting, even after rotation'), () => {
    const s = loaded(), c = s.comets[0], old = c.loop, cargo = c.cargo;
    setLoop(s, 0, recall ? null : loopTo(s, 120, 0));
    assert.equal(c.loop, old);
    assert.equal(c.cargo, cargo);
    turnBoard(s, 1);
    const next = c.pending.loop;
    if (!recall) assert.equal(Math.abs(next.y), 120);
    const events = [];
    for (let i = 0; i < 900 && c.pending; i++) {
      if (s.offer) take(s, s.offer[0]);
      events.push(...step(s));
    }
    assert.equal(events.filter(e => e.type === 'deliver' && e.cargo === cargo).length, 1);
    assert.equal(c.pending, null);
    assert.deepEqual(c.loop, next);
  });
}

test('transfer comets cannot leave persistent fragments after recall', () => {
  useTwists(['twin']);
  const s = newRun(39);
  s.gifts.push('split');
  sendToMate(s, 0);
  for (let i = 0; i < 348; i++) step(s);
  setLoop(s, 0, null);
  for (let i = 0; i < 390; i++) {
    if (s.offer) take(s, s.offer[0]);
    step(s);
  }
  assert.equal(s.ending, null);
  assert.equal(s.comets[0].loop, null);
  assert.equal(s.shards.length, 0);
});

test('First Light lasts seven and a half minutes, including the full Silicon stage', () => {
  useTwists();
  assert.equal(RULES.stages.reduce((sum, stage) => sum + stage.seconds, 0), 450);
  assert.equal(RULES.stages.at(-1).seconds, 110);
});

test('bonus clouds deliver fuel without extending Aftershock', () => {
  useTwists();
  const s = newRun(5);
  s.gifts.push('after', 'cluster');
  s.fused.push('chain');
  s.pulls.push({ cloud: {x: 1, y: 0, fuel: 0, gas: 0.1}, rest: 0 });
  step(s);
  assert.equal(s.shock, RULES.shock);
  assert.equal(s.pulls[0].rest, RULES.chain.rest);
  const bonus = s.falling[0];
  assert.ok(bonus);
  Object.assign(bonus, {x: 1, y: 0});
  const level = s.layers[0];
  step(s);
  assert.ok(s.layers[0] > level);
  assert.ok(s.shock < RULES.shock);
});

test('a final partial scoop clears a cloud even with Meteor efficiency', () => {
  useTwists();
  const s = newRun(2);
  s.gifts.push('convoy','split');
  s.fused.push('meteor');
  const cloud = s.clouds[0];
  cloud.gas = 0.1;
  setLoop(s, 0, loopTo(s, cloud.x, cloud.y));
  for (let i = 0; i < 400 && !s.comets[0].cargo.length; i++) step(s);
  assert.ok(s.comets[0].cargo.length);
  assert.ok(!s.clouds.includes(cloud));
  assert.ok(s.shards.length);
});

test('an ordinary pull retains the ten-second cooldown', () => {
  useTwists();
  const s = newRun(1);
  s.pulls.push({cloud: {x: 1, y: 0, fuel: 0, gas: 1}, rest: 0});
  step(s);
  assert.equal(s.pulls[0].rest, 10);
});

test('fuel demand is continuous across every transition, including short and twin runs', () => {
  for (const twists of [[], ['giant'], ['twin'], ['sparse', 'windy']]) {
    useTwists(twists);
    const s = newRun(1);
    for (let i = 1; i < RULES.stages.length; i++) {
      const stage = RULES.stages[i], previous = RULES.stages[i-1];
      s.stage = i;
      for (let f = 0; f < stage.fuels; f++) {
        s.stageTime = 0;
        const start = f < previous.fuels ? previous.burn : 0;
        assert.equal(stageBurn(s, f), start);
        s.stageTime = stage.seconds * 0.2;
        assert.ok(Math.abs(stageBurn(s, f) - (start + stage.burn) / 2) < 1e-9);
        s.stageTime = stage.seconds * 0.4;
        assert.equal(stageBurn(s, f), stage.burn);
      }
    }
    s.stageTime = RULES.stages.at(-1).seconds - RULES.iron.lasts;
    assert.equal(stageBurn(s, 0), RULES.stages.at(-1).burn);
  }
  useTwists();
});

test('early flares build toward full strength in Oxygen', () => {
  useTwists();
  const s = newRun(1);
  s.flare = {fuel: 0, wait: 0};
  for (const [stage, factor] of [[1, 1.42], [2, 1.78], [3, 2.2], [4, 2.2]]) {
    s.stage = stage;
    s.stageTime = 50;
    assert.ok(Math.abs(burnOf(s, 0) - RULES.stages[stage].burn * factor) < 1e-9);
  }
});

test('a siphon takes a cloud as soon as any part of it is in range', () => {
  const s = newRun(3), edge = reachOf(s) + RULES.stream.touch * sizeAt(s.view);
  s.streams.push({cloud: null, length: 0, pouring: false});
  s.clouds = [{id: 901, x: edge - 1, y: 0, fuel: 0, gas: 5, full: 5}, {id: 902, x: 0, y: edge + 1, fuel: 0, gas: 5, full: 5}];
  assert.equal(pour(s, s.clouds[1]), false);
  assert.equal(pour(s, s.clouds[0]), true);
});

test('there are always three cards, even with almost everything owned and after a reroll', () => {
  useTwists();
  const s = newRun(4);
  Object.assign(s, { stage: 3, stageTime: RULES.stages[3].seconds / 2, rerolls: 2 });
  s.gifts = Object.keys(GIFTS).filter((g) => GIFTS[g].once);
  s.streams.push({cloud: null, length: 0, pouring: false});
  s.pulls.push({cloud: null, rest: 0});
  s.layers.fill(9);
  step(s);
  assert.equal(s.offer.length, 3);
  reroll(s);
  assert.equal(s.offer.length, 3);
});

/** Runs a quiet star at this stage, and returns how much each layer changed in one step. */
const changes = (s) => { const was = [...s.layers]; step(s); return s.layers.map((v, i) => v - was[i]); };

test('Overflow turns only the next fuel, and only half', () => {
  useTwists();
  const s = newRun(1);
  Object.assign(s, { stage: 2, stageTime: 20, clouds: [], gifts: ['overflow'] });
  s.layers = [10, 5, 5];
  s.falling = [{x: 1, y: 0, fuel: 0, gas: 2, links: -1}];
  const [, helium, carbon] = changes(s);
  assert.ok(helium > 0.9 && helium < 1.05);
  assert.ok(carbon < 0);
});

test('with Flare star a flare fills its fuel, and without it a flare burns it', () => {
  for (const owned of [true, false]) {
    useTwists();
    const s = newRun(1);
    Object.assign(s, { stage: 3, stageTime: 30, clouds: [], flare: {fuel: 1, wait: 0, left: 10}, fused: owned ? ['flare'] : [] });
    s.layers = [5, 5, 5];
    const [plain, flaring] = changes(s);
    assert.ok(plain < 0);
    assert.equal(flaring > 0, owned);
    if (!owned) assert.ok(flaring < plain);
  }
});

test('Night watch feeds the lowest fuel from resting comets only', () => {
  useTwists();
  const s = newRun(1);
  s.gifts.push('watch');
  const rest = changes(s)[0];
  for (let i = 0; i < s.comets.length; i++) setLoop(s, i, loopTo(s, 0, 150));
  assert.ok(rest > changes(s)[0]);
});

test('on a circling star, fuel stays on the board and a sent comet meets its cloud', () => {
  useTwists(['swirl']);
  const s = newRun(6), c = s.clouds[0];
  setLoop(s, 0, aimAt(s, c));
  for (let i = 0; i < 900; i++) {
    step(s);
    for (const o of s.clouds) assert.ok(Math.abs(o.x) <= RULES.halfWidth * s.view && Math.abs(o.y) <= RULES.halfHeight * s.view);
    if (s.comets[0].cargo.length) break;
  }
  assert.ok(s.comets[0].cargo.length);
  useTwists();
});

test('a comet sent while the view is pulling back still reaches its cloud', () => {
  useTwists();
  for (let seed = 1; seed < 20; seed++) {
    const s = newRun(seed);
    Object.assign(s, { stage: 2, stageTime: 0, view: RULES.stages[1].view, star: RULES.stages[1].star });
    s.clouds = [{id: 999, x: 0, y: RULES.halfHeight * RULES.stages[2].view - 30, fuel: 2, gas: 5, full: 5}];
    assert.equal(crosses(aimAt(s, s.clouds[0]), s.clouds, s.view).length, 1);
  }
});

test('Night watch stays on a fuel for a few seconds before turning to another', () => {
  useTwists();
  const s = newRun(1);
  s.gifts.push('watch');
  Object.assign(s, { stage: 1, layers: [5, 5.01, 9] });
  step(s);
  const first = s.watched;
  for (let k = 0; k < 20; k++) { s.layers[0] = s.layers[1] = 5; s.layers[1 - first] -= 0.01; step(s); assert.equal(s.watched, first); }
  for (let k = 0; k < RULES.watch.hold / RULES.tick + 2; k++) { s.layers[0] = s.layers[1] = 5; s.layers[1 - first] -= 0.01; step(s); }
  assert.equal(s.watched, 1 - first);
});

test('Convoy counts every comet that visits the same cloud, whatever loop it flies', () => {
  useTwists();
  const s = newRun(3), c = s.clouds[0], far = Math.hypot(c.x, c.y);
  s.gifts.push('convoy');
  setLoop(s, 0, loopTo(s, c.x, c.y));
  setLoop(s, 1, loopTo(s, c.x * (far + 12) / far, c.y * (far + 12) / far));
  assert.equal(crosses(s.comets[1].loop, [c], s.view).length, 1);
  assert.equal(matesOf(s, s.comets[0].loop, RULES, c), 1);
  assert.ok(haulOf(s, s.comets[0].loop, RULES, c) > RULES.haul);
});

test('twin stars: a comet sent to a cloud feeds the star nearer that cloud, and each star burns its own fuel', () => {
  useTwists(['pair']);
  const s = newRun(4);
  assert.equal(s.suns.length, 2);
  const c = s.clouds.find((c) => nearSun(s, c.x, c.y) === 1);
  assert.ok(c);
  const loop = loopTo(s, c.x, c.y);
  assert.equal(loop.sun, 1);
  const [x, y] = along(loop, 0);
  assert.ok(Math.hypot(x - s.suns[1].x, y - s.suns[1].y) < s.star);
  setLoop(s, 0, loop);
  const before = [s.suns[0].layers[0], s.suns[1].layers[0]];
  let delivered = false;
  for (let i = 0; i < 900 && !delivered; i++) delivered = step(s).some((e) => e.type === 'deliver');
  assert.ok(delivered);
  assert.ok(s.suns[1].layers[0] > s.suns[0].layers[0], 'the star nearer the cloud got the fuel');
  assert.ok(s.suns[0].layers[0] < before[0], 'the other one kept burning');
  for (const o of s.clouds) assert.ok(away(o, s) > s.star);
  useTwists();
});

test('twin stars: either star running dry ends the run', () => {
  useTwists(['pair']);
  const s = newRun(4);
  s.suns[1].layers[0] = 0;
  let i = 0;
  for (; i < 2000 && !s.ending; i++) { step(s); s.suns[0].layers[0] = 9; }
  assert.equal(s.ending, 'collapse');
  assert.equal(s.lostSun, 1);
  useTwists();
});

test('the black hole: the core collapses at the end, shines while fed, and dies when starved', () => {
  useTwists(['hole']);
  const s = newRun(5), last = RULES.stages.length - 1;
  Object.assign(s, { stage: last, stageTime: RULES.stages[last].seconds - 0.01, halfway: true, view: RULES.stages[last].view });
  const events = step(s);
  assert.ok(events.some((e) => e.type === 'collapse'));
  assert.ok(s.hole && !s.suns && !s.ending);
  const fed = structuredClone(s), starved = structuredClone(s);
  for (let i = 0; i < (RULES.hole.seconds + RULES.hole.calm + 1) / RULES.tick && !fed.ending; i++) { step(fed); fed.hole.light = Math.max(fed.hole.light, 5); }
  assert.equal(fed.ending, 'supernova');
  assert.ok(fed.quasar);
  for (let i = 0; i < 4000 && !starved.ending; i++) { step(starved); starved.hole.light = 0; }
  assert.equal(starved.lost, 'hole');
  useTwists();
});

test('the black hole drags clouds in and swallows them', () => {
  useTwists(['hole']);
  const s = newRun(5), last = RULES.stages.length - 1;
  Object.assign(s, { stage: last, stageTime: RULES.stages[last].seconds - 0.01, halfway: true, view: RULES.stages[last].view });
  step(s);
  const c = s.clouds[0], d = Math.hypot(c.x, c.y);
  for (let i = 0; i < (RULES.hole.calm + 2) / RULES.tick; i++) step(s);
  assert.ok(!s.clouds.includes(c) || Math.hypot(c.x, c.y) < d);
  useTwists();
});

test('twin stars end as a binary: both stars stay, and the run is won with no black hole', () => {
  useTwists(['pair']);
  const s = newRun(5), last = RULES.stages.length - 1;
  Object.assign(s, { stage: last, stageTime: RULES.stages[last].seconds - 0.01, halfway: true, view: RULES.stages[last].view });
  step(s);
  assert.equal(s.ending, 'supernova');
  assert.ok(s.suns?.length === 2 && !s.hole);
  useTwists();
});

test('the point of no return: loops near the black hole bring more light, get dragged in, and lose their comet', () => {
  useTwists(['hole']);
  const s = newRun(5), last = RULES.stages.length - 1;
  Object.assign(s, { stage: last, stageTime: RULES.stages[last].seconds - 0.01, halfway: true, view: RULES.stages[last].view });
  step(s);
  for (let i = 0; i < (RULES.hole.calm + 0.1) / RULES.tick; i++) step(s);
  assert.ok(heatAt(s, rim(s)) > 2.9 && heatAt(s, s.star * RULES.hole.zone + 1) === 1);
  const before = s.comets.length;
  setLoop(s, 0, loopTo(s, rim(s) + 2, 0, RULES, 0));
  assert.ok(falling(s, s.comets[0]));
  for (let i = 0; i < 4 / RULES.tick && s.comets.length === before; i++) { step(s); s.hole.light = 20; }
  assert.equal(s.comets.length, before - 1);
  assert.equal(s.hole.lost, 1);
  const small = s.star;
  for (let i = 0; i < 40; i++) { s.hole.light = 0; s.hole.fed += 10; step(s); }
  assert.ok(s.star > small);
  useTwists();
});

test('the nursery: a cloud left alone ripens up to its limit, and one being drained does not', () => {
  useTwists(['nursery']);
  const s = newRun(3), [a, b] = s.clouds;
  setLoop(s, 0, loopTo(s, b.x, b.y));
  for (let i = 0; i < 4000 && s.time < 45; i++) { if (s.offer) take(s, s.offer[0]); step(s); s.layers.fill(5); s.empty.fill(0); }
  const left = s.clouds.find((c) => c.id === a.id);
  assert.ok(left && Math.abs(left.gas - left.full * RULES.nursery.most) < 1e-6);
  const drained = s.clouds.find((c) => c.id === b.id);
  assert.ok(!drained || drained.gas < drained.full * RULES.nursery.most - 1);
  useTwists();
});

test('the nursery: a loop reaches a ripe cloud at its drawn size, and comets take more from it', () => {
  useTwists(['nursery']);
  const s = newRun(3), c = s.clouds[0], loop = loopTo(s, c.x, c.y), fresh = haulOf(s, loop, RULES, c);
  const d = Math.hypot(c.x, c.y), reach = (gas) => { c.gas = gas; let far = 0; for (let k = 0; k < 80; k++) if (crosses(loopTo(s, c.x * (1 - k / d), c.y * (1 - k / d)), [c], s.view).length) far = k; return far; };
  assert.ok(reach(c.full * RULES.nursery.most) > reach(c.full));
  c.gas = c.full * RULES.nursery.most;
  assert.ok(Math.abs(haulOf(s, loop, RULES, c) - 2 * fresh) < 1e-9);
  useTwists();
});
