# Last Light

A minimalist roguelite about keeping a star alight. Phone-first web game.

Read before working: `docs/game-design.md` for rules, `docs/roadmap.md` for what's next, `docs/ux-principles.md` for interface work, `docs/art-direction.md` for visual and sound work, `docs/research.md` for the science.

## Stack

Vite, TypeScript (strict), Vitest. Draw the board in SVG: there are few objects, and it stays sharp and can be made accessible. No game engine and no UI framework. Ask before adding a dependency.

## Structure

```
src/engine/     Rules only. Pure functions, no DOM, no timers. Randomness comes from the seed in the state.
src/content/    Upgrades, star types and crises, as data plus small functions.
src/sim/        Bots and balance reports. Never shipped to the player.
src/render/     Draws a game state. Makes no rule decisions.
src/ui/         Input, screens, sound, saving, tokens.css.
reference/      Known-good rules and simulator. Test the engine against them.
prototype/      Gray playable version. Run `node prototype/build.mjs` after changing the rules.
```

Dependencies point one way: `ui` → `render` → `engine`, and `sim` → `engine`. `content` depends only on `engine`.

## Commands

Set these up in milestone 1 and keep them working:

- `npm run dev` starts the game, reachable from a phone on the same Wi-Fi
- `npm test` runs all tests
- `npm run build` type-checks and builds
- `npm run sim` prints the balance report (until it exists: `node reference/simulate.mjs 400`)

## Rules for this project

- `docs/game-design.md` is the contract. If code and doc disagree, stop and ask.
- A rule change happens in three places together: the doc, the engine and the reference. Then rerun the simulation and update the balance table.
- All tuning numbers live in one `RULES` object. None are typed into other code.
- The same seed and the same choices always give the same run.
- Never claim something is balanced without a simulation, or fun without a person playing it.
- Before milestone 4, keep visuals gray. From then on, visual values come from `src/ui/tokens.css`.
- Don't add features outside the current milestone. Suggest them instead.
- Science shown to players needs a source that someone has opened and read.

## Agents

The main session writes the code. Agents advise and own specific files.

| Agent | Use it | It may change |
|---|---|---|
| `art-director` | Before any visual, motion or sound work, and to review it after | `docs/art-direction.md`, `src/ui/tokens.css`, `explorations/` |
| `ux-critic` | After any change a player can see or touch | Nothing. It plays and reports |
| `balance-designer` | To design or tune upgrades, crises and star types | `src/content/`, `src/sim/`, `reference/simulate.mjs` |

For a visible change: build it, run `ux-critic`, fix what blocks play, then show Jorge. Pass along the critic's findings as it wrote them, including any you disagree with.

When two agents disagree, readability beats looks, and a clear choice beats perfect balance. Anything else is Jorge's call.

## Working with Jorge

- He decides on fun, look, sound and scope. Bring options with a recommendation.
- He is new to Git and GitHub. Save a commit after each working step, and say in plain words what it contains. Don't push anywhere unless he asks.
- End each milestone with how to play the build and what to pay attention to.
