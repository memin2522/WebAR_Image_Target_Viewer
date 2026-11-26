import { test, describe, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, mkdtempSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

// --- Minimal browser stand-ins ------------------------------------------------
const makeElement = (tag) => {
  const listeners = {}
  const el = {
    tag, id: '', style: {}, attributes: {}, textContent: '', innerHTML: '', removed: false,
    setAttribute(name, value) { this.attributes[name] = value },
    addEventListener(name, fn) { listeners[name] = fn },
    click() { listeners.click && listeners.click() },
    remove() { this.removed = true; doc.body.children = doc.body.children.filter((c) => c !== this) },
  }
  return el
}
const doc = {
  body: { children: [], appendChild(el) { this.children.push(el) } },
  createElement: makeElement,
  listeners: {},
  addEventListener(name, fn) { this.listeners[name] = fn },
  removeEventListener(name) { delete this.listeners[name] },
  querySelectorAll: () => [],
  getElementById: () => null,
  visibilityState: 'visible',
}
globalThis.document = doc
globalThis.window = { location: { href: 'http://localhost/' }, dispatchEvent: () => {} }
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'UA' }, configurable: true })

beforeEach(() => { doc.body.children = []; doc.listeners = {} })

const { backButtonPipelineModule } = await import('../src/modules/back-button.js')
const { targetPromptPipelineModule } = await import('../src/modules/target-prompt.js')
const { keepAwakePipelineModule } = await import('../src/modules/keep-awake.js')
const { fpsCounterPipelineModule } = await import('../src/modules/fps-counter.js')
const { createRegister } = await import('../src/register.js')

describe('back button', () => {
  test('is not created when the URL is empty', () => {
    const mod = backButtonPipelineModule('')
    mod.onStart()
    assert.equal(doc.body.children.length, 0)
  })

  test('navigates to the configured URL and is removed on detach', () => {
    const mod = backButtonPipelineModule('https://example.test/home')
    mod.onStart()
    const [button] = doc.body.children
    assert.equal(button.id, 'backButton')
    assert.equal(button.attributes['aria-label'], 'Regresar')
    button.click()
    assert.equal(window.location.href, 'https://example.test/home')
    mod.onDetach()
    assert.ok(button.removed)
  })
})

describe('target prompt', () => {
  test('is visible until the image is found and comes back when it is lost', () => {
    const mod = targetPromptPipelineModule()
    mod.onStart()
    const [prompt] = doc.body.children
    assert.equal(prompt.textContent, 'Apunta a la imagen')
    assert.equal(prompt.style.opacity, '1')
    mod.onImageFound()
    assert.equal(prompt.style.opacity, '0')
    mod.onImageLost()
    assert.equal(prompt.style.opacity, '1')
  })
})

describe('keep awake', () => {
  test('requests a screen wake lock and releases it on detach', async () => {
    let released = false
    navigator.wakeLock = { request: async (type) => { assert.equal(type, 'screen'); return { release: async () => { released = true } } } }
    const mod = keepAwakePipelineModule()
    mod.onStart()
    await new Promise((r) => setImmediate(r))
    assert.ok(doc.listeners.visibilitychange)
    mod.onDetach()
    assert.ok(released)
    assert.equal(doc.listeners.visibilitychange, undefined)
    delete navigator.wakeLock
  })

  test('does nothing when the browser has no Wake Lock API', () => {
    const mod = keepAwakePipelineModule()
    assert.doesNotThrow(() => mod.onStart())
  })
})

describe('fps counter', () => {
  test('shows a placeholder and then the measured frame rate', () => {
    let now = 1000
    globalThis.performance = { now: () => now }
    const mod = fpsCounterPipelineModule()
    mod.onStart()
    const [label] = doc.body.children
    assert.equal(label.textContent, '-- fps')
    mod.onUpdate()               // first frame starts the 500 ms window
    for (let i = 0; i < 25; i++) { now += 20; mod.onUpdate() }
    // 26 frames in 500 ms
    assert.equal(label.textContent, '52 fps')
  })
})

describe('register', () => {
  test('is disabled when the URL is empty', () => {
    let calls = 0
    createRegister({ url: '', interactive: 'a', target: 'b', fetchFn: () => calls++, userAgent: 'UA' })('s')
    assert.equal(calls, 0)
  })

  test('posts interactive, target, session, device and os', () => {
    let request
    const register = createRegister({
      url: 'http://localhost:3000/api/register', interactive: 'viewer', target: 'main-target',
      fetchFn: (url, options) => { request = { url, options } }, userAgent: 'Mozilla/5.0 (iPhone) Mobile',
    })
    register('session-1')
    assert.equal(request.url, 'http://localhost:3000/api/register')
    assert.equal(request.options.method, 'POST')
    assert.deepEqual(JSON.parse(request.options.body), {
      interactive: 'viewer', target: 'main-target', session: 'session-1', device: 'mobile', os: 'Mozilla/5.0 (iPhone) Mobile',
    })
  })
})

describe('configuration and assets', () => {
  test('defaults: no back button and no registration', async () => {
    const { config } = await import('../src/config.js')
    assert.deepEqual(config, { backButtonUrl: '', registerUrl: '', interactiveId: 'image-target-viewer', targetId: 'main-target' })
  })

  test('image target data and the model referenced by the scene exist', () => {
    const target = JSON.parse(readFileSync(join(root, 'image-targets/main-target.json'), 'utf8'))
    assert.equal(target.name, 'main-target')
    for (const file of Object.values(target.resources)) assert.ok(existsSync(join(root, 'image-targets', file)), file)
    const scene = readFileSync(join(root, 'src/.expanse.json'), 'utf8')
    assert.ok(scene.includes('"main-target"'))
    for (const [, asset] of scene.matchAll(/"asset": "([^"]+)"/g)) assert.ok(existsSync(join(root, 'src', asset)), asset)
  })

  test('env.sh writes assets/env.js from environment variables', () => {
    const out = join(mkdtempSync(join(tmpdir(), 'env-')), 'env.js')
    execFileSync('sh', [join(root, 'docker/env.sh')], {
      env: { PATH: process.env.PATH, APP_ENV_FILE: out, BACK_BUTTON_URL: 'https://example.test', REGISTER_TARGET_ID: "it's" },
    })
    const fakeWindow = {}
    new Function('window', readFileSync(out, 'utf8'))(fakeWindow)
    assert.deepEqual(fakeWindow.APP_ENV, {
      BACK_BUTTON_URL: 'https://example.test', REGISTER_API_URL: '', REGISTER_INTERACTIVE_ID: 'image-target-viewer', REGISTER_TARGET_ID: "it's",
    })
  })
})
