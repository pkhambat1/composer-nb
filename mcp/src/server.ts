/* Music tools and optional owner-scoped notebook tools for MCP clients. UI resources
   reuse the shared notebook editor. The transport is http.ts: hosted by api/mcp.ts, and locally by dev.ts. */
import { createRequire } from "node:module"
import { registerAppTool } from "@modelcontextprotocol/ext-apps/server"
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js"
import type { CallToolResult, ToolAnnotations } from "@modelcontextprotocol/sdk/types.js"
import { z } from "zod"
import { GROOVES, grooveText, plain, searchGrooves, slugOf, type Groove } from "composer-nb/grooves"
import type { Output, Parsed } from "composer-nb/language"
import { SITE } from "composer-nb/links"
import { CELL_UI, registerCellApp } from "./app.ts"
import { describe, parse, playersOf } from "./cell.ts"
import { CARD } from "./card.ts"
import { INSTRUCTIONS, NOTEBOOK_INSTRUCTIONS } from "./instructions.ts"
import { REFERENCE } from "./reference.ts"
import { midiOf, pngOf, sheetOf } from "./render.ts"
import { registerNotebookTools, type NotebookRepository } from "./notebook.ts"
import { localWorkspace, type NotebookWorkspace } from "./notebook-workspace.ts"

// The package's own file, one folder up from both src/ and lib/
const { version: VERSION } = z
  .object({ version: z.string() })
  .parse(createRequire(import.meta.url)("../package.json"))

// What a server is made with: the playground its links open
export type Options = {
  site?: string
  assetOrigin?: string
  notebook?: NotebookRepository
  workspace?: NotebookWorkspace
  /** Replaces the instructions the server sends. The eval passes "" to play a host that
      drops them, where the skills have to be enough on their own. */
  instructions?: string
}

const text = (t: string) => ({ type: "text" as const, text: t })
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`
const fence = (code: string) => "```composer-nb\n" + code + "\n```"

const SOURCE = z.string().describe("The cell: composer-nb source, a line per statement")
// What parse says of an empty cell, which is one for the user to write in.
const EMPTY =
  "An empty cell, for the user to write in. Where the client renders MCP Apps, it is drawn under your reply: the user types the code there and runs it with Run or Shift+Enter, and what they play comes back with their next message. Don't fill it in unless they ask."

const AFTER = z
  .string()
  .optional()
  .describe(
    "The source of the cells this one continues from, for their settings and names (as the cells above it in a notebook)",
  )

// The errors of a cell that can't be rendered, as a tool result.
function failed(parsed: Parsed, earlier: Parsed | null, source: string): CallToolResult {
  return { isError: true, content: [text(describe(parsed, earlier, source))] }
}

// What a play is, in a line: "Play 1 (line 9): play groove · 2 bars · 4.7 s · kick, snare".
function playLine(o: Output, i: number): string {
  const bars = o.blocks.reduce((a, b) => a + b.bars, 0)
  const who = playersOf(o)
  return (
    `Play ${i + 1} (line ${o.line}): ${o.label} · ${plural(bars, "bar")} · ${Math.round(o.durSec * 10) / 10} s` +
    (who.length ? ` · ${who.join(", ")}` : "")
  )
}

/** Claude's directory names a tool by its annotations.title, where other hosts read title:
    every tool registered on the server, by registerTool or registerAppTool, gets both. */
function titleInAnnotations(server: McpServer): void {
  type Config = { title?: string; annotations?: ToolAnnotations }
  const register = server.registerTool.bind(server) as (
    name: string,
    config: Config,
    cb: unknown,
  ) => unknown
  server.registerTool = ((name: string, config: Config, cb: unknown) =>
    register(
      name,
      { ...config, annotations: { ...config.annotations, title: config.title } },
      cb,
    )) as McpServer["registerTool"]
}

export function createServer({
  site = SITE,
  assetOrigin,
  notebook,
  workspace,
  instructions,
}: Options = {}): McpServer {
  const securitySchemes = workspace?.cloud ? [{ type: "oauth2", scopes: [] }] : [{ type: "noauth" }]
  const server = new McpServer(
    { name: "composer-nb", version: VERSION },
    {
      // The card comes first: a host may cut instructions short, and it alone is enough
      // to save a first cell
      instructions:
        instructions ??
        (workspace?.cloud
          ? `${CARD}\n\n${NOTEBOOK_INSTRUCTIONS}\n\n${INSTRUCTIONS}`
          : INSTRUCTIONS),
    },
  )
  titleInAnnotations(server)
  // Where a groove can be read in full: its resource
  const grooveUri = (g: Groove) => `composer-nb://grooves/${slugOf(g.title)}`
  if (workspace) registerNotebookTools(server, workspace)
  else if (notebook) registerNotebookTools(server, localWorkspace(notebook))
  const query = (source: string, after?: string) =>
    `src=${encodeURIComponent(source)}` + (after ? `&after=${encodeURIComponent(after)}` : "")

  // parse names the MCP App (app.js): a host that renders MCP Apps draws the player for the
  // cell under the tool's result; every other host reads the text.
  registerAppTool(
    server,
    "parse",
    {
      title: "Check a cell and see what it plays",
      description: workspace?.cloud
        ? "Checks a cell without saving it and says what it plays: the errors, the settings and a grid of every hit. Saving a cell returns the same report. after is the source of the preceding cells, where they supply settings or definitions."
        : "Checks a composer-nb cell and says what it plays. Returns the errors with their line numbers (a cell with errors plays nothing), the settings and names in effect at the end, and for each play a grid of every hit and note, bar by bar, with the chords it heard. Where the client renders MCP Apps, the cell is drawn too, for the user to change and play: its code, the audio, the grid or the sheet, the chords. What the user plays there comes back with their next message. When the user wants to write a cell themselves, call it with an empty source: they get an empty cell to type in and play. Call it on every cell before showing the cell to anyone; fix the errors and call it again.",
      inputSchema: { source: SOURCE, after: AFTER },
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
      _meta: {
        securitySchemes,
        ui: workspace?.cloud ? { visibility: ["model"] } : { resourceUri: CELL_UI },
      },
    },
    async ({ source, after }) => {
      if (!source.trim())
        return {
          content: [
            text(
              workspace?.cloud
                ? "The empty source is valid. parse does not save. Use create_notebook or add_music_cell without source to give the user an empty saved cell."
                : EMPTY,
            ),
          ],
        }
      const { parsed, earlier } = parse(source, after)
      return {
        isError: parsed.errors.length > 0,
        content: [text(describe(parsed, earlier, source))],
      }
    },
  )

  server.registerTool(
    "render",
    {
      title: "Sheet music, MIDI or ABC for a cell",
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
      _meta: { securitySchemes },
      description:
        "Draws a cell's plays as sheet music (a PNG: the kit on a percussion staff with the hands up and the feet down, each instrument on a staff of its own, a guitar with its tab), or writes them as a MIDI file for a DAW or a notation program, or gives the ABC notation. A cell with errors renders nothing.",
      inputSchema: {
        source: SOURCE,
        after: AFTER,
        format: z
          .enum(["sheet", "midi", "abc"])
          .default("sheet")
          .describe("sheet: a PNG of the score. midi: a .mid file. abc: the score as ABC notation"),
        counts: z
          .boolean()
          .default(false)
          .describe("On the sheet, count the hands' notes under the staff: 1 e & a"),
      },
    },
    async ({ source, after, format, counts }) => {
      const { parsed, earlier } = parse(source, after)
      if (parsed.errors.length) return failed(parsed, earlier, source)
      if (!parsed.outputs.length) {
        return { isError: true, content: [text("Nothing to render: the cell has no play line.")] }
      }
      if (format === "midi") {
        const bytes = midiOf(parsed)
        const url = `${site}/api/midi?${query(source, after)}`
        return {
          content: [
            text(
              `A MIDI file of ${plural(parsed.outputs.length, "play")}, ${bytes.length} bytes: the drums on channel 10 with General MIDI notes, a track per instrument, the tempo and time signature in it. Download it at ${url}`,
            ),
            {
              type: "resource",
              resource: { uri: url, mimeType: "audio/midi", blob: bytes.toString("base64") },
            },
          ],
        }
      }
      const content: CallToolResult["content"] = []
      for (const [i, o] of parsed.outputs.entries()) {
        const sheet = await sheetOf(o, { counts })
        if (!sheet) continue
        if (format === "abc") {
          content.push(text(`${playLine(o, i)}\n\n${sheet.abc}`))
          continue
        }
        const png = await pngOf(sheet.svg, { width: sheet.width })
        const url = `${site}/api/sheet?${query(source, after)}&play=${i + 1}${counts ? "&counts=1" : ""}`
        content.push(text(`${playLine(o, i)}. The sheet as an image: ${url}`))
        content.push({ type: "image", data: png.toString("base64"), mimeType: "image/png" })
      }
      if (!content.length) content.push(text("Nothing to draw: the plays have no hits or notes."))
      return { content }
    },
  )

  server.registerTool(
    "library",
    {
      title: "Grooves to start from",
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
      _meta: { securitySchemes },
      description:
        "Searches the grooves library: transcriptions (Porcupine Tree in 7 and 9, Gavin Harrison's paradiddle challenge, a 3 over 4 over 5 polyrhythm, Polyrhythmics), harmony cells (interval functions and with scopes, a ii–V–I with a walking bass, and the chords of each mode, from lydian to locrian). Each comes as a cell to start from, with its page, where it plays. The query is words (dorian, blues, 7/8, guitar); an empty query returns the whole list.",
      inputSchema: {
        query: z
          .string()
          .optional()
          .describe("Words to look for in the titles, the notes and the code"),
      },
    },
    async ({ query: q }) => {
      const found = searchGrooves(q || "")
      if (!found.length) {
        return {
          content: [
            text(
              `Nothing in the library matches "${q}". The grooves are: ${GROOVES.map((g) => g.title).join(", ")}.`,
            ),
          ],
        }
      }
      const full = q ? found.slice(0, 3) : []
      const rest = q ? found.slice(3) : found
      const out: string[] = []
      for (const g of full) {
        out.push(`## ${g.title}\n${plain(g.byline)}\n\n${plain(g.body)}\n\n${fence(g.source)}`)
      }
      if (rest.length) {
        out.push(
          (q ? "Also: " : "The library:\n") +
            rest
              .map(
                (g) =>
                  `- ${g.title} (${g.section.toLowerCase()}): ${plain(g.byline)}. ${plain(g.body).split(". ")[0]}. ${grooveUri(g)}`,
              )
              .join("\n"),
        )
      }
      return { content: [text(out.join("\n\n"))] }
    },
  )

  const topics = [...REFERENCE.map((p) => p.id), "all"]
  server.registerTool(
    "reference",
    {
      title: "The language reference",
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
      _meta: { securitySchemes },
      description: `The language reference, page by page: ${REFERENCE.map((p) => `${p.id} (${p.description.replace(/\.$/, "").toLowerCase()})`).join(", ")}. "all" is the whole reference.`,
      inputSchema: { topic: z.enum(topics as [string, ...string[]]).default("all") },
    },
    async ({ topic }) => {
      const pages = topic === "all" ? REFERENCE : REFERENCE.filter((p) => p.id === topic)
      return { content: [text(pages.map((p) => p.text).join("\n\n---\n\n"))] }
    },
  )

  registerCellApp(server, assetOrigin)

  for (const page of REFERENCE) {
    server.registerResource(
      `reference-${page.id}`,
      `composer-nb://reference/${page.id}`,
      {
        title: `Reference: ${page.title}`,
        description: page.description,
        mimeType: "text/markdown",
      },
      async (uri) => ({
        contents: [{ uri: uri.href, mimeType: "text/markdown", text: page.text }],
      }),
    )
  }
  for (const g of GROOVES) {
    const slug = slugOf(g.title)
    server.registerResource(
      `groove-${slug}`,
      `composer-nb://grooves/${slug}`,
      {
        title: g.title,
        description: `${plain(g.byline)}. ${plain(g.body)}`,
        mimeType: "text/markdown",
      },
      async (uri) => ({
        contents: [
          {
            uri: uri.href,
            mimeType: "text/markdown",
            text: `${grooveText(g)}\n\n${fence(g.source)}\n`,
          },
        ],
      }),
    )
  }

  return server
}

export { FileNotebookStore } from "./notebook-file.ts"
export { NotebookStore, type NotebookRepository } from "./notebook.ts"
export type { NotebookDocument, DocumentCell } from "./notebook-document.ts"
