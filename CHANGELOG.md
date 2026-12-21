# Changelog

## 0.5.1

Needs SaveSlot 0.5 or later.

- Clarify that spending and budget reviews are for information only and do not constitute professional financial advice.

## 0.5.0

Needs SaveSlot 0.5 or later; the hosted server at `https://api.saveslot.ai/mcp` runs 0.5.1. Earlier versions of the plugin name SaveSlot 0.4's tools, which 0.5 answers as unknown tools: update the plugin.

- The skills name saveslot 0.5's MCP tools (`slot_list`, `slot_describe`, `record_read`, `record_sql`, `record_write`, `slot_create` and the rest) and follow its rules.
- Starting to track: when the user asks to keep a kind of record no table fits, Claude looks at SaveSlot's guides (`skill_read`), creates the slot, records the entries they gave and says its tables, fields and units. It asks first only when it is unclear they want it kept. A fact the user only mentions that fits none of their tables still gets no new table.
- Revoking: only records the user names one by one in their message; an OK to a list Claude drew up does not count. Deleting comes in three kinds: revoke a wrong record, undo a change with `record_undo`, forget something with `deletion_preview` and then `deletion_apply` once the user agrees (needs "Delete records"). Still no bulk delete.
- New in the skills: a record's history and the words it rests on (`history_*`, `source_*`), what waits for the user's decision (`pending_list`, `pending_show`, `pending_resolve`), structure changes (`slot_definition`, `slot_change`), batches from another service (`record_upsert`), and connected data sources (`channel_list`, `channel_tables`): a connected app's or device's tables are added to the slot they fit, read-only, and Claude says what it added.
- `progress-review` uses `history_changes` for "what changed since last time".
- The console page is now called My agents; the README lists the permissions the sign-in page offers.

## 0.4.1

- The plugin is now named `saveslot-ai`; it is still shown as SaveSlot. The plugin directory turned down the name `saveslot` as too close to another listing. Install it with `/plugin install saveslot-ai@saveslot`; if you installed `saveslot@saveslot`, uninstall it and install `saveslot-ai@saveslot`, then authenticate `plugin:saveslot-ai:saveslot` in `/mcp` again.

## 0.4.0

- A fact the user mentions that fits one of the tables they set up is recorded without asking first, and the reply says in one line what was recorded, so they can have it changed or undone. A fact that fits none of their tables is not recorded. This matches the server's instructions (saveslot#420). `start-tracking` records the entries the user gave once the new slot exists.

## 0.3.0

- Two skills for whole tasks: `start-tracking` sets up a new kind of record with the user's agreement (and is where an empty SaveSlot starts), and `progress-review` builds a review or plan on the user's records, only reading. The `saveslot` skill points to them.
- The plugin's description and README in `plugin/` say what Claude does with the records, including that a fact the user only mentions is recorded after they agree, and give example prompts, safety rules and limits.

## 0.2.0

- In a group chat, a channel, a meeting or anywhere else people other than the user can read the replies, the skill uses SaveSlot only when the user asks for it there, and replies with only what they asked for.

## 0.1.0

- First release: the SaveSlot MCP server (`https://api.saveslot.ai/mcp`, OAuth sign-in) and a `saveslot` skill that says when SaveSlot fits, when to read, and when to offer to record.
