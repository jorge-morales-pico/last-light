# The first design: turn-based

**No longer the game.** This describes the original turn-based version, kept because `reference/` and `prototype/index.html` still play it and some ideas may come back. The game people play is in `game-design.md`.

A minimalist roguelite about keeping a star alight. Each year you either put a body into orbit, where it helps make light, or drop it into the star, which makes the star heavier. Heavy enough, and it ends as a supernova. Too light or out of fuel, and it fades to a white dwarf.

## Pillars

1. **The star is what you protect.** Every decision reads as good or bad for the star.
2. **One choice a year: feed it or grow around it.** New ideas have to sharpen that choice.
3. **Luck comes before the decision, never after.** The deal is random. What follows from a choice is not.
4. **The science does the design work.** When stuck on a rule, look at what real stars do first (`research.md`).
5. **A run takes about ten minutes**, in one hand.

## Rules (version 1)

`reference/rules.mjs` is the working version of this section. If they disagree, stop and ask.

### Setup

- A star of mass 2 with a full tank.
- Three orbits (inner 0, middle 1, outer 2) with 12 spots each, numbered clockwise from the top.
- Two starting planets in random spots: mass 1 on the inner orbit, mass 2 on the outer.

### The run

Twelve years, in five fuel stages that get shorter:

| Stage | Years |
|---|---|
| Hydrogen | 1–5 |
| Helium | 6–8 |
| Carbon | 9–10 |
| Oxygen | 11 |
| Silicon | 12 |

### Each year

1. **Deal.** Three bodies of mass 1, 2 or 3. You use one and the rest are gone.
2. **Shed, if you want to.** Once per run, lose 2 star mass to move every planet out one orbit. Outer planets stay where they are, and planets that meet merge. This doesn't use up the year.
3. **Act.** Do one:
   - **Orbit:** place the body in a spot. If a planet is there, they merge and add their masses. An orbit holds three planets, but merging is always allowed.
   - **Feed:** drop it into the star. The star gains its mass.
4. **The year turns** in 12 steps. Each step, planets move clockwise by 4 spots (inner), 2 (middle) or 1 (outer).
5. **Light.** At each step, any two or three planets in the same spot number are lined up with the star. Multiply their masses together, then by the star's mass. That much light becomes fuel.
6. **Burn.** Fuel used = 6 × 1.45^(year − 1) × star mass^1.2. If fuel drops below zero, the star dies. The tank holds two years of the current burn, and anything extra is lost.

### The Turn (end of year 8)

1. **Mass check.** Under mass 8, the star can't burn carbon. The run ends as a white dwarf.
2. **The star swells.** It swallows the inner orbit and every planet on it. That orbit stays closed.
3. **The thaw.** From now on, outer planets count for three times their mass.

### Endings

| Ending | When |
|---|---|
| White dwarf, starved | Fuel runs out in any year |
| White dwarf, too light | Under mass 8 at the Turn, or at the end of year 12 |
| Supernova | Mass 8 or more at the end of year 12 |

## What these rules lead to

**How often two planets line up depends only on their orbits and the gap between them:**

| Pair | Times a year |
|---|---|
| Inner and middle | 2 if the gap is even, otherwise never |
| Inner and outer | 3 if the gap divides by 3, otherwise never |
| Middle and outer | Always 1 |

- Planets on the same orbit never line up with each other.
- After the Turn only middle and outer planets remain, so every pair meets exactly once. Placement gets simpler just as the burn gets fierce.
- **Feeding has two costs:** a year without a new planet, and a hungrier star. Burn rises faster than mass, while light rises in step with it.
- **Shedding has two uses:** saving the inner orbit before the Turn, and easing the burn in a crisis.

## Balance so far

`node reference/simulate.mjs 400` plays 400 runs with each bot:

| Bot | Supernova | Starved | Too light |
|---|---|---|---|
| Never feeds | 0% | 0% | 100% |
| Always feeds | 0% | 100% | 0% |
| Feeds from year 1 | 0% | 100% | 0% |
| Feeds from year 3 | 49% | 51% | 0% |
| Feeds from year 5 | 37% | 63% | 0% |
| Feeds from year 7 | 31% | 21% | 49% |
| Feeds when the tank allows | 49% | 51% | 0% |
| Same, and sheds at the Turn if heavy enough | 63% | 37% | 0% |
| Feeds extra on purpose, then sheds | 52% | 48% | 0% |

In a separate 200-run test, a bot that avoided merging did as well as one that merged freely (50% each). Placing planets at random won 1% of runs.

**What this shows:** extremes fail, several plans work, and placement matters. **What it doesn't show:** whether it's fun. The bots also check every spot, which people won't, so expect new players to win far less often.

## Known problems to watch

- **Feeding your heaviest body in year 1 ends the run at once about two times in three** (500 starts tested). The prototype warns how much light you need to survive the year, but a new player may still find it unfair. One fix to try is a bigger starting tank.
- **Big numbers.** Fuel goes from about 28 to over 4,000. The final game should show years of fuel instead.
- **Simpler endgame.** Years 9–12 have fewer interesting placements. Upgrades should add choices there.
- **One-column habit.** Stacking three planets in a line is the obvious strategy. Upgrades need to reward other shapes.

## Upgrades

Not in the prototype. Add them in milestone 3, in this order. Nothing here has been simulated except where noted.

### First set

| Upgrade | Kind | Effect | Pulls you toward |
|---|---|---|---|
| **Ice** | Trait | Thaws on the middle orbit too, not only the outer | Surviving early, blooming late |
| **Iron** | Trait | Adds double mass when fed, but costs a year's worth of fuel | Rushing to mass 8 |
| **Hydrogen-rich** | Trait | Feeding it adds one year to the current stage | Buying time |
| **Echo** | Moon | Its planet's first lineup each year counts twice | One star planet |
| **Retrograde** | Law | The outer orbit runs backward | Rebuilding around a new best pair |

Retrograde's effect follows from the orbit math. Inner and outer planets then meet once a year at any gap. Middle and outer planets meet 3 times if the gap divides by 3, otherwise never.

### Second set

- **Ringed** (trait): also lines up with planets one spot away. Likely too strong, so test it alone.
- **Volcanic** (trait): gains 1 mass every third lineup.
- **Mirror** (moon): copies the mass of the heaviest planet it meets.
- **Neutrino alert** (moon): shows the next crisis a year early.
- **Crowded sky** (law): orbits hold four planets.
- **Slow burn** (law): less burn, but you can't feed two years in a row.
- **Nudge** (single use): shift one planet by one spot.

**Pacing:** traits arrive on dealt bodies, a moon or nudge every other year, and a choice of one law from three at each fuel change. Merged planets keep both sets of traits.

### Builds to aim for

- **The Dive:** iron and a fast-growing star, racing the fuel gauge.
- **The Long Winter:** ice on the middle and outer orbits, barely alive until the Turn.
- **The Swarm:** many small worlds with Ringed and Crowded sky.
- **The Giant:** one merged planet with every trait and an Echo moon.

## Crises

- **Great Eruption:** a star far over mass 8 erupts. It loses mass and scorches the inner orbit. Always warned a year ahead.
- **Failed supernova:** a secret ending for a star that ends far too heavy. It falls straight into a black hole.

## Endless mode: the pulsar

A supernova unlocks endless mode with the neutron star it leaves behind.

- Most planets are flung loose. You rebuild from debris.
- The pulsar's beam sweeps around and sets off each planet it crosses.
- The beam slows every year. Feeding the pulsar spins it back up, but adds mass.
- Too much mass and it becomes a black hole, which swallows one orbit at a time.
- The score is how many years you last.

It's the same feed-or-grow choice, with a new reason to say no.

## Between runs

Stars scatter the elements later stars form from. A supernova unlocks new traits, laws and star types. A white dwarf unlocks less, but never nothing.

**Unlocks add options, never permanent bonuses.** A first run and a fiftieth start equally strong.

| Star type | Rule change |
|---|---|
| **Red dwarf** | No stages and no supernova. Survive its flares for a set time |
| **Binary** | Two centers. A white dwarf can reignite once using its companion's mass |
| **Blue giant** | Starts heavy and hungry, with very short stages |

## Not planned

Timers, lives, currency, ads, accounts, story text, permanent stat boosts.
