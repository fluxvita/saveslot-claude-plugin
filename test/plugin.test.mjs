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

test('start-tracking creates a slot only after the user agrees, and progress-review only reads', () => {
  assert.match(skills['start-tracking'], /Create it only after the user agrees/)
  assert.match(skills['progress-review'], /It only reads: nothing is recorded or changed/)
  assert.doesNotMatch(skills['progress-review'], /saveslot_(write|schema_draft|resolve)/)
  assert.match(skills['progress-review'], /report the numbers it returns rather than adding rows up yourself/i)
  assert.match(skills['progress-review'], /saveslot_today\(\)/)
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
