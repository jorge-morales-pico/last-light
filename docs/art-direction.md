# Art direction: Crown

The look is called **Crown**. Jorge chose it because the star itself shows how it is doing: it is lit, layered, and wears a crown of fire that shortens as its fuel runs out.

The running version is `prototype/crown/`. Values live in `src/ui/tokens.css`. `explorations/menu-final.html` shows every kind of screen in this language, and `explorations/menu-studies.html` shows the menus that were turned down. The `art-director` agent owns this page and the tokens.

## What has to stay true

- **The star is the light and the main thing on every screen.** In a run it's in the middle. On the menu it's in the corner, large, and it's what you touch to begin.
- **Solid shapes, then space.** Discs, broken rings, halves and flat bands. Thin lines are only for orbits.
- **Every mark means something.** If removing it loses no information, remove it.
- **The board wins.** When style and reading the board disagree in a run, the board is right.
- **Quiet until something matters.** A new stage, a fusion and the endings are the big moments. The supernova is the biggest, except on The heart, where the quasar takes its place.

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

## Skies

Built on 2026-12-17. Jorge hasn't judged it on a phone yet. In a run, this replaces "warm" in the first line of Color. The menu keeps `#060304`.

Each star has its own ground, its own dust and one huge dark shape, and the shape acts out the star's twist. Wind streams, ice has straight edges, an empty sea has a horizon. Every shape is at least half a screen across and cut off by the glass, so it can't be taken for a cloud or a loop.

**Limits.** These are relative luminance, as in WCAG:

| Part | Limit | Why |
|---|---|---|
| Ground | .004 | Still reads as black |
| Shape | .020 | As visible as the shed layers were in the first version |
| Shed layers | .023 | Hydrogen orange, the darkest fuel, keeps at least 5:1 |

**Rules**

- Two flat tones per shape, lit at the edge and darker inside, changed over with the same hard grain as the star.
- No outlines, glow, gradients or see-through overlaps. The edges are slightly torn. This is the one exception to "curved edges are drawn as curves": only the board is crisp, so the sky stays behind it.
- The shape barely shrinks as the view pulls back. The dust rushes past it, which is what makes it feel far away.
- From the Carbon stage on, the shed layers hide most of the sky on a phone. They take the sky's colors, and on three stars its edge, so the star keeps its identity to the end.

### Values

Lengths are in `m`, the shorter side of the screen, measured from the star. Angles are in degrees. y points down. Colors in a pair are lit, then shade.

`n` multiplies today's 340 scattered dots and `core` multiplies the 150 near the star. Shed tones are far, mid, near: Carbon uses mid, Oxygen uses mid and near, Silicon uses all three.

```js
const SKIES=[
 /* First light  */{base:'#060304',dust:['#fff0cc','#f2dcc0','#eba33e'],n:1.3,core:1,river:-35,shed:['#24080c','#360b0e','#4a110f']},
 /* Cold reach   */{base:'#03060c',dust:['#dbe8f5','#8fa9c4'],n:.6,core:.5,kind:'shore',turn:150,edge:'facet',at:[[.42,'#10243a','#081423'],[.80,'#0b1a2c','#060f1b']],rock:[1.2,140],shed:['#0b1a2c','#10243a','#142a42'],rim:'facet'},
 /* Windswept    */{base:'#0a0603',dust:['#e8cdb4','#b98a6c'],n:1.2,core:.6,dash:'out',blow:120,kind:'stream',arms:0,twist:0,cut:.25,from:[.45,.85],tone:['#36201c','#1a100e'],rock:[1.5,90],shed:['#20130f','#2f1b17','#3a2320']},
 /* Restless     */{base:'#0a0304',dust:['#ffcf9a','#e0683a','#a53a24'],n:1,core:1.4,kind:'shore',turn:-20,edge:'crest',amp:.34,freq:8,at:[[.70,'#2c0d08','#160604'],[.92,'#45140a','#220a06']],rock:[2,40],shed:['#2c0d08','#3d1209','#4c1609'],rim:'crest'},
 /* Blue giant   */{base:'#03050e',dust:['#eaf2ff','#9db8e8'],n:.8,core:.8,kind:'halo',at:[[0,0,1.20,'#080f22','#04070f'],[0,0,.90,'#0c1736','#060b1c'],[0,0,.60,'#101f4a','#080f26']],spin:.0015,shed:['#0a1430','#101f48','#152656']},
 /* Twin stars   */{base:'#060405',dust:['#f2dcc0','#a9c0cf'],n:.8,core:.8,kind:'shore',turn:-60,edge:'seam',at:[[.035,'#32150d','#1a0b07'],[.035,'#0f2130','#08121b','flip']],rock:[2.5,110],shed:['#10222f','#3a1710','#14293a']},
 /* Empty sea    */{base:'#020807',dust:['#cfe3d8','#86a89c'],n:.15,core:.15,kind:'shore',turn:0,edge:'calm',at:[[.50,'#0c2a24','#06140f'],[.86,'#081d19','#05100d']],rock:[.8,160],shed:['#081d19','#0c2822','#102f28']},
 /* Frozen gale  */{base:'#05080a',dust:['#e6eef2','#9fb2bc'],n:1.2,core:.6,dash:'round',kind:'stream',arms:2,twist:9,cut:.35,from:[.30,.42],tone:['#1c272e','#0e1418'],spin:.012,shed:['#12191d','#192329','#1f2b32']},
 /* Wild giant   */{base:'#080306',dust:['#ffd9b0','#d8704a','#8ea4d8'],n:1,core:1.2,kind:'halo',at:[[0,0,.98,'#0e1a3c','#070d1e'],[0,0,.56,'#3a1216','#1c090c','crest']],spin:.003,shed:['#0c1736','#36101a','#4a1418'],rim:'crest'},
 /* Far twins    */{base:'#030304',dust:['#f2dcc0','#a9bcd8'],n:.15,core:.15,kind:'halo',at:[[.62,-1.12,.72,'#38200f','#1a0f08'],[-.62,1.12,.72,'#16243c','#0a111d']],rock:[1.5,150],shed:['#16243c','#38200f','#1a2940']},
 /* Drifting sea */{base:'#060705',dust:['#dcd9b4','#9a9a6c'],n:.25,core:.2,dash:-24,kind:'shore',turn:-24,edge:'crest',amp:.07,freq:5,at:[[.10,'#15170b','#0c0d07'],[.42,'#1d1f0e','#0f1008'],[.74,'#25280f','#131508']],slide:[.06,120],shed:['#15170b','#1d1f0e','#272a12']},
 /* The heart    */{base:'#0b0603',dust:['#fff0cc','#f0c070','#c98a3a'],n:1.6,core:2.5,kind:'stream',arms:2,twist:3.2,cut:.30,from:[.18,.35],tone:['#33220a','#1a1006'],spin:.004,shed:['#1c1306','#2c1c08','#392509']}];
```

### The three recipes

Each one is a pixel function for `bake`. `px` is canvas pixels per `m`. `grain`, `wave`, `fbm`, `ease` and `rgb` already exist.

```js
const EDGE={calm:(p,n)=>.012*sin(2.1*p+n)+.006*sin(5.3*p+2*n),seam:p=>.10*sin(3.2*p),
  facet:(p,n)=>{const j=floor(p/.34),f=p/.34-j;return lerp(hash(j,n+40),hash(j+1,n+40),f)*.22-.11},
  crest:(p,n,K)=>-K.amp*(1-abs(sin(K.freq*p+.9*sin(2*p+n)+n)))**1.6};
const torn=(a,n)=>1+.22*(1-abs(sin(4.5*a+.5*sin(2*a)+n)))**1.6;
function skyPixel(K,px){const L=K.at?.map(l=>l.map(v=>/^#/.test(v)?rgb(v):v)),tone=K.tone?.map(rgb),c=cos((K.turn??0)*PI/180),e=sin((K.turn??0)*PI/180);
  return(x,y,o)=>{x/=px;y/=px;const z=rnd()-.5;let C=null;
    if(K.kind==='shore'){const p=x*c+y*e,q=y*c-x*e;
      L.forEach(([off,lit,shade,flip],n)=>{const k=K.edge==='seam'?0:n,t=(q-EDGE[K.edge](p,k,K))*(flip?-1:1)-off+z*.012;if(t>0)C=grain(min(1,t/.45),z,[lit,shade])})}
    else if(K.kind==='halo')L.forEach(([cx,cy,r,lit,shade,edge],n)=>{const a=atan2(y-cy,x-cx),t=r*(edge?torn(a,n):wave(a,n,1))-hypot(x-cx,y-cy)+z*.012;if(t>0)C=grain(min(1,t/(.5*r)),z,[lit,shade])});
    else{const d=max(.01,hypot(x,y)),a=atan2(y,x),w=fbm(cos(a)*3+5,sin(a)*3+d*1.5,3)-.44;
      const s=K.arms?cos(K.arms*a+K.twist*log(d)+w*1.6):.55*cos(5*a+.7)+.45*cos(8*a+2.1)+w*.6,t=s-K.cut-1.3*(1-ease(K.from[0],K.from[1],d))+z*.06;if(t>0)C=grain(min(1,t/(1-K.cut)),z,tone)}
    if(C){o[0]=C[0];o[1]=C[1];o[2]=C[2];o[3]=255}else o[3]=0}}
```

### Motion

Everything uses the run's own clock, so it stops on pause. `spin` is radians a second. `rock` is degrees each way, then seconds for a full swing. `slide` is `m` each way along the shape's edge, then seconds. `blow` is how many seconds the dust takes to spread to 1.9 times its size, forever. With reduced motion the clock is held at 0, and every sky has to read as a still picture.

## The black hole

Written 2026-12-18 for The heart, revised the same day after Jorge's changes: The heart is one star over 40 times the Sun's mass, not a pair (OpenStax Astronomy 2e 23.2 and 24.5), the stage has a hot zone, and the hole grows as it feeds. Twin stars no longer makes a black hole. Reviewed in a real run at 390 × 844. Built: the hole, its light, the hot zone, growth, the countdown, the collapse, stretching clouds, the jets and the card. Not built: the board fading in the quasar, the galaxy's arms lighting up, the spinning arms, and the sound. Not seen on a phone yet.

**The idea.** The black hole is the last missing piece: a hole cut in the sky. The only light near it comes from the gas falling in, so the gauge and the light are the same thing. That light is the blue-white of a newborn star (`AGE[0]`), so the galaxy ends in the color it began with. Sizes are in `q` (`U/1.083`, about 1px) and `E`, the hole's radius on screen (`s.star*u`). On a phone, `E` starts at about 29px and grows to about 36px by the end.

### Only the hole's rings
During this stage the hole's own marks are the only rings on the board. In review, two other things drew tan rings around it and buried the hot zone:
- **The wind hazard** (the Windswept gust: a `SAND` ring closing in, then broken arcs flying out, and crescents behind every cloud). A black hole has no stellar wind. No wind while `s.hole` is set. This is a rule change, so it goes through the doc, engine and reference.
- **The measured arcs** (`GOLD`, .8px). Multiply their alpha by 0 while `s.hole` is set. With no star surface to measure from, they mean nothing here.

### The hole and its light
- **The hole** is a flat `#000000` disc of radius `E`, exactly the size that swallows. It's the only pure black in the game. Its edge is a 1.2q ring in `#ffe9c4`. That's light circling the hole, an orbit, so it may be a thin line. At zero light it stays at .35 alpha, so the hole can always be found.
- **It grows** a little with each unit of light it takes (about +25% over a good stage). Draw it smoothly, with no pop. The growth is the score you can see.
- **The hot zone** is a ring at `4E` (it grows with the hole), 1.2q wide in `#cfe4ff` at .45 alpha (built at 1px and .35; once the tan rings are gone this is the only cool thin ring, so the small raise is enough). It's an orbit, so it may be a thin line. No fill, no label.
- **The light** uses the crown's gauge with a single fuel. It's a band from `E+2q` to `E+14q`, twice a crown's width because it's the only gauge. It spreads both ways from the top with a half-angle of `π × light/10`, so at 10 it closes into a ring, and as light falls the gap opens at the bottom and climbs. Under it runs the crown's track: `#241608`, with a 1px rim in `#a3593c` at .8.
- The band has two flat tones: the inner 5q is `#ffffff` and the outer 7q is `#cfe4ff`. Its outer edge wavers by 1q (`wave`), and the waver turns clockwise at the pull's speed. The band has no fuel mark, because it takes any fuel.
- Feeding it throws the crown's white puff (`puffs`) along the lit part. A swallowed cloud throws a thinner puff, 2q instead of 4q.
- **Running out** looks exactly like it does for the star. At zero light the band is gone and the star's countdown appears in the middle of the hole: a disc in `#ffe9c4` with radius `E*.62`, an emptying `#ffb45c` ring, and a stencil number in `#240a08` counting 8 to 1. The sky dims by `.45 × fail` as it does now. There's no red wash, because the hole is already black.
- **Losing.** The track goes out. Then the black disc grows over the whole screen in 1.6 s, like a supernova in reverse, and the card comes up on black.
- **The life row** (top right) gets a sixth mark after Silicon: an 11.4px `#000000` disc whose `#cfe4ff` ring fills over the 50 s. Selected buttons take `#cfe4ff` during this stage. (Not built: they stay crimson. Fix it, because crimson reads as the dying star.)

### The collapse (3 s, the board holds still)
As built, the whole star shrinks evenly and then the screen goes black, so it reads as a star getting smaller rather than a core giving way. The core has to go first, then the rest falls in after it.
1. 0 to .4 s: the crown and the shed layers fade out. Clouds and loops dim to .6 and stay put.
2. At .4 s the white middle of the star turns `#000000` at once: a disc of radius `E_hole` (the hole's starting size). There's no fade, because the core collapses in under a second. This is the moment to read.
3. .4 to 1.3 s: the layered star shrinks onto that black disc with a cubic ease-in, from its full size down to `E_hole + 4q`. It stays a whole layered star, never blurred or stretched. It ends as a thin burning rim around the black.
4. 1.3 to 1.45 s: the rim lets go. The outer layers fly off as the thin `#ffe9c4` ring (built: 3q, thinning to .5, out to .6 of the diagonal). Start it here, from the rim, not after a dark beat. Remove the full-screen black frame: the hole is the dark now.
5. 1.45 to 3 s: the band fills from the top to its starting level, and the board returns to full strength.

With reduced motion, show the black core at .4 s and the hole at 1.3 s, with no ring.

### Clouds falling in
- The pull shows in two places only: the clouds' own paths, and the sky. The heart's arms turn at `.004 + .02 × h.time/50` rad/s, in the same direction as the clouds, so the galaxy visibly winds up as the pull grows.
- A cloud that will be swallowed within 3 s stretches along its path into a capsule. By the end it's up to 1.8× long and .8× wide, and its gas ring stretches with it. This is what gravity really does that close in. No other mark in the game looks like it, so it can't be mistaken for a freefall. The cloud stays at full brightness, because it can still be caught.
- Clouds are drawn above the light band, so each one stays visible until it touches the black.

### Loops being dragged in
- Gravity drags loop ends inward. The loop shows it by moving. Add no arrows or trails.
- **The warning** on a loop end close to the hole was built as two `#ff6a3c` rings. That is hydrogen's own color (`#ff6a3a`), so next to a hydrogen cloud it reads as another cloud ring. It's too quiet, not garish. Use the game's existing warning color, white, the same as the crown's warning arches: one `#ffffff` ring 2.2q wide that shrinks from 18q to 8q every .55 s, with alpha going from .35 to 1 as it closes. The inward motion says "being pulled". With reduced motion, show a still 2.2q ring at 10q.
- A comet the hole takes throws the thin puff (2q) on the band, so you can see where it went.

### The quasar (the win, The heart only)
On The heart, the quasar takes the supernova's place as the biggest moment. The jets work: a black disc with two flat beams doesn't look like any other space game. As built, the clouds and arcs stay at full strength under the jets. Fade them.
1. 0 to .3 s: the band closes to a full ring, whatever its level. The board fades out over .6 s.
2. .3 to 1.2 s: two jets shoot from the hole along the screen's long side, out past both edges. Each jet is a flat band, `1.8E` wide at the hole and `.7E` at the glass. The middle 40% is `#ffffff` and the sides are `#cfe4ff`, with the edges slightly torn like the sky. The light band widens to `E+36q`. The hole keeps its size: only the light grows.
3. 1.2 to 3 s: the heart's arms light up from the middle outward. The lit tone goes from `#33220a` to `#8a5e1c` and the shade from `#1a1006` to `#4a3210`, and the dust rises to full alpha. The whole galaxy is lit by its center.
4. The card comes up over the supernova's dark fade at the bottom. The title is "Quasar". The words, from OpenStax Astronomy 2e 24.6 and 27.2: a black hole gives off no light, and what shines is gas falling in; the one at our galaxy's center weighs about 4.6 million suns.

With reduced motion, show the final picture at once.

### Leave out
The tilted disk with a bent arch of light over the hole (the film look every generated picture copies). Glow, bloom and radial gradients: don't reuse the iron whitening. Lens flares, a warped or swirling sky, purple, spiral arrows or guide lines for the pull, particles circling the hole, numbers or a fuel mark on the band, and a second meter for the pull.

### Sound (intent only; Jorge judges)
- The collapse is a fall. The drone drops sharply in pitch as the core goes black, like a tape stopping, and cuts to silence when the rim lets go. The flying ring is a soft noise burst moving away, with no tone. (The LIGO chirp belonged to the pair and no longer applies.)
- The hole has no drone. A low pulse quickens with the drain. The light is a high held tone that thins as it falls and stops at zero, so silence means danger.
- The quasar is the chord every star was heading for, all at once and held. There's no silence before it, because the collapse already had one.

## The nursery

Written 2026-12-18, before it was built. Built since, as described. It takes Wild giant's place (9th of 12) and its sky. The sky was tried in a real run at 390 × 844, at hydrogen only. Ripening clouds haven't been seen yet. Not seen on a phone.

**The idea.** The winds of massive stars squeeze the gas around them into clumps. Here the sky is that gas, pillars reaching toward the star, and the clouds swell like fruit. Ripe means bigger and more colored, so you can read it by squinting.

### A ripening cloud
`start` is the cloud's gas when it appears (`c.full` keeps this value). `ripe = clamp((gas/start - 1)/1.5)`, so it goes from 0 to 1 at 2.5×.
- **Size.** The whole cloud (backing, mark and selection ring) is drawn at `1 + .44 × ripe` (about `(gas/start)^.4`, so its area follows its gas). That is 22 to 32 `kc`. It changes smoothly, and it shrinks back the same way as the cloud is drained. **The hit radius has to grow with it.**
- **Fill.** `left = min(1, gas/start)`. A cloud that's ripening is always fully lit, and the bottom-up fill only shows gas below its start.
- **Backing.** The dark disc goes from `TAG` toward its fuel: `mix(TAG, HUE[fuel], .25 × ripe)`, still at .8 alpha. A ripe hydrogen cloud is `#491e13`, with its mark at about 5:1. This is the second clue, so you aren't judging size alone.
- **Full.** One swell, to 1.08× and back over .3 s, the moment it reaches 2.5×. It never repeats. Skip it with reduced motion.
- **Leave out:** a pulse (ten clouds flickering would compete with the crown's warning), a second or thicker ring (rings around a cloud already mean selected or a loop end, and the mark is the fuel's identity), and numbers.

### Sky
Pillars of dark gas rise from below, with their lit tips toward the star. There's no motion: the twist is leaving things alone. Lit tones peak at .017 luminance.
```js
/* The nursery  */{base:'#070404',dust:['#eaf2ff','#ffd9b0','#9db8e8'],n:1.1,core:.9,kind:'shore',turn:-6,edge:'pillar',amp:.72,freq:4.5,at:[[.56,'#2a1610','#150b08'],[.88,'#3a1d12','#1d0e09']],shed:['#1d0e09','#2a1610','#3a1d12']},
// added to EDGE:
pillar:(p,n,K)=>{const f=K.freq*p+.35*sin(1.7*p+n)+n*2.6,d=((f/PI%2)+2)%2-1;return-K.amp*(.55+.45*sin(2.3*floor(f/TAU+.5)+3*n))*max(0,1-(d/.24)**2)**.6},
```
Wild giant's sky was a blue halo around a torn crimson crown. That read as flares, which fit Wild giant's twist and not this one.

## Type

- **Sirin Stencil** (400, its only weight; the game uses a trimmed copy called Last Light Stencil) for names, sheet titles, endings and the word on the big star. Never below 22px, where the cuts close up.
- **Alegreya Sans** (500 and 700) for everything else. It's drawn with the same kind of pen, so the two sound like one voice. It runs small, so nothing goes below 15px, which looks about like 13px in most fonts.
- Anything that counts up is in Alegreya Sans with `lining-nums tabular-nums`. Sirin's digits have different widths and would jitter.
- Sentence case everywhere. No spaced-out capitals, no monospace, no labels above headings.
- Words are set from the left. Two things are centered: the word on a round star, and a fusion's name as it forms.

## Shapes and spacing

- **Round** means one press, one symbol: pause, speed, sound, settings.
- **Bands** are for choices made of words, and for the tools, which are a mark and a count. They're flat, with square corners and no outline, and separated by a 3px gap. On cards they run from edge to edge, like the layers of the star.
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
- Ruler marks, guide lines and keys that explain the picture. The lessons' fingertip is the one exception, and it leaves at the first touch.

## Sound

Jorge edits audio professionally, so bring him options and raw files, not finished mixes. He judges it, since agents can't hear it.

- **Orbits have pitch.** How far a comet flies decides how high its note is, so a system of loops becomes a pattern you can hear.
- **The star is a drone.** One held tone under everything. It deepens as the star ages and wavers as fuel runs low. A star going dark is that tone thinning into silence.
- **The supernova begins with silence.** The gap before it is what makes it large.
- **The menu is a different place.** Jorge asked for a bigger change between the galaxy and a run. The galaxy is a slow music box over one very low note. Igniting a star cuts it off.
- **The star grows a note at a time.** Hydrogen is two notes and each stage adds one. The iron core is a march in a bright key, and the supernova is the chord it was heading for.

## Cues instead of words

Written 2026-12-22, then built and checked in a simulated phone browser. Nobody has heard it, and Jorge hasn't judged it. He asked for as little text as possible.

**Words that stay:** names (star, upgrade, fusion, tool on a card), numbers, one short line per upgrade, buttons. The message line under the board is hidden and kept for screen readers. A fusion's name, and the upgrade names while paused, used that line, so they need a visible place of their own.

**Three habits, so cues don't have to be learned one by one**
- **A fuel speaks in its own instrument.** Up a fifth means it has arrived, down a fifth means it's needed. Hydrogen is D5 and A5, helium D4 and A4, carbon D3 and A3. D and A fit every stage's chord.
- **The cue happens on the thing it's about.** Nothing appears in a corner to explain something in the middle.
- **Every sound has a picture**, and every moving cue has a still one.

Sizes are in `q`, about 1px on a phone. "In-out" is `cubic-bezier(.3,0,.1,1)`.

### The opening (13 s, plays by itself, a tap skips to the next beat)
| Beat | Length | Seen | Heard |
|---|---|---|---|
| Alone | 1.6 s | The star, no ring | The run's first two notes, as now |
| Gravity | 2.4 s | `#cdb097` arcs press in. The star shrinks to .94 over 1.6 s, ease-in | D2, with D3 quietly above it for small speakers, swelling for 1.6 s |
| Burning | 2.4 s | `#cfe4ff` arcs push out. The star goes to 1.04 in .5 s, then 1 by 1.2 s | D3, A3, D4 together, soft attack of .15 s |
| Running down | 2.6 s | The ring appears full, drains to .12 in 1.8 s, and the star dims with it. It then returns to its real level | Two heartbeats, 1.1 s apart |
| Clouds | 2 s | They bloom from nothing to full size, .35 s each, .25 s apart | One glass note each: D5, E5, A5 |
| Comets | 2 s | Two fly in and settle into orbit, in .9 s | The launch sound for each, .3 s apart |

The outward arcs were helium gold. They take the star's color, because gold means helium.

### The fingertip
A `#fff0d8` disc, radius 13q, .55 alpha, resting 9q below and right of its target so it never hides a fuel's mark. It waits 1 s before it first shows, and leaves the moment the player touches the screen. It makes no sound.
- **Tap** (1.8 s cycle): slides in 24q over .3 s, shrinks to .8 in .12 s, lifts. The target's ring opens from the press.
- **Hold** (2.4 s): the same, staying down for 1 s while comets leave one by one.
- **Drag** (3 s): presses for .3 s, travels for 1.2 s in-out with the loop drawing under it, waits .5 s, lifts.

Lessons with nothing to do play once, without stopping the clock or asking for a tap. For the five stages, a disc in each stage's color flies from the star to its circle. For the ring's halves, each mark swells in turn. The fingertip has a thin dark rim, so it shows on the white star.

It also comes back when a fuel has been low for 4 seconds with a comet at rest, and points at the nearest cloud of that fuel.

### Events
| Event | Seen | Heard |
|---|---|---|
| **New fuel** (3 s, before the cards) | 0 to 1.2 s: 14 grains, radius 2.2q, sink from the ring to the middle, ease-in. Each changes color at once, .35 of the way out from the center. 1.2 s: the new fuel's mark, 16q on a 20q `#0c0506` disc, opens to 1.2 and settles at 1. It holds for .5 s, so its shape can be read. 2 to 2.6 s: it travels to its place, in-out, and its part of the ring fills outward from it | Its instrument, up a fifth: first note at 1.2 s, second when it lands |
| **Low** (under 25%, over again above 35%) | Its mark on the ring swells to 1.25 and back every 1.1 s, on the heartbeat. Clouds of fuels that aren't low fade to .75 over .4 s | Down a fifth, once, notes .22 s apart. Then the heartbeat, as now |
| **Empty** | The same every .55 s, other clouds at .55, and the countdown | The faster heartbeat, as now |
| **New stage** (as the cards close, after any fusion) | One flat band in the new `AGE` color rolls out behind the clouds: 28q wide thinning to 4q, .5 alpha to 0, out to .6 of the diagonal in .9 s, ease-out. Its circle at top right goes to 1.5 and back in .5 s | The new chord's top note, an octave up, in the music box's voice: B4, A4, E5, F5 |
| **Iron begins** | The star holds its breath: it shrinks to .95 by .5 s, stays, and springs back at .85 s. Only then do the whitening and trembling begin | The swell, as now. Its thump lands at .85 s. Then the march |
| **Refused** | The thing at fault shakes 4q each way, three times in .3 s (below) | Two muted D3 taps .08 s apart, quiet. At most once every .4 s |
| **Loop dragged in** | The white closing ring, as now | One slide from D4 to D3 over 1.1 s, when it starts and not again |
| **Comet lost** | The thin puff where it went in. On the comet button, one hollow 6px ring for each lost comet | The heavy landing, as now |

- **No rings on clouds for low fuel.** A ring already means selected, a loop's end, or a lesson. Fading the others says "these ones" and works as a still picture. A cloud under the finger or in a lesson never fades. In the first stage there's nothing to fade, and the ring is enough.
- **What refuses:** an empty loop shrinks back into the star in .25 s. For a cloud out of reach, the siphon's dotted circle goes from 2.2 to 4q wide and back over .8 s, and the cloud shakes. For a resting freefall, its button shakes. With no comet free, the comet button shakes and every flying comet swells once to 1.6 over .4 s.
- **Already clear without words:** flares (white arches, then dark notches racing along the crown toward its mark while the fuel burns off), wind (the closing ring), the rival (violet), being in tune (rings on the waiting comets), a new route waiting (the dashed line).

### Tools and settings
- A tool button is its mark, 28px, and its count, 20px bold, 8px apart, in the same band as before. Marks are drawn like the upgrades': a 24 box, 2.6 wide, round ends.
- A stage card shows "+1" and the mark, and keeps the tool's name. That's where the player learns what the mark means.
- Settings on the map is a gear in a round 44px button.

### Reduced motion
Nothing pulses, shakes or travels. The opening still advances, one still picture per beat, with the star at .94 and 1.04. The fingertip rests, pressed, on its target or at the end of a finished loop. New fuel shows its mark in the middle for 1 s, then in its place. A low mark stays at 1.25. A new stage only gives its circle a 3q ring for 1 s. Iron keeps the whitening, and its ring at top right turns a steady `#ffbe4c`. A refusal turns the thing at fault white for .3 s.

## The galaxy's ending

Written 2026-12-22, then built and checked in a simulated phone browser at 390 × 844, 320 × 568 and 844 × 390. Nobody has heard it, and it hasn't been seen on a real phone.

**The idea.** For the whole game the arms have been dull orange dust. Here the player's stars, and the runs they lost, light them. Sizes are in map units, and `K` is how many pixels one unit takes.

### The picture
- The ground is `#060304`, with no interface. Upright, the galaxy's middle is at half the width and .44 of the height, `K = W/350`, and it's 1.45 times as tall as it is wide (the map uses 1.15), less on short phones so the words have room. That is about 350 × 510px on a phone. On its side, use .6 of the width, so the words fit beside it, .44 of the height, .6 as tall, and `K = min(W/350, H/250)`.
- Turn the flat `plate(1)` first, then stretch it, so the galaxy turns within its own plane. The stars ride on the arms but are always drawn round, with a radius of `13K`.
- It turns clockwise, so the arms trail behind.

### Timeline (12.4 s, then it holds)
1. **0 to 1.2 s.** The galaxy fades in over .8 s. The arms are as they've always been. Every star is out: a `#140907` disc with a 2px edge in `#7d2412`. The embers sit where the map has them.
2. **1.2 to 5.8 s.** The stars catch fire in the order of `save.lit`. Star `n` (0 to 10) lights at `1.2 + .5n - .012n²`, so they come a little faster each time. The last waits .8 s and lights at 5.8 s.
3. **6.2 to 8.6 s.** The embers let go and become dust.
4. **8 to 10.8 s.** The arms light from the middle outward, and the galaxy begins to turn. It goes from still to .06 radians a second by 10 s and doesn't stop.
5. **11 s.** The words fade in over .6 s. The button follows at 11.8 s.

With no lost runs there are no embers, so steps 4 and 5 come 1.2 s sooner. A tap after the first .6 s jumps to the end, and the button ignores touches for .5 s after that. Mark the finale as seen when it ends or is skipped, not when it starts. A save that already has all twelve gets it on the next visit to the galaxy. If the game opens on it, the dark galaxy waits with "The galaxy is waiting. Tap to light it.", because sound needs a touch first.

### Star flare
A `#ffffff` disc at 1.6 times the star's size for .09 s, then the layered star at full size. Behind it, a flat torn crown (`torn`) in the star's own `AGE` color shrinks from 2.4 times the star's size to nothing in .7 s. The last star's crown starts at 5 times and takes 1.4 s. No ring and no glow.

### Embers
- Each lets go at `6.2 + .6 × hash` and travels for 1.8 s, easing in and out. It follows its own arm inward (`a = arm × π + .6t + .5`, `d = 158 - 19.5t`), with `t` growing by .9 to 2.5 and stopping at 7. The heart's embers circle once into the middle.
- They stay `#e47d51` and shrink from 1.5 to .8. No trails: up to 144 dots moving together already draw the spiral.

### Lit dust
- The same grains in the same places, so the arms light up and don't change shape. Within 50 of the middle they're `#fff0cc`, from 50 to 110 `#ffcc86`, and beyond that `#cfe4ff`. Shift each grain's distance by up to 25 at random, so the colors mix as grain and not as a gradient. Alpha goes from `.16 + .6r` to `.35 + .6r`.
- A share of the grains stays `#e47d51`: `.16 × min(1, lost/40)`, where `lost` is every run lost. Each player's arms keep the color of their own losses.
- The light spreads as a circle growing from 0 to 200, its edge wavering by 6. Lit dust is drawn inside it and old dust outside.

### Words
"Every star is alight" in the stencil at 36px, 22px from the left, straight on the sky. Under it in `#cdb097`: "You lost 41 runs on the way. They're in the arms now." With none lost: "Not one went dark." Then a line in cream: "Now each star can be lit again, with something new to face." The button is a full-width band, 64px tall, `#fff0d8` with `#140907` letters: "Second light". It fades to the map in .6 s.

### The map afterward
- The arms stay lit, at .85 of the finale's alpha so the twelve stars still come first. The arms don't turn here. An earlier version turned the dust while the stars stayed put, so the stars slid off their own arms.
- The old embers are gone, because they're in the arms. Runs lost on a second light leave new ones, so count those separately.
- **Lit twice:** a broken ring in the star's own `AGE` color, radius 13.6 and 2.4 wide, in two arcs of 140° with the gaps at upper right and lower left. The dark disc behind the star grows from 13 to 16.5, and embers start at 17. The star stays 22px and the mark is about 31px across. It can't be taken for an unlit star, which is hollow, or for the chosen one, whose ring is cream, wider and has one gap.
- **First or second light:** two bands side by side, "As before" and "Second light", 30px tall (44px to the finger), 16px, 3px apart, 22px from the left. They start 10px below the words, in the room the comet left when everything opened, so the map doesn't shrink. On its side, they're the last line of the words. The chosen band takes `--star` and `--on`, the other is `#20120e`. Don't write "First light" here, because that's a star's name.
- The big star answers too. "As before" shows it burning, with "Play again". A second light not yet won shows the eclipse, with "Ignite". The description keeps the star's own twist and adds the new one: "The wind never rests. This time flares never stop coming as well." The run doesn't repeat it, so the map is where it has to be clear. "Second light" is chosen when the finale ends, and the choice stays as you move between stars.
- The line under "Last Light" counts again: "3 of 12 lit twice".

### Reduced motion
Show the final picture at once, lit and still, with the words and the button. The chord still plays. The map changes without a fade.

### Leave out
A white flash over the screen, camera moves, shooting stars, lines joining the stars, a glow at the middle, a count of runs ticking up, confetti of any kind, and a second button.

### Sound (intent only; Jorge judges)
- **The stars** climb in the music box's voice: A3, B3, D4, E4, F♯4, A4, B4, D5, E5, F♯5, A5, then the last on D6 after its breath. All of them ring on.
- **The embers** are almost silence: the notes fade over one low D, with a faint dry rustle, like sand.
- **The arms** are a D major chord (D2, A2, D3, F♯3, A3, D4) that swells over 1.5 s. It's the supernova's key without its blow: no boom and no noise. It holds until the button is pressed, then melts into the music box over 3 s. The music box must not start before that.
