# Roadmap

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

Add the first set from `game-design.md`, one at a time, then the choice of laws at each fuel change.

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
