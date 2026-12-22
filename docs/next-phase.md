# Pictures and sounds instead of narration (2026-12-22)

Jorge asked for the narration to go, with visual and sound cues in its place and as little text as possible. What each cue looks and sounds like is in `art-direction.md`, "Cues instead of words". No rule changed, so nothing was simulated again.

- **The message line** under the board is only for screen readers now. The sentences are still in `advise()` in `template.html`, and must stay true when something changes.
- **What's still written:** names, numbers, one short line per upgrade, buttons, and a few words for a star's twist on the map.
- **Science gone from the screen:** the story lines and the sentences about binary stars and quasars.
- **Skip** now skips only the opening or the lesson showing. Before, it dropped every lesson.
- **The nearest cloud of a low fuel** gets the fingertip after 4 seconds, if a comet is free.

# The galaxy's ending and Second light (2026-12-22)

The rules are in `game-design.md` and the look is in `art-direction.md`. To see the finale without lighting twelve stars, add `?finale` to the game's address. It uses the testing save, so real progress is safe, and it plays on every load.

Wins by simulated players who build combinations, 40 runs each, first light → second light. With 40 runs, gaps under about 15 points mean little.

| Star | One move every 5 s | Every 3 s |
|---|---|---|
| First light | 55% → 20% | 88% → 45% |
| Cold reach | 45% → 15% | 75% → 55% |
| Windswept | 33% → 33% | 55% → 48% |
| Restless | 68% → 48% | 73% → 65% |
| Blue giant | 48% → 15% | 73% → 43% |
| The companion | 20% → 15% | 58% → 33% |
| Empty sea | 43% → 23% | 48% → 35% |
| Frozen gale | 40% → 33% | 83% → 60% |
| The nursery | 28% → 13% | 65% → 40% |
| Drifting sea | 30% → 35% | 50% → 48% |
| Twin stars | 18% → 8% | 28% → 43% |
| The heart | 15% → 15% | 40% → 35% |

The twists were picked from about twenty pairs. Two stars are odd: Drifting sea and Twin stars win about as often the second time, within the noise. A second companion that let clouds ripen was dropped, because slow bots won only 3% of it. Nobody has played any of these yet.

# Second round of notes (2026-12-18)

| His note | What changed |
|---|---|
| Night watch comets keep spinning while paused | Resting comets now move on the game's clock |
| Night watch flickers between fuels | Once it turns to a fuel it stays at least 3 seconds (`watch.hold`) |
| Does Aftershock help Night watch? | It didn't. Now anything that speeds comets up also makes resting comets gather faster: Aftershock, Last gasp, Meteor shower, Solar sail and the iron rush |
| What does Chain reaction's "rest" mean? | The freefall's recharge. The card now says so: 12 seconds instead of 10 |
| The pause before iron | Gone. The same words show in the message line for about 8 seconds while play goes on |
| "Two other things open before this star" | Now says how many stars and how many upgrades |
| What counts as sharing a loop for Convoy? | It was loops ending at the same spot. Now every comet whose loop passes the same cloud counts, whatever its loop |
| Let other apps' audio keep playing; a settings menu | Settings on the map and while paused: music and effects volume, play alongside other apps (on by default), motion, and erase progress. Alongside other apps uses Safari's `ambient` audio session, which also obeys the silent switch. Off uses `playback`, as before |
| Twin stars and Far twins are too similar | **The companion** (6th star, was Far twins, now only `twin`) is the big star with a small one circling it. **Twin stars** (11th, `pair`) is two full stars side by side, each with its own three fuels; every comet, siphon and freefall serves the star nearer its cloud. It wins as a binary: the pair spins up into a close orbit. **The heart** (12th, `hole`) is one star over 40 times the Sun's mass. Its stages before the last are 30% shorter, because the heaviest stars live the shortest lives, and when its iron core gives out it collapses into a black hole. For 50 s the black hole's light (0 to 30, starting at 20, holding for 5 s, then draining 6 a second and faster over time) is the only gauge; it may stay dark for a limited time, and wins back 2 dark seconds for each second it shines; any fuel feeds it, and its pull drags clouds in and swallows them. Two mechanics make it more than one meter: **the point of no return** (loops ending inside a ring at 4 times the hole's size bring up to 3 times the light, but gravity drags every loop's end inward, and a loop that reaches the hole loses its comet for the rest of the run) and **a growing hole** (each unit of light it takes widens it by 0.25% and strengthens its pull). Survive and it shines as a quasar. Simulated, 160 runs a bot (steady random / steady builds / sharp random / sharp builds): The heart wins 13 / 18 / 21 / 43%; of the runs that reach the black hole, 26 / 28 / 36 / 48% survive it, losing 4 to 6 comets there. Bots that never pull a falling loop out survive only 17 / 10 / 12 / 12%, so protecting loops matters. Twin stars at pair.burn 0.62, 400 runs: 16 / 20 / 32 / 43% |
| A level review: Wild giant repeats Blue giant | **The nursery** (9th star, `nursery`) replaces it. Its clouds start with 40% of the usual gas. One that no loop crosses and nothing pours from grows 4% of its start each second, up to 2.5 times it, and gets bigger and more colored. A comet takes up to twice as much from a ripe cloud. The choice is to harvest now or let it ripen. Simulated, 160 runs a bot: 24 / 26 / 32 / 56%. With ripening turned off: 4 / 2 / 14 / 20%, so letting clouds ripen matters |
| Upgrade offers opened in the middle of a drag | They wait until the finger lifts |

Simulated, 40 runs each on First light: Night watch build at one move every 3 s 30% (was 18%), Meteor shower build 40% (was 43%), 5 s builds 55% (was 55%), 3 s random 45% (was 35%). With 40 runs, gaps under about 15 points mean little.

# After the first half of Jorge's play-through (2026-12-17)

He played about six stars and sent notes. Everything here is built. Where it differs from the sections below, this one wins.

| His note | What was wrong, or what changed |
|---|---|
| Sun flashing blue and yellow | A Safari fault: a picture that is redrawn all the time sometimes came out with red and blue swapped. Those pictures now live in ordinary memory (`OFTEN` in `template.html`). Reproduced in Safari's engine on a Mac, about 27 bad frames in 480, and none after. Chrome never did it |
| View ends up far away | A turning phone reports its new size and its new direction at different moments. The zoom was worked out once, from a mix of the two, and kept |
| Flare star | The rules did fill the fuel. The picture still showed it being thrown out. Grains now fall in, and the warning is 2 seconds instead of 8 |
| Overflow | Was: everything that doesn't fit goes to the lowest fuel. Now: half of it turns into the next fuel, hydrogen to helium and helium to carbon. Carbon has nowhere to go |
| Too many rerolls | Two for the whole run. Clean stages no longer earn any. Before, 2 to 6 |
| Something for resting comets | **Night watch:** each one gathers .05 gas a second for the lowest fuel, up to 8 comets |
| Do comets carry more than one fuel? | Yes, one load from every cloud on the loop. The comet stands for the first unit of fuel, and each unit above that is a dot trailing behind it |
| Frozen gale too close to Cold reach | Its wind now blows in circles (`swirl`) and carries the fuel around the star. Loops stay out as nets, and a tap aims ahead of the cloud |
| A background for each star | See Skies in `art-direction.md` |
| Story | Says what burning is, why ash is left, why it burns too, and what iron means. Iron has its own beat, which returning players see once |
| Music | See below |

The reviewer then played it. Nothing blocked play. Fixed from that report: warnings name the empty fuel closest to ending the run, the last countdown says it's to the supernova, a cloud tapped while the view pulls back gets a loop that reaches it, and on Frozen gale a drag aims ahead like a tap and waiting loops no longer look dead. Left open: a siphon can appear to cross another cloud, and "Works with" still names upgrades that have already fused.

Late in a run there could be fewer than three cards, and a reroll could leave none. There are now always three.

**Music.** Hydrogen is two notes, and each stage adds one, up to six. The iron core is a march in D major: eight chords over 35 seconds that lead into the supernova's D major chord, with a pulse that speeds up from 104 to 138 beats a minute. Deliveries and flares join its key. The galaxy has its own sound, a slow music box over one low note. Igniting a star stops everything, then lands on a deep beat and the first two notes. Only measured, not heard: Jorge judges it.

**Wins in simulation,** 40 runs each, so gaps under about 15 points mean little:

| Star | 5 s, random | 5 s, builds | 3 s, random | 3 s, builds |
|---|---|---|---|---|
| First light | 15% | 55% | 35% | 85% |
| Frozen gale | 13% | 38% | 40% | 68% |

Builds around one idea at one move every 3 seconds on First light: wind 45%, Meteor shower 43%, disk 38%, pull 38%, flare 30%, Overflow 18%, Night watch 18%. The other stars were not run again. `difficulty` is still 1.

---

# Next phase: upgrades, landscape, galaxy

**All five steps are built** (2026-12-16), in `prototype/crown/`. Simulated players have checked the balance. Whether it's fun is still for people to say. The plan below is kept as written, so this section wins where they differ.

## What got built

**Upgrades:** 14 upgrades, 3 vehicles and 5 fusions. Differences from the plan:

| | Now |
|---|---|
| Split | Breaks after 2 clouds, not 3. Fragments use up less of each cloud |
| Aftershock | After your own pull lands, comets rush for 4 seconds. Bonus clouds don't restart it |
| Meteor shower | Comets fly faster and use up less of each cloud |
| Solar sail | Wind no longer blows fuel away, comes more often and speeds comets up |
| Chain reaction | Every pull brings in one more cloud, but pulls then rest for 12 seconds instead of 10 |
| Slipstream | Wind sends out up to 4 waiting comets, on short loops through several clouds |
| Shock wave | Cut. Aftershock does its job |

**Pace:** First light lasts 7 minutes 30 seconds. From Helium on, fuel use climbs over the first 40% of each stage instead of jumping. Early flares are milder. A comet that is carrying fuel delivers it before it takes a new route.

**Landscape:** the board stays where it is on the glass and everything else turns upright. Play waits about a second after a turn.

**Galaxy:** 12 stars. The first bar takes 1,800 points and each later one takes 350 more, up to 5,000. A win multiplies the run's score by 1.5 and always fills at least one bar. Upgrades that fuse open together.

**Twin stars:** the second star burns its own fuel, and only comets sent to it bring any. They load up from the first star.

**Wins by simulated players who build combinations,** 40 runs each:

| Star | Acts every 5 s | Every 3 s | Every 1.2 s |
|---|---|---|---|
| First light, everything open | 60% | 75% | 90% |
| First light, new player | 33% | 78% | 95% |
| Cold reach | 38% | 48% | 83% |
| Windswept | 40% | 48% | 70% |
| Restless | 60% | 70% | 93% |
| Blue giant | 40% | 65% | 85% |
| Twin stars | 30% | 58% | 73% |
| Empty sea | 50% | 55% | 90% |

On First light, picking upgrades at random wins 28%, 43% and 48%, and sending comets to any cloud at all wins 13%. The five stars with two twists win 23 to 50%, 25 to 65% and 53 to 78%. With 40 runs each, treat any gap under about 15 points as noise.

**This is much easier than the first version** (30%, 45% and 63% on First light, and 10%, 18% and 30% at random). `difficulty` in `RULES` is the one dial for it. On First light, 1.2 brought wins for builds to 33%, 53% and 60%, and random picks to 5%, 18% and 38%. Jorge plays first, then decides.

**Builds around one idea,** 120 runs each at one move every 3 seconds: pull 36%, Meteor shower 33%, wind 29%, flare 28%, disk 21%.

**Not built:** Red dwarf, the rival's own star, and a "stay upright" setting for phones.

---

## The first run

A new player sees one dark star and "Ignite". The rest of the galaxy stays out of sight until the first run ends. The first run is a real one, on a sky picked for teaching (seed 18). Nothing about the rules changes.

| When | The lesson | Time |
|---|---|---|
| The opening | Six beats without words: the star, gravity pressing in, burning pushing back, the ring running down, the clouds, the comets | Plays in 13 seconds. A tap moves on |
| Then | Tap a cloud to send a comet | Waits |
| First delivery | The fuel reached the ring | Runs. The first comet flies at double time, so this comes in about 4 seconds |
| 4 seconds later | One loop can pass two clouds | Waits |
| First upgrade | A pick lasts until this star is lit or lost | Waits, as on any card |
| Just after it | A star's life has five stages, shown by the circles at the top | Runs |
| A cloud runs dry | Drag a loop to fresh fuel | Waits |
| Helium | Before the cards: hydrogen sinks to the center and becomes helium. After them: the ring has two halves | Plays in 3 seconds, then runs |
| Then | Send a comet to the new fuel | Waits |
| Helium, 12 seconds in | Gravity can help too. The Siphon button appears, then use it | Waits |
| Carbon | Before the cards: burning helium makes carbon. Later: gravity is stronger, the Freefall button appears, then use it | Waits |
| First card with a half disc | It says what it fuses with | Waits, as on any card |
| First ending | Win or lose, points open the next thing | |
| First new star | Tap any star on the map to choose it | |

A lesson ends when the player does it. Only a loop the player drew counts for the loop lesson, so tapping any first cloud still leads to it. It also lets a player through after three tries, if the loop passes one cloud. "Skip" is there during every lesson, and skips only that one. Other hints stay quiet until a stage's lessons are done, and the first upgrade card leaves out fusions. A lesson someone hasn't reached comes up in a later run. Anyone who played before this existed never sees them, unless they press "Play the lessons again".

For everyone, not only new players: letting go of a loop that passes no cloud no longer sends the comet. It stays where it was.

Names changed on 2026-12-16: the tools players see as **Siphon** and **Freefall** are `stream` and `pull` in the code, and streams and pulls in the plan below. The Siphon upgrade became **Twin siphon**.

**The siphon reaches any cloud it touches.** A cloud counts as in range when any part of it is on or inside the dotted circle. Before, its middle had to be inside. The same simulated players on First light, 60 runs each, before and after:

| Player | Before | After |
|---|---|---|
| Every 5 s, random upgrades | 25% | 32% |
| Every 5 s, builds combinations | 62% | 80% |
| Every 3 s, random upgrades | 40% | 47% |
| Every 3 s, builds combinations | 80% | 77% |
| Every 1.2 s, random upgrades | 48% | 60% |
| Every 1.2 s, builds combinations | 90% | 95% |
| Every 3 s, disk build | 22% | 37% |
| Every 1.2 s, disk build | 42% | 58% |

With 60 runs, any single number can be off by about 10 points. The other stars in the table above were not run again.

**Clouds are drawn smaller early on:** 70% of their old size in Hydrogen, growing to full size by Oxygen. Only the picture changed. Comets collect from as far away as before, and the area you can tap is the same.

# The plan

## The short version

| Step | What you'd play at the end of it |
|---|---|
| 1. Upgrades that fuse, and rerolls | The same run, but each one turns into a different machine |
| 2. Landscape | Turn the phone and keep playing |
| 3. Three star types | Pick a star with its own twist from a plain list |
| 4. The galaxy | A map that joins those stars, remembers wins and opens new ones |
| 5. Two stars at once | A separate experiment, added to the map if it's fun |

Upgrades come first because the galaxy sends players into run after run. If runs feel alike, a map only makes that more obvious. Landscape comes second because the upgrade cards and the map both need to fit it.

## 1. Upgrades

### What's wrong now

- A full run has 9 picks, from 3 vehicles and 13 upgrades. A winning run sees most of the list.
- 7 of the 13 upgrades mostly make something bigger or faster. You can barely see them working.
- Combinations already exist, but only as a hidden percentage. Nothing happens on screen when you complete one.
- The first card is always a vehicle, which feeds the "too many comets" problem.

### The idea: fusion

Some pairs of upgrades **fuse** into a new, named one when you own both. The game stops for a beat, the two halves merge, a chord rings, and the star plays differently from then on. It's the game's own theme, so it needs little explaining.

- If you own one half, the other half's card says what it makes: "Fuses with Convoy".
- Each new fusion you discover is kept in a book you can open between runs.
- Aim for one fusion in most runs and two in a good one.

**The test for every upgrade:** could someone watching over your shoulder tell you have it? If not, it's cut or merged into another.

### First set

Four families, so that cards are easy to read and builds are easy to name.

| Family | New upgrades | What you'd see |
|---|---|---|
| **Comets** | Convoy | Comets sharing a loop link up, and each one carries more |
| | Split | A comet that crosses 3 clouds breaks in two for the rest of that lap |
| | Boomerang | A comet with nothing left picks its own next loop, once per trip |
| **Streams** | Siphon | A stream reaches through its cloud into the next one |
| | Whirlpool | A cloud being poured drags its neighbors closer |
| **Pulls** | Cluster | A pull brings every touching cloud of that fuel |
| | Aftershock | A landing throws every comet forward half a lap |
| **Star** | Solar sail | Wind speeds your comets up instead of spoiling their loops |
| | Catalyst | Deliveries to your lowest fuel count double |

Kept, because they change how you play: Mixed cargo, Shock wave, Overflow, Stormy star, Flare harvest, Last gasp.
Retired or folded into the ones above: Bigger comets, Faster comets, Longer streams, Tailwind, Restless pulls, Bigger reserves, Flare riders.

That makes 15 upgrades, all of them visible.

### First fusions

| Two halves | Fusion | Effect |
|---|---|---|
| Convoy + Split | **Meteor shower** | Split comets stay split while they share a loop |
| Siphon + Whirlpool | **Accretion disk** | Clouds in reach spiral into a ring that feeds the star by itself |
| Cluster + Aftershock | **Chain reaction** | Every landing has a chance to set off another pull |
| Stormy star + Flare harvest | **Flare star** | A flaring fuel fills up instead of burning away |
| Solar sail + Boomerang | **Slipstream** | Wind sends every waiting comet out by itself |

Boomerang, Solar sail and their fusion also give idle comets something to do.

### Rerolls

- Start each run with 2. A reroll replaces all three cards and never shows a card you just turned down.
- Earn 1 for finishing a stage without any fuel running empty, so good play buys choice.
- After stage 2, at least one card always fits something you own. This keeps fusions within reach without handing them over.
- Vehicles join the same pool, instead of always taking the first card.

**Risk:** rerolls plus a guaranteed match could make every run the same best build.
**Check:** simulate each family. No single fusion should appear in most wins, and no family should win more than about twice as often as another.

## 2. Landscape

### The finding

The board is 336 by 480, so on its side it's 480 by 336. With the controls moved to the sides, it fits a sideways phone at almost the same size.

| Screen | Board scale |
|---|---|
| Upright, 390 × 844 | 1.08 |
| Sideways, full screen | about 1.04 |
| Sideways with the browser's address bar | about 0.9 |
| Sideways with today's layout unchanged | about 0.4 |

So the board can **stay where it is on the glass** while the phone turns. Only the text, icons and buttons turn upright. The rules never know it happened, which means it works mid-run, is equally hard both ways, and the same seed still gives the same run.

| | For | Against |
|---|---|---|
| **Upright** | One thumb. Quick to start. Room for cards under the star | Hand covers the lower clouds. Looks narrow on a computer |
| **Sideways** | Two thumbs. Feels wider and more cinematic. Natural on computers and tablets | Needs two hands. Cards cover more of the board. The address bar takes height |

**Recommendation:** support both and follow the phone. Design upright first. Pause for a moment when it turns, so nobody loses fuel while changing grip.

A web page can't lock rotation on an iPhone. If accidental turning is annoying, add a "stay upright" setting that draws the game upright whatever the phone does.

**Needs a real phone:** the address bar's true height, thumb reach at the sides, and the notch.

## 3. Star types

Each star has **one twist you can say in a sentence**. The rules already live in one block of numbers, so most twists are a small set of changed numbers.

| Star | Twist | Rewards | Cost to build |
|---|---|---|---|
| **First light** | None. Today's game | Anything | Done |
| **Cold reach** | Comets fly much slower but carry more | Planning, Convoy | Small |
| **Windswept** | Wind from the start, and stronger | Solar sail, streams | Small |
| **Blue giant** | Starts big and hungry. Short stages | Speed, pulls | Small |
| **Red dwarf** | No stages. Constant flares. Last a set time | Flare harvest | Medium |
| **The rival** | The rival star lives here, and only here | Pulls, speed | Small, needs fixing first |
| **Twin stars** | Two stars to feed | Splitting attention | Large, see step 5 |

Build Cold reach, Windswept and Blue giant first. They're cheap and feel far apart.

This also gives the rival star a home. It crowded a normal run, but could carry one of its own.

**Planets are parked.** Jorge found them too busy for too little payoff. If they come back, it should be one planet with one big, obvious reward.

## 4. The galaxy

### The goal

You start with one star in a dark spiral. Every star you bring to supernova lights its place and scatters material that new stars form from. Light them all and the galaxy is complete. It's something you finish.

Stars really do form from material that older stars made ([NASA Night Sky Network](https://nightsky.jpl.nasa.gov/docs/13lifecycleshandout.pdf), noted in `research.md`).

### How it works

- **A hand-made map of about 12 stars** that branches, so you can go around one you're stuck on. Edge stars have one twist. Stars near the center have two.
- **Every run earns a score,** won or lost, from the fuel your star burned. Today only endless mode keeps score, so this needs adding.
- **The score fills one progress bar.** Each time it fills, something new opens: a new upgrade for your pool or a new star on the map. Nothing to spend, no shop.
- **Wins fill it much faster.** A win always fills the bar at least once, so winning opens something every time. Lose enough and everything still opens eventually.
- **Only a win lights a star.** Losing opens doors, but finishing the galaxy takes a win on every star.
- **Endless mode** records a best score on each star, as a reason to come back to lit ones.

To tune by simulation and play: how many losses equal one win. Start at about three.

**Kept from the original design:** unlocks add options, never permanent power. A first run and a fiftieth start equally strong. So getting further always means you got better.

**Rough length:** a win takes about 8 minutes. If players win 1 run in 3 and losses last about 5, then 12 stars is around 3 to 4 hours. That's a guess to test.

**Risk:** a growing pool makes each fusion harder to find. Rerolls and the matching card are there to offset it, so simulate a full pool, not only the starting one.

### Other shapes considered

- **An endless galaxy** where every run adds a star and you never finish. Simple and pretty, but there's no goal.
- **A chain of stars in one sitting,** carrying upgrades forward. Exciting, but it makes runs very long.

## 5. Two stars at once

The biggest change: two sets of fuel, loops around either star, and half the room. Make a rough version on its own first, as with the earlier prototypes. If it isn't fun in a day of playing, drop it.

## Also needed

- **A fixed web address before step 4.** Progress is saved in the phone's browser and tied to the address. The Wi-Fi link can change, which would wipe the galaxy.
- **The design docs still describe the old turn-based game.** Rewrite them once step 1 feels right, before turning the prototype into the real project.

## Decided (2026-12-16)

- The galaxy is something you finish.
- Progress is a bar that fills with your score. Losses count, wins count for more.
- Planets stay out: too busy, not enough payoff.

## Still open

- Is fusion the right center for upgrades?
