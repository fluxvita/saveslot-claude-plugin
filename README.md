# SaveSlot for Claude

[中文](README.zh-CN.md)

Connects Claude to [SaveSlot](https://saveslot.ai): the user's long-term record of spending, workouts, budgets, progress and anything else they track, shared by every agent they use, each value with its sources and history. What you record from Claude, ChatGPT, Codex or any other connected agent, the next one can answer from.

The plugin adds to Claude Code:

- the SaveSlot MCP server (`https://api.saveslot.ai/mcp`), signed in with OAuth: no API key to copy;
- a `saveslot` skill that tells Claude when SaveSlot fits, when to read, and when to record;
- a `start-tracking` skill that sets up a new kind of record when you ask for one, and a `progress-review` skill that builds a review or plan on your records, only reading.

It needs SaveSlot 0.5 or later; the hosted server runs it.

In claude.ai and the Claude apps, add SaveSlot as a connector instead: see [Use SaveSlot in Claude](https://saveslot.ai/agent-plugins/claude/).

Spending and budget summaries are for information only. They are not professional financial advice.

## Install

```text
/plugin marketplace add fluxvita/saveslot-claude-plugin
/plugin install saveslot-ai@saveslot
```

Or from a terminal: `claude plugin marketplace add fluxvita/saveslot-claude-plugin`, then `claude plugin install saveslot-ai@saveslot`.

Then run `/mcp`, select `plugin:saveslot-ai:saveslot` and authenticate. A browser page opens: sign in to SaveSlot (or create a free account) and choose what Claude may do: "Read records" (required), "Write records", "Create slots and change their structure" and "Delete records". Try "what did I spend on food this month?".

## What Claude does with it

- **Reads** your records when you ask about your own numbers, progress or past, or want a plan or summary built on them.
- **Records** what you ask it to record or correct. When you mention a new fact that fits one of the tables you set up, it records it without asking first and says in one line what it recorded, so you can have it changed or undone.
- **Starts tracking** something new when you ask, and says the tables, fields and units it set up. A fact you only mention that fits none of your tables gets no new table.
- **Brings in data sources**: the tables of apps and devices you connected to SaveSlot, read-only, into the slot they fit, and says what it added.
- **Explains** a record: its history and the words or files it rests on. It tells you what waits for your decision and resolves it as you decide.
- **Deletes** only records you name one by one; "forget what I told you" shows what would go first and needs your agreement. There is no bulk delete.
- **In group chats** and anywhere else other people can read the replies, it uses SaveSlot only when you ask for it there.
- **Never records** what you only ask about, suppose or chat about, or what it inferred and you did not say.

You can see and revoke the connection on the My agents page at https://app.saveslot.ai.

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
- **A call is refused for a missing permission.** In `/mcp`, clear the authentication of `plugin:saveslot-ai:saveslot` and authenticate again with that permission ticked.
- **Claude names tools such as `saveslot_catalog` that do not exist.** An old version of the plugin: update it (below).
- **The sign-in page does not open.** `/mcp` prints the address; open it in a browser on the same machine.

## Privacy

The plugin holds no data and sends nothing by itself. Claude calls the SaveSlot server only when it uses a SaveSlot tool, with the token from your sign-in. See https://saveslot.ai/privacy.

## Contributing

See [DEVELOPMENT.md](DEVELOPMENT.md) for working on the plugin and running its checks, and [CONTRIBUTING](https://github.com/fluxvita/saveslot/blob/main/CONTRIBUTING.md) for how pull requests are made and reviewed.

## Support

support@saveslot.ai

## License

Apache-2.0
