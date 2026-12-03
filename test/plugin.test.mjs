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

test('the plugin is named saveslot, versioned, and licensed Apache-2.0', () => {
  assert.equal(plugin.name, 'saveslot')
  assert.match(plugin.version, /^\d+\.\d+\.\d+$/)
  assert.equal(plugin.license, 'Apache-2.0')
  assert.equal(plugin.repository, 'https://github.com/fluxvita/saveslot-claude-plugin')
})

test('the marketplace lists this plugin from the plugin/ folder, at the same name', () => {
  assert.equal(marketplace.name, 'saveslot')
  assert.deepEqual(
    marketplace.plugins.map((p) => [p.name, p.source]),
    [['saveslot', './plugin']],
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

test('the skill is named saveslot and says when it fits', () => {
  assert.match(skill, /^---\nname: saveslot\ndescription: .+\n---\n/)
  const description = /^description: (.*)$/m.exec(skill)[1]
  // Claude Code cuts a skill's description in its list at 1,536 characters.
  assert.ok(description.length <= 1536, `description is ${description.length} characters`)
})

test('the skill describes when to use SaveSlot; it does not press Claude or steer from other tools', () => {
  for (const phrase of ['always', 'must', 'prefer', 'before you answer', 'instead of', 'never use']) {
    assert.doesNotMatch(skill, new RegExp(`\\b${phrase}\\b`, 'i'), `the skill says "${phrase}"`)
  }
})

test('the skill offers before recording what the user did not ask to record, and stays out of shared conversations unless asked', () => {
  // The Software Directory Policy (1G) does not allow persistently storing conversation content to
  // build a user profile, and this plugin is reviewed against it: a fact the user only mentions is
  // recorded after they agree. Plugins for hosts outside the directory may record directly.
  assert.match(skill, /offer to record it, in one short question, and record it once they agree/)
  assert.doesNotMatch(skill, /record it without asking first/)
  assert.match(skill, /use SaveSlot only when the user asks for it there/)
  assert.match(skill, /only asking, supposing or chatting/)
  assert.match(skill, /nothing they did not say/)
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
