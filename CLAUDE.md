# Last Light

A minimalist roguelite about keeping a star alight. Phone-first web game.

Read before working: `docs/game-design.md` for rules, `docs/roadmap.md` for what's next, `docs/ux-principles.md` for interface work, `docs/art-direction.md` for visual and sound work, `docs/research.md` for the science.

## Stack

Plain JavaScript modules, with no packages and no `package.json`. A small script joins them into one page that opens by double-clicking. The board is drawn on a canvas, and the map's stars and labels are SVG. No game engine and no UI framework. Ask before adding a dependency.

Moving to Vite and TypeScript is step 3 of `docs/roadmap.md`, with the planned structure.

## Structure

```
prototype/crown/         The game.
  rules.mjs              Rules, upgrades and star twists. No DOM, no timers. Randomness comes from the seed in the state.
  save.mjs               What's kept on the phone: the galaxy, and the run being played. No DOM.
  sound.mjs              Music and effects.
  template.html          Everything the player sees and touches: drawing, input, lessons, the map.
  build.mjs              Joins them all into index.html. Never edit index.html by hand.
  *.test.mjs             Tests for the rules and for saving.
  simulate.mjs           Bots and balance reports. Never shipped to the player.
  sw.js, manifest.webmanifest, icons/, fonts/    Installing and playing offline.
src/ui/tokens.css        Colors, sizes and type for the interface. The build puts it in the page.
.github/workflows/       Publishes the game when `main` is updated, if every test passes.
prototype/ (the rest), reference/, explorations/    Earlier versions and studies. Not shipped.
```

`rules.mjs` and `save.mjs` import nothing. The page uses them, never the other way round.

## Commands

There is nothing to install. Node.js is enough.

- `node prototype/crown/build.mjs` builds the game. Then open `prototype/crown/index.html`
- `node --test prototype/crown/*.test.mjs` runs all tests
- `node prototype/crown/simulate.mjs 20` prints the balance report. Add `star=cold,windy` for a star with those twists

## Rules for this project

- `docs/game-design.md` is the contract. If code and doc disagree, stop and ask.
- A rule change happens in three places together: the doc, `rules.mjs` and its tests. Then rerun the simulation and record the numbers in `docs/next-phase.md`.
- All tuning numbers live in one `RULES` object. None are typed into other code.
- The same seed and the same choices always give the same run, also when it's stored and picked up halfway.
- Never change or reuse a star's id, or an upgrade's. Players' progress is stored by them.
- Never claim something is balanced without a simulation, or fun without a person playing it.
- Visual values for the interface come from `src/ui/tokens.css`.
- Don't add features outside the current step of `docs/roadmap.md`. Suggest them instead.
- Science shown to players needs a source that someone has opened and read.

## Agents

The main session writes the code. Agents advise and own specific files.

| Agent | Use it | It may change |
|---|---|---|
| `art-director` | Before any visual, motion or sound work, and to review it after | `docs/art-direction.md`, `src/ui/tokens.css`, `explorations/` |
| `ux-critic` | After any change a player can see or touch | Nothing. It plays and reports |
| `balance-designer` | To design or tune upgrades, crises and star types | `src/content/`, `src/sim/`, `reference/simulate.mjs` |

The agent files still name folders from the planned structure and moments from the turn-based game. Until they're updated, tell the agent which files in `prototype/crown/` it's working on.

For a visible change: build it, run `ux-critic`, fix what blocks play, then show Jorge. Pass along the critic's findings as it wrote them, including any you disagree with.

When two agents disagree, readability beats looks, and a clear choice beats perfect balance. Anything else is Jorge's call.

## Working with Jorge

- He decides on fun, look, sound and scope. Bring options with a recommendation.
- He is new to Git and GitHub. Save a commit after each working step, and say in plain words what it contains. Don't push anywhere unless he asks.
- End each milestone with how to play the build and what to pay attention to.
