# Roadmap

Written 2026-12-16, for the real-time game in `prototype/crown/`. Jorge is playing through all twelve stars before anything else changes. His notes come first and can reorder everything below.

## Now: play through

Worth writing down after each star:

- Did you win or lose, and did you know why?
- Was there a moment with nothing to do, or too much?
- Did this star feel different from the others, or only harder?
- Which upgrades did you always take, and which did you never take?
- Did you want another run straight away?

Nothing is tuned until this is done.

**2026-12-17:** Jorge sent notes after about half the stars, and they're built (top of `next-phase.md`). He still has the other half to play.

## 1. Tune what's there

Fix what the play-through turns up, before adding anything.

- **Difficulty.** `RULES.difficulty` is the one dial. The wider siphon made random picks win more often.
- **The stars.** In simulation, for players who act every 5 seconds, Twin stars is the hardest star with one twist (30% wins), and the stars near the center with two twists go as low as 23%. Any star that feels like "First light, but harder" needs a stronger twist or a cut.
- **Upgrades.** Cut or rework the ones never picked.
- **Small leftovers.** The pause and speed buttons, Reroll, and the star turning gold are never explained. The siphon is slow to show after a tap. On the smallest phones, "Paused" can cover a cloud.

**Done when:** Jorge would play a star again after losing on it.

## 2. Put it in front of new people

Three people who have never seen it, on their own phones, with no help. Watch and don't explain. No reviewer agent can stand in for this.

**Done when:** all three finish a run and can say why it ended.

## 3. Make the foundation solid

The whole game lives in one hand-built page. That has been quick, but every new feature now risks breaking an old one.

- ~~Rewrite `game-design.md` to describe the real-time game.~~ Done 2026-12-22.
- Move Crown into the structure below, and check that the same seeds and moves give the same runs.
- Keep saved progress working across the move. Since 2026-12-22 it's stored by star id, and a run survives a reload (`prototype/crown/save.mjs`).

The planned structure, with Vite, strict TypeScript and Vitest:

```
src/engine/     Rules only. Pure functions, no DOM, no timers. Randomness comes from the seed in the state.
src/content/    Upgrades, star types and crises, as data plus small functions.
src/sim/        Bots and balance reports. Never shipped to the player.
src/render/     Draws a game state. Makes no rule decisions.
src/ui/         Input, screens, sound, saving, tokens.css.
```

Dependencies point one way: `ui` → `render` → `engine`, and `sim` → `engine`. `content` depends only on `engine`. The commands to set up then: `npm run dev` (reachable from a phone on the same Wi-Fi), `npm test`, `npm run build` and `npm run sim`.

**Done when:** the new build plays the same, and nobody loses progress.

## 4. Give the galaxy an ending

**2026-12-22:** a first version is built: the finale, and Second light. The rules are in `game-design.md`, the look in `art-direction.md`, and the numbers in `next-phase.md`. Jorge hasn't played it yet, and only he can say if finishing feels earned.

- A finale when the last star lights.
- Something that opens afterwards, such as harder versions of each star.

**Done when:** finishing feels earned, and there's a reason to keep the app.

Still open: what happens when every star is lit twice. Today one line of text changes, which is the same problem again.

## 5. One new surprise at a time

Pick one, build it roughly, play it for a day, then keep it or drop it. All of these come from real science in `research.md`.

| Idea | What it adds | Size |
|---|---|---|
| **The visitor.** A rare comet crosses once. Catch it for a reward | A jolt of excitement mid-run | Small |
| **Wind that builds.** Wind leaves rich new clouds at the edge | Makes a nuisance into a chance | Small |
| **Broken walls.** Late in the iron core, two fuel gauges become one | A wilder final 35 seconds | Medium |
| **The erupting twin.** Fill the second star to the brim and it bursts, to your benefit | A goal for Twin stars | Medium |
| **The rival.** It comes back on one star of its own | A new kind of threat | Medium |
| **Red dwarf.** No stages, constant flares, last a set time | A run with a different shape | Medium |

Start with the visitor: it's small, easy to understand, and can turn up on every star.

## 6. Reasons to come back

- **Daily star.** The same sky for everyone, one try. Comparing scores between players would need a server, so start with a result you can share as text or a picture.
- **Star log.** A page for each stage and fusion, with the real science behind it.

## 7. Release

- Decide between staying a web game and going to the App Store, which needs a paid Apple account and Apple's review.
- A wrapped app could add vibration on iPhones, which a web page can't do reliably.
- A short trailer and a page that shows the game in one look.

## Parked

- Planets: too busy, not enough payoff.
- A star that pulses to a beat: too close to the planets idea.
- A pulsar endless mode. Good idea, but only if people use the endless mode there is.

---

# The original plan

Kept for reference. It describes the turn-based game and is no longer followed.

Work on one milestone at a time. Stop at the end of each, show Jorge the result and wait for his go-ahead.

## 0. Is the choice fun? (now)

Play `prototype/index.html`. Nothing needs building. Play at least five runs and note:

- Was feeding the star ever a hard decision?
- When you lost, did you know why?
- Did you use Shed? Did it feel clever or confusing?
- Were years 9–12 tense or automatic?
- Did you want another run?

**Done when:** Jorge wants to keep playing. If not, change the rules here, where it's cheap.

## 1. Real project

Move the prototype to TypeScript, still gray.

**Done when:**
- The engine gives the same results as `reference/rules.mjs` for 500 full runs from different seeds.
- The whole game plays by touch on a phone, and by keyboard.
- `ux-critic` has played it and reported.
- The fixes from milestone 0 are in both the engine and the reference.

## 2. First-run experience

Teach the game without a wall of text. Show fuel as years left. Make early deaths feel fair.

**Done when:**
- Three people who have never seen it finish a run and can explain why it ended. `ux-critic` can't stand in for this.

## 3. Upgrades

Add the first set from `game-design-turn-based.md`, one at a time, then the choice of laws at each fuel change.

**Done when:**
- The simulator has bots that play The Dive and The Long Winter, and neither wins more than about twice as often as the other.
- No single upgrade appears in almost every winning run.
- Jorge can describe two runs that felt different.

## 4. Look, motion and sound

`art-director` builds three directions on the same saved run. Jorge picks one, and it's applied.

**Done when:**
- All visual values come from `src/ui/tokens.css`.
- The star's condition reads at a glance without numbers.
- The Turn and the supernova are the two biggest moments.
- `ux-critic` finds nothing that blocks play.

## 5. Between runs

Unlocks, saved progress on the device, a run summary, and the Red dwarf as the second star type.

## 6. Endless mode

The pulsar, the slowing beam and the black hole. Simulate it before building the visuals.

## 7. Release

Crises, the second upgrade set, the failed supernova ending, a daily star (same seed for everyone), and a public web link.

## Later

- iOS version, with haptics on lineups
- Binary and Blue giant star types
- A "star log" where players can read the real science behind each thing they unlock
- Share a finished system as a picture
- The ideas under "Still to look into" in `research.md`
- Nods to Resonance, the puzzle game this grew from, such as a puzzle mode with fixed starts
