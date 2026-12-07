---
name: theory
description: Explain a music theory idea with small composer-nb cells the user can hear, one idea per cell. Use when the user asks what a scale, mode, interval, chord, progression, cadence, rhythm or meter is, how it works, why it sounds the way it does, or wants to hear it.
---

# Theory

Answer with ONE cell the user can hear and two sentences: the idea, then what to listen for. Write more cells only when asked for more. Save the cell as the language section below shows.

- **The cell is the explanation.** Show the idea by its rule or by a contrast played back to back, in as few lines as it takes. Three lines is normal.
- **A contrast is two parts in order** in one play, each a `with` block around the same named chart.
- **By degree**, so `set key` moves the idea. Letters only where the note names are the point, as in the circle of fifths.
- **A big topic gets its first cell**, the heart of it, and one line offering the next: not a lecture, and not several cells.
- Name chords as the save's report spells them, not from memory.

## Examples

"What makes dorian different from natural minor?" One chart, each mode's own chords: the 4 turns major.

```composer-nb
set key D
chords chart = 1 2|3 4|5 6|7 8
play((with mode minor { piano: chords chart } with mode dorian { piano: chords chart }))
```

"Explain the circle of fifths." Each chord is a fifth above the last, and twelve moves come home.

```composer-nb
set tempo 100
play(piano: chords C G D A|E B F# Db|Ab Eb Bb F|C)
```

"What's a tritone substitution?" The same ii V I twice, the second time with the V swapped for the dominant a tritone away.

```composer-nb
play(piano: chords 2m7 5dom7|1maj7 -|2m7 b2dom7|1maj7 -)
```

"What's a 3 over 4 polyrhythm?" A 12 over 8 bar is 24 characters: the kick splits it in four, the snare in three.

```composer-nb
set time 12 over 8
set tempo 80
play(pattern({ kick: 4*(x 5*-), snare: 3*(x 7*-) })) for 4 bars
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
