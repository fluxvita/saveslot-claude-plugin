# Developing the plugin

English · [简体中文](DEVELOPMENT.zh-CN.md)

How the plugin is put together, how to try a change in Claude Code, and the checks a pull request must pass. To install and use it, see the [README](README.md). How pull requests are made and reviewed is in [CONTRIBUTING](https://github.com/fluxvita/saveslot/blob/main/CONTRIBUTING.md): Conventional Commit titles, `git commit -s` on every commit, no AI attribution, squash merges.

## What is in it

| File | What it does |
| --- | --- |
| `plugin/.claude-plugin/plugin.json` | The manifest: name `saveslot-ai` (shown as SaveSlot), version, links shown in the plugin directory. |
| `.claude-plugin/marketplace.json` | Makes this repository a marketplace of one plugin, the `plugin/` folder, so `/plugin marketplace add fluxvita/saveslot-claude-plugin` works. |
| `plugin/.claude-plugin/icon.png` | The listing icon: a square PNG, 1024 px. |
| `plugin/.mcp.json` | The hosted SaveSlot MCP server over HTTP. Sign-in is OAuth, discovered from the server's 401; no key or secret is in the file. |
| `plugin/skills/saveslot/SKILL.md` | When SaveSlot fits; reading, recording, corrections, undo, pending items, deleting, connected data sources; and how to connect. |
| `plugin/skills/start-tracking/SKILL.md` | Setting up a new kind of record the user asked for: look for a table that fits, then a SaveSlot guide, create the slot and say what was set up. |
| `plugin/skills/progress-review/SKILL.md` | A review or plan built on the user's records, with totals from SQL and gaps named; it only reads. |
| `plugin/README.md` | What the directory shows of the plugin: what it does, its skills, setup, safety, limits and example prompts. |

There is no build step and nothing to install: Claude Code reads these files as they are. The plugin is the `plugin/` folder, and only that folder is submitted to the Claude plugin directory, which takes Markdown, JSON and images but not scripts, package files or lockfiles from an organization that is not verified. Everything else (`package.json`, the tests, the scripts, CI) stays at the repository root.

### The skills

The skills describe when SaveSlot fits; they do not press Claude to use it, and they say nothing about other tools (the directory rejects text that tells Claude how to behave beyond the tool's function or interferes with other tools). When the user mentions a new fact without asking for it to be recorded, the `saveslot` skill has Claude record it without asking first and say in one line what it recorded, only when it fits a table the user set up (the user set the table up to keep such facts; this is what the server's instructions say too, saveslot#420); where people other than the user can read the replies, Claude uses SaveSlot only when the user asks for it there; nothing the user did not say is recorded. A fact the user only mentions that fits none of their tables gets no new table: the plugin directory checks that the install description says what Claude records and creates, and a table added on a passing mention would surprise the user. `start-tracking` creates a slot when the user asks to keep a kind of record (asking first only when that is unclear), and `progress-review` only reads. `test/plugin.test.mjs` checks these words.

The skills name the MCP tools of saveslot 0.5 (`slot_list`, `record_write` and the rest). `TOOLS` in `test/plugin.test.mjs` is the list the hosted server gives a connection with every permission; a skill that names a tool outside it fails, and so does a tool on the list that no skill names unless `NOT_IN_SKILLS` gives the reason. When saveslot adds or renames a tool, update `TOOLS` from its `tools/list` and the skills with it.

## Setup

Node 24 (`.nvmrc`), pnpm (`packageManager` in `package.json`; `corepack enable` provides it) and Claude Code, whose `claude plugin validate` the check runs.

```sh
pnpm check
```

| Script | Checks |
| --- | --- |
| `pnpm test` | The manifest, the marketplace entry, the MCP server, the skills' wording, the icon, the CHANGELOG version, files the directory refuses. |
| `pnpm validate` | `claude plugin validate plugin --strict --profile directory`: the format, and what the plugin directory refuses a submission for; then the marketplace at the root. |

CI also checks the pull request title (`pnpm title "<title>"`), the sign-offs (`pnpm dco`) and scans for secrets.

## Trying a change in Claude Code

Load your working copy for one session, without installing it:

```sh
claude --plugin-dir /absolute/path/to/saveslot-claude-plugin/plugin
```

Then `/mcp` to authenticate. Use a test account, never your own data.

## Releasing

Users install from `main` through the marketplace, so a merge to `main` is a release. A change users should receive bumps `version` in `plugin/.claude-plugin/plugin.json` and adds its entry to `CHANGELOG.md`, in the same pull request; `claude plugin tag` then tags the merged commit. Listing in the Claude plugin directory is submitted separately by the maintainers.
