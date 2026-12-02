# SaveSlot for Claude

Connects Claude to [SaveSlot](https://saveslot.ai), the open-source database all your AI agents share: the user's long-term record of spending, workouts, budgets, progress and anything else they track, each value with its sources and history.

This folder is the plugin as Claude Code reads it:

- `.mcp.json`: the hosted SaveSlot MCP server, `https://api.saveslot.ai/mcp`, signed in with OAuth. The file holds no key or secret.
- `skills/saveslot/SKILL.md`: when SaveSlot fits, when Claude reads, when it offers to record, and how to connect.

The plugin holds no data and sends nothing by itself. Claude calls the SaveSlot server only when it uses a SaveSlot tool, with the token from the user's sign-in. Nothing else runs: there are no hooks, commands, scripts or local servers.

Install, usage and troubleshooting: see the [repository README](https://github.com/fluxvita/saveslot-claude-plugin#readme). Privacy: https://saveslot.ai/privacy. Support: https://saveslot.ai/support.

License: Apache-2.0.
