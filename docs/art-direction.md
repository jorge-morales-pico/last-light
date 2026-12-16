# Art direction

**Status: not chosen yet.** Nothing here is applied before milestone 4. The `art-director` agent owns this page.

## What has to be true in any direction

- **The star carries the mood.** It's the only light source, and its state changes the whole screen.
- **Every mark means something.** If removing it loses no information, remove it.
- **Mass reads at a glance**, on planets and on the star.
- **Quiet until a lineup.** Lineups are the heartbeat. The Turn and the endings are the only bigger moments.

## What to avoid

The default look for a space game: purple and blue nebulas, glow on everything, scattered star backgrounds, lens flares, sci-fi display fonts, glass panels, neon on black.

## The star as a gauge

Real stars change color with temperature, from red (cooler) to blue (hotter). That gives a built-in palette. Ideas to test:

- Color moves with the fuel stage.
- Size shows mass.
- Steadiness shows fuel: calm when full, flickering when low.

Keep those three jobs separate, so each can be read alone.

## Three directions to explore

Build each as a live version of the same saved run, at year 7 and again just after the Turn. The layout stays the same, so only the look changes. Jorge picks.

1. **Ember.** The screen is lit only by the star. With a full tank you see everything. As fuel runs down, the edges go dark. Warm, intimate, close to firelight.
2. **Plate.** An old astronomical print in ink on pale paper. The star is the only color. It stands apart from most space games and stays readable in daylight.
3. **Title sequence.** Flat shapes, huge scale changes and one strong color per fuel stage. The Turn fills the screen.

Ember fits the theme most directly, but its risk is real: the board gets hardest to read when the player most needs it. Test that first.

Once one is chosen, record the reason in one sentence, then color, type, spacing and motion values. Put the values in `src/ui/tokens.css` and use them from there everywhere.

## Motion

- Starting point from the prototype: 150 ms per step, with a 230 ms hold on each lineup. A year takes about three seconds. Tune by feel.
- All orbits start and stop together, so the difference in speed is visible.
- **The Turn** breaks the rhythm. Let it take its time once, then make it skippable.

## Sound

Two ideas to prototype early. Jorge edits audio professionally, so bring him options and raw files, not finished mixes.

- **Orbits as octaves.** Speeds of 4:2:1 match octaves, and 12 spots match the 12 notes of the scale. If the orbit sets the octave and the spot sets the note, planets that line up play the same note in different octaves, so you can hear it happen. Some systems may sound sour, so try sounding only the planets that line up.
- **The star as a drone.** One held tone under everything. It deepens as the star gains mass and wavers as fuel runs low. A white dwarf is that tone thinning into silence.
