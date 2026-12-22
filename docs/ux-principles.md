# UX principles

The `ux-critic` agent judges builds against this page. If the page is wrong, change it on purpose instead of drifting from it.

## Principles

1. **The star is the status display.** Its size, color and steadiness should show how it's doing. Numbers are backup, and sentences are a last resort: a picture, a movement and a sound say what's happening.
2. **Show connections, not the total.** Before a player commits, show which planets will line up and how often. Don't show the final light. If they can see it, the best play is to try all 36 spots.
3. **Deaths must be explainable.** The end screen says what happened and when. Warn before any choice that can end the run this year.
4. **The year is the reward.** About three seconds, worth watching, always skippable with a tap.
5. **Choose, then confirm.** One tap aims and a second commits. There's no undo after a year turns, so accidents must be hard.

## Controls in the prototype

| Action | Touch | Keyboard |
|---|---|---|
| Pick a body | Tap its card | Tab, Enter |
| Aim at a spot | Tap near it | Arrow keys on the board |
| Aim at the star | Tap the star | S |
| Commit | "Place here" or "Feed the star" | Enter |
| Shed mass | Shed button | Tab, Enter |
| Skip the year | Tap the board | Not built yet |

**To try later:** dragging a body from the cards to a spot or into the star. Dropping it into the star by hand could feel great. Keep tapping as an option.

## Screen

- Design for 390 × 844 first. Everything needed during a run fits on one screen.
- Order from the top: time and stage, fuel, board, message, cards, actions.
- Cards and buttons stay in thumb reach at the bottom.

## Touch

- Inner-orbit spots sit about 35 px apart on a phone, closer than the 44 px usually recommended. Pick the spot nearest the finger, and rely on aim-then-confirm.
- Nothing may rely on hover.

## Accessibility

- Mass is shown by number and size, never by color alone. The same goes for fuel danger.
- Text contrast of at least 4.5:1, and 3:1 for orbits, planets and controls.
- With reduced motion on, planets jump between steps instead of gliding. No flashing at the supernova.
- Each year's result is announced to screen readers. Every cue has a sentence for them, which isn't shown on screen.
- The game is complete with sound off.

## Moments that deserve extra care

1. **First lineup.** It teaches the whole game.
2. **The Turn.** Warn two years ahead. Show which planets will be lost.
3. **Running low.** The player should feel it before reading it.
4. **The ending.** White dwarf: quiet and kind, never "failed". Supernova: the loudest thing in the game.
5. **The next run.** One tap away.
