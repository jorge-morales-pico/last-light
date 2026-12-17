# Last Light

A minimalist roguelite about keeping a star alight. Made for phones, played in real time.

Send comets, siphons and freefalls to gather fuel. Keep every layer of your star burning through five stages, from hydrogen to silicon, until it goes supernova.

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

A new player starts with one dark star and learns during a real first run. To see that again, choose First light on the map and press "Play the lessons again", or open the game in a private window.

On the map, tap near a star to choose it, or use the left and right keys. Then press the big star to play. Looking at a star that isn't open yet keeps your last playable choice. The Fusions list shows which upgrades belong together, and what they become once you've found them.

## Install it on a phone

Open https://jorge-morales-pico.github.io/last-light/ on the phone.

- **iPhone:** in Safari, tap Share, then Add to Home Screen.
- **Android:** in Chrome, open the menu, then Add to Home screen or Install.

It opens full screen and works offline once it has been opened with a connection. New versions arrive the next time it's opened online. On an iPhone, the app keeps its own progress, separate from Safari.
