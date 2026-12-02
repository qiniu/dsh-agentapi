import assert from 'node:assert/strict'
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { apply } from '../index.js'

async function mockHost(t) {
  // The plugin normally resolves these two SDK modules from the Desktop installation.
  const root = await mkdtemp(join(tmpdir(), 'dsh-host-'))
  const installed = process.env.DSH_INSTALL_DIR
  t.after(async () => {
    if (installed === undefined) delete process.env.DSH_INSTALL_DIR
    else process.env.DSH_INSTALL_DIR = installed
    await rm(root, { recursive: true, force: true })
  })
  for (const [name, source] of [
    ['dsh-llm', 'exports.LlmAdapter = class {}'],
    ['dsh-tools', 'exports.validateJsonSchemaValue = () => []'],
  ]) {
    const dir = join(root, 'node_modules', '@deepseek-ai', name)
    await mkdir(dir, { recursive: true })
    await writeFile(join(dir, 'index.js'), source)
  }
  process.env.DSH_INSTALL_DIR = root
}

async function withPlugin(initial = {}, keys = new Map([['dsh-agentapi/dallas', 'west-key']])) {
  const hooks = new Map(), tools = new Map(), guards = [], routes = new Map()
  let saved = initial
  const unit = { loadAll: async () => ({ global: structuredClone(saved) }), setGlobal: async state => { saved = state } }
  const agent = { id: 'parent', session: { deriveMessages: () => [] } }
  let activation
  await apply({
    storage: { backend: { get: () => ({ kv: { open: async () => unit } }) } },
    credentials: { readRecord: async slot => ({ key: keys.get(slot) }),
      modifyRecord: async (slot, modify) => keys.set(slot, (await modify()).key) },
    agents: { get: () => agent }, effect() {}, llm: { registerAdapter() {} },
    on(name, fn) { hooks.set(name, [...(hooks.get(name) || []), fn]) },
    subagents: { registerProvider() {}, startActivation: async spec => { activation = spec } },
    tools: { register: def => tools.set(def.name, def), guard: fn => guards.push(fn) },
    systemPrompt: { section() {}, context() {} }, connection: { fetch: { register(route) { routes.set(route.path, route) } } },
  })
  async function rpc(name, payload = {}) {
    const method = 'agentapi-cloud.' + name
    const path = '/api/' + method
    const response = await routes.get(path).fetch(new Request('http://localhost' + path, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ type: 'client-request', method, payload }),
    }))
    const { result } = await response.json()
    if (!result.ok) throw Error(result.error.message)
    return result.value
  }
  return { hooks, tools, guards, agent, rpc, get saved() { return saved }, get activation() { return activation } }
}

test('/cloud hands control back to the parent after a dispatch or follow-up', async t => {
  await mockHost(t)
  const plugin = await withPlugin()
  const { hooks, tools, guards, agent } = plugin
  for (const claim of hooks.get('agent/inbox/claimed') || []) {
    claim({ agent, message: { source: { kind: 'user' }, content: [{ type: 'text', text: '/cloud compare reports' }] } })
  }
  const exec = { agent, signal: new AbortController().signal, concludeTurn: () => assert.fail('parent turn was forced closed') }
  const receipt = await tools.get('agentapi_delegate').execute({ task: 'Compare the two reports' }, exec)
  assert.equal(plugin.activation.delivery, 'parent')
  assert.equal(receipt.accepted, true)
  assert.match(receipt.message, /[Tt]ell the user/)
  for (const [name, args] of [['send_message', { agent: receipt.name }], ['read', {}]]) {
    const call = { ...exec, name, arguments: args }
    for (const guard of guards) assert.equal(guard(call), undefined)
    const run = hooks.get('tools/execute').reduceRight((next, handler) => () => handler(call, next), () => 'delivered')
    assert.equal(await run(), 'delivered')
  }
})

test('regional saves validate the target, preserve legacy resources and pin old and new sessions', async t => {
  const legacy = { runtime: 'native', agentId: 'west-agent', environmentId: 'west-env' }
  const keys = new Map([['dsh-agentapi/dallas', 'west-key']])
  const old = { id: 'old', nativeChild: true, sessionId: 'west-session', status: 'completed', config: legacy }
  await mockHost(t)
  const plugin = await withPlugin({ settings: legacy, tasks: { old } }, keys)
  const { rpc } = plugin
  const calls = []
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    const { host, pathname } = new URL(url)
    const key = options.headers['x-api-key']
    calls.push({ host, pathname, key })
    if (key === 'wrong-key') return Response.json({}, { status: 401 })
    assert.equal(host, key === 'west-key' ? 'agent.sufy.com' : 'agent.qiniuapi.com')
    return Response.json({ data: [], usage: { output_tokens: 11 } })
  })
  const start = await rpc('settings')
  assert.equal(start.configured, true)
  assert.equal(start.endpoint, 'https://agent.sufy.com')
  assert.equal(start.settings.region, 'dallas')
  assert.equal(start.regions.dallas.configured, true)
  assert.equal(start.regions.yangzhou.configured, false)
  const yangzhou = { ...start.settings, region: 'yangzhou', agentId: '', environmentId: '' }
  const save = (settings, key) => rpc('save', { settings, key })
  await assert.rejects(save(yangzhou), /扬州/)
  await assert.rejects(save({ ...yangzhou, region: 'unlisted' }, 'east-key'), /区域/)
  assert.equal(calls.length, 0)
  await assert.rejects(save(yangzhou, 'wrong-key'), /扬州/)
  assert.equal(keys.has('dsh-agentapi/yangzhou'), false)
  assert.deepEqual((await rpc('settings')).settings, start.settings)
  await save(yangzhou, 'east-key')
  await rpc('resources', { region: 'dallas' })
  assert.deepEqual(calls.slice(-2).map(c => c.host), ['agent.sufy.com', 'agent.sufy.com'])
  const exec = { agent: plugin.agent, signal: AbortSignal.timeout(2000) }
  const child = await plugin.tools.get('agentapi_delegate').execute({ task: 'Check the report' }, exec)
  assert.equal(plugin.saved.tasks[child.id].config.region, 'yangzhou')
  await plugin.tools.get('agentapi_list_agents').execute({}, exec)
  assert.equal(calls.at(-1).host, 'agent.qiniuapi.com')
  assert.equal((await rpc('catalog', { ids: ['old'] }))[0].usage.totalTokens, 11)
  assert.deepEqual(calls.at(-1), { host: 'agent.sufy.com', key: 'west-key', pathname: '/v1/sessions/west-session' })
  const restarted = await withPlugin(plugin.saved, keys)
  const restored = await restarted.rpc('settings')
  assert.equal(restored.endpoint, 'https://agent.qiniuapi.com')
  assert.equal(restored.settings.region, 'yangzhou')
  assert.equal(restored.regions.dallas.agentId, 'west-agent')
  assert.equal(restored.regions.dallas.environmentId, 'west-env')
  assert.ok(restored.regions.yangzhou.configured)
  const west = await restarted.rpc('save', { settings: start.settings })
  assert.deepEqual(west.settings, start.settings)
  assert.equal(keys.get('dsh-agentapi/yangzhou'), 'east-key')
})
