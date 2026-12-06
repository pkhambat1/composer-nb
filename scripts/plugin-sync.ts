// The plugin has one source for every host: plugin/plugin.json and plugin/mcp.json.
// Claude reads its own two files, which this script writes from that source:
//   plugin/.claude-plugin/plugin.json   the manifest
//   plugin/.mcp.json                    the connector
// Run `npm run plugin:sync` after editing the source. Never edit the Claude files by
// hand: mcp/tests/plugin.test.ts fails when they differ from what this writes.
import { readFileSync, writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"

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

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { format } = await import("prettier")
  for (const [path, value] of Object.entries(claudeFiles())) {
    writeFileSync(pluginDir + path, await format(JSON.stringify(value), { parser: "json" }))
    console.log("plugin/" + path)
  }
}
