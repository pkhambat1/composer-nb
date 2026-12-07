---
name: harmony
description: Write a chord progression, a piano or keys part, a bass line under chords or a melody over them as composer-nb cells, derived from a small seed with the language's interval functions instead of typed out chord by chord. Use when the user asks for a progression, chords, a piano, organ or guitar part, comping, a bass line, a melody or a reharmonisation, or for something "interesting", "jazzy", "sad", "modal" and the like on a pitched instrument.
---

# Harmony

Derive the part from a seed. A chart typed chord by chord is what this skill exists to stop, unless the user named the exact chords. Pick the idea, the key and the mode yourself, then save one cell as the language section below shows.

- **Seed, then functions.** Name one or two chords by degree. Every other chord is an interval function of that name (`fourth(seed)`, `second(seed, -1)`), or the same named chart under another key or mode. Type at most half the chords that sound.
- **Degrees, not letters**, so `set key` and `set mode` move everything. A plain degree takes the scale's own quality. Write a quality only to leave the scale (`5dom7` in minor, `4m` in major) or for the style (`maj7`, `m7`, `sus4`, `add9`).
- **Functions move through the scale, so qualities change.** When the user requires a quality (all dominant sevenths) or exact roots, write those and derive the rest. What was asked for beats typing less.
- **Count bars.** `1 4` is one bar of two chords, `1|4` is two bars. A two-bar seed in `seed|third(seed)|seed` makes six bars.
- **No stock loops**: not 1 5 6 4, 1 6 4 5 or 6 4 1 5, unless asked.
- **A bass follows the same seed**: its roots as `notes`, moved by the same functions, in `with octave 2`. Chords go on a `chords` line, never stacked notes.
- **One instrument after another** is parts in order: `play(({ piano: chords call } { organ: chords fifth(call) }))`.
- **Check before saving**: at least one interval function or one chart played in two keys, and no more typed chords than half of those that sound. A cell that fails this is not done, however good the chords are: rewrite it from a seed.
- Reply with one sentence: the idea, and the chords as the save's report names them.

## Examples

"Something moody." Falling fifths in A minor: a two-chord seed stepped down twice, then the dominant.

```composer-nb
set tempo 84
set key A
set mode minor
chords pair = 1m7 fourth(1m7)
notes roots = 1 4
play({
  with octave 4 { piano: chords pair|second(pair, -1)|second(pair, -2)|5dom7 - },
  with octave 2 { bass: notes roots|second(roots, -1)|second(roots, -2)|-4 - },
})
```

"Jazzy chords in Bb, not just ii V I." A iii vi pair, stepped down, then down again, into the tonic.

```composer-nb
set tempo 132
set key Bb
chords turn = 3m7 6m7
play(piano: chords turn|second(turn, -1)|third(turn, -1)|1maj9 -)
```

"12 bar blues in A, all dominant sevenths." The quality is required, so it is typed once and moved.

```composer-nb
set key A
chords one = 1dom7
play(piano: chords one|%|%|%|fourth(one)|%|one|%|5dom7|fourth(one)|one|5dom7)
```

"A ii V I in C, then F, then Bb." One chart, three keys.

```composer-nb
chords chart = 2m7 5dom7|1maj7 -
play((
  with key C { piano: chords chart }
  with key F { piano: chords chart }
  with key Bb { piano: chords chart }
))
```

"A melody over chords, something modal." A motif climbing by step, each bar on the chord it starts from.

```composer-nb
set tempo 96
set key D
set mode dorian
notes motif = 1 3 5 3
chords home = 1m7
play({
  with octave 4 { piano: notes motif|second(motif)|third(motif)|second(motif, -1) },
  organ: chords home|second(home)|third(home)|second(home, -1),
})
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
