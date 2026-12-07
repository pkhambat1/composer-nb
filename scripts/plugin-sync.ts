// The plugin has one source for every host: plugin/plugin.json and plugin/mcp.json.
// Claude reads its own two files, which this script writes from that source:
//   plugin/.claude-plugin/plugin.json   the manifest
//   plugin/.mcp.json                    the connector
// It also writes the card (mcp/src/card.ts) into the slot each skill has for it.
// Run `npm run plugin:sync` after editing the source. Never edit the Claude files by
// hand: mcp/tests/plugin.test.ts fails when they differ from what this writes.
import { readFileSync, readdirSync, writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { CARD } from "../mcp/src/card.ts"

const pluginDir = fileURLToPath(new URL("../plugin/", import.meta.url))

type Manifest = {
  name: string
  version: string
  description: string
  author: { name: string; url: string }
  homepage: string
  repository: string
  license: string
  keywords: string[]
  extensions: { "com.openai": { interface: { displayName: string; privacyPolicyURL: string } } }
}
type Connectors = { mcpServers: Record<string, { url: string }> }

const read = <T>(name: string): T => JSON.parse(readFileSync(pluginDir + name, "utf8")) as T

/** The Claude files as { path inside plugin/: JSON value }, derived from the shared source. */
export const claudeFiles = (
  manifest = read<Manifest>("plugin.json"),
  mcp = read<Connectors>("mcp.json"),
): Record<string, unknown> => {
  const listing = manifest.extensions["com.openai"].interface
  return {
    ".claude-plugin/plugin.json": {
      name: manifest.name,
      displayName: listing.displayName,
      version: manifest.version,
      description: manifest.description,
      author: { name: manifest.author.name, url: manifest.author.url },
      homepage: manifest.homepage,
      repository: manifest.repository,
      license: manifest.license,
      keywords: manifest.keywords,
      privacyPolicyUrl: listing.privacyPolicyURL,
    },
    ".mcp.json": {
      mcpServers: Object.fromEntries(
        Object.entries(mcp.mcpServers).map(([name, server]) => [
          name,
          // Claude's name for the streamable HTTP transport is "http".
          { type: "http", url: server.url },
        ]),
      ),
    },
  }
}

const CARD_BLOCK = /(<!-- card:[^\n]*-->\n)[\s\S]*?(<!-- \/card -->)/

/** Every skill as { path inside plugin/: text }, with the card written into its slot, so
    each skill is enough on its own to write and save a cell. */
export const skillFiles = (): Record<string, string> =>
  Object.fromEntries(
    readdirSync(pluginDir + "skills").map((skill) => {
      const path = `skills/${skill}/SKILL.md`
      const text = readFileSync(pluginDir + path, "utf8")
      if (!CARD_BLOCK.test(text)) throw new Error(`${path} has no card slot`)
      return [
        path,
        text.replace(CARD_BLOCK, (_, open: string, close: string) => open + CARD + "\n" + close),
      ]
    }),
  )

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { format } = await import("prettier")
  for (const [path, value] of Object.entries(claudeFiles())) {
    writeFileSync(pluginDir + path, await format(JSON.stringify(value), { parser: "json" }))
    console.log("plugin/" + path)
  }
  for (const [path, text] of Object.entries(skillFiles())) {
    writeFileSync(pluginDir + path, text)
    console.log("plugin/" + path)
  }
}
