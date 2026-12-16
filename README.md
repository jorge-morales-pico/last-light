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

## Crown checks

- Run the regression tests with `node --test prototype/crown/rules.test.mjs`.
- Run `node prototype/crown/simulate.mjs 20` for the first 20 seeds per strategy.
- For the next 20 expert build seeds, run `node prototype/crown/simulate.mjs 20 offset=20 'only=expert,'`. The comma selects the five specialized strategies.
- Test mode (`?all=1`) has separate galaxy and best score storage. Sound and orientation preferences are shared.

First Light takes 7 minutes 30 seconds at normal speed, excluding pauses and card choices. After Hydrogen, fuel use rises gradually over the first 40% of each stage. New layers start at zero demand. The final iron rush still lasts 35 seconds. During tactical pause you can plan routes. A dashed line shows a loaded comet's next route until it delivers its cargo.

Open `?map` to go straight to the galaxy. Tap stars or use the previous and next buttons or arrow keys to browse. Previewing a locked star preserves the last playable selection. The Fusions panel shows upgrade pairs and reveals their effects as you discover them.
