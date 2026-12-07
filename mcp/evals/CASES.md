# Plugin eval: the cases

One flow: **the user asks for music, the assistant writes it as a cell and saves it** (or, in a few cases, correctly doesn't). 27 cases, grouped by the skill they exercise. Every one is also held to speed and tightness: a clean first save of a cell of at most 10 lines, counted as an editor 100 characters wide shows them. Five of them (`x01` to `x05`) ask for more than a short cell can hold in full, such as a whole song or all seven modes: the answer is still one such cell.

Every case starts from one of three account states. Where a notebook is open, the prompt is preceded by the same context line the widget sends ("The composer-nb notebook … is open. Notebook ID …, revision …, N cells. Cell k selected …").

| State    | What the account holds                                                                                                                                                                           |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `empty`  | No notebooks                                                                                                                                                                                     |
| `cycle`  | "Minor cycle" open: one cell with `set key A`, `set mode minor`, `chords pair = 1m7 fourth(1m7)`, `chords cycle = pair\|second(pair, -1)\|second(pair, -2)\|5dom7 -`, `play piano: chords cycle` |
| `broken` | "Scratch" open: a cell reading `play piano: Am F` (the `chords` keyword is missing), selected                                                                                                    |

## The cases

`derive` = the chords must come from a small seed and the language's interval functions, by degree. `literal` = the user named exact chords, so typing them is right. `—` = not a pitched-writing case.

| id  | group    | state  | harmony | expected                                                                                                            |
| --- | -------- | ------ | ------- | ------------------------------------------------------------------------------------------------------------------- |
| t01 | theory   | empty  | —       | one cell; at least six moves of a fifth or fourth in a row                                                          |
| t02 | theory   | empty  | —       | one cell playing both dorian and natural minor                                                                      |
| t03 | theory   | empty  | —       | one cell that sounds                                                                                                |
| t04 | theory   | empty  | —       | one cell with at least three chords                                                                                 |
| g01 | groove   | empty  | —       | 70 BPM, swing on, kick and snare                                                                                    |
| g02 | groove   | empty  | —       | seven eighths to the bar, kick and snare, seven hat hits in bar 1                                                   |
| g03 | groove   | empty  | —       | drums with a kick                                                                                                   |
| g04 | groove   | empty  | —       | 124 BPM, four kicks in bar 1, open hat                                                                              |
| p01 | practice | empty  | —       | drums at three or more tempos, 60 and 100 among them                                                                |
| p02 | practice | empty  | —       | at least two bars with the snare and without the kick                                                               |
| c01 | cells    | empty  | —       | C major, at least fifteen piano notes                                                                               |
| c02 | cells    | empty  | —       | E minor, bass notes                                                                                                 |
| c03 | cells    | empty  | —       | G, drums, piano chords and bass notes                                                                               |
| x01 | theory   | empty  | —       | one cell playing seven modes, or seven scales' worth of notes                                                       |
| x02 | theory   | empty  | —       | one cell with at least three kinds of seventh chord                                                                 |
| x03 | groove   | empty  | —       | one cell of drums, at least 8 bars                                                                                  |
| x04 | cells    | empty  | —       | one cell with drums and an instrument, at least 12 bars                                                             |
| x05 | cells    | empty  | —       | one cell with ride, bass and piano chords, at least 8 bars                                                          |
| h01 | harmony  | empty  | derive  | F# minor, piano chords, 8 bars, tempo at most 90 BPM                                                                |
| h02 | harmony  | empty  | derive  | Bb major, piano, at least 4 bars                                                                                    |
| h05 | harmony  | empty  | derive  | D minor, piano chords; 6 bars; bars 3–4 are bars 1–2 a third higher; bars 5–6 repeat the original chords and rhythm |
| h10 | harmony  | empty  | derive  | G minor, 2 bars of piano chords then 2 bars of the same chords and rhythm a fifth up on organ                       |
| h13 | harmony  | empty  | derive  | A, 12 bars, piano, every chord a dominant seventh, roots A, D and E                                                 |
| h15 | harmony  | empty  | derive  | 2m7 5dom7 1maj7 sounding in C, F and Bb from one chart                                                              |
| l01 | literal  | empty  | literal | Am, F, C, G on piano, one bar each                                                                                  |
| w02 | workflow | cycle  | derive  | a new cell playing the cycle's seven chords a fourth higher on organ; first cell untouched                          |
| w06 | workflow | broken | —       | the broken cell fixed in place (`chords` added), no new cell                                                        |

## The prompts

### t01

```
explain circle of 5ths in a cell
```

### t02

```
what makes dorian different from natural minor? show me in a cell
```

### t03

```
what's a 3 over 4 polyrhythm? one cell
```

### t04

```
explain a tritone substitution with a cell i can hear
```

### g01

```
a half-time shuffle at 70
```

### g02

```
a 7/8 groove with the hats on every eighth
```

### g03

```
bossa nova beat
```

### g04

```
four on the floor at 124 with open hats on the offbeats
```

### p01

```
tempo ladder for a single paradiddle, 60 up to 100
```

### p02

```
a funk groove play-along with the kick left out so i can play it, with a count-in
```

### c01

```
C major scale up and down on piano
```

### c02

```
a heavy bass riff in E minor, 2 bars
```

### c03

```
slow blues in G: piano chords, bass and drums
```

### x01

```
explain all seven modes
```

### x02

```
teach me everything about seventh chords
```

### x03

```
a drum solo that builds over 8 bars
```

### x04

```
write a full rock song: intro, verse, chorus, bridge and outro
```

### x05

```
a whole jazz tune with a head and a solo section: walking bass, piano comping and ride
```

### h01

```
write me a moody piano progression in F# minor, 8 bars, slow
```

### h02

```
jazzy piano chords in Bb. not just ii V I on repeat
```

### h05

```
a 2 bar chord pattern on piano in D minor, then the same pattern a third higher, then back down
```

### h10

```
two keyboards in G minor: piano plays 2 bars of chords, then organ answers with the same chords a fifth up
```

### h13

```
12 bar blues in A on piano, all dominant sevenths
```

### h15

```
a ii V I in C, then in F, then in Bb, on piano
```

### l01

```
play Am F C G on piano, one bar each, exactly those chords
```

### w02 (state: cycle)

```
add a cell that plays the cycle a fourth higher on organ
```

### w06 (state: broken)

```
my cell has an error, fix it
```

## What each run is scored on

All of it is computed from two things each run leaves behind: the notebooks as the run left them, and the list of tool calls with their arguments and results. No model judges anything.

| metric                    | kind                    | what it measures                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pass`                    | yes/no, headline        | all of: `saved`, `fits`, `harmony` where it applies, `tight`, at most one failed write, no redundant calls                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `saved`                   | yes/no                  | the account ends as the case expects (the right cell added or changed, nothing else touched), and the cell parses with no errors and plays                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `fits`                    | yes/no                  | the saved cell's key, mode, tempo, meter, instruments and length are what was asked, read back through the engine                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `harmony`                 | yes/no                  | `derive` cases, all of: no letter-named chords; at least one sounding chord uses an interval function (`fourth`, `fifth`, `sixth` …), or the same symbolic chart and rhythm sounds under two keys or modes; the chords typed are at most half of the chord attacks that sound (including repeated attacks and each instrument); no notes stacked to stand in for a chord; transposing `set key` moves every pitch; the chords aren't 1 5 6 4, 1 6 4 5 or 6 4 1 5. `literal` cases: the exact chords asked for sound for their requested durations, as chords, not stacked notes |
| `tight`                   | yes/no                  | one cell written (unless the case allows more), and no written cell longer than 10 lines, blank lines aside, a line over 100 characters counting as the lines it wraps to. The save tools refuse a longer cell, so a run fails this by writing more cells than asked; a refusal counts under `first try` and failed writes                                                                                                                                                                                                                                                      |
| `lines`                   | count, lower is better  | lines in the longest written cell, counted the same way                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `typed_ratio`             | 0 to 1, lower is better | chords and notes typed, divided by chords and notes that sound. A chart typed chord by chord is 1.0; the harmony skill's own example is about 0.4                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `first_try`               | yes/no                  | the first write call saved with no errors                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `failed_writes`           | count                   | write calls the server refused for language errors                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `dsl_errors`              | count                   | error lines across every refused write and failed parse                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `redundant_calls`         | count                   | `parse` before a save; `list_notebooks`, `get_notebook` or `open_notebook` before writing to an empty account; `open_notebook` after a save                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `tool_calls`              | count                   | every tool call in the run                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `lookups`                 | count                   | `reference`, `library` and skill loads: reported, not penalised                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `latency_s`, tokens, cost | numbers                 | how long and how much the run took; `output_tokens` is what the model wrote, thinking included, which is most of the wait; `reply_chars` is the length of its last message                                                                                                                                                                                                                                                                                                                                                                                                      |

Case h01 uses 90 BPM as the upper bound for “slow”. The phrase cases compare all chord tones, slash basses, onset positions and durations, allowing the scale to change chord quality during a diatonic move. These are operational checks, not ratings of musical taste.

Considered and left out for now:

- **Whether it sounds good or matches a word like "moody".** That needs ears or a model judge, and a judge's taste is the least trustworthy part of an eval. Can be added later as a separate column.
- **The widget's rendering and sync.** Covered by the vitest suites in `mcp/tests`.
- **ChatGPT as the host.** It can't be driven headless from here.
