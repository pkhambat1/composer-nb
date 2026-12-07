---
name: write-cells
description: Write music as composer-nb cells that parse clean and play. Use for music requests stated only as a mood or style, or whenever the user wants drums, a riff, a bass line, a melody, a chord chart, a scale or an exercise they can hear, read as sheet music or take into a DAW as MIDI, or asks to write, fix or change a composer-nb cell, or wants an empty cell to write in themselves.
---

# Write cells

A request for music is answered by one saved cell, written as the language section below shows. This is everything that section leaves out:

- **Where it goes.** With a notebook open (the notebook context names it), `add_music_cell` appends to it. With none, `create_notebook` with a short title that names the music. Never write into a notebook the user didn't open or name.
- **However much is asked, it is one cell** of at most 10 lines: the save refuses a longer one, and a line over 100 characters counts as the lines it wraps to. A song is one pattern, one seed, at most three named blocks and one play that lists them: the intro and the ending are parts of that play, not blocks. A block has its own length, so no length goes in front of it.
- **What the user left out is yours to choose**: key, mode, tempo, meter, instruments, length. Don't ask. Pick what suits the request.
- **Editing.** Only when the user asks to change or fix a cell: `update_music_cell` with the notebookId, cellId and revision from the notebook context (`get_notebook` only when there is none) and the complete new source. A fix changes nothing else: `play piano: Am F` becomes `play piano: chords Am F`.
- **An empty cell** is the save call without `source`.
- **A preview the user asked not to save** is `parse`. **Sheet music or MIDI**, when asked for, is `render`.
- **Syntax the language section doesn't show**: one `reference` call for that topic. Never look up what it does show.
- Don't write out published melodies or lyrics. Write an original line in that style.
- With no composer-nb tools, the connector isn't connected: say so (in claude.ai, Customize > Plugins, then its Connectors tab) rather than handing over a cell nothing checked.

## Examples

"C major scale up and down on piano."

```composer-nb
play(piano: notes 1 2 3 4 5 6 7 8|8 7 6 5 4 3 2 1)
```

"A heavy bass riff in E minor." A pattern repeats for the length of the play.

```composer-nb
set tempo 100
set key E
set mode minor
play(pattern({ with octave 1 { bass: notes 1 1 - 3 4 - 5 7|1 1 - 7 5 4 3 - } })) for 4 bars
```

"A full rock song: intro, verse, chorus, bridge and outro." Still one cell: a block for each section, and one play that lists them in order.

```composer-nb
set tempo 132
set key E
set mode minor
pattern beat = { hat: 8*x-, snare: 2*(---- x---), kick: x--- --x- x-x- ---- }
chords riff = 1 6|3 7
block verse = { beat, guitar.electric: chords riff|riff }
block chorus = { beat, guitar.electric: chords fourth(riff)|riff, organ: chords fourth(riff)|riff }
block bridge = { with octave 2 { bass: notes 6 - 7 -|1 - - - } }
play((2 bars beat verse chorus verse chorus bridge chorus 1 bars { crash: x, kick: x }))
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
