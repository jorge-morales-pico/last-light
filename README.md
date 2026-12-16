# Last Light

A minimalist roguelite about keeping a star alight. Made for phones, played in real time.

Send comets, streams and pulls to gather fuel. Keep every layer of your star burning through five stages, from hydrogen to silicon, until it goes supernova.

## Play it

**https://jorge-morales-pico.github.io/last-light/**

To open every star and upgrade straight away, for testing: https://jorge-morales-pico.github.io/last-light/?all=1

Or open `prototype/crown/index.html` in a browser. It's one file and needs nothing installed.

## What's here

- `prototype/crown/` is the current game. After changing it, run `node prototype/crown/build.mjs`.
- `prototype/` also holds the earlier versions that led to it.
- `explorations/` has the visual directions that were tried.
- `docs/next-phase.md` is what was just built, and the plan behind it. `docs/game-design.md` still describes the original turn-based design.

To test the balance with simulated players: `node prototype/crown/simulate.mjs 20`
