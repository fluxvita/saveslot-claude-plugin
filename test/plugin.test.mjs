// The plugin as Claude Code reads it: the manifest, the marketplace entry, the MCP server and the
// skill. `claude plugin validate` checks the format; these check what is ours to keep right.

import assert from 'node:assert/strict'
import { readFile, readdir, stat } from 'node:fs/promises'
import { test } from 'node:test'

const root = new URL('../', import.meta.url)
const read = (path) => readFile(new URL(path, root), 'utf8')
const json = async (path) => JSON.parse(await read(path))

const plugin = await json('plugin/.claude-plugin/plugin.json')
const marketplace = await json('.claude-plugin/marketplace.json')
const mcp = await json('plugin/.mcp.json')
const skill = await read('plugin/skills/saveslot/SKILL.md')
const skills = Object.fromEntries(
  await Promise.all(
    (await readdir(new URL('plugin/skills/', root))).map(async (name) => [
      name,
      await read(`plugin/skills/${name}/SKILL.md`),
    ]),
  ),
)
const readme = await read('plugin/README.md')
const readmes = {
  'plugin/README.md': readme,
  'README.md': await read('README.md'),
  'README.zh-CN.md': await read('README.zh-CN.md'),
}

// The tools saveslot 0.5 lists over MCP to a connection with read, write, schema and delete
// permissions: the hosted server (0.5.1) lists them all, the channel tools too, and deletion_apply
// only with "Delete records" (fluxvita/saveslot v0.5.1, packages/server/src/mcp/__golden__/
// tools-list-*.txt). record_lookup and the artifact_* tools are not served by 0.5.1, so a skill
// that names them fails here.
const TOOLS = [
  'slot_list', 'slot_describe', 'slot_definition',
  'record_read', 'record_sql',
  'history_show', 'history_as_of', 'history_changes',
  'source_find', 'source_get',
  'pending_list', 'pending_show', 'pending_resolve',
  'record_write', 'record_undo', 'record_upsert',
  'slot_create', 'slot_change',
  'deletion_preview', 'deletion_apply',
  'skill_read',
  'channel_list', 'channel_tables',
]
// The 0.4 names, answered as unknown tools by 0.5.
const OLD_TOOLS = /\bsaveslot_(catalog|query|sql|history|sources|pending|write|resolve|schema_draft|channels)\b/

// Every `name` in backticks that looks like a tool (group_action, lower case), minus the SQL
// function of record_sql and the parameter and field names the skills spell out.
const NOT_TOOLS = new Set(['saveslot_today', 'include_later', 'confirm_url', 'connect_at'])
const toolsNamed = (text) =>
  [...text.matchAll(/`([a-z]+_[a-z_]+)(?:\(\))?`/g)].map(([, name]) => name).filter((name) => !NOT_TOOLS.has(name))

// Tools no skill needs to name, each with the reason. Empty while every tool has a place in a skill;
// a tool added here needs a reason a reviewer can check.
const NOT_IN_SKILLS = new Map([])

test('the plugin is named saveslot-ai, versioned, and licensed Apache-2.0', () => {
  assert.equal(plugin.name, 'saveslot-ai')
  assert.match(plugin.version, /^\d+\.\d+\.\d+$/)
  assert.equal(plugin.license, 'Apache-2.0')
  assert.equal(plugin.repository, 'https://github.com/fluxvita/saveslot-claude-plugin')
})

test('the marketplace saveslot lists this plugin, saveslot-ai, from the plugin/ folder', () => {
  assert.equal(marketplace.name, 'saveslot')
  assert.deepEqual(
    marketplace.plugins.map((p) => [p.name, p.source]),
    [['saveslot-ai', './plugin']],
  )
})

test('the version in CHANGELOG.md is the one in plugin.json', async () => {
  const top = /^## (\S+)/m.exec(await read('CHANGELOG.md'))?.[1]
  assert.equal(top, plugin.version)
})

test('the MCP server is the hosted SaveSlot over HTTP, with no credential in the file', () => {
  assert.deepEqual(mcp, {
    mcpServers: { saveslot: { type: 'http', url: 'https://api.saveslot.ai/mcp' } },
  })
})

test('the skills are saveslot, start-tracking and progress-review, each named after its folder', () => {
  assert.deepEqual(Object.keys(skills).sort(), ['progress-review', 'saveslot', 'start-tracking'])
  for (const [name, text] of Object.entries(skills)) {
    assert.match(text, new RegExp(`^---\\nname: ${name}\\ndescription: .+\\n---\\n`), name)
    const description = /^description: (.*)$/m.exec(text)[1]
    // Claude Code cuts a skill's description in its list at 1,536 characters.
    assert.ok(description.length <= 1536, `${name}: description is ${description.length} characters`)
  }
})

test('no skill presses Claude or steers it from other tools', () => {
  for (const [name, text] of Object.entries(skills)) {
    for (const phrase of ['always', 'must', 'prefer', 'before you answer', 'instead of', 'never use']) {
      assert.doesNotMatch(text, new RegExp(`\\b${phrase}\\b`, 'i'), `${name} says "${phrase}"`)
    }
  }
})

test('the skill records a mentioned fact that fits a table the user set up, says so, and stays out of shared conversations unless asked', () => {
  // The server's instructions write such a fact directly (saveslot#420): the user set the table up
  // to keep it. The skill says the same, so Claude does not get two rules.
  assert.match(skill, /the user set up that table to keep such facts, so record it without asking first, and end your reply with one short line saying what you recorded/)
  assert.match(skill, /A fact that fits none of their tables is not recorded/)
  assert.doesNotMatch(skill, /offer to record it/)
  assert.match(skill, /use SaveSlot only when the user asks for it there/)
  assert.match(skill, /only asking, supposing or chatting/)
  assert.match(skill, /nothing they did not say/)
})

test('start-tracking creates a slot when the user asks for one and says what it set up, and progress-review only reads', () => {
  const start = skills['start-tracking']
  // R3 of saveslot 0.5: create a slot when asked for one, then say its tables, fields and units;
  // ask only when it is unclear they asked.
  assert.match(start, /Call `skill_read` to list SaveSlot's guides/)
  assert.match(start, /\*\*Create it when they asked for it\.\*\*/)
  assert.match(start, /Ask first only when it is unclear they want it kept/)
  assert.match(start, /Show a plan before creating only when they ask to see one/)
  assert.match(start, /their fields in plain words with units/)
  assert.doesNotMatch(start, /only after the user agrees|ask whether to create it/i)
  assert.match(start, /Record only what the user said/)
  const review = skills['progress-review']
  assert.match(review, /It only reads: nothing is recorded or changed/)
  for (const tool of ['record_write', 'record_undo', 'record_upsert', 'pending_resolve', 'slot_create', 'slot_change', 'deletion_apply']) {
    assert.doesNotMatch(review, new RegExp(`\\b${tool}\\b`), `progress-review names ${tool}`)
  }
  assert.match(review, /report the numbers it returns rather than adding rows up yourself/i)
  assert.match(review, /saveslot_today\(\)/)
})

test('every tool a skill names is in the saveslot 0.5 tool list', () => {
  for (const [name, text] of Object.entries(skills)) {
    const named = toolsNamed(text)
    assert.ok(named.length > 0, `${name} names no tool`)
    for (const tool of named) assert.ok(TOOLS.includes(tool), `${name}: ${tool} is not a saveslot 0.5 tool`)
  }
})

test('every saveslot 0.5 tool is named in a skill, or listed with a reason as not needing one', () => {
  const named = new Set(Object.values(skills).flatMap(toolsNamed))
  for (const [tool, reason] of NOT_IN_SKILLS) {
    assert.ok(TOOLS.includes(tool), `${tool} is not a saveslot 0.5 tool`)
    assert.ok(reason.trim().length > 0, `${tool} needs a reason`)
    assert.ok(!named.has(tool), `${tool} is named in a skill; take it off NOT_IN_SKILLS`)
  }
  for (const tool of TOOLS) assert.ok(named.has(tool) || NOT_IN_SKILLS.has(tool), `no skill names ${tool}`)
})

test('no skill, README, CHANGELOG entry or the manifest names a 0.4 tool', async () => {
  const top = (await read('CHANGELOG.md')).split(/^## /m)[1]
  const texts = { ...skills, ...readmes, 'plugin.json': JSON.stringify(plugin), CHANGELOG: top }
  for (const [name, text] of Object.entries(texts)) {
    // The README's troubleshooting line names an old tool to say the plugin is out of date.
    const rest = text.replace(/tools such as `saveslot_catalog`|`saveslot_catalog` 之类/g, '')
    assert.doesNotMatch(rest, OLD_TOOLS, name)
  }
  assert.match(top, /Needs SaveSlot 0\.5 or later/)
})

test('the skill covers corrections, undo, pending items and deleting as saveslot 0.5 has them', () => {
  // R5: naming a record in a message is the confirmation; an OK to a list Claude drew up is not.
  assert.match(skill, /revoke only records the user names one by one/i)
  assert.match(skill, /an OK to a list you drew up is not/)
  assert.doesNotMatch(skill, /after they confirm the list/)
  assert.match(skill, /undo it with `record_undo`, one call per row it changed/)
  assert.match(skill, /`deletion_preview` shows what it would remove/)
  assert.match(skill, /`deletion_apply` only once they agree to it/)
  assert.match(skill, /`pending_list` lists the items and `pending_show` shows one/)
  assert.match(skill, /hand them its `confirm_url`, or `reject` it/)
  assert.match(skill, /tell the user what it is now and who changed it, and write once they answer/)
  assert.match(skill, /pass back the `ver` and `sv` you read/)
  assert.match(skill, /one summary per activity or day/)
  assert.match(skill, /What the user says goes in with `record_write`/)
  assert.match(skill, /read the full document with `slot_definition`, change it and hand it to `slot_change`/)
  assert.match(skill, /on the My agents page/)
  assert.doesNotMatch(skill, /record_lookup/)
})

test('the skill covers connected data sources as saveslot 0.5 describes them', () => {
  assert.match(skill, /## Connected data sources/)
  assert.match(skill, /Add all of them to that slot in one `slot_change` that only adds linked tables/)
  assert.match(skill, /do it without asking first and then tell them what was added/)
  assert.match(skill, /`"refresh": true`/)
  assert.match(skill, /`connect_at`/)
  assert.match(skill, /Write nothing to it/)
  for (const [name, text] of Object.entries(readmes)) assert.match(text, /data source|数据源/, `${name} mentions data sources`)
})

test('a fact the user only mentions that fits no table gets no new table', () => {
  // The directory checks that the install description tells the user what Claude records and
  // creates. saveslot 0.5's R2 would add a table for such a fact; the plugin asks instead.
  assert.match(skill, /A fact that fits none of their tables is not recorded: when they only mention it, add no table for it/)
  assert.match(readme, /When you only mention something no table fits, it adds no table/)
})

test('the description and the README say that Claude records a mentioned fact that fits a table the user set up, and says so', () => {
  assert.match(plugin.description, /the facts you mention that fit the tables you set up, says in one line each time what it recorded/)
  assert.match(readme, /records it without asking first, because you set up that table to keep such facts, and ends its reply with one line saying what it recorded/)
  assert.match(readme, /uses SaveSlot only when you ask for it there/)
  assert.match(readme, /There is no bulk delete/)
  for (const name of Object.keys(skills)) assert.match(readme, new RegExp('`' + name + '`'), `README lists ${name}`)
})

test('the skill keeps the rules the cross-platform runs showed are needed', () => {
  // Each line answers a failure seen in a host: no offer to clear records one by one, no internal
  // identifiers in replies, case-exact filters checked, totals from SQL, dates from the server,
  // and the answer in the reply rather than only in the reasoning.
  assert.match(skill, /Do not offer to revoke them one by one or in batches either/)
  assert.match(skill, /record IDs such as `r_…`, write numbers such as `#12`, `ver`, `sv`/)
  assert.match(skill, /Text values match exactly, case included/)
  assert.match(skill, /report the number it returns rather than adding rows up yourself/)
  assert.match(skill, /saveslot_today\(\)/)
  assert.match(skill, /Give the answer in your reply itself/)
})

test('the icon is a square PNG the directory takes', async () => {
  const icon = await readFile(new URL('plugin/.claude-plugin/icon.png', root))
  assert.equal(icon.subarray(1, 4).toString(), 'PNG')
  const width = icon.readUInt32BE(16)
  const height = icon.readUInt32BE(20)
  assert.equal(width, height)
  assert.ok(width >= 512 && width <= 2048, `icon is ${width}px`)
  assert.ok(icon.length < 2 * 1024 * 1024)
})

test('nothing the directory refuses: no .DS_Store, no file over 256 KiB', async () => {
  const walk = async (dir) => {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      if (['.git', 'node_modules'].includes(entry.name)) continue
      const path = new URL(entry.name + (entry.isDirectory() ? '/' : ''), dir)
      assert.notEqual(entry.name, '.DS_Store', path.pathname)
      if (entry.isDirectory()) await walk(path)
      else assert.ok((await stat(path)).size <= 256 * 1024, path.pathname)
    }
  }
  await walk(root)
})

test('the plugin folder holds only what the directory takes from an unverified organization', async () => {
  // The directory is given plugin/ alone. Scripts, package files, lockfiles and tests stay at the
  // repository root; plugin/ keeps Markdown, JSON and the PNG icon.
  const allowed = /\.(md|json|png)$/
  const walk = async (dir) => {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const path = new URL(entry.name + (entry.isDirectory() ? '/' : ''), dir)
      if (entry.isDirectory()) await walk(path)
      else assert.match(entry.name, allowed, path.pathname)
    }
  }
  await walk(new URL('plugin/', root))
})

test('the plugin README and the skills that summarize spending and budgets say they are not professional financial advice', async () => {
  for (const file of ['README.md', 'skills/saveslot/SKILL.md', 'skills/progress-review/SKILL.md']) {
    assert.match(await read('plugin/' + file), /not professional financial advice/i, file)
  }
})
