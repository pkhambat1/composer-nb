/* The Claude plugin in plugin/: its skills' examples parse on this engine, and the
   marketplace, the manifest and the connector agree. A language change that breaks an
   example fails here. */
import { describe, it, expect } from "vitest"
import { existsSync, readFileSync, readdirSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { z } from "zod"
import { parse } from "../src/cell.ts"
import { claudeFiles, ICON, skillFiles } from "../../scripts/plugin-sync.ts"
import { MAX_LINE_CHARS, MAX_LINES } from "../evals/types.ts"
import { CARD } from "../src/card.ts"

const root = fileURLToPath(new URL("../../", import.meta.url))
const json = (path: string): unknown => JSON.parse(readFileSync(root + path, "utf8"))
const skills = readdirSync(root + "plugin/skills")

describe("plugin skills", () => {
  for (const skill of skills) {
    // Each example is parsed after the ones above it in the same skill, as cells in a notebook.
    it(`${skill}: every example parses`, () => {
      const text = readFileSync(`${root}plugin/skills/${skill}/SKILL.md`, "utf8")
      const blocks = [...text.matchAll(/^```composer-nb\n([\s\S]*?)\n```/gm)].map((m) => m[1])
      expect(blocks.length).toBeGreaterThan(0)
      blocks.forEach((source, i) => {
        const after = blocks.slice(0, i).join("\n\n") || undefined
        const { parsed } = parse(source, after)
        expect(parsed.errors, `example ${i + 1}:\n${source}`).toEqual([])
      })
    })
  }

  // A skill's examples are what the assistant copies, so they are held to the same
  // limit as the cells it writes
  it("every example is tight", () => {
    for (const skill of skills) {
      const text = readFileSync(`${root}plugin/skills/${skill}/SKILL.md`, "utf8")
      for (const [, source] of text.matchAll(/^```composer-nb\n([\s\S]*?)\n```/gm)) {
        const lines = source.split("\n")
        expect(lines.length, `${skill}:\n${source}`).toBeLessThanOrEqual(MAX_LINES)
        expect(Math.max(...lines.map((line) => line.length)), source).toBeLessThanOrEqual(
          MAX_LINE_CHARS,
        )
        expect(
          lines.every((line) => line.trim() && !line.includes("//")),
          source,
        ).toBe(true)
      }
    }
  })

  it("every skill carries the card, so one skill is enough to write and save a cell", () => {
    for (const [path, text] of Object.entries(skillFiles()))
      expect(
        readFileSync(`${root}plugin/${path}`, "utf8"),
        `${path}: run npm run plugin:sync`,
      ).toBe(text)
    expect(CARD.length).toBeLessThan(4096)
  })

  it("each skill's name is its folder", () => {
    for (const skill of skills) {
      const text = readFileSync(`${root}plugin/skills/${skill}/SKILL.md`, "utf8")
      expect(text).toMatch(new RegExp(`^---\\nname: ${skill}\\ndescription: .+\\n---\\n`))
    }
  })
})

it("the marketplace lists the plugin under its own name, and the plugin connects to /mcp", () => {
  const market = z
    .object({ plugins: z.array(z.object({ name: z.string(), source: z.string() })) })
    .parse(json(".claude-plugin/marketplace.json"))
  const [entry] = market.plugins
  const manifest = z
    .object({ name: z.string() })
    .parse(json(entry.source + "/.claude-plugin/plugin.json"))
  expect(entry.name).toBe(manifest.name)
  expect(existsSync(root + entry.source + "/skills")).toBe(true)
  const { mcpServers } = z
    .object({
      mcpServers: z.record(z.string(), z.object({ type: z.literal("http"), url: z.string() })),
    })
    .parse(json(entry.source + "/.mcp.json"))
  expect(mcpServers[manifest.name]).toEqual({
    type: "http",
    url: "https://composer-nb.vercel.app/mcp",
  })
})

it("the portable plugin provides starter prompts within the directory limits", () => {
  const manifest = z
    .object({
      version: z.string(),
      extensions: z.object({
        "com.openai": z.object({
          interface: z.object({
            shortDescription: z.string().min(1).max(30),
            defaultPrompt: z
              .array(
                z
                  .string()
                  .min(1)
                  .max(128)
                  .refine((text) => !/[\r\n\t]/.test(text)),
              )
              .min(1)
              .max(3),
          }),
        }),
      }),
    })
    .parse(json("plugin/plugin.json"))
  const prompts = manifest.extensions["com.openai"].interface.defaultPrompt
  expect(new Set(prompts).size).toBe(prompts.length)
})

// plugin/plugin.json and plugin-chatgpt/mcp.json are the one source for every host. Claude's
// files are written from them by `npm run plugin:sync`; a hand edit or a forgotten sync
// fails here.
it("Claude's manifest, connector and icon are in sync with the shared source", () => {
  for (const [path, value] of Object.entries(claudeFiles())) {
    expect(json("plugin/" + path), `plugin/${path}: run npm run plugin:sync`).toEqual(value)
  }
  const bytes = (path: string) => readFileSync(root + "plugin/" + path)
  expect(bytes(ICON.claude).equals(bytes(ICON.source)), "run npm run plugin:sync").toBe(true)
  const claude = z
    .object({ privacyPolicyUrl: z.string().url(), version: z.string() })
    .parse(json("plugin/.claude-plugin/plugin.json"))
  expect(claude.privacyPolicyUrl).toBe("https://composer-nb.vercel.app/privacy")
})

// Claude's directory refuses a plugin folder holding a connector list with OAuth settings
// or extra fields, which is what ChatGPT's mcp.json is. It lives in plugin-chatgpt/.
it("the folder Claude reads holds no other host's connector file", () => {
  expect(existsSync(root + "plugin/mcp.json")).toBe(false)
  expect(existsSync(root + "plugin-chatgpt/mcp.json")).toBe(true)
})

// Claude's directory refuses a plugin whose text names a bundled image as code could: in
// backticks or a code block. An image is shown with Markdown image syntax or not named.
it("no text in the plugin names a bundled image in code", () => {
  const texts = ["README.md", ...skills.map((skill) => `skills/${skill}/SKILL.md`)]
  for (const path of texts) {
    const code = readFileSync(`${root}plugin/${path}`, "utf8").match(/`[^`]*`/g) ?? []
    expect(
      code.filter((span) => /\.(png|jpe?g|gif|webp|svg|woff2?|ttf|otf)\b/i.test(span)),
      path,
    ).toEqual([])
  }
})
