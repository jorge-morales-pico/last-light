# Art direction: Crown

The look is called **Crown**. Jorge chose it because the star itself shows how it is doing: it is lit, layered, and wears a crown of fire that shortens as its fuel runs out.

The running version is `prototype/crown/`. Values live in `src/ui/tokens.css`. `explorations/menu-final.html` shows every kind of screen in this language, and `explorations/menu-studies.html` shows the menus that were turned down. The `art-director` agent owns this page and the tokens.

## What has to stay true

- **The star is the light and the main thing on every screen.** In a run it's in the middle. On the menu it's in the corner, large, and it's what you touch to begin.
- **Solid shapes, then space.** Discs, broken rings, halves and flat bands. Thin lines are only for orbits.
- **Every mark means something.** If removing it loses no information, remove it.
- **The board wins.** When style and reading the board disagree in a run, the board is right.
- **Quiet until something matters.** A new stage, a fusion and the endings are the big moments. The supernova is the biggest.

## The idea that ties it together

Everything in the game is a solid shape with a piece missing: the ring around a fuel cloud, the crown, the orbits, a fusion that still needs its other half. The letters follow the same rule. The display typeface is a stencil, so each letter is a solid shape with a cut in it, as if light came through.

## The menu

- **The map** is dust and twelve stars. A star that's alight is a small layered star. One you can light is an open ring. One that hasn't formed is a dull dot. There's no key, because the big star says the same thing in words.
- **The beam** is one flat, dark tone joining the chosen star to the big one, so you can see that they're the same star.
- **The big star** sits in the lower right, cut off by the screen's edge, and is the play button. Alight, it's layered and burning. Waiting to be lit, it's an eclipse: a dark disc with one bright edge on the side that faces the map. Locked, it's a faint ball of dust.
- **The comet** on the arc around it is progress toward whatever opens next, which is written along the arc. The crown is never used for progress, because in a run a short crown means danger.

## Color

- The ground is near-black and warm, and flat. No gradients, no nebulas.
- The star ages from blue-white through pale yellow, gold and orange to crimson. Selected buttons and the main choice on a card take its current color.
- Hydrogen is orange, helium is gold, carbon is pale blue. Each fuel also has its own shape, so color is never the only clue.
- Words are cream, and explanations are a duller sand. Orange isn't a general accent: it means hydrogen, or the edge of a star waiting to be lit.
- Glow belongs to fire. It's never put on words, buttons or panels.

## Type

- **Sirin Stencil** (400, its only weight; the game uses a trimmed copy called Last Light Stencil) for names, sheet titles, endings and the word on the big star. Never below 22px, where the cuts close up.
- **Alegreya Sans** (500 and 700) for everything else. It's drawn with the same kind of pen, so the two sound like one voice. It runs small, so nothing goes below 15px, which looks about like 13px in most fonts.
- Anything that counts up is in Alegreya Sans with `lining-nums tabular-nums`. Sirin's digits have different widths and would jitter.
- Sentence case everywhere. No spaced-out capitals, no monospace, no labels above headings.
- Words are set from the left. Two things are centered: the word on a round star, and the short messages under the board.

## Shapes and spacing

- **Round** means one press, one symbol: pause, speed, sound.
- **Bands** are for choices made of words. They're flat, with square corners and no outline, and separated by a 3px gap. On cards they run from edge to edge, like the layers of the star.
- **Sheets** cover the bottom of the screen in the color of the sky. No border, no rounded corners, no see-through panel.
- **Halves.** An upgrade that can fuse shows half a disc. A found fusion is a whole disc with its mark cut out. One not found yet is two halves apart.
- Words start 22px from the side. Anything you press is at least 44px to the finger, even when it's drawn shorter.

## Motion

- Choosing a star swings the beam to it in 420 ms while the big star changes. The old star stays whole while the new one fades in over it, and the fire slides between their colors. Choosing again partway carries on from what's on screen.
- Curved edges are drawn as curves, never as a stretched picture. Only grain is a picture.
- Starting a run moves the big star from the corner to the middle in 900 ms. The menu leaves and the clouds arrive. It should feel like one shot, not a change of page.
- A star you have just lit catches fire on the map, and its small crown settles.
- The crown and the star's surface move all the time, slowly. Nothing else on the menu does.
- The star's layers drift past each other, every other one in the opposite direction, and the grain between them simmers. The colors and the hard grain never change, so any still frame looks like the original picture. It quickens only as the core turns to iron.
- With reduced motion, everything changes at once and the crown and the star hold still.

## What to avoid

- The usual space game: purple nebulas, glow on everything, lens flares, science fiction lettering, glass panels.
- The usual generated page: an elegant serif logo, spaced capitals over a heading, a wide flat button, a row of statistics, boxes inside boxes.
- Circles, triangles and squares as a set, which belong to Mini Metro.
- Ruler marks, guide lines and keys that explain the picture.

## Sound

Jorge edits audio professionally, so bring him options and raw files, not finished mixes. He judges it, since agents can't hear it.

- **Orbits have pitch.** How far a comet flies decides how high its note is, so a system of loops becomes a pattern you can hear.
- **The star is a drone.** One held tone under everything. It deepens as the star ages and wavers as fuel runs low. A star going dark is that tone thinning into silence.
- **The supernova begins with silence.** The gap before it is what makes it large.
- **The menu should sound like the same room.** Keep the drone very low under the map, at the pitch of the chosen star's age, so starting a run feels like moving closer.
