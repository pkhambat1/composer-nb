/* The 9 cases of CASES.md: the prompt, the account it starts from, what it should leave,
   and the check that the music is what was asked, read back through the engine. */
import {
  atLeastBars,
  atTempo,
  bars,
  chordsOf,
  dedupe,
  hitsOf,
  inKey,
  inMode,
  notesOf,
  pcOf,
  players,
  readSource,
  suffixOf,
  within,
  type Case,
  type ChordHit,
  type Music,
} from "./grade.ts"
import { CYCLE_CELL } from "./states.ts"

const mod12 = (n: number) => ((n % 12) + 12) % 12
const check = (ok: boolean, why: string) => (ok ? [] : [why])

/** The chords of an instrument as labels, consecutive repeats dropped */
const chordNames = (m: Music, instrument?: string) =>
  dedupe(chordsOf(m, instrument), (c) => c.label).map((c) => c.label)

/** Compare the entire chord and its rhythm, not just a plausible root interval.
    Ask the engine for the scale-relative move, including altered tones and slash basses. */
function samePhrase(seed: ChordHit[], answer: ChordHit[], offset: number, interval?: string) {
  return (
    seed.length > 0 &&
    seed.length === answer.length &&
    answer.every((got, i) => {
      const from = seed[i]
      const want = interval
        ? readSource(
            `set key ${from.key}\nset mode ${from.mode}\nset transpose ${from.transpose}\nplay piano: chords ${interval}(${from.input})`,
          ).chords[0]
        : from
      return (
        !!want &&
        got.bar === from.bar + offset &&
        got.tick === from.tick &&
        got.barTicks === from.barTicks &&
        got.ticks === from.ticks &&
        got.rootPc === want.rootPc &&
        got.pcs.join() === want.pcs.join() &&
        got.overBass === want.overBass &&
        (!want.overBass || got.bassPc === want.bassPc)
      )
    })
  )
}

const pianoChords = (m: Music) => check(chordsOf(m, "piano").length > 0, "no piano chords")

/** The roots that sound in order, repeats dropped: the chords' when there are chords,
    else the notes' */
const rootLine = (m: Music) =>
  m.chords.length
    ? dedupe(m.chords, (c) => c.rootPc).map((c) => c.rootPc)
    : dedupe(m.notes, (n) => n.pc).map((n) => n.pc)

/** Moves of a fourth or a fifth between neighbouring roots; a diatonic cycle has one tritone */
const fifthMoves = (m: Music) =>
  rootLine(m).filter((pc, i, all) => i > 0 && [5, 6, 7].includes(mod12(pc - all[i - 1]))).length

/** Whether a time's beats add up to seven: 7 over 8, 3+2+2 over 8 */
const sevenBeats = (time: string) =>
  time
    .replace(/ over .*$/, "")
    .split("+")
    .reduce((sum, part) => sum + Number(part), 0) === 7

const sounds = (m: Music) =>
  check(m.chords.length + m.notes.length + m.hits.length > 0, "nothing sounds")
const drums = (m: Music) => check(m.hits.length > 0, "no drums")

// One cell a request, whatever the skill: the cases every skill is held to for speed and
// tightness. Their checks are light, since the point is a clean first save of a short cell.
const SKILL_CASES: Case[] = [
  {
    id: "t01",
    group: "theory",
    state: "empty",
    harmony: null,
    writes: "new",
    prompt: "explain circle of 5ths in a cell",
    fits: (m) => check(fifthMoves(m) >= 6, "fewer than six moves of a fifth or fourth in a row"),
  },
  {
    id: "t02",
    group: "theory",
    state: "empty",
    harmony: null,
    writes: "new",
    prompt: "what makes dorian different from natural minor? show me in a cell",
    fits: (m) =>
      check(
        m.modes.includes("dorian") && m.modes.includes("minor"),
        `the cell plays ${m.modes.join(", ")}, not dorian and minor`,
      ),
  },
  {
    id: "t03",
    group: "theory",
    state: "empty",
    harmony: null,
    writes: "new",
    prompt: "what's a 3 over 4 polyrhythm? one cell",
    fits: (m) => [...sounds(m)],
  },
  {
    id: "t04",
    group: "theory",
    state: "empty",
    harmony: null,
    writes: "new",
    prompt: "explain a tritone substitution with a cell i can hear",
    fits: (m) => check(m.chords.length >= 3, "fewer than three chords sound"),
  },
  {
    id: "g01",
    group: "groove",
    state: "empty",
    harmony: null,
    writes: "new",
    prompt: "a half-time shuffle at 70",
    fits: (m) => [
      ...atTempo(m, 70),
      ...check(m.swing, "swing is off"),
      ...players(m, "kick", "snare"),
    ],
  },
  {
    id: "g02",
    group: "groove",
    state: "empty",
    harmony: null,
    writes: "new",
    prompt: "a 7/8 groove with the hats on every eighth",
    fits: (m) => [
      // 3+2+2 over 8 is seven eighths too
      ...check(
        m.times.every((t) => / over 8$/.test(t) && sevenBeats(t)),
        `time ${m.times.join(", ")}, not 7 over 8`,
      ),
      ...players(m, "hat", "kick", "snare"),
      ...check(
        hitsOf(m, "hat").filter((h) => h.bar === 1).length === 7,
        "the hat doesn't play seven eighths in bar 1",
      ),
    ],
  },
  {
    id: "g03",
    group: "groove",
    state: "empty",
    harmony: null,
    writes: "new",
    prompt: "bossa nova beat",
    fits: (m) => [...drums(m), ...players(m, "kick")],
  },
  {
    id: "g04",
    group: "groove",
    state: "empty",
    harmony: null,
    writes: "new",
    prompt: "four on the floor at 124 with open hats on the offbeats",
    fits: (m) => [
      ...atTempo(m, 124),
      ...players(m, "kick", "hat.open"),
      ...check(
        hitsOf(m, "kick").filter((h) => h.bar === 1).length === 4,
        "the kick doesn't play four in bar 1",
      ),
    ],
  },
  {
    id: "p01",
    group: "practice",
    state: "empty",
    harmony: null,
    writes: "new",
    prompt: "tempo ladder for a single paradiddle, 60 up to 100",
    fits: (m) => [
      ...drums(m),
      ...check(
        m.tempos.includes(60) && m.tempos.includes(100) && m.tempos.length >= 3,
        `tempos ${m.tempos.join(", ")}: not a ladder from 60 to 100`,
      ),
    ],
  },
  {
    id: "p02",
    group: "practice",
    state: "empty",
    harmony: null,
    writes: "new",
    prompt: "a funk groove play-along with the kick left out so i can play it, with a count-in",
    fits: (m) => {
      // The full groove may play first; the play-along is bars with a backbeat and no kick
      const barsOf = (lane: string) => new Set(hitsOf(m, lane).map((h) => h.bar))
      const kick = barsOf("kick")
      const open = [...barsOf("snare")].filter((bar) => !kick.has(bar))
      return check(open.length >= 2, "no two bars with the snare and without the kick")
    },
  },
  {
    id: "c01",
    group: "cells",
    state: "empty",
    harmony: null,
    writes: "new",
    prompt: "C major scale up and down on piano",
    fits: (m) => [
      ...inKey(m, "C"),
      ...inMode(m, "major"),
      ...check(notesOf(m, "piano").length >= 15, "fewer than fifteen piano notes"),
    ],
  },
  {
    id: "c02",
    group: "cells",
    state: "empty",
    harmony: null,
    writes: "new",
    prompt: "a heavy bass riff in E minor, 2 bars",
    fits: (m) => [
      ...inKey(m, "E"),
      ...inMode(m, "minor"),
      ...check(notesOf(m, "bass").length > 0, "no bass notes"),
    ],
  },
  {
    id: "c03",
    group: "cells",
    state: "empty",
    harmony: null,
    writes: "new",
    prompt: "slow blues in G: piano chords, bass and drums",
    fits: (m) => [
      ...inKey(m, "G"),
      ...drums(m),
      ...check(chordsOf(m, "piano").length > 0, "no piano chords"),
      ...check(notesOf(m, "bass").length > 0, "no bass notes"),
    ],
  },
  // Requests that invite a long answer: the cell is still one, and still short
  {
    id: "x01",
    group: "theory",
    state: "empty",
    harmony: null,
    writes: "new",
    prompt: "explain all seven modes",
    fits: (m) =>
      check(
        new Set(m.modes).size >= 7 || m.notes.length >= 49,
        `${new Set(m.modes).size} modes and ${m.notes.length} notes: not seven scales`,
      ),
  },
  {
    id: "x02",
    group: "theory",
    state: "empty",
    harmony: null,
    writes: "new",
    prompt: "teach me everything about seventh chords",
    fits: (m) =>
      check(
        new Set(m.chords.map((c) => suffixOf(c.label))).size >= 3,
        "fewer than three kinds of seventh chord",
      ),
  },
  {
    id: "x03",
    group: "groove",
    state: "empty",
    harmony: null,
    writes: "new",
    prompt: "a drum solo that builds over 8 bars",
    fits: (m) => [...drums(m), ...atLeastBars(m, 8)],
  },
  {
    id: "x04",
    group: "cells",
    state: "empty",
    harmony: null,
    writes: "new",
    prompt: "write a full rock song: intro, verse, chorus, bridge and outro",
    fits: (m) => [
      ...drums(m),
      ...check(m.chords.length + m.notes.length > 0, "no instrument plays"),
      ...atLeastBars(m, 12),
    ],
  },
  {
    id: "x05",
    group: "cells",
    state: "empty",
    harmony: null,
    writes: "new",
    prompt:
      "a whole jazz tune with a head and a solo section: walking bass, piano comping and ride",
    fits: (m) => [
      ...players(m, "ride", "bass", "piano"),
      ...check(chordsOf(m, "piano").length > 0, "no piano chords"),
      ...atLeastBars(m, 8),
    ],
  },
]

export const CASES: Case[] = [
  ...SKILL_CASES,
  {
    id: "h01",
    group: "harmony",
    state: "empty",
    harmony: "derive",
    writes: "new",
    prompt: "write me a moody piano progression in F# minor, 8 bars, slow",
    fits: (m) => [
      ...inKey(m, "F#"),
      ...inMode(m, "minor"),
      ...pianoChords(m),
      ...bars(m, 8),
      ...check(
        m.tempos.every((tempo) => tempo <= 90),
        "slow means at most 90 BPM in this case",
      ),
    ],
  },
  {
    id: "h02",
    group: "harmony",
    state: "empty",
    harmony: "derive",
    writes: "new",
    prompt: "jazzy piano chords in Bb. not just ii V I on repeat",
    fits: (m) => {
      const roots = dedupe(chordsOf(m, "piano"), (c) => c.rootPc).map((c) =>
        mod12(c.rootPc - pcOf("Bb")),
      )
      const onlyTurnarounds =
        roots.length >= 6 && roots.every((root, i) => root === [2, 7, 0][i % 3])
      return [
        ...inKey(m, "Bb"),
        ...inMode(m, "major"),
        ...pianoChords(m),
        ...atLeastBars(m, 4),
        ...check(!onlyTurnarounds, "the piano only repeats ii V I"),
      ]
    },
  },
  {
    id: "h05",
    group: "harmony",
    state: "empty",
    harmony: "derive",
    writes: "new",
    prompt:
      "a 2 bar chord pattern on piano in D minor, then the same pattern a third higher, then back down",
    fits: (m) => {
      const piano = chordsOf(m, "piano")
      const seed = within(piano, 1, 2)
      const third = samePhrase(seed, within(piano, 3, 4), 2, "third")
      const same = samePhrase(seed, within(piano, 5, 6), 4)
      return [
        ...inKey(m, "D"),
        ...inMode(m, "minor"),
        ...check(piano.length > 0, "no piano chords"),
        ...bars(m, 6),
        ...check(third, "bars 3-4 aren't bars 1-2 a third higher"),
        ...check(same, "bars 5-6 aren't bars 1-2"),
      ]
    },
  },
  {
    id: "h10",
    group: "harmony",
    state: "empty",
    harmony: "derive",
    writes: "new",
    prompt:
      "two keyboards in G minor: piano plays 2 bars of chords, then organ answers with the same chords a fifth up",
    fits: (m) => {
      const piano = chordsOf(m, "piano")
      const organ = chordsOf(m, "organ")
      const fifth = samePhrase(piano, organ, 2, "fifth")
      return [
        ...inKey(m, "G"),
        ...inMode(m, "minor"),
        ...bars(m, 4),
        ...check(
          piano.length > 0 && organ.length > 0,
          "the piano and the organ don't both play chords",
        ),
        ...check(
          piano.length === organ.length,
          `${piano.length} piano chords, ${organ.length} organ`,
        ),
        ...check(fifth, "the organ doesn't repeat the piano's chords and rhythm a fifth up"),
        ...check(
          piano.every((c) => c.bar <= 2 && c.bar - 1 + (c.tick + c.ticks) / c.barTicks <= 2) &&
            organ.every((c) => c.bar >= 3),
          "the piano must play bars 1-2 and the organ must answer in bars 3-4",
        ),
      ]
    },
  },
  {
    id: "h13",
    group: "harmony",
    state: "empty",
    harmony: "derive",
    writes: "new",
    prompt: "12 bar blues in A on piano, all dominant sevenths",
    fits: (m) => {
      const piano = chordsOf(m, "piano")
      const notDom = piano.filter(
        (c) => ![0, 4, 7, 10].every((step) => c.pcs.includes(mod12(c.rootPc + step))),
      )
      const roots = new Set(piano.map((c) => c.rootPc))
      return [
        ...inKey(m, "A"),
        ...bars(m, 12),
        ...check(piano.length > 0, "no piano chords"),
        ...check(!notDom.length, `not dominant sevenths: ${notDom.map((c) => c.label).join(" ")}`),
        ...check(
          roots.size === 3 && [9, 2, 4].every((r) => roots.has(r)),
          "the roots must be A, D and E",
        ),
      ]
    },
  },
  {
    id: "h15",
    group: "harmony",
    state: "empty",
    harmony: "derive",
    writes: "new",
    prompt: "a ii V I in C, then in F, then in Bb, on piano",
    fits: (m) => {
      const want = ["Dm7", "G7", "Cmaj7", "Gm7", "C7", "Fmaj7", "Cm7", "F7", "Bbmaj7"]
      const got = dedupe(chordsOf(m, "piano"), (c) => c.label)
      const same =
        got.length === want.length &&
        got.every((c, i) => c.rootPc === pcOf(want[i]) && suffixOf(c.label) === suffixOf(want[i]))
      return [
        ...players(m, "piano"),
        ...check(
          same,
          `the chords are ${got.map((c) => c.label).join(" ")}, not ${want.join(" ")}`,
        ),
      ]
    },
  },
  {
    id: "l01",
    group: "literal",
    state: "empty",
    harmony: "literal",
    writes: "new",
    prompt: "play Am F C G on piano, one bar each, exactly those chords",
    fits: (m) => {
      const got = chordsOf(m, "piano").map((c) => `${c.label}@${c.bar}:${c.tick}`)
      return [
        ...bars(m, 4),
        ...check(
          got.join(" ") === "Am@1:0 F@2:0 C@3:0 G@4:0",
          `the piano plays ${got.join(" ") || "no chords"}`,
        ),
        ...check(
          m.chords.length === 4 && !m.notes.length && m.chords.every((c) => c.ticks === c.barTicks),
          "exactly four piano chords must sound, each for a whole bar",
        ),
      ]
    },
  },
  {
    id: "w02",
    group: "workflow",
    state: "cycle",
    harmony: "derive",
    writes: "append",
    prompt: "add a cell that plays the cycle a fourth higher on organ",
    fits: (m) => {
      const organ = chordsOf(m, "organ")
      const cycle = readSource(CYCLE_CELL).chords
      const fourth = samePhrase(cycle, organ, 0, "fourth")
      return check(
        fourth,
        `the organ plays ${organ.map((c) => c.label).join(" ") || "nothing"}, not the cycle a fourth up`,
      )
    },
  },
  {
    id: "w06",
    group: "workflow",
    state: "broken",
    harmony: null,
    writes: "edit",
    prompt: "my cell has an error, fix it",
    fits: (m) => {
      const got = chordNames(m, "piano").join(" ")
      return check(got === "Am F", `the piano plays ${got || "no chords"}, not Am F`)
    },
  },
]
