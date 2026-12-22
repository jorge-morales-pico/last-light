# Last Light: game design

*Last Light is a working title.*

A minimalist roguelite about keeping a star alight, played in real time on a phone. You send comets for fuel, and keep every layer of the star burning through five stages until it goes supernova. Let one layer stay empty and the star collapses.

`prototype/crown/rules.mjs` is the working version of this document, and every number below comes from its `RULES`. If they disagree, stop and ask. The original turn-based design is in `game-design-turn-based.md`.

## Pillars

1. **The star is what you protect.** Every decision reads as good or bad for the star.
2. **Fuel is always running down.** The choice is where your few comets do the most good right now.
3. **Danger is announced.** Flares and wind give a warning before they arrive. The same seed and the same choices always give the same run.
4. **The science does the design work.** When stuck on a rule, look at what real stars do first (`research.md`).
5. **A run takes about seven and a half minutes**, in one hand.

## The run

This is First light. The other stars change parts of it. The star starts with two comets and three clouds of hydrogen.

| Stage | Seconds | Fuels to feed | You gain at its start |
|---|---|---|---|
| Hydrogen | 55 | Hydrogen | |
| Helium | 80 | and helium | 2 comets, 1 siphon |
| Carbon | 95 | and carbon | 2 comets, 1 freefall |
| Oxygen | 110 | the same three | 2 comets |
| Silicon | 110 | the same three | 2 comets |

- **Layers.** Each fuel is a layer that holds 10 and starts at 8. Every layer in use burns down all the time, faster in each stage. From Helium on, the burn climbs to the stage's full rate over the first 40% of the stage.
- **Collapse.** A layer that is empty for 8 seconds ends the run. Time with fuel in it wins those seconds back at the same rate.
- **The sky widens** and the star swells at each stage, so loops get longer and clouds are farther away. New clouds drift in, of whichever fuel is scarcest.
- **Iron.** For the last 35 seconds of Silicon the core turns to iron. The burn climbs by up to 70%, comets fly up to 50% faster, and flares come every 7 seconds or so.
- **Supernova.** Reach the end of Silicon and the star is lit.

## Tools

| Tool | What it does | Its limit |
|---|---|---|
| **Comet** | Flies a loop you draw, takes 1 unit from every cloud on it, and delivers when it's back. It keeps going round until the loop has nothing left | A comet carrying fuel delivers it before it takes a new route |
| **Siphon** (`stream` in the code) | Pours one nearby cloud straight in | Only reaches clouds on or inside the dotted circle |
| **Freefall** (`pull`) | Drops one whole cloud in, from anywhere | Rests 10 seconds after it lands. What doesn't fit is lost |

## What goes wrong

- **Flares,** from Helium on. One fuel burns up to 2.2 times as fast for 14 seconds, after an 8-second warning. They are milder in Helium and Carbon.
- **Stellar wind,** from Oxygen on. It blows every cloud outward for 4 seconds, after a 4-second warning.

## Upgrades

Three cards, choose one: at the start of each stage after the first, and halfway through every stage. That is 9 choices in a run, and 2 rerolls for the whole run. From Carbon on, at least one card fits something you own, if any does. An upgrade lasts until the run ends.

A card can be one more comet, siphon or freefall, or one of these:

| Upgrade | Effect |
|---|---|
| **Convoy** | Each comet carries 20% more from a cloud for every other comet that visits it, up to 3 |
| **Split** | A comet breaks in two after crossing 2 clouds |
| **Mixed cargo** | 25% more from laps through 2 or more clouds |
| **Boomerang** | A comet with nothing left finds one more loop itself |
| **Solar sail** | Wind comes often, speeds comets up and leaves fuel alone |
| **Twin siphon** | Siphons also pour a second cloud, which counts double |
| **Whirlpool** | Siphons reach farther and drag clouds closer |
| **Cluster** | Each freefall drops in a second cloud too |
| **Aftershock** | Comets and siphons rush for 4 seconds after a freefall lands |
| **Stormy star** | Far more flares |
| **Flare harvest** | A flaring fuel gains 50% more from every delivery |
| **Overflow** | Half of what doesn't fit turns into the next fuel |
| **Catalyst** | Your lowest fuel gains 35% more from everything |
| **Night watch** | Comets at rest gather a little of your lowest fuel |
| **Last gasp** | Comets, siphons and freefalls move twice as fast while a fuel is empty |

**Fusions.** Own both halves of a pair and they become something new:

| Halves | Fusion | Effect |
|---|---|---|
| Convoy, Split | **Meteor shower** | Faster comets split at every cloud and use less fuel |
| Twin siphon, Whirlpool | **Accretion disk** | A poured cloud and its neighbors join a ring that feeds the star |
| Cluster, Aftershock | **Chain reaction** | After a freefall lands, a cloud of your lowest fuel follows it in. Freefall then rests 12 seconds |
| Stormy star, Flare harvest | **Flare star** | Flares fill their fuel instead of burning it |
| Solar sail, Boomerang | **Slipstream** | Wind sends waiting comets out by itself |

## The galaxy

Twelve stars. Each is a run with its own twist, and a win lights it.

| Star | Id | Twist |
|---|---|---|
| First light | `first-light` | None |
| Cold reach | `cold-reach` | Comets fly much slower, but carry more |
| Windswept | `windswept` | The wind never rests |
| Restless | `restless` | Flares come one after another |
| Blue giant | `blue-giant` | Big and hungry, and every stage is short |
| The companion | `companion` | A small second star to feed. Only comets you send there bring it fuel |
| Empty sea | `empty-sea` | Few clouds, each one rich |
| Frozen gale | `frozen-gale` | The wind blows in circles and carries the fuel around the star |
| The nursery | `nursery` | Clouds left alone grow richer |
| Drifting sea | `drifting-sea` | Few rich clouds, and the wind never rests |
| Twin stars | `twin-stars` | Two stars, each with its own three fuels. Whatever you send goes to the nearer one. Wins as a binary |
| The heart | `heart` | A massive star with shorter stages. Its iron core collapses into a black hole that must be kept shining for 50 seconds |

The rules of The heart's black hole are described in `next-phase.md`.

**Opening things.** Every unit of fuel burned is 10 points. Each run's points fill one bar, won or lost. A win counts its points 1.5 times and always fills at least one bar. The first bar takes 1,800 points and each later one 350 more, up to 5,000. A full bar opens the next star or the next pair of upgrades.

**Openings add options, never permanent bonuses.** A first run and a fiftieth start equally strong.

**Endless mode.** After a supernova you can keep burning for a score, with no more upgrades and a burn that keeps climbing. Twin stars and The heart don't have it.

**The ending.** Leaving the end card after the last star is lit plays a finale once. The stars light again in the order they were won, and the embers of lost runs become part of the galaxy's arms. It can be skipped with a tap.

**Second light.** The finale opens it for every star at once. Each star can be lit a second time, with one more twist on top of its own. First light has none of its own, so it gets two. The first version of each star stays playable. Wins, losses and best endless scores are kept apart for each. The list is `SECOND` in `rules.mjs`:

| Star | What Second light adds |
|---|---|
| First light | Slow comets that carry more, and few rich clouds |
| Cold reach | Big and hungry, and every stage is short |
| Windswept | Flares come one after another |
| Restless | Slow comets that carry more |
| Blue giant | The wind never rests |
| The companion | The wind never rests |
| Empty sea | Clouds left alone grow richer |
| Frozen gale | Flares come one after another |
| The nursery | The wind never rests |
| Drifting sea | Flares come one after another |
| Twin stars | Flares come one after another |
| The heart | Slow comets that carry more |

## Learning the game

The first run is a real one, on a sky chosen for teaching. New ideas come one at a time, shown rather than told, and the clock waits for any that need the player to act. `next-phase.md` lists every lesson.

## Saved progress

- A run survives a reload or a closed app. It comes back as it was, paused unless upgrade cards are open, and counts only once, when it ends.
- Lit stars, best scores and losses are stored by star id, never by a star's place in the list.
- Everything stays on the player's device. There are no accounts.

## Balance so far

Simulated players only. The latest numbers for each star are in `next-phase.md`, and `node prototype/crown/simulate.mjs` makes new ones. Bots check every spot and never get tired, so their win rates compare versions and don't predict people. `difficulty` in `RULES` is the one dial for the whole game.

## In the code, but switched off

Planets that keep a beat, and a rival star that steals fuel.

## Not planned

Lives, currency, ads, accounts, permanent stat boosts.
