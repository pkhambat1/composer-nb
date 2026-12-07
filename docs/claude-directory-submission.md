# Claude directory submission

Checked against the portal itself, **claude.ai/directory/manage**, and Anthropic's docs on **2026-12-06**:

- [Submit your plugin](https://claude.com/docs/plugins/submit)
- [Plugin pre-submission checklist](https://claude.com/docs/plugins/pre-submission-checklist)
- [Submit a connector to the directory](https://claude.com/docs/connectors/building/submission)
- [Connector review criteria](https://claude.com/docs/connectors/building/review-criteria)
- [Connector authentication](https://claude.com/docs/connectors/building/authentication)

**Both were submitted on 2026-12-06 and are in review**, listed under Submissions on claude.ai/directory/manage. The plugin's first version was refused for its images and resubmitted the same day (below).

There are two submissions, both under **Submit new**, from the same account:

1. **MCP connector**: the hosted server, by URL. A plugin does not list its connector, so this is always submitted on its own. The plugin form shows the server as "unregistered" until it is.
2. **Plugin bundle**: the skills plus the reference to the connector, read from this GitHub repo.

Free accounts can't submit; Pro, Max and Ultra can. Nothing is uploaded: the plugin is read from `plugin/` on `main`, so what is merged is what gets validated and reviewed. A form's draft is kept only in its browser tab until that tab closes. **Save and exit** on the plugin form keeps a draft under Submissions, but only its source: the Data handling answers have to be entered again.

The plugin's files are shared with the ChatGPT package. `plugin/plugin.json` and `plugin-chatgpt/mcp.json` are the source, and `npm run plugin:sync` writes Claude's `plugin/.claude-plugin/plugin.json` and `plugin/.mcp.json` from them. ChatGPT's own files, `mcp.json` and its logo, are kept in `plugin-chatgpt/`. It also copies the short language guide (`mcp/src/card.ts`) into every skill. The listing text below is the same text the [ChatGPT submission](chatgpt-app-submission.md) uses.

## Plugin bundle

The form has six steps: Source, Content, Listing, Data handling, Compliance, Review and submit. **Validate** on the Source step reads `main` and must report no blocking finding before the form can be submitted. After a fix is merged, press **Re-validate**.

| Requirement | Status |
| --- | --- |
| Repository `pkhambat1/composer-nb`, **Plugin path** `plugin`, default branch | Pass |
| Manifest at `.claude-plugin/plugin.json` with `displayName`, `version`, `description`, `author.name` | Pass |
| Name is lowercase letters, digits and hyphens, ≤ 64 characters, not reserved: `composer-nb` | Pass |
| License: `LICENSE` at the repo root and `license` in the manifest | Pass |
| `README.md` of at least 40 words, with the install line | Pass |
| MCP URL is HTTPS; no `npx`/`uvx`, no secrets, no hooks | Pass |
| No file in the folder that Claude Code could load as settings, a command or an agent | Pass. ChatGPT's `mcp.json` names OAuth settings, so the portal blocked it inside `plugin/`; it is in `plugin-chatgpt/` |
| No image or font in the plugin folder | Pass since PR 155. The automated policy check refused v1.2.2 for "Images or fonts that can't be checked": a first version may hold none, since there is no live version to compare them with. The plugin has no icon of its own on Claude; ChatGPT's logo is in `plugin-chatgpt/assets/` |
| Listing links, read from the manifest: `privacyPolicyUrl`, `supportUrl`, `documentationUrl`, `termsOfServiceUrl` | Pass. Claude Code ignores these fields, and the portal says so as a warning |
| Size: ≤ 512 files in the plugin folder, non-image files < 256 KiB, no symlinks or `.DS_Store` | Pass |
| `claude plugin validate ./plugin` | Pass, nothing to report |
| Data handling answers (below) | Entered; check them on the review step |
| Portal validation of `main` | Passed on 2026-12-06 (`71e5ff5`), with four warnings for the listing links above |
| Four acknowledgements | Ticked with the owner's approval, 2026-12-06. The contact email is prefilled from the account |

The listing (name, description, author, keywords, README, links) is read from the manifest and the README. There is nothing to type on that step. **Auto-publish passing versions** on the Source step is on by default: once the first version is published, a later version that passes its checks goes live without a click. Once validation has passed, **Save and exit** keeps the draft under Submissions.

**Data handling answers**

- Reads or stores personal data: **Reads and stores**. The account's name and email are stored by the service, and `get_profile` reads them.
- A skill sends data to a service other than the declared connector: **No**.
- How long the service keeps data received from Claude: **Longer**. Notebooks stay until the user deletes them.
- Intended for users under 18: **No**.

**The four acknowledgements:** agreement to the Software Directory Terms and the Directory Policy; that the privacy policy describes the data handled; that the plugin doesn't exfiltrate credentials or run code outside its declared MCP servers; that Anthropic may contact the account's email.

## MCP connector

The form has seven steps: Source, Content, Listing, Test & launch, Data handling, Compliance, Review and submit.

The Source step takes a server that is already a custom connector in the submitting account, and needs it **connected**: **Connect and authorize** signs in to Composer.nb, and the portal captures the tool list at that moment. The Content step then shows the tools and flags anything to fix. After a deploy that changes a tool or its description, reconnect so the captured list is the current one.

The custom connector must be added with **Sign in now** and **Register automatically** (the dialog detects both). One added with "No sign-in" can't connect, because the server answers 401, and its sign-in choice can't be edited. The portal also refuses a second connector for the same URL. The old one has to be removed first, in Settings → Connectors, and then added again.

| Requirement | Status |
| --- | --- |
| Public HTTPS URL: `https://composer-nb.vercel.app/mcp`, the same for everyone | Pass |
| Sign-in always required, OAuth with Dynamic Client Registration | Pass: the portal detects both |
| A 401 carries `WWW-Authenticate: Bearer resource_metadata=…` | Pass |
| Redirects: `https://claude.ai/api/mcp/auth_callback`, and loopback for Claude Code | Pass: any HTTPS redirect and HTTP loopback register |
| Every tool has a `title` and `readOnlyHint` or `destructiveHint` | Pass (14 tools) |
| Every tool has `annotations.title`, the name the directory lists | Pass since PR 152: the server copies each tool's `title` into its annotations. The Content step still showed 11 "Missing title annotation" suggestions, because claude.ai keeps the tool list it read at connect (01:44 UTC), five minutes before PR 152 went live (01:49): its connector data (`mcp/v2/bootstrap`) had `annotations.title: null` for every tool. Disconnecting and reconnecting in Settings → Connectors makes it read the list again. The Review step said "14 tools captured from your live connection" at submit; whether that capture has the titles was not checked. Suggestions don't block submitting |
| Tool names ≤ 64 characters | Pass |
| No catch-all tool, no financial transactions, no memory or chat-history access | Pass |
| No audio, image or video generated "through AI models" | Pass: sound, sheet music and MIDI are rendered from the written notation, with no model involved. The additional notes say so |
| Tool descriptions say what the tool does and hold no instructions about model behaviour or other tools | Pass: each is a description. How to use the tools together is in the server's instructions and the skills |
| Privacy policy, support and documentation URLs | Pass (below) |
| Icon | The server's favicon, which the portal recommends leaving as it is |
| Connected, with the tool list captured | Pass: connected on 2026-12-06 (11 tools, OAuth with Dynamic Client Registration) |
| "I have run every tool via MCP Inspector or as a custom connector in Claude" (optional) | Left unticked |
| Seven acknowledgements | Ticked with the owner's approval, 2026-12-06 |

Anthropic's docs ask for 3–5 screenshots of an MCP App's response. With the server connected, no step from Source to Compliance has a place for them. Review and submit opens only once the acknowledgements are ticked.

**Listing**

- **Name:** Composer.nb
- **Slug:** `composer-nb`. Locked while in review and once approved.
- **One-liner** (≤ 200): the `description` in `plugin/plugin.json`.
- **Description** (≤ 2,000): the `longDescription` in `plugin/plugin.json`.
- **Categories** (up to 5): Creative, Education, Media & Entertainment.
- **Author:** left blank, so it is the company name and website.

| Field | URL |
| --- | --- |
| MCP server | https://composer-nb.vercel.app/mcp |
| Documentation | https://pkhambat.mintlify.site/assistants |
| Privacy policy | https://composer-nb.vercel.app/privacy |
| Support | https://composer-nb.vercel.app/support |
| Company website | https://composer-nb.vercel.app |

**Test & launch**

| Use case | Example prompt |
| --- | --- |
| Write music you can hear: a groove, chords, a melody or a theory example, saved as a notebook | Write a Dorian vamp and melody that highlight the major sixth. |
| Add to or change a notebook you already saved | Open my latest notebook, then add a bass line under its chords. Keep the original cells. |
| Get sheet music and MIDI for what was written | Write four bars of a 7/8 drum groove grouped 2+2+3, then give me its sheet music and MIDI. |

- **Prerequisites:** a free Composer.nb account, by email and password or Google. No paid plan or other setup. Two permissions: read and write the account's own notebooks.
- **Read/write:** Read and write.

**Data handling:** we own the API; no personal health data; no sponsored or promoted content.

**The seven acknowledgements:** the developer guidelines were read; the server calls our own APIs; it moves no money or other financial assets; it uses no AI model to generate images, video or audio; tool descriptions hold no instructions about model behaviour, other tools or outside instruction sources, and no hidden text; it collects no conversation data beyond what it needs; the public documentation is live by the publish date.

## After submitting

- **Connector:** "In review: a reviewer is checking your listing."
- **Plugin:** v1.2.2 at `71e5ff5` was refused by the automated policy check for its two icon PNGs. PR 155 took every image out of `plugin/`, and **Submit latest version** on the plugin's page scanned `9bc093e`: "Scan passed", then **Request publishing**, which an Anthropic reviewer acts on. Status: "Publish requested. Your request is waiting for an Anthropic reviewer." A scan reads the newest commit on `main` when it runs; the page's **Submit latest version** starts one at once, otherwise new commits are picked up about every 6 hours.
- **Auto-publish passing versions** was left on, the default. Once the first version is published, a later version that passes its checks goes live without a click. It can be turned off on the plugin's page.

Review can take a few weeks. The directory checks the tracked branch about every six hours and scans each new commit to `plugin/`; a version reaches users when `version` in `plugin/plugin.json` is raised. Questions go to mcp-review@anthropic.com (connectors) and directory@anthropic.com (plugins).
