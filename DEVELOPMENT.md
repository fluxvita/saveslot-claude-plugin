# Developing the plugin

English · [简体中文](DEVELOPMENT.zh-CN.md)

How the plugin is put together, how to try a change in Claude Code, and the checks a pull request must pass. To install and use it, see the [README](README.md). How pull requests are made and reviewed is in [CONTRIBUTING](https://github.com/fluxvita/saveslot/blob/main/CONTRIBUTING.md): Conventional Commit titles, `git commit -s` on every commit, no AI attribution, squash merges.

## What is in it

| File | What it does |
| --- | --- |
| `plugin/.claude-plugin/plugin.json` | The manifest: name `saveslot`, version, links shown in the plugin directory. |
| `.claude-plugin/marketplace.json` | Makes this repository a marketplace of one plugin, the `plugin/` folder, so `/plugin marketplace add fluxvita/saveslot-claude-plugin` works. |
| `plugin/.claude-plugin/icon.png` | The listing icon: a square PNG, 1024 px. |
| `plugin/.mcp.json` | The hosted SaveSlot MCP server over HTTP. Sign-in is OAuth, discovered from the server's 401; no key or secret is in the file. |
| `plugin/skills/saveslot/SKILL.md` | When SaveSlot fits, when to read, when to offer to record, and how to connect. |

There is no build step and nothing to install: Claude Code reads these files as they are. The plugin is the `plugin/` folder, and only that folder is submitted to the Claude plugin directory, which takes Markdown, JSON and images but not scripts, package files or lockfiles from an organization that is not verified. Everything else (`package.json`, the tests, the scripts, CI) stays at the repository root.

### The skill

The skill describes when SaveSlot fits; it does not press Claude to use it, and it says nothing about other tools (the directory rejects text that tells Claude how to behave beyond the tool's function or interferes with other tools). When the user mentions a new fact without asking for it to be recorded, the skill has Claude offer first and record after a yes (the Software Directory Policy, 1G, does not allow storing conversation content to build a user profile); where people other than the user can read the replies, Claude uses SaveSlot only when the user asks for it there; nothing the user did not say is recorded. `test/plugin.test.mjs` checks these words.

## Setup

Node 24 (`.nvmrc`), pnpm (`packageManager` in `package.json`; `corepack enable` provides it) and Claude Code, whose `claude plugin validate` the check runs.

```sh
pnpm check
```

| Script | Checks |
| --- | --- |
| `pnpm test` | The manifest, the marketplace entry, the MCP server, the skill's wording, the icon, the CHANGELOG version, files the directory refuses. |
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
