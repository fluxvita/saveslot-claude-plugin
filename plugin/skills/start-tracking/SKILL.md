---
name: start-tracking
description: Start keeping a new kind of record in the user's SaveSlot, such as expenses, workouts, weight, medication, reading, job applications or a project's tasks. Use when the user wants to start tracking, logging or keeping a record of something that none of their SaveSlot tables holds yet, asks whether SaveSlot can keep such a record, or their SaveSlot is empty and they ask how to begin.
---

# Start tracking something new

Sets up a place in SaveSlot for a new kind of record the user asked to keep, so every agent they use can record and answer from it.

## Tools

- `slot_list`: the slots and tables the user already has.
- `skill_read`: SaveSlot's guides to keeping a kind of record (spending, workouts, job search, projects and more); list them, then read the one that fits.
- `slot_create`: create the new slot.
- `slot_definition`, `slot_change`: add a table to a slot the user already has.
- `record_write`: record the first entries the user gave, after the slot exists.
- `channel_list`, `channel_tables`: when the user says the data comes from an app or device they connected to SaveSlot, find that source and its tables.

## Steps

1. **Look first.** Read the user's slots with `slot_list`. If an existing table already fits, say which one, and record there; nothing new is needed. If a slot they have covers it but no table there fits, read it with `slot_definition`, add the table with `slot_change`, and record there.
2. **Look for a guide.** Call `skill_read` to list SaveSlot's guides. If one fits what the user described, read it and create the slot it describes. Otherwise draft the smallest slot that holds what they described: one or two tables, only the fields needed, each quantity with its unit (kg, minutes, the currency they used), a one-sentence description of what it records and what not, and the time zone (ask if it is unknown; do not guess). Name things in the user's words.
3. **Create it when they asked for it.** When the user asked to track this kind of thing or to keep a first entry ("start tracking my runs", "I spent 38 on lunch, start tracking my food spending"), create the slot with `slot_create`; it takes effect at once. Ask first only when it is unclear they want it kept (a passing mention, a question such as "can SaveSlot track…?", a supposition), or when something that changes the shape is open, such as one currency or several. Show a plan before creating only when they ask to see one.
4. **Record what they already said.** If the user gave entries while asking, record them with `record_write` once the slot exists.
5. **Bring in a connected source.** When they said the data comes from an app or device they connected, look it up with `channel_list`; once the slot exists, add that source's tables to it as linked tables, as the `saveslot` skill's "Connected data sources" says, and name them among what was set up.
6. **Say what was set up**, so they can ask for changes: the slot's name, its tables, their fields in plain words with units, and the entries recorded.

When `slot_create` is refused for a missing permission, tell the user it needs "Create slots and change their structure", which they can grant as the `saveslot` skill's Connecting section says. When it is refused because the connection covers only some slots, they can widen it to all slots on the My agents page at https://app.saveslot.ai.

## Output

After creating: one or two short lines, for example "Started a runs log: one table of runs with date, distance (km) and time (minutes). Recorded today's 5 km in 28 minutes." Then an example of how to record in it ("tell me 'ran 5 km in 28 minutes'"), and that anything can be changed by telling you.

When the request is open ("My SaveSlot is empty. Where do I start?"): offer three or four concrete things to start with and ask which one.

## Guardrails

- Record only what the user said: no invented dates, amounts or statuses.
- Nothing is set up or recorded for what they only ask about, suppose or chat about.

## Examples

- "I want to start tracking my runs."
- "Help me keep a log of what I spend on the kids."
- "Can SaveSlot track my blood pressure readings?"
- "My SaveSlot is empty. Where do I start?"

## Not for

- Facts that fit a table the user has: record them as the `saveslot` skill says.
- Questions about records the user has: the `saveslot` skill, or `progress-review` for a review or plan.
