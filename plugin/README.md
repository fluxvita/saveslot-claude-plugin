# SaveSlot for Claude

SaveSlot for Claude connects Claude to the user's [SaveSlot](https://saveslot.ai): their long-term records of spending, budgets, workouts, body measurements, meals, sleep, tasks and anything else they track. Every AI agent the user connects (Claude, ChatGPT, Codex and others) reads and updates the same copy, and each value keeps its sources and history.

Use it to ask about your own numbers and progress, get reviews and plans built on your own data, record what you did, and start tracking something new, all in plain language.

Spending and budget summaries are for information only. They are not professional financial advice.

## What you can do

- Ask about your own records: "what did I spend on food this month?", "when did I last run?".
- Get a review or a plan built on them: a monthly spending review against your budget, a training plan from last month's workouts.
- Record, correct or undo entries by saying what happened.
- See how a record came to be: who recorded or changed it, what it was before, and the words or files it rests on.
- Go through what waits for your decision, such as two agents recording different values for the same thing.
- Start tracking something new: ask for it, and Claude sets up the tables and fields (from one of SaveSlot's guides when one fits) and says what it set up.
- Bring in data from apps and devices you connected to SaveSlot: their tables join the slot they fit, read-only.

## Included skills

- `saveslot`: when SaveSlot fits, how Claude reads and records, and how to connect.
- `start-tracking`: set up a new kind of record when you ask for one.
- `progress-review`: a review, recap or plan built on your records. It only reads.

## Setup

1. Install the plugin: `/plugin install saveslot-ai --marketplace fluxvita/saveslot-claude-plugin`.
2. Run `/mcp`, select `plugin:saveslot-ai:saveslot` and authenticate.
3. In the browser page that opens, sign in to SaveSlot (or create a free account) and choose what Claude may do.
4. Ask "what is in my SaveSlot?", or "I want to start tracking my runs" on a new account.

The sign-in page offers these permissions: "Read records" (required), "Write records", "Create slots and change their structure" and "Delete records". Claude can do only what you tick; to change them later, clear the authentication in `/mcp` and authenticate again.

The plugin uses the hosted SaveSlot MCP server, `https://api.saveslot.ai/mcp`, configured in `.mcp.json`. The file holds no key or secret. It needs SaveSlot 0.5 or later, which the hosted server runs.

## What Claude does with your records

- **Reads** them when you ask about your own numbers, progress or past, or want a plan or summary built on them.
- **Records** what you ask it to record or correct. When you mention a new fact that fits one of your tables ("lunch was 38"), it records it without asking first, because you set up that table to keep such facts, and ends its reply with one line saying what it recorded, so you can have it changed or undone. When your words leave out something the record needs, it asks. A fact that fits none of your tables is not recorded.
- **Never records** what you only ask about, suppose or chat about, or what it inferred and you did not say.
- **Creates a new tracker** when you ask it to start tracking something, from one of SaveSlot's guides when one fits, and then says its tables, fields and units, so you can have them changed. When you only mention something no table fits, it adds no table; it may ask whether you want to start keeping it. It asks before a change to your tables that you did not ask for.
- **Adds connected data sources**: when an app or device you connected to SaveSlot fits one of your slots, it adds that source's tables to the slot, read-only, and tells you what it added. It names sources you could connect, with their connect page; connecting one is up to you.
- **Pending items**: when something waits for your decision, it tells you and resolves it as you decide; what only you can confirm, it hands to you.
- **In group chats**, channels, meetings and anywhere else other people can read the replies, it uses SaveSlot only when you ask for it there, and replies with only what you asked for.

## Safety

- There is no bulk delete. Claude removes only entries you name one by one in your message; it does not draw up a list for you to OK. To clear a table or your whole account, use https://app.saveslot.ai.
- Deleting comes in three kinds: a wrong record is revoked; "undo that" puts back what one change did; "forget what I told you" shows what would be removed first, and removes it only once you agree, with the "Delete records" permission. That removal can be cancelled for 24 hours.
- A change keeps the earlier value in the record's history.
- The plugin holds no data and runs nothing on your machine: no hooks, commands, scripts or local servers. Claude calls the SaveSlot server only when it uses a SaveSlot tool, with the token from your sign-in.
- You can see and revoke the connection on the My agents page at https://app.saveslot.ai.

## Known limitations

- Only a connection with "Create slots and change their structure" that can see every slot can create a new slot or add a data source's tables.
- Tables from a connected data source are read-only: correct their values in the source.
- Reviews cover only what was recorded: a day with no entries is a gap, not a zero.

## Example prompts

- "How much did I spend on eating out this month, and how does that compare with last month?"
- "Did 5×5 squats at 80 kg today."
- "Give me a weekly review of my training."
- "I want to start tracking my blood pressure."
- "The 38 for lunch yesterday was wrong, it was 42."
- "Is anything waiting for my decision?"
- "Which data sources have I connected, and when did each last sync?"

## Privacy and support

- Privacy policy: https://saveslot.ai/privacy
- Consumer Health Data Privacy Policy: https://saveslot.ai/health-privacy/
- Terms: https://saveslot.ai/terms
- Support: https://saveslot.ai/support or support@saveslot.ai

License: Apache-2.0.
