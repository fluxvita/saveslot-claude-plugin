# SaveSlot for Claude

SaveSlot for Claude connects Claude to the user's [SaveSlot](https://saveslot.ai): their long-term records of spending, budgets, workouts, body measurements, meals, sleep, tasks and anything else they track. Every AI agent the user connects (Claude, ChatGPT, Codex and others) reads and updates the same copy, and each value keeps its sources and history.

Use it to ask about your own numbers and progress, get reviews and plans built on your own data, record what you did, and start tracking something new, all in plain language.

## What you can do

- Ask about your own records: "what did I spend on food this month?", "when did I last run?".
- Get a review or a plan built on them: a monthly spending review against your budget, a training plan from last month's workouts.
- Record, correct or undo entries by saying what happened.
- Start tracking something new: Claude drafts the tables and fields, and creates them once you agree.

## Included skills

- `saveslot`: when SaveSlot fits, how Claude reads and records, and how to connect.
- `start-tracking`: set up a new kind of record, with your agreement.
- `progress-review`: a review, recap or plan built on your records. It only reads.

## Setup

1. Install the plugin: `/plugin install saveslot-ai --marketplace fluxvita/saveslot-claude-plugin`.
2. Run `/mcp`, select `plugin:saveslot-ai:saveslot` and authenticate.
3. In the browser page that opens, sign in to SaveSlot (or create a free account) and choose what Claude may do.
4. Ask "what is in my SaveSlot?", or "I want to start tracking my runs" on a new account.

The plugin uses the hosted SaveSlot MCP server, `https://api.saveslot.ai/mcp`, configured in `.mcp.json`. The file holds no key or secret.

## What Claude does with your records

- **Reads** them when you ask about your own numbers, progress or past, or want a plan or summary built on them.
- **Records** what you ask it to record or correct. When you mention a new fact that fits one of your tables ("lunch was 38"), it records it without asking first, because you set up that table to keep such facts, and ends its reply with one line saying what it recorded, so you can have it changed or undone. When your words leave out something the record needs, it asks. A fact that fits none of your tables is not recorded.
- **Never records** what you only ask about, suppose or chat about, or what it inferred and you did not say.
- **Creates new tables** only after you agree to the draft it shows you.
- **In group chats**, channels, meetings and anywhere else other people can read the replies, it uses SaveSlot only when you ask for it there, and replies with only what you asked for.

## Safety

- There is no bulk delete. Claude undoes only entries you name, after you confirm the list. To clear a table or your whole account, use https://app.saveslot.ai.
- A change keeps the earlier value in the record's history.
- The plugin holds no data and runs nothing on your machine: no hooks, commands, scripts or local servers. Claude calls the SaveSlot server only when it uses a SaveSlot tool, with the token from your sign-in.
- You can see and revoke the connection on the Agents page at https://app.saveslot.ai.

## Known limitations

- Only a connection that can see every slot can create a new slot.
- Reviews cover only what was recorded: a day with no entries is a gap, not a zero.

## Example prompts

- "How much did I spend on eating out this month, and how does that compare with last month?"
- "Did 5×5 squats at 80 kg today."
- "Give me a weekly review of my training."
- "I want to start tracking my blood pressure."
- "The 38 for lunch yesterday was wrong, it was 42."

## Privacy and support

- Privacy policy: https://saveslot.ai/privacy
- Consumer Health Data Privacy Policy: https://saveslot.ai/health-privacy/
- Terms: https://saveslot.ai/terms
- Support: https://saveslot.ai/support or support@saveslot.ai

License: Apache-2.0.
