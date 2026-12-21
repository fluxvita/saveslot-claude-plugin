---
name: saveslot
description: The user's SaveSlot, their long-term record of structured things that change over time (spending, budgets, workouts, body measurements, meals, sleep, tasks, projects, subscriptions and anything else they track), shared by every agent they use. Use it when the user asks about their own records, numbers, progress or past; wants a plan, summary or advice built on their own data; asks to record, correct, undo or delete something; mentions a new fact of a kind they already track; asks what waits for them to decide or what they said before; wants to bring in data from an app or device they connected; or wants to start tracking something. Also use it to connect SaveSlot when its tools are missing or need sign-in.
---

# SaveSlot

SaveSlot keeps the user's own records: the things that change over time and that they track, in tables they chose, each value with its sources and history. Every agent the user connects (Claude, ChatGPT, Codex, DSH and others) reads and writes the same copy, so what one agent records, the next one can answer from.

The tools come from this plugin's `saveslot` MCP server, which needs SaveSlot 0.5 or later. The server's own instructions say how to read and write correctly. This skill says when SaveSlot fits, how to go about each kind of request, and how to connect.

Spending and budget summaries are for information only. They are not professional financial advice.

## When it fits

Any structured fact about the user's life or work that they would want to look up, total, compare or keep correct later. For example:

- money: expenses, income, budgets, subscriptions, bills, savings goals
- body and health: workouts, weight and other measurements, meals, sleep, medication schedules
- work and projects: tasks and their status, decisions, deadlines, project progress, clients, orders
- home and family: schedules, school notices, chores, inventories, maintenance, purchases to make
- anything else the user already has a table for (`slot_list` lists them)

SaveSlot is not for general knowledge or for facts about other people or the world.

## Reading

- **The user asks about their own records, numbers, progress or past** ("how much did I spend on food this month", "when did I last run", "what is still open on project X"): read the relevant tables and answer from the records you find.
- **The user wants a plan, summary or advice built on their own data** (a weekly review, a budget check, a training plan): read the relevant tables, so the plan rests on their records. The `progress-review` skill has the steps.

How to read so the answer is right:

1. When you do not yet know the user's tables, call `slot_list` once to see them, and `slot_describe` for a table's fields and units.
2. For rows in one table (a day, a period, a category, the latest few), use `record_read`. For totals, averages, joins or time windows, use `record_sql`.
3. For "why is it this value", "who changed it" or "what was it before", use `history_show`; for "what changed since last time", `history_changes`; for how a value was recorded back then, `history_as_of`.
4. For the user's own words or files behind the records ("what exactly did I say about the trip?"), `source_find` lists or searches them and `source_get` reads one in full, with the values it supports. These are the evidence, not the records.
5. Text values match exactly, case included: before filtering on a text field such as a category, check which values the table holds (`slot_describe`, or a `record_read` without that filter). When a filter returns nothing, check the filter before saying there are no records, and do not fill the gap with a guess.
6. Totals, averages and counts come from `record_sql`: report the number it returns rather than adding rows up yourself.
7. "Today", "this week" and "this month" are the user's dates, not a guess: in `record_sql` write `saveslot_today()`; when you need the date itself and it is not in the conversation, read it with `SELECT saveslot_today()`.
8. Give the answer in your reply itself, not only in your reasoning.

## Recording

- **The user asks you to record or correct something**: do it with `record_write`, with their own words as evidence, and say in your reply what changed, in the user's terms. Leave out internal identifiers (record IDs such as `r_…`, write numbers such as `#12`, `ver`, `sv`) unless the user asks for them.
- **The user mentions a new fact that fits one of the tables they set up** without asking you to record it ("lunch was 38 yuan", "did 5×5 squats at 80 kg"): the user set up that table to keep such facts, so record it without asking first, and end your reply with one short line saying what you recorded, so they can have it changed or undone. Ask first only when their words leave out something that decides the record (which meal, which account), or say two things that cannot both hold. A fact that fits none of their tables is not recorded: when they only mention it, add no table for it; if it seems worth keeping, ask whether they want to start keeping that kind of record.
- **The user wants to start tracking something new** that no table fits ("track my subscriptions: …", "start a log of my runs"): follow the `start-tracking` skill. It creates the slot, records the first entries and then says what it set up. When the request belongs in a slot they have but no table there fits, it adds the table to that slot.

How to write so the record is right:

1. For text fields such as a category, use the values the table already holds, written the same way.
2. To change a row, read it with `record_read` first and pass back the `ver` and `sv` you read.
3. When that read shows someone else changed the record after the user spoke, tell the user what it is now and who changed it, and write once they answer. A record that already had an open item, or was already that way, is not such a case: write it, and mention its open proposals.
4. Readings from a device or an app go in as one summary per activity or day, not point by point.
5. Records you fetched in a batch with another tool or service, for a table that declares that system's key, go in with `record_upsert`: a record unchanged since the last hand-over is skipped, one changed here too becomes a candidate for the user, and one the user revoked stays out. What the user says goes in with `record_write`.

Changing a slot's structure (a table or field added, renamed or dropped, a description changed): read the full document with `slot_definition`, change it and hand it to `slot_change`, then say what changed. Make a change the user asked for; ask before one of your own, and show a plan first when they ask to see one.

Nothing is recorded when the user is only asking, supposing or chatting, and nothing they did not say: an inference stays out of their records.

## Corrections, undo and pending items

- **A value recorded wrongly**: write a correction with `record_write` (intent `correct`); the history keeps the earlier value.
- **"Undo that" or "put it back as it was"**: find the write's number in its receipt or with `history_show` or `history_changes`, and undo it with `record_undo`, one call per row it changed. Later changes by others stay unless the user wants them undone too (`include_later`); undoing another writer's values may need the user in person.
- **A record should not exist**: revoke only records the user names one by one (`record_write`, intent `revoke`). Naming one to remove in a message is both the naming and the confirmation; an OK to a list you drew up is not. When several records fit what they named, ask which.
- **The user asks what waits for them**: `pending_list` lists the items and `pending_show` shows one: the current value, the proposal or the candidates, and what each would change. Go through them one at a time.
- **A receipt or a read says something waits for the user**: tell them what it is in the same reply. Resolve it with `pending_resolve` as they decide: a change they asked for that loses no data is confirmed then; one that loses data only once they have been told what it loses. An item marked as the user's own is theirs to confirm: hand them its `confirm_url`, or `reject` it if they do not want it.

## Deleting

Three different wishes:

- **A record is wrong or should not exist**: revoke that record, as above. The history and their words stay.
- **They want SaveSlot to forget something they said**: `deletion_preview` shows what it would remove. Show them that range; on a connection that has the "Delete records" permission, carry it out with `deletion_apply` only once they agree to it. It can be cancelled for 24 hours. Without that permission, say so: they can grant it as described under Connecting.
- **Everything, a whole table or many records at once**: do not call `record_write`, not even for part of it: there is no bulk delete. Say so, offer to remove specific entries they name, and point them to https://app.saveslot.ai to manage their account. Do not offer to revoke them one by one or in batches either, and do not ask the user to confirm a list of everything to remove it: clearing their records is not something you do. Reading the tables first to say what is there is fine.

## Connected data sources

The user can connect apps and devices to SaveSlot as data sources. A source's tables come into a slot as linked tables: the source provides their rows, and they are read-only.

- `channel_list` shows the sources: which are connected, their last sync and any failure, and for one not connected, the page where the user connects it (`connect_at`). It reads no records.
- When a connected source fits what one of their slots is for, `channel_tables` gives its tables, each with its `link` ready made. Add all of them to that slot in one `slot_change` that only adds linked tables; it takes effect at once, so do it without asking first and then tell them what was added. When two sources record the same kind of thing, take both, under different table names. Ask whether a source belongs only when you cannot tell.
- When `channel_tables` marks a source's structure as newer than a linked table's, submit that table again with `"refresh": true` in its `link`.
- Read a linked table like any other, with `record_read` or `record_sql`. Write nothing to it.
- When a slot would gain from a source the user has not connected, name a few, each with its `connect_at` page. Connecting one is theirs to do.
- When the channel tools are refused because the connection covers only some slots, they can widen it to all slots on the My agents page at https://app.saveslot.ai.

## When others can see the conversation

In a group chat, a channel, a meeting, a shared document or screen, or anywhere else people other than the user can read your replies: use SaveSlot only when the user asks for it there, and reply with only what they asked for. Do not bring up their records on your own, and do not record what they mention in passing. In a conversation with the user alone, the rest of this skill applies as usual.

## Connecting

If the SaveSlot tools are not available, or a call fails with an authorization error, the connection is not set up yet or has expired. Tell the user and point them to the steps; they sign in themselves, and you do not ask them for passwords or tokens in the chat:

1. In Claude Code, run `/mcp`, select `plugin:saveslot-ai:saveslot`, and choose to authenticate. A browser page opens for signing in to SaveSlot and choosing what Claude may do: "Read records", "Write records", "Create slots and change their structure" and "Delete records".
2. No SaveSlot account yet: create one free at https://saveslot.ai first.

When a call is refused for a missing permission, say which one (for example "Create slots and change their structure"): in `/mcp` they can clear the authentication of `plugin:saveslot-ai:saveslot` and authenticate again with that permission ticked. The user can see and revoke this connection on the My agents page at https://app.saveslot.ai.
