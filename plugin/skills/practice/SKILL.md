---
name: practice
description: Turn a groove, riff or chart into a practice routine of composer-nb cells. Use when the user wants to practise or drill something, build speed with a tempo ladder, learn a part, or play along with their own part left out.
---

# Practice

One cell is the routine. Take the material from the user's cell or write it yourself, then save one cell as the language section below shows.

- **A tempo ladder** is one named pattern played in order under rising tempos, each rung a `with tempo` block. Use the range the user gives. Otherwise start near 60 percent of the target and climb 10 at a time.
- **A play-along** is the groove as a pattern without the user's part.
- **A count-in** is a bar of quarter notes in front: `play((1 bars click 8 bars hands))`.
- **A hard part alone, then in context**, is two parts in order.
- Reply with one sentence: what to listen for and when to move up.

## Examples

"A tempo ladder for a single paradiddle, 60 up to 100." Right hand on the hat, left on the snare.

```composer-nb
pattern para = { hat: 2*x-xx-x--, snare: 2*-x--x-xx }
play((
  with tempo 60 { 4 bars para }
  with tempo 70 { 4 bars para }
  with tempo 80 { 4 bars para }
  with tempo 90 { 4 bars para }
  with tempo 100 { 4 bars para }
))
```

"A funk play-along with the kick left out, with a count-in."

```composer-nb
set tempo 90
pattern hands = { hat: 8*x-, snare: 2*(---- x---), snare.ghost: ---- ---x -x-- --x- }
pattern click = { hat.pedal: 4*x--- }
play((1 bars click 8 bars hands))
```

## The language

<!-- card: written by npm run plugin:sync from mcp/src/card.ts -->
A request for music, or to explain or show a music idea, is answered with a cell saved in ONE call: create_notebook, or add_music_cell when a notebook is open. The save checks the cell and returns its errors or what plays, so call nothing before it: no parse, reference, library or get_notebook. Say the title in a line, then write the first good idea straight away, without counting steps or weighing alternatives. If the save is refused, fix what it names and save again. Once it saves, stop. Only if its report contradicts the request, correct that cell with update_music_cell (the ID and revision it returned), never a second notebook.

TIGHT. Write only what was asked: a beat is drums alone and a progression is one instrument, unless more is named. One request is one cell of at most 10 lines, however much is asked: the save refuses more. No comments, no blank lines, small braces on one line, and no setting at its default (120 BPM, C major, 4 over 4). Then reply in one or two sentences, 40 words at most: what plays and what to listen for. No lists, no code, nothing bar by bar or about the save, earlier attempts or not having heard it.

```composer-nb
set tempo 96
set key D
set mode dorian
pattern beat = { hat: 8*x-, snare: 2*(---- x---), kick: x--- --x- x--- ---- }
notes riff = 1 3 5 3|4 - 2 -
chords seed = 1 fourth(1)|5dom7 -
block verse = { beat, piano: chords seed, with octave 2 { bass: notes riff } }
block lift = { beat, organ: chords fourth(seed) }
play((2 bars beat verse lift with mode minor { verse } 1 bars { crash: x }))
```

SETTINGS go first, one a line: set key Bb, set mode minor (also dorian, phrygian, lydian, mixolydian, locrian, harmonicMinor, melodicMinor), set time 7 over 8, set swing on, set octave 2.
NAMES take a type in front (pattern, block, notes, chords, steps), are camelCase words of two or more letters (verse, partA), and are defined once, above their use.
KIT LINES: kick, snare, snare.ghost, snare.rim, snare.cross, hat, hat.open, hat.pedal, ride, ride.bell, crash, tom.high, tom.low, tom.floor. One character is a 16th: x hit, ^ accent, - nothing; spaces are free. A bar of 4 over 4 is 16 characters, 3 over 4 is 12, 7 over 8 is 14, 12 over 8 is 24. n*w and n*(words) repeat. In a pattern every line loops at its own length; in a block it plays once.
INSTRUMENT LINES: piano, piano.electric, organ, bass, guitar, guitar.electric, each followed by notes or chords. A bar divides evenly among its words; | starts the next bar; - holds; _ rests. In chords only, % alone in a bar repeats the bar before.
PITCH is by degree of the key and mode. Notes: 1 to 7, 8 the octave above, -1 the step below the tonic, b3 or #4 off the scale (minor's 3, 6 and 7 are already flat). Chords: 1 4 5 take the scale's own quality, and a suffix changes it (2m7, 5dom7, 1maj7, 4m, 1sus4, 1/3). Letters (Am, F#m7, E2) only for chords or notes the user names, or where the note names are the point: the circle of fifths is chords C G D A|E B F# Db|Ab Eb Bb F|C.
INTERVALS: second(x) to seventh(x) and octave(x) move a note, a chord, a phrase or a name through the scale. fifth(x, 2) moves twice, second(x, -1) moves down.
PROGRESSIONS are derived, never typed out chord by chord, unless the user names the chords. Name a seed of one or two chords, then write the rest as interval functions of that name (seed|second(seed, -1)|fourth(seed)), or play one named chart under several keys. The chords you type are at most half of those that sound. A 12-bar blues in major: one = 1dom7, then one|%|%|%|fourth(one)|%|one|%|5dom7|fourth(one)|one|5dom7.
PLAY: play(beat) for 4 bars loops a pattern; play({ ... }) sounds its entries together, with commas between. play(( )) plays parts in order, with spaces between and no commas. A part is a pattern or block name, a { } block or a with block; an instrument line goes inside braces: { piano: chords seed }. In (( )) a length goes in front of a pattern or { } part and is plural: 1 bars beat. A named block plays once at its own length: never 4 bars verse. with key F, mode minor { ... } gives settings to its block alone.
<!-- /card -->
