# SaveSlot for Claude

[中文](README.zh-CN.md)

Connects Claude to [SaveSlot](https://saveslot.ai): the user's long-term record of spending, workouts, budgets, progress and anything else they track, shared by every agent they use, each value with its sources and history. What you record from Claude, ChatGPT, Codex or any other connected agent, the next one can answer from.

The plugin adds to Claude Code:

- the SaveSlot MCP server (`https://api.saveslot.ai/mcp`), signed in with OAuth: no API key to copy;
- a `saveslot` skill that tells Claude when SaveSlot fits, when to read, and when to record;
- a `start-tracking` skill that sets up a new kind of record with your agreement, and a `progress-review` skill that builds a review or plan on your records, only reading.

In claude.ai and the Claude apps, add SaveSlot as a connector instead: see [Use SaveSlot in Claude](https://saveslot.ai/agent-plugins/claude/).

## Install

```text
/plugin marketplace add fluxvita/saveslot-claude-plugin
/plugin install saveslot-ai@saveslot
```

Or from a terminal: `claude plugin marketplace add fluxvita/saveslot-claude-plugin`, then `claude plugin install saveslot-ai@saveslot`.

Then run `/mcp`, select `plugin:saveslot-ai:saveslot` and authenticate. A browser page opens: sign in to SaveSlot (or create a free account) and choose what Claude may do. Try "what did I spend on food this month?".

## What Claude does with it

- **Reads** your records when you ask about your own numbers, progress or past, or want a plan or summary built on them.
- **Records** what you ask it to record or correct. When you mention a new fact that fits one of the tables you set up, it records it without asking first and says in one line what it recorded, so you can have it changed or undone.
- **In group chats** and anywhere else other people can read the replies, it uses SaveSlot only when you ask for it there.
- **Never records** what you only ask about, suppose or chat about, or what it inferred and you did not say.

You can see and revoke the connection on the Agents page at https://app.saveslot.ai.

## Update or remove

From a terminal:

```sh
claude plugin marketplace update saveslot
claude plugin update saveslot-ai@saveslot
claude plugin uninstall saveslot-ai@saveslot
```

## Troubleshooting

- **No SaveSlot tools.** Run `/mcp`; if `plugin:saveslot-ai:saveslot` says it needs authentication, authenticate it.
- **Calls fail with an authorization error.** The connection was revoked or expired. Authenticate again from `/mcp`.
- **The sign-in page does not open.** `/mcp` prints the address; open it in a browser on the same machine.

## Privacy

The plugin holds no data and sends nothing by itself. Claude calls the SaveSlot server only when it uses a SaveSlot tool, with the token from your sign-in. See https://saveslot.ai/privacy.

## Contributing

See [DEVELOPMENT.md](DEVELOPMENT.md) for working on the plugin and running its checks, and [CONTRIBUTING](https://github.com/fluxvita/saveslot/blob/main/CONTRIBUTING.md) for how pull requests are made and reviewed.

## Support

support@saveslot.ai

## License

Apache-2.0
