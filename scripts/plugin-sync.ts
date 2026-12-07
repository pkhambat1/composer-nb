// The plugin has one source for every host: plugin/plugin.json and plugin-chatgpt/mcp.json.
// ChatGPT's own files (mcp.json and the logo) are in plugin-chatgpt/, outside the folder
// Claude's directory reads: it refuses a connector file with OAuth settings, and a first
// version with any image, since its automated review can't check images.
// Claude reads its own files, which this script writes from that source:
//   plugin/.claude-plugin/plugin.json   the manifest
//   plugin/.mcp.json                    the connector
// It also writes the card (mcp/src/card.ts) into the slot each skill has for it.
// Run `npm run plugin:sync` after editing the source. Never edit the Claude files by
// hand: mcp/tests/plugin.test.ts fails when they differ from what this writes.
import { readFileSync, readdirSync, writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { CARD } from "../mcp/src/card.ts"

const pluginDir = fileURLToPath(new URL("../plugin/", import.meta.url))
const chatgptDir = fileURLToPath(new URL("../plugin-chatgpt/", import.meta.url))

/** Where the assistants' documentation is published. Only Claude's listing has a field for it. */
const DOCUMENTATION = "https://pkhambat.mintlify.site/assistants"

type Manifest = {
  name: string
  version: string
  description: string
  author: { name: string; url: string }
  homepage: string
  repository: string
  license: string
  keywords: string[]
  extensions: {
    "com.openai": {
      interface: {
        displayName: string
        privacyPolicyURL: string
        supportURL: string
        termsOfServiceURL: string
      }
    }
  }
}
type Connectors = { mcpServers: Record<string, { url: string }> }

const read = <T>(path: string): T => JSON.parse(readFileSync(path, "utf8")) as T

/** The Claude files as { path inside plugin/: JSON value }, derived from the shared source. */
export const claudeFiles = (
  manifest = read<Manifest>(pluginDir + "plugin.json"),
  mcp = read<Connectors>(chatgptDir + "mcp.json"),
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
      // The four links Claude's directory shows on the listing. Claude Code ignores them.
      privacyPolicyUrl: listing.privacyPolicyURL,
      supportUrl: listing.supportURL,
      documentationUrl: DOCUMENTATION,
      termsOfServiceUrl: listing.termsOfServiceURL,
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
