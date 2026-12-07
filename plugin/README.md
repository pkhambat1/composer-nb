# composer-nb plugin

The [composer-nb](https://composer-nb.vercel.app) connector and five skills, as one plugin for Claude, ChatGPT and other MCP hosts. Your assistant writes drums, notes and chords as a cell, checks it against the parser and hands it back, playing in the chat where the client draws it.

| Skill         | For                                                                                          |
| ------------- | -------------------------------------------------------------------------------------------- |
| `write-cells` | Any cell: the one-call save workflow and the standard a cell is held to.                     |
| `groove`      | A drum groove from a description, starting from the grooves library.                         |
| `harmony`     | A progression, piano part, bass line or melody, derived with the interval functions.         |
| `practice`    | A routine on a groove, riff or chart, written out as cells: a tempo ladder, or a play-along. |
| `theory`      | A theory idea as small cells you can hear, one idea a cell.                                  |

The plugin connects to `https://composer-nb.vercel.app/mcp`, which needs a Composer.nb
account: you sign in once, over OAuth, and approve access. The website and the plugin save
to the same notebooks. Manage or revoke access through **Connected apps** in the website's
account menu. See the [privacy policy](https://composer-nb.vercel.app/privacy).

## Install in Claude

In Claude Code:

```
/plugin install composer-nb --marketplace pkhambat1/composer-nb
```

In claude.ai, go to Customize > Plugins > Add > Add marketplace, enter
`pkhambat1/composer-nb`, add the plugin, then connect it from its Connectors tab.

## Install in ChatGPT

Add a custom MCP server with the URL above. Select OAuth authentication, with dynamic
client registration and public-client authentication (`none`) where the client offers
that setting.

## Use it

1. Sign in on Composer.nb and approve access, then ask “Open my composer-nb notebooks.”
2. Pick a notebook, select a cell, and ask for an edit in the chat. A request to make
   music adds a saved cell to the selected or named notebook, or creates a descriptively
   named notebook when none is selected. The assistant says where it will write and
   confirms the notebook and cell saved. Edits are explicit and autosaved.

Other MCP hosts can connect to the same endpoint using standard OAuth discovery, DCR and
PKCE. Hosts supporting MCP Apps render the notebook; tool-only clients can still list,
read, create and edit notebooks.

## One source for every host

`plugin.json` here and `mcp.json` in `plugin-chatgpt/` are the source: the name, version,
description, listing and connector URL are written there once. The skills and assets are
shared as they are. Claude reads its own files, `.claude-plugin/plugin.json`,
`.claude-plugin/icon.png` and `.mcp.json`, which are generated. `mcp.json` is kept outside
this folder because Claude's directory refuses a plugin folder that holds another host's
connector file. After editing the source, run:

```
npm run plugin:sync
```

Every skill ends with the same short language guide, the card. Its source is
`mcp/src/card.ts`, which also starts the server's instructions, and the same command copies
it into each `SKILL.md` between the `card` markers. Edit the card there, never in a skill.
It stays under 4,096 characters, because hosts cut server instructions off about there.

Don't edit the generated files by hand; `npm test` fails when they are out of sync.
Raise `version` in `plugin.json` when the skills change, so installed copies update.

The skills are measured, not just written: `mcp/evals` runs an assistant on real requests
and grades the cell it saves, how many calls it took and how long. See
[its README](../mcp/evals/README.md) before changing a skill or the card.

`npm run plugin:zip` writes both packages to `dist/`, each named for its host and version:
`composer-nb-chatgpt-<version>.zip` and `composer-nb-claude-<version>.zip`.

Directory submissions are covered in
[ChatGPT directory submission](../docs/chatgpt-app-submission.md) and
[Claude directory submission](../docs/claude-directory-submission.md). Deployment
variables, migrations and testing instructions are in [the MCP README](../mcp/README.md).
A change to the server reaches assistants only once the hosted endpoint is deployed.
