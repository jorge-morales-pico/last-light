import test from 'node:test';
import assert from 'node:assert/strict';
import { RULES, stageBurn, burnOf, take, newRun, useTwists, loopTo, setLoop, step, turnBoard, sendToMate, pour, reachOf, sizeAt } from './rules.mjs';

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
