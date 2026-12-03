# Changelog

## 0.3.0

- Two skills for whole tasks: `start-tracking` sets up a new kind of record with the user's agreement (and is where an empty SaveSlot starts), and `progress-review` builds a review or plan on the user's records, only reading. The `saveslot` skill points to them.
- The plugin's description and README in `plugin/` say what Claude does with the records, including that a fact the user only mentions is recorded after they agree, and give example prompts, safety rules and limits.

## 0.2.0

- In a group chat, a channel, a meeting or anywhere else people other than the user can read the replies, the skill uses SaveSlot only when the user asks for it there, and replies with only what they asked for.

## 0.1.0

- First release: the SaveSlot MCP server (`https://api.saveslot.ai/mcp`, OAuth sign-in) and a `saveslot` skill that says when SaveSlot fits, when to read, and when to offer to record.
