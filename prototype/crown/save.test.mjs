import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RULES, TWISTS, useTwists, newRun, step, take, setLoop, sendToMate, aimAt, pour, pull, inReach, keepBurning, SECOND, secondOf } from './rules.mjs';
import { packGalaxy, unpackGalaxy, upgradeGalaxy, packRun, unpackRun } from './save.mjs';

// The stars and what they open, read from the page itself.
const page = readFileSync(new URL('template.html', import.meta.url), 'utf8');
const STARS = Function(`return ${page.match(/^const STARS=(\[\[.*?\]\])\.map/m)[1]}`)();
const OPENS = Function(`return ${page.match(/^const OPENS=(\[.*\]);/m)[1]}`)();
const IDS = STARS.map(([id]) => id);
const load = (data, ids = IDS, opens = OPENS) => unpackGalaxy(JSON.parse(JSON.stringify(data)), ids, opens);
const names = (list) => list.map((i) => IDS[i]).sort();

/** Plays one step, making the same choices for the same state. Every tool gets used. */
function play(s, i) {
  if (s.ending) return;
  if (s.offer) { take(s, s.offer[i % 3]); return; }
  if (i % 45 === 0 && s.clouds.length) {
    const n = i / 45, cloud = s.clouds[n % s.clouds.length];
    if (s.mate && n % 4 === 0) sendToMate(s, n % s.comets.length);
    else if (s.comets.length) setLoop(s, n % s.comets.length, n % 11 === 10 ? null : aimAt(s, cloud));
    const near = s.clouds.find((c) => inReach(s, c));
    if (near && s.streams.length) pour(s, near);
    if (n % 5 === 0 && s.clouds.length) pull(s, s.clouds.at(-1));
  }
  step(s);
  // Keeps the star alive, so the run gets through every stage.
  for (const o of s.suns ?? [s]) { o.empty.fill(0); o.layers.forEach((v, f) => { o.layers[f] = Math.max(v, 1); }); }
  if (s.mate) s.mate.level = Math.max(s.mate.level, 1);
  if (s.hole) s.hole.light = Math.max(s.hole.light, 1);
}
const stored = (s, more) => JSON.parse(JSON.stringify(packRun(s, more)));

const RUNS = STARS.flatMap(([id, name, twists]) => [[id, name, twists], [id, `${name}, second light`, secondOf(twists)]]);
for (const [id, name, twists] of RUNS) {
  test(`a run on ${name} plays out the same after being stored and picked up again`, () => {
    useTwists(twists);
    const whole = newRun(7);
    let cut = newRun(7), i = 0, times = 0;
    for (; i < 20000 && !whole.ending; i++) {
      play(whole, i);
      play(cut, i);
      if (i % 397 === 0) { cut = unpackRun(stored(cut, { star: id, seed: 7 }), newRun(7)); times++; assert.ok(cut); }
    }
    assert.equal(whole.ending, 'supernova');
    assert.ok(times > 20);
    assert.deepEqual(stored(cut), stored(whole));
    if (!whole.suns && !whole.hole) {
      keepBurning(whole); keepBurning(cut);
      cut = unpackRun(stored(cut), newRun(7));
      for (let k = 0; k < 900; k++) { play(whole, k); play(cut, k); }
      assert.ok(whole.endless > 20);
      assert.deepEqual(stored(cut), stored(whole));
    }
    useTwists();
  });
}

test('a pair of stars still shares its fuel with the run after being picked up', () => {
  useTwists(['pair']);
  const s = unpackRun(stored(newRun(4)), newRun(4));
  assert.equal(s.suns[0].layers, s.layers);
  assert.equal(s.suns[0].empty, s.empty);
  useTwists();
});

test('a stored run that is damaged or from another format is refused, and a missing new field is filled in', () => {
  useTwists();
  const fresh = newRun(1), good = stored(newRun(1));
  for (const bad of [null, {}, { v: 2, state: good.state }, { v: 1 }, { ...good, state: { ...good.state, clouds: null } }, { ...good, state: { ...good.state, time: null } }, { ...good, state: { ...good.state, layers: [1] } }]) assert.equal(unpackRun(bad, fresh), null);
  delete good.state.rerolls;
  assert.equal(unpackRun(good, fresh).rerolls, RULES.rerolls);
});

test('every star has its own id, and no id that saves rely on has gone', () => {
  assert.equal(new Set(IDS).size, IDS.length);
  for (const id of ['first-light', 'cold-reach', 'windswept', 'restless', 'blue-giant', 'companion', 'empty-sea', 'frozen-gale', 'nursery', 'drifting-sea', 'twin-stars', 'heart']) assert.ok(IDS.includes(id), id);
  for (const [, , twists] of STARS) for (const t of twists) assert.ok(TWISTS[t]);
});

const OLD = { lit: [0, 5, 7, 8, 9, 10], best: { 0: 900, 5: 300, 9: 500, 10: 700 }, lost: { 5: 2, 8: 1, 9: 3 }, bar: 12.5, opened: 14, found: ['disk'], chosen: 10, played: true, learned: ['tap'] };

test('a save from the old order lights the stars that were really won', () => {
  const data = upgradeGalaxy(OLD, true), g = load(data);
  assert.deepEqual(names(g.lit), ['companion', 'drifting-sea', 'first-light', 'frozen-gale']);
  assert.deepEqual(g.best, { 0: 900, [IDS.indexOf('companion')]: 500, [IDS.indexOf('drifting-sea')]: 700 });
  assert.equal(g.lost[IDS.indexOf('companion')], 5);
  assert.equal(IDS[g.chosen], 'drifting-sea');
  assert.equal(g.opened, 14);
  for (const k of ['bar', 'found', 'played', 'learned']) assert.deepEqual(data[k], OLD[k]);
  // Wild giant is gone from the game, but the win isn't thrown away.
  assert.deepEqual(g.kept, { lit: ['wild-giant'], best: {}, lost: { 'wild-giant': 1 } });
  assert.deepEqual(packGalaxy({ ...g, bar: 0 }, IDS, g.opens).lit.includes('wild-giant'), true);
});

test('a save that could be from either order keeps every star it shows today', () => {
  const g = load(upgradeGalaxy({ ...OLD, best: { 0: 900 } }, false));
  assert.deepEqual(names(g.lit), names(OLD.lit));
  assert.deepEqual(g.lost, OLD.lost);
  // An endless score on Twin stars is impossible, so it proves that Drifting sea was won in the old order.
  const proof = load(upgradeGalaxy({ lit: [0, 10], best: { 10: 700 }, opened: 14 }, false));
  assert.deepEqual(names(proof.lit), ['drifting-sea', 'first-light', 'twin-stars']);
  assert.deepEqual(proof.best, { [IDS.indexOf('drifting-sea')]: 700 });
});

test('an empty or broken old save opens as a new galaxy', () => {
  for (const old of [{}, { lit: 'x', best: 3, lost: null, opened: -4, chosen: 99 }]) {
    const g = load(upgradeGalaxy(old, true));
    assert.deepEqual([g.lit, g.best, g.lost, g.opened, g.chosen], [[], {}, {}, 0, 0]);
  }
});

test('progress stays on the right stars when the galaxy is reordered', () => {
  const g = load(upgradeGalaxy(OLD, true)), data = packGalaxy({ ...g, opened: 6 }, IDS, g.opens);
  const ids = [...IDS].reverse(), opens = [...OPENS].reverse().map((o) => (typeof o === 'number' ? IDS.length - 1 - o : o));
  const moved = load(data, ids, opens), was = load(data);
  assert.deepEqual(moved.lit.map((i) => ids[i]), was.lit.map((i) => IDS[i]));
  assert.equal(moved.opened, 6);
  const open = (r, list) => r.opens.slice(0, r.opened).flat().map((o) => (typeof o === 'number' ? list[o] : o)).sort();
  assert.deepEqual(open(moved, ids), open(was, IDS));
  assert.deepEqual(load(packGalaxy(moved, ids, moved.opens)), { ...was, opens: was.opens });
});

test('every star has a second light, with one new twist on top of its own', () => {
  assert.deepEqual(Object.keys(SECOND).sort(), STARS.map(([, , twists]) => twists.join()).sort());
  for (const [, name, twists] of STARS) {
    const all = secondOf(twists), added = all.slice(twists.length);
    assert.deepEqual(all.slice(0, twists.length), twists);
    assert.equal(added.length, twists.length ? 1 : 2, name); // First light has no twist of its own, so it gets two
    assert.equal(new Set(all).size, all.length, name);
    for (const t of added) { assert.ok(TWISTS[t], t); assert.match(page.match(/^const ADDS=.*$/m)[0], new RegExp(`\\b${t}:`)); }
  }
});

test('second lights are stored by id, and a save from before them starts with none', () => {
  const again = { seen: true, on: true, lit: [11, 2], best: { 2: 900 }, lost: { 11: 4 } };
  const data = packGalaxy({ lit: [0], best: {}, lost: {}, chosen: 0, opened: 0, second: again }, IDS, OPENS);
  assert.deepEqual(data.second, { seen: true, on: true, lit: ['heart', 'windswept'], best: { windswept: 900 }, lost: { heart: 4 } });
  assert.deepEqual(load(data).second, again);
  const fewer = IDS.filter((id) => id !== 'heart'), part = load(data, fewer, [1]);
  assert.deepEqual(part.second.lit, [2]);
  const back = packGalaxy({ ...part, opened: 0 }, fewer, [1]);
  assert.deepEqual([...back.second.lit].sort(), ['heart', 'windswept']);
  assert.deepEqual(back.second.lost, { heart: 4 });
  assert.deepEqual(load({ lit: ['heart'] }).second, { seen: false, on: false, lit: [], best: {}, lost: {} });
  assert.deepEqual(load({ second: { seen: 1, on: 'x', lit: 'no', best: 3, lost: null } }).second, { seen: false, on: false, lit: [], best: {}, lost: {} });
});
