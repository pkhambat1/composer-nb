# Claude directory submission

Checked against Anthropic's docs as read on **2026-12-06**:

- [Submit your plugin](https://claude.com/docs/plugins/submit)
- [Plugin pre-submission checklist](https://claude.com/docs/plugins/pre-submission-checklist)
- [Submit a connector to the directory](https://claude.com/docs/connectors/building/submission)
- [Connector review criteria](https://claude.com/docs/connectors/building/review-criteria)
- [Connector authentication](https://claude.com/docs/connectors/building/authentication)

Both submissions go through **claude.ai/directory/manage** → **Submit new**. There are two, from the same account:

1. **MCP connector**: the hosted server, by URL. A plugin does not list its connector, so this is always submitted on its own.
2. **Plugin bundle**: the skills plus the reference to the connector, read from this GitHub repo.

Free accounts can't submit; Pro, Max and Ultra can. Nothing is uploaded: the plugin is read from `plugin/` on GitHub, so what is on `main` is what gets reviewed. `npm run plugin:zip` also writes `dist/composer-nb-claude-<version>.zip`, a copy of the files Claude reads, but the directory doesn't take it.

The plugin's files are shared with the ChatGPT package. `plugin/plugin.json` and `plugin/mcp.json` are the source, and `npm run plugin:sync` writes Claude's `plugin/.claude-plugin/plugin.json` and `plugin/.mcp.json` from them. It also copies the short language guide (`mcp/src/card.ts`) into every skill. The listing text below is the same text the [ChatGPT submission](chatgpt-app-submission.md) uses.

## Plugin bundle

| Requirement | Status |
| --- | --- |
| Public GitHub repo: `pkhambat1/composer-nb` | Pass |
| Manifest at `.claude-plugin/plugin.json`; **Plugin path** is `plugin` | Pass |
| Name is lowercase letters, digits and hyphens, ≤ 64 characters, not reserved: `composer-nb` | Pass |
| `displayName`, `version`, `description`, `author.name` set | Pass |
| `privacyPolicyUrl` set, since the plugin connects to a remote server | Pass |
| License: `LICENSE` at the repo root and `license` in the manifest | Pass |
| `README.md` of at least 40 words, with the install line | Pass |
| MCP URL is HTTPS; no `npx`/`uvx`, no secrets, no hooks | Pass |
| Size: ≤ 512 files in the plugin folder, non-image files < 256 KiB, no symlinks or `.DS_Store` | Pass (11 files) |
| `claude plugin validate ./plugin` | Pass, nothing to report |
| Data handling answers (below) | **You**: enter them |
| Four compliance acknowledgements | **You** |

## MCP connector

| Requirement | Status |
| --- | --- |
| Public HTTPS URL: `https://composer-nb.vercel.app/mcp` (Universal URL) | Pass |
| Auth type `oauth_dcr`: discovery, `registration_endpoint`, PKCE S256, public client (`none`) | Pass |
| A 401 carries `WWW-Authenticate: Bearer resource_metadata=…` | Pass |
| Redirects: `https://claude.ai/api/mcp/auth_callback`, and loopback for Claude Code | Pass: any HTTPS redirect and HTTP loopback register |
| Every tool has a `title` and `readOnlyHint` or `destructiveHint` | Pass (14 tools) |
| Tool names ≤ 64 characters | Pass |
| No catch-all tool, no financial transactions, no memory or chat-history access | Pass |
| No audio, image or video generated "through AI models" | Pass: sound, sheet music and MIDI are rendered from the written notation, with no model involved. Say so if asked |
| Tool descriptions say what the tool does and don't tell Claude how to behave | **Check before submitting**, see below |
| Privacy policy, support contact and documentation URLs | Pass (below) |
| Icon | `plugin/assets/icon.png` (256×256). The docs give no size |
| Screenshots, since the server draws the notebook as an MCP App: 3–5 PNGs, ≥ 1000 px wide, cropped to the app's response, each with its prompt | **To do** |
| You have run every tool, as a custom connector in Claude or in MCP Inspector | **You** |
| Seven compliance acknowledgements | **You** |

**Tool descriptions.** The criteria reject descriptions that call software the user didn't ask for, get in the way of other tools, pull instructions from outside, hide instructions, or direct behaviour unrelated to the tool. Ours carry some guidance for the tool's own use ("Say the notebook you are adding to before calling", "Select by ID before reading or editing"). None of it matches a listed reason, but the headline rule is "don't tell Claude how to behave", so a reviewer may ask for it to move. If they do, it moves into the skills and the server's instructions.

## Listing values

- **Name:** Composer.nb
- **URL slug:** `composer-nb`. It can't be changed once published.
- **One-liner** (≤ 200): the `description` in `plugin/plugin.json`.
- **Description** (≤ 2,000): the `longDescription` in `plugin/plugin.json`.
- **Categories** (1–5): pick from the portal's list; the docs don't give it.
- **Use cases:** compose, hear and edit music in saved notebooks; explain theory with playable examples; build practice routines; export sheet music and MIDI. Needs a free Composer.nb account. Reads and writes the user's own notebooks.
- **Data handling:** the API is our own. No health data, no sponsored content. It stores the account's notebooks, sends data nowhere else, and keeps it until the user deletes it (see the privacy policy). Not aimed at under-18s.

| Field | URL |
| --- | --- |
| MCP server | https://composer-nb.vercel.app/mcp |
| Documentation | https://pkhambat.mintlify.site/assistants |
| Privacy policy | https://composer-nb.vercel.app/privacy |
| Support | https://composer-nb.vercel.app/support |
| Website | https://composer-nb.vercel.app |

## What's left for you, in order

1. **Try it in Claude first.** In claude.ai, add the marketplace `pkhambat1/composer-nb`, add the plugin, connect it and sign in. Run the five test prompts from the [ChatGPT submission](chatgpt-app-submission.md#review-test-cases); between them they call most of the tools.
2. **Take the screenshots** while you're there: 3–5 of the notebook drawn in a Claude reply, with the prompt for each.
3. **Submit the connector:** Submit new → MCP connector, with the values above. Don't put credentials in the portal.
4. **Submit the plugin:** Submit new → Plugin bundle, repo `pkhambat1/composer-nb`, Plugin path `plugin`.
5. **Acknowledgements and Submit for review.** Accepting Anthropic's directory terms is your decision.

There is no fixed review time. Connectors are scanned and listed as Community by default. Every later commit to `plugin/` is validated and scanned again, and a version reaches users when `version` in `plugin/plugin.json` is raised. Questions go to mcp-review@anthropic.com (connectors) and directory@anthropic.com (plugins).
