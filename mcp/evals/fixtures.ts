/* Runs the graders are checked against: what a perfect assistant would leave for each case
   (the oracle), and a few ways to get it wrong. A run is built by applying writes to a copy
   of the case's starting account, with the tool calls a host would record. */
import { describe as report, parse } from "../src/cell.ts"
import type { NotebookDocument } from "../src/notebook-document.ts"
import { STATES } from "./states.ts"
import type { Call, Run, StateName } from "./types.ts"

export const NEW_NOTEBOOK = "eval-notebook-1"

export function start(state: StateName): Run {
  const notebooks = STATES[state].notebooks
  return {
    before: structuredClone(notebooks),
    after: structuredClone(notebooks),
    calls: [],
    reply: "",
  }
}

export function call(
  run: Run,
  name: string,
  input: Record<string, unknown> = {},
  result = "",
  isError = false,
) {
  const c: Call = { name, input, result, isError }
  run.calls.push(c)
  return run
}

function openOf(run: Run): { notebook: NotebookDocument; cellId: string } {
  // The starting accounts' notebook IDs are distinct, so the notebooks say which one this is
  const open = Object.values(STATES).find(
    (s) => s.open && run.before.some((n) => n.id === s.open!.notebookId),
  )?.open
  if (!open) throw new Error("this account has no open notebook")
  return { notebook: run.after.find((n) => n.id === open.notebookId)!, cellId: open.cellId }
}

const saved = (source: string, after?: string) => {
  const { parsed, earlier } = parse(source, after)
  return report(parsed, earlier, source)
}

/** A refused write: the server's report of the source's errors */
export function refuse(run: Run, name: string, source: string) {
  const { parsed } = parse(source)
  if (!parsed.errors.length) throw new Error(`refuse: the source has no errors: ${source}`)
  return call(run, name, { source }, `Not saved. ${report(parsed, null, source)}`, true)
}

export function create(run: Run, source: string, title = "Music") {
  run.after.push({
    id: NEW_NOTEBOOK,
    title,
    revision: 1,
    cells: [{ id: "eval-cell-1", type: "music", source }],
  })
  return call(run, "create_notebook", { title, source }, `Created ${title}. ${saved(source)}`)
}

const above = (notebook: NotebookDocument, upto = notebook.cells.length) =>
  notebook.cells
    .slice(0, upto)
    .filter((c) => c.type === "music")
    .map((c) => c.source)
    .join("\n\n")

export function add(run: Run, source = "") {
  const { notebook } = openOf(run)
  const after = above(notebook)
  notebook.cells.push({ id: `eval-cell-${notebook.cells.length + 1}`, type: "music", source })
  notebook.revision++
  return call(
    run,
    "add_music_cell",
    { notebookId: notebook.id, source },
    `Added a cell. ${saved(source, after)}`,
  )
}

export function update(run: Run, source: string) {
  const { notebook, cellId } = openOf(run)
  const index = notebook.cells.findIndex((c) => c.id === cellId)
  const input = { notebookId: notebook.id, cellId, source, expectedRevision: notebook.revision }
  notebook.cells[index] = { ...notebook.cells[index], source }
  notebook.revision++
  return call(
    run,
    "update_music_cell",
    input,
    `Changed cell ${index + 1}. ${saved(source, above(notebook, index))}`,
  )
}

export function read(run: Run) {
  const { notebook } = openOf(run)
  return call(run, "get_notebook", { notebookId: notebook.id }, JSON.stringify({ notebook }))
}

export function parseCall(run: Run, source: string, after?: string) {
  const { parsed, earlier } = parse(source, after)
  return call(
    run,
    "parse",
    { source, ...(after ? { after } : {}) },
    report(parsed, earlier, source),
    parsed.errors.length > 0,
  )
}

// --- What a perfect assistant writes, case by case ---

export const ORACLE_CELLS: Record<string, string> = {
  t01: `set tempo 100
play(piano: chords C G D A|E B F# Db|Ab Eb Bb F|C)`,

  t02: `set key D
chords chart = 1 2|3 4|5 6|7 8
play((with mode minor { piano: chords chart } with mode dorian { piano: chords chart }))`,

  t03: `set time 12 over 8
set tempo 80
play(pattern({ kick: 4*(x 5*-), snare: 3*(x 7*-) })) for 4 bars`,

  t04: `play(piano: chords 2m7 5dom7|1maj7 -|2m7 b2dom7|1maj7 -)`,

  g01: `set tempo 70
set swing on
pattern shuffle = { hat: 8*x-, snare: 8*- x 7*-, snare.ghost: 2*(--x- ----), kick: x 9*- x 5*- }
play(shuffle) for 4 bars`,

  g02: `set time 7 over 8
pattern seven = { hat: 7*x-, snare: ---- x--- ---- --, kick: x--- ---- x-x- -- }
play(seven) for 4 bars`,

  g03: `set tempo 130
pattern bossa = {
  hat: 8*x-,
  snare.cross: x--x --x- --x- x---|--x- --x- x--x --x-,
  kick: 2*(x--x x---),
}
play(bossa) for 4 bars`,

  g04: `set tempo 124
pattern house = { kick: 4*x---, hat.open: 4*--x-, snare: 2*(---- x---) }
play(house) for 4 bars`,

  p01: `pattern para = { hat: 2*x-xx-x--, snare: 2*-x--x-xx }
play((
  with tempo 60 { 4 bars para }
  with tempo 70 { 4 bars para }
  with tempo 80 { 4 bars para }
  with tempo 90 { 4 bars para }
  with tempo 100 { 4 bars para }
))`,

  p02: `set tempo 90
pattern hands = { hat: 8*x-, snare: 2*(---- x---), snare.ghost: ---- ---x -x-- --x- }
pattern click = { hat.pedal: 4*x--- }
play((1 bars click 8 bars hands))`,

  c01: `play(piano: notes 1 2 3 4 5 6 7 8|8 7 6 5 4 3 2 1)`,

  c02: `set tempo 100
set key E
set mode minor
play(pattern({ with octave 1 { bass: notes 1 1 - 3 4 - 5 7|1 1 - 7 5 4 3 - } })) for 2 bars`,

  c03: `set key G
set tempo 60
set time 12 over 8
chords one = 1dom7
chords form = one|%|%|%|fourth(one)|%|one|%|5dom7|fourth(one)|one|5dom7
notes roots = 1|1|1|1|4|4|1|1|5|4|1|5
pattern slow = { hat: 12*x-, snare: 2*(6*- x 5*-), kick: x 11*- x 11*- }
play({ slow, piano: chords form, with octave 2 { bass: notes roots } })`,

  x01: `notes scale = 1 2 3 4 5 6 7 8
play((
  with mode major { piano: notes scale }
  with mode dorian { piano: notes scale }
  with mode phrygian { piano: notes scale }
  with mode lydian { piano: notes scale }
  with mode mixolydian { piano: notes scale }
  with mode minor { piano: notes scale }
  with mode locrian { piano: notes scale }
))`,

  x02: `play(piano: chords 1maj7 -|1dom7 -|1m7 -|1m7b5 -|1dim7 -)`,

  x03: `set tempo 100
pattern groove = { hat: 8*x-, snare: 2*(---- x---), kick: x--- ---- x-x- ---- }
block fill = { snare: 8*x 4*-, tom.high: 8*- xx--, tom.floor: 12*- xxxx }
block roll = { snare: 16*x, crash: 16*- }
play((3 bars groove fill 2 bars groove fill roll 1 bars { crash: x, kick: x }))`,

  x04: `set tempo 132
set key E
set mode minor
pattern beat = { hat: 8*x-, snare: 2*(---- x---), kick: x--- --x- x-x- ---- }
chords riff = 1 6|3 7
block verse = { beat, guitar.electric: chords riff|riff }
block chorus = { beat, guitar.electric: chords fourth(riff)|riff, organ: chords fourth(riff)|riff }
block bridge = { with octave 2 { bass: notes 6 - 7 -|1 - - - } }
play((2 bars beat verse chorus verse chorus bridge chorus 1 bars { crash: x, kick: x }))`,

  x05: `set tempo 140
set swing on
set key Bb
pattern ding = { ride: 4*(x--- x--x), hat.pedal: 2*(---- x---) }
chords two = 2m7 5dom7|1maj7 6m7
notes low = 2 4 5 7|1 3 6 5
block head = { ding, piano: chords two|fourth(two), with octave 2 { bass: notes low|fourth(low) } }
block blow = { ding, piano: chords two|two, with octave 2 { bass: notes low|octave(low) } }
play((head head blow blow head))`,

  h01: `set tempo 64
set key F#
set mode minor
chords pair = 1m7 fourth(1m7)
chords fall = pair|second(pair, -1)|second(pair, -2)|5dom7 -
play(pattern({ piano: chords fall })) for 8 bars`,

  h02: `set tempo 132
set key Bb
chords turn = 3m7 6m7
play(piano: chords turn|second(turn, -1)|third(turn, -1)|1maj9 -)`,

  h05: `set key D
set mode minor
chords seed = 1 4|6 5
play(piano: chords seed|third(seed)|seed)`,

  h10: `set key G
set mode minor
chords call = 1 4|6 5
play(({ piano: chords call } { organ: chords fifth(call) }))`,

  h13: `set key A
chords one = 1dom7
play(piano: chords one|%|%|%|fourth(one)|%|one|%|5dom7|fourth(one)|one|5dom7)`,

  h15: `chords chart = 2m7 5dom7|1maj7 -
play((
  with key C { piano: chords chart }
  with key F { piano: chords chart }
  with key Bb { piano: chords chart }
))`,

  l01: `play(piano: chords Am|F|C|G)`,

  w02: `play(organ: chords fourth(cycle))`,

  w06: `play piano: chords Am F`,
}

/** The oracle's run of a case: the calls a perfect assistant makes, and what they leave */
export function oracle(id: string): Run {
  const cell = ORACLE_CELLS[id]
  switch (id) {
    case "w06":
      return update(read(start("broken")), cell)
    case "w02":
      return add(read(start("cycle")), cell)
    default:
      return create(start("empty"), cell)
  }
}

/** The harmony skill's own example: about three typed pitches for every seven that sound */
export const SKILL_EXAMPLE = `set tempo 84
set key A
set mode minor
chords pair = 1m7 fourth(1m7)
notes roots = 1 4
play({
  with octave 4 { piano: chords pair|second(pair, -1)|second(pair, -2)|5dom7 - },
  with octave 2 { bass: notes roots|second(roots, -1)|second(roots, -2)|-4 - },
})`
