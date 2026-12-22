// What the game keeps on the phone: the galaxy, and the run being played. Pure functions: the page does the storing.
// Stars and upgrades are kept by id, so the galaxy can be reordered and stars can be renamed without touching anyone's progress.
// Never change or reuse an id. In memory, a star is still its number in the page's STARS.

const list = (v) => (Array.isArray(v) ? v : []);
const counts = (v) => Object.entries(v && typeof v === "object" ? v : {}).filter(([, n]) => Number.isSafeInteger(n) && n >= 0);

// ---- The galaxy ----

/** The galaxy as it's stored. stars: the id of each star. opens: what opens, in order. */
export function packGalaxy(save, stars, opens) {
  const { kept = {}, ...rest } = save;
  const named = (o, more) => ({ ...more, ...Object.fromEntries(Object.entries(o).map(([i, n]) => [stars[i], n])) });
  return {
    ...rest, v: 2,
    lit: [...save.lit.map((i) => stars[i]), ...list(kept.lit)],
    best: named(save.best, kept.best), lost: named(save.lost, kept.lost),
    chosen: stars[save.chosen],
    second: { ...save.second, lit: [...list(save.second?.lit).map((i) => stars[i]), ...list(kept.second?.lit)], best: named(save.second?.best ?? {}, kept.second?.best), lost: named(save.second?.lost ?? {}, kept.second?.lost) },
    opened: opens.slice(0, save.opened).flat().map((o) => (typeof o === "number" ? stars[o] : o)),
  };
}

/** Reads a stored galaxy back. Returns the parts that name stars, and opens with whatever this player has opened moved to the front.
 * kept: progress on stars this version doesn't have. It goes back into storage untouched. */
export function unpackGalaxy(data, stars, opens) {
  const at = (id) => stars.indexOf(id), split = (o) => {
    const all = counts(o), known = all.filter(([id]) => at(id) >= 0);
    return [Object.fromEntries(known.map(([id, n]) => [at(id), n])), Object.fromEntries(all.filter(([id]) => at(id) < 0))];
  };
  // Everything that names stars. First and second lights keep it the same way.
  const book = (from) => {
    const lit = [...new Set(list(from?.lit).filter((id) => typeof id === "string"))], [best, bestKept] = split(from?.best), [lost, lostKept] = split(from?.lost);
    return [{ lit: lit.map(at).filter((i) => i >= 0), best, lost }, { lit: lit.filter((id) => at(id) < 0), best: bestKept, lost: lostKept }];
  };
  const [stored, kept] = book(data), [again, keptAgain] = book(data.second);
  const got = new Set(list(data.opened)), isOpen = (o) => [o].flat().some((q) => got.has(typeof q === "number" ? stars[q] : q));
  const open = opens.filter(isOpen);
  return {
    ...stored, second: { seen: data.second?.seen === true, on: data.second?.on === true, ...again }, chosen: Math.max(0, at(data.chosen)), opened: open.length,
    opens: [...open, ...opens.filter((o) => !isOpen(o))],
    kept: keptAgain.lit.length || Object.keys({ ...keptAgain.best, ...keptAgain.lost }).length ? { ...kept, second: keptAgain } : kept,
  };
}

// Saves from before 2026-12-22 used a star's number. The galaxy was reordered once, in the version published on 2026-12-19.
// Before that, 5 was called Twin stars but played as The companion does now. Far twins (9) became The companion too, and Wild giant (8) was cut.
const SAME = ["first-light", "cold-reach", "windswept", "restless", "blue-giant", "companion", "empty-sea", "frozen-gale"];
const BEFORE = [...SAME, "wild-giant", "companion", "drifting-sea", "heart"];
const AFTER = [...SAME, "nursery", "drifting-sea", "twin-stars", "heart"];
const OPENED = [1, ["cluster", "after"], 2, ["often", "harvest"], 3, 4, ["sail", "boom"], 5, 6, ["catalyst"], 7, 8, 9, 10, 11];

/** Turns a save that used star numbers into one that uses ids.
 * before: true if nothing newer than the old order ever ran on this phone, so every number is certain to mean the old star.
 * Otherwise a win on star 8, 9 or 10 could be from either side of the change, and it stays on the star the player sees lit today. */
export function upgradeGalaxy(old, before) {
  const names = before ? BEFORE : AFTER, whole = (i) => Number.isInteger(i) && i >= 0 && i < names.length;
  const named = (o, join) => {
    const out = {};
    for (const [i, n] of counts(o)) if (whole(Number(i))) out[names[i]] = names[i] in out ? join(out[names[i]], n) : n;
    return out;
  };
  const lit = list(old.lit).filter(whole).map((i) => names[i]), best = named(old.best, Math.max);
  // Twin stars has no endless mode, so an endless score on 10 can only have come from Drifting sea in the old order.
  if (!before && best["twin-stars"]) {
    lit.push("drifting-sea");
    best["drifting-sea"] = Math.max(best["drifting-sea"] ?? 0, best["twin-stars"]);
    delete best["twin-stars"];
  }
  const opened = Number.isInteger(old.opened) ? Math.max(0, old.opened) : 0;
  return {
    ...old, v: 2, lit: [...new Set(lit)], best, lost: named(old.lost, (a, b) => a + b),
    chosen: whole(old.chosen) ? names[old.chosen] : names[0],
    // What has opened stays open. It went by place in the list, so this uses today's names either way.
    opened: OPENED.slice(0, opened).flat().map((o) => (typeof o === "number" ? AFTER[o] : o)),
  };
}

// ---- The run being played ----

/** The run as it's stored. more: which star, which seed, and anything else the page needs back. */
export const packRun = (s, more) => ({ v: 1, ...more, state: s });

/** The run's state, ready to play on, or null if it can't be trusted. fresh: a new run on the same star, to check it against.
 * Anything a newer version added to the state starts at its fresh value. */
export function unpackRun(data, fresh) {
  const s = data?.v === 1 ? data.state : null;
  if (!s || typeof s !== "object") return null;
  for (const [k, was] of Object.entries(fresh)) {
    if (!(k in s)) continue;
    if (Array.isArray(was) ? !Array.isArray(s[k]) : typeof was === "number" ? !Number.isFinite(s[k]) : typeof was === "boolean" && typeof s[k] !== "boolean") return null;
  }
  const out = { ...fresh, ...s };
  if (out.layers.length !== fresh.layers.length || out.empty.length !== fresh.empty.length) return null;
  // The first of a pair shares its fuel with the run itself, and storing it made two copies.
  if (out.suns) Object.assign(out.suns[0], { layers: out.layers, empty: out.empty });
  return out;
}
