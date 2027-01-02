import { spawn, spawnSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

import { _android } from '@playwright/test'

import { serve } from '../../docs/scripts/serve.mjs'
import { findDoubledLines } from '../tests/doubled-lines.ts'
import { blocks, exampleGroups, stem } from '../tests/lib.ts'
import { findTightRegions } from '../tests/region-gaps.ts'

const HERE = dirname(fileURLToPath(import.meta.url))
const PORT = 4400
const ORIGIN = `http://localhost:${PORT}`

const sleep = (ms) => new Promise((done) => setTimeout(done, ms))

const PAGES = [
  '/',
  '/components',
  '/components/button',
  '/components/data-table',
  '/foundations/color',
  '/blocks',
  '/blocks/view/view-table',
  '/product-ui/demos/home',
  '/demos/console',
  '/demos/resources',
  '/demos/settings'
]

const ELEMENT = 'element-6066-11e4-a52e-4f735466cecf'
const PAGES_PER_BROWSER = 60
const STARTS = 8

const CLOSED = /has been closed|invalid session|no such (window|frame)|crashed/i
const LOST = /^timeout: *$|execution context was destroyed/i

const DEVICES = {
  android: { driver: 'android' },
  iphone: { driver: 'safari', platform: 'iPhone' },
  ipad: { driver: 'safari', platform: 'iPad' }
}

const ANDROID_SETUP = [
  'settings put global window_animation_scale 0',
  'settings put global transition_animation_scale 0',
  'settings put global animator_duration_scale 0',
  'settings put secure show_ime_with_hard_keyboard 1',
  'pm grant com.android.chrome android.permission.POST_NOTIFICATIONS'
]

const probeTap = () => {
  globalThis.__deviceTap = null
  addEventListener(
    'touchstart',
    (event) => {
      event.preventDefault()
      event.stopPropagation()
      const { clientX, clientY } = event.touches[0]
      globalThis.__deviceTap = { x: clientX, y: clientY, ratio: devicePixelRatio }
    },
    { capture: true, once: true, passive: false }
  )
}

const countClicks = () => {
  globalThis.__deviceClicks = 0
  addEventListener('click', () => (globalThis.__deviceClicks += 1), true)
}

const spot = (selector) => {
  const el = document.querySelector(selector)
  const place = () => {
    const box = el.getBoundingClientRect()
    const view = globalThis.visualViewport
    return {
      x: box.left + box.width / 2 - view.offsetLeft,
      y: box.top + box.height / 2 - view.offsetTop,
      width: view.width,
      height: view.height,
      ratio: devicePixelRatio * view.scale
    }
  }
  const at = place()
  if (at.x > 0 && at.x < at.width && at.y > 0 && at.y < at.height) return at
  el.scrollIntoView({ block: 'center', behavior: 'instant' })
  return place()
}

const RECORDER = `(() => {
  const found = (globalThis.__deviceFindings = []);
  const add = (kind, detail) => found.push({ kind, detail: String(detail).slice(0, 300) });
  addEventListener('error', (event) => {
    if (/^ResizeObserver loop/.test(event.message)) return;
    if (event.message) return add('page-error', event.message);
    const url = event.target && (event.target.currentSrc || event.target.src || event.target.href);
    if (url && String(url).startsWith(location.origin)) add('request', url);
  }, true);
  addEventListener('unhandledrejection', (event) => add('page-error', event.reason && event.reason.message || event.reason));
  for (const level of ['error', 'warn']) {
    const own = console[level];
    console[level] = (...args) => {
      const text = args.map((arg) => arg && arg.message || String(arg)).join(' ');
      if (/hydrat/i.test(text)) add('hydration', text);
      else if (level === 'error') add('console-error', text);
      own.apply(console, args);
    };
  }
  try { localStorage.setItem('azion-ui-docs:theme', 'light') } catch {}
})()`

function withRecorder(html, status) {
  const missing =
    status < 400 ? '' : `;__deviceFindings.push({ kind: 'request', detail: 'status ${status}' })`
  return html.replace(/<head\b[^>]*>/i, (head) => `${head}<script>${RECORDER}${missing}</script>`)
}

const KEEP_ALIVE = 120_000

async function recordingServer() {
  const inner = await serve(0)
  inner.keepAliveTimeout = KEEP_ALIVE
  const upstream = `http://localhost:${inner.address().port}`
  const outer = createServer(async (request, response) => {
    try {
      const answer = await fetch(upstream + request.url, { headers: { 'accept-encoding': '' } })
      const type = answer.headers.get('content-type') ?? ''
      const raw = Buffer.from(await answer.arrayBuffer())
      const body = type.includes('text/html')
        ? Buffer.from(withRecorder(raw.toString(), answer.status))
        : raw
      response.writeHead(answer.status, { 'Content-Type': type, 'Content-Length': body.length })
      response.end(body)
    } catch (error) {
      response.writeHead(502).end(String(error))
    }
  })
  outer.keepAliveTimeout = KEEP_ALIVE
  await new Promise((done) => outer.listen(PORT, done))
  return () => {
    outer.close()
    inner.close()
  }
}

async function androidDriver() {
  const [device] = await _android.devices()
  if (!device) throw new Error('no Android device: start an emulator and check `adb devices`')
  spawnSync('adb', ['reverse', `tcp:${PORT}`, `tcp:${PORT}`], { stdio: 'inherit' })
  for (const command of ANDROID_SETUP) await device.shell(command)
  let context = null
  let page = null
  let offset = null
  const open = async () => {
    await context?.close().catch(() => undefined)
    await device.shell('am force-stop com.android.chrome')
    context = await device.launchBrowser()
    page = context.pages()[0] ?? (await context.newPage())
    page.setDefaultTimeout(20_000)
  }
  await open()
  const release = String(await device.shell('getprop ro.build.version.release'))
  const chrome = await page.evaluate(() => navigator.userAgent.match(/Chrome\/([\d.]+)/)?.[1])
  const PROBE = { x: 400, y: 1000 }
  const touch = (x, y) => device.shell(`input tap ${Math.round(x)} ${Math.round(y)}`)
  const calibrate = async () => {
    await page.evaluate(probeTap)
    await touch(PROBE.x, PROBE.y)
    const hit = await page.waitForFunction(() => globalThis.__deviceTap)
    const { x, y, ratio } = await hit.jsonValue()
    return { x: PROBE.x - x * ratio, y: PROBE.y - y * ratio }
  }
  return {
    name: `${device.model()} (Android ${release.trim()}, Chrome ${chrome})`,
    reopen: open,
    go: (path) => page.goto(ORIGIN + path, { waitUntil: 'load', timeout: 60_000 }),
    run: (fn, arg) => page.evaluate(fn, arg),
    async tap(selector) {
      offset ??= await calibrate()
      const at = await page.evaluate(spot, selector)
      await touch(offset.x + at.x * at.ratio, offset.y + at.y * at.ratio)
    },
    type: (_selector, text) => page.keyboard.type(text),
    shot: async (file) => writeFileSync(file, await device.screenshot()),
    async close() {
      await context.close()
      await device.close()
    }
  }
}

function keystroke(keys) {
  const { status, stderr } = spawnSync(
    'osascript',
    [
      ['-e', 'tell application "Simulator" to activate'],
      ['-e', 'delay 0.5'],
      ['-e', `tell application "System Events" to keystroke ${keys}`]
    ].flat(),
    { encoding: 'utf8', timeout: 60_000 }
  )
  if (status) throw new Error(`the simulator took no key: ${stderr}`)
}

async function safariDriver(platform) {
  const port = 4445
  const child = spawn('safaridriver', ['-p', String(port)], { stdio: 'inherit' })
  const call = async (method, path, body) => {
    const response = await fetch(`http://localhost:${port}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(300_000)
    })
    const { value } = await response.json()
    if (!response.ok) throw new Error(`${value?.error}: ${value?.message}`)
    return value
  }
  for (let left = 120; ; left--) {
    try {
      await call('GET', '/status')
      break
    } catch (error) {
      if (!left) throw error
      await sleep(1000)
    }
  }
  const start = () =>
    call('POST', '/session', {
      capabilities: {
        alwaysMatch: {
          browserName: 'Safari',
          platformName: 'iOS',
          'safari:useSimulator': true,
          'safari:deviceType': platform,
          ...(process.env.SIMULATOR_UDID ? { 'safari:deviceUDID': process.env.SIMULATOR_UDID } : {})
        }
      }
    })
  const firstSession = async () => {
    for (let left = STARTS; ; left--) {
      try {
        return await start()
      } catch (error) {
        if (left === 1) throw error
        console.log(`Safari did not start a session, trying again: ${error.message.slice(0, 120)}`)
        const udid = process.env.SIMULATOR_UDID
        if (udid)
          spawnSync('xcrun', ['simctl', 'terminate', udid, 'com.apple.mobilesafari'], {
            stdio: 'inherit',
            timeout: 60_000
          })
        await sleep(20_000)
      }
    }
  }
  let at = ''
  const open = async () => {
    if (at) await call('DELETE', at).catch(() => undefined)
    const session = await firstSession()
    at = `/session/${session.sessionId}`
    await call('POST', `${at}/timeouts`, { pageLoad: 60_000, script: 30_000 })
    return session.capabilities
  }
  const caps = await open()
  const find = async (selector) =>
    Object.values(
      await call('POST', `${at}/element`, { using: 'css selector', value: selector })
    )[0]
  return {
    name: `${caps['safari:deviceName'] ?? platform} (iOS ${caps['safari:platformVersion'] ?? ''}, Safari ${caps.browserVersion ?? ''})`,
    reopen: open,
    go: (path) => call('POST', `${at}/url`, { url: ORIGIN + path }),
    run: async (fn, arg) => {
      const script = `const done = arguments[arguments.length - 1];
        Promise.resolve().then(() => (${fn})(arguments[0])).then((value) => done({ value }), (error) => done({ error: String(error) }))`
      const result = await call('POST', `${at}/execute/async`, { script, args: [arg ?? null] })
      if (result?.error) throw new Error(result.error)
      return result?.value
    },
    async tap(selector) {
      const origin = { [ELEMENT]: await find(selector) }
      await call('POST', `${at}/actions`, {
        actions: [
          {
            type: 'pointer',
            id: 'finger',
            parameters: { pointerType: 'touch' },
            actions: [
              { type: 'pointerMove', duration: 0, origin, x: 0, y: 0 },
              { type: 'pointerDown', button: 0 },
              { type: 'pause', duration: 40 },
              { type: 'pointerUp', button: 0 }
            ]
          }
        ]
      })
      await call('DELETE', `${at}/actions`)
    },
    async ready() {
      for (let left = 30; left; left--) {
        await this.go('/frame/example/button/default')
        await this.run(quiet)
        await this.run(countClicks)
        await this.tap('[data-slot="button"], button')
        await sleep(1500)
        if (await this.run(() => globalThis.__deviceClicks)) return
        console.log('The simulator is still slow: a tap did not click, waiting')
        await sleep(10_000)
      }
      throw new Error('a tap never became a click on the simulator')
    },
    type: (_selector, text) => keystroke(JSON.stringify(text)),
    shot: async (file) =>
      writeFileSync(file, Buffer.from(await call('GET', `${at}/screenshot`), 'base64')),
    async close() {
      await call('DELETE', at).catch(() => undefined)
      child.kill()
    }
  }
}

const quiet = async () => {
  const frame = () => new Promise((done) => requestAnimationFrame(done))
  const until = performance.now() + 15_000
  const pending = () =>
    location.pathname.startsWith('/frame/') && !document.querySelector('[data-frame][data-ready]')
  while (pending() && performance.now() < until) await frame()
  await document.fonts.ready
  for (let still = 0, last = 0; still < 20 && performance.now() < until;) {
    await frame()
    const size = document.documentElement.scrollHeight + document.documentElement.scrollWidth
    still = size === last ? still + 1 : 0
    last = size
  }
}

const inspect = () => {
  const out = [...(globalThis.__deviceFindings ?? [{ kind: 'recorder', detail: 'not loaded' }])]
  const drawn = [...document.body.querySelectorAll('*')].some((el) => {
    const box = el.getBoundingClientRect()
    return box.width > 0 && box.height > 0
  })
  if (!drawn) out.push({ kind: 'empty', detail: 'nothing rendered' })
  const root = document.documentElement
  if (root.scrollWidth > root.clientWidth + 1)
    out.push({
      kind: 'sideways',
      detail: `${root.scrollWidth - root.clientWidth}px wider than ${root.clientWidth}px`
    })
  return out
}

const openPanels = async () => {
  const wait = (ms) => new Promise((done) => setTimeout(done, ms))
  if (navigator.clipboard)
    navigator.clipboard.write = async (items) => {
      for (const item of items)
        for (const type of item.types) item.getType(type).catch(() => undefined)
    }
  const PANELS =
    '[data-anchored-popover]:popover-open, body > :is([data-side], [role=dialog], [role=listbox], [role=menu])'
  const panels = () => [...document.querySelectorAll(PANELS)]
  const seen = (el) => el.getClientRects().length && !el.closest('[inert],[aria-hidden=true]')
  const flat = (el) =>
    seen(el) &&
    el.clientWidth > 8 &&
    el.clientHeight < 2 &&
    el.scrollHeight > 8 &&
    getComputedStyle(el).overflowY !== 'visible' &&
    !el.closest('[data-state=closed]')
  const TRIGGERS = '[aria-haspopup]:not(:disabled), [role=combobox]:not(:disabled)'
  const closed = (el) =>
    seen(el) &&
    el.getAttribute('aria-expanded') !== 'true' &&
    el.getAttribute('aria-disabled') !== 'true'
  const out = []
  let opened = 0
  const open = async (trigger, nested) => {
    const before = new Set(panels())
    trigger.click()
    const fresh = () => panels().filter((panel) => !before.has(panel))
    for (let left = 8; left && !fresh().length; left--) await wait(50)
    await wait(100)
    for (const panel of fresh()) {
      opened += 1
      const empty = [panel, ...panel.querySelectorAll('*')].find(flat)
      if (empty) out.push(`${empty.dataset.testid ?? empty.className} in ${location.pathname}`)
      const inner = nested ? null : [...panel.querySelectorAll(TRIGGERS)].find(closed)
      if (inner) await open(inner, true)
    }
    if (nested || !trigger.isConnected) return
    if (trigger.getAttribute('aria-expanded') === 'true') trigger.click()
    await wait(200)
  }
  for (const trigger of [...document.querySelectorAll(TRIGGERS)].filter(closed).slice(0, 10))
    if (trigger.isConnected) await open(trigger, false)
  return { opened, out }
}

const mark = ({ role, name, last }) => {
  document.querySelector('[data-device-target]')?.removeAttribute('data-device-target')
  const native = {
    button: 'button,[role=button]',
    textbox: 'input:not([type]),input[type=text],input[type=email],textarea,[role=textbox]'
  }
  const label = (el) =>
    (
      el.getAttribute('aria-label') ||
      (el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`)?.textContent) ||
      el.textContent ||
      ''
    ).trim()
  const seen = [...document.querySelectorAll(native[role] ?? `[role=${role}]`)].filter(
    (el) => el.getClientRects().length && (!name || label(el).includes(name))
  )
  const target = last ? seen.at(-1) : seen[0]
  target?.setAttribute('data-device-target', '')
  return Boolean(target)
}

const TARGET = '[data-device-target]'
const TAPS = 3

async function until(driver, fn, arg, what) {
  for (let left = 40; left; left--) {
    if (await driver.run(fn, arg)) return
    await sleep(150)
  }
  throw new Error(`timed out waiting for ${what}`)
}

async function press(driver, target) {
  await until(driver, mark, target, `${target.role} ${target.name ?? ''}`)
  await sleep(800)
  await driver.tap(TARGET)
}

const shown = ({ role, open }) =>
  [...document.querySelectorAll(`[role=${role}]`)].some((el) => {
    const box = el.getBoundingClientRect()
    return box.width > 0 && box.height > 0 && getComputedStyle(el).visibility !== 'hidden'
  }) === open

const overlay = (role, trigger, dismiss) => async (driver) => {
  const taps = [
    await pressUntil(driver, trigger, shown, { role, open: true }, `${role} to open`),
    await pressUntil(driver, dismiss, shown, { role, open: false }, `${role} to close`)
  ]
  return taps.some((count) => count > 1) ? `taps needed: ${taps.join(' and ')}` : ''
}

async function pressUntil(driver, target, check, state, what) {
  for (let tap = 1; ; tap++) {
    await press(driver, target)
    try {
      await until(driver, check, state, what)
      return tap
    } catch (error) {
      if (tap === TAPS) throw error
    }
  }
}

const field = () => {
  const el = document.activeElement
  const view = globalThis.visualViewport
  const box = el.getBoundingClientRect()
  return {
    focused: el.matches('input,textarea'),
    scale: Number(view.scale.toFixed(2)),
    hidden: box.bottom - view.offsetTop > view.height + 1 || box.top < view.offsetTop - 1,
    keyboard: view.height * view.scale < globalThis.innerHeight * 0.85,
    value: el.value
  }
}

const focusedField = () => Boolean(document.activeElement?.matches('input,textarea'))

const typing = (name, open) => async (driver) => {
  if (open) await press(driver, open)
  const taps = await pressUntil(
    driver,
    { role: 'textbox', name },
    focusedField,
    undefined,
    'the field to take focus'
  )
  await sleep(1200)
  await driver.type(TARGET, 'acme')
  const typed = ({ value }) => /acme/i.test(value ?? '')
  let state = await driver.run(field)
  for (let left = 20; left && (state.hidden || !typed(state)); left--) {
    await sleep(200)
    state = await driver.run(field)
  }
  if (!state.focused || !typed(state)) throw new Error('the field took no text')
  if (state.scale > 1.01) throw new Error(`focusing the field zoomed the page to ${state.scale}x`)
  if (state.hidden) throw new Error('the focused field is outside the visible part of the screen')
  const keyboard = state.keyboard ? 'keyboard open' : 'keyboard not shown'
  return taps > 1 ? `${keyboard}, taps needed: ${taps}` : keyboard
}

const PATHS = [
  [
    'select',
    '/frame/example/select/default',
    overlay('listbox', { role: 'combobox' }, { role: 'option', last: true })
  ],
  [
    'dropdown menu',
    '/frame/example/dropdown-menu/default',
    overlay(
      'menu',
      { role: 'button', name: 'Account menu' },
      { role: 'menuitem', name: 'Settings' }
    )
  ],
  [
    'dialog',
    '/frame/example/dialog/default',
    overlay(
      'dialog',
      { role: 'button', name: 'Rename application' },
      { role: 'button', name: 'Cancel' }
    )
  ],
  [
    'drawer',
    '/frame/example/drawer/default',
    overlay(
      'dialog',
      { role: 'button', name: 'Edit cache settings' },
      { role: 'button', name: 'Cancel' }
    )
  ],
  [
    'popover',
    '/frame/example/popover/default',
    overlay('dialog', { role: 'button', name: 'Open popover' }, { role: 'button', last: true })
  ],
  ['input', '/frame/example/input/default', typing('Project name')],
  [
    'input in a dialog',
    '/frame/example/dialog/default',
    typing('Name', { role: 'button', name: 'Rename application' })
  ]
]

function targets(scope) {
  if (scope === 'pages') return PAGES
  return [
    ...PAGES,
    ...exampleGroups().map(
      (group) => `/frame/example/${group.dir}/${stem(group.examples[0].file)}`
    ),
    ...blocks().map((block) => `/frame/block/${block.id}/${block.states[0].slug}`)
  ]
}

async function main() {
  const { values } = parseArgs({
    options: {
      device: { type: 'string', default: 'android' },
      scope: { type: 'string', default: 'all' },
      out: { type: 'string', default: join(HERE, '../test-results-devices') }
    }
  })
  const device = DEVICES[values.device]
  if (!device) throw new Error(`--device takes ${Object.keys(DEVICES).join(', ')}`)
  const out = resolve(values.out)
  mkdirSync(out, { recursive: true })
  const stop = await recordingServer()
  const driver =
    device.driver === 'android' ? await androidDriver() : await safariDriver(device.platform)
  console.log(`Running on ${driver.name}`)
  await driver.ready?.()
  const started = Date.now()
  const report = []
  let panelsOpened = 0
  const attempt = async (path, work) => {
    await driver.go(path)
    await driver.run(quiet)
    const note = (await work()) ?? ''
    return { note, findings: await driver.run(inspect) }
  }
  const check = async (name, path, work) => {
    if (report.length && report.length % PAGES_PER_BROWSER === 0) await driver.reopen()
    let { note, findings } = { note: '', findings: [] }
    for (let tries = 1; ; tries++) {
      try {
        ;({ note, findings } = await attempt(path, work))
      } catch (error) {
        const detail = String(error.message ?? error).split('\n')[0]
        if ((CLOSED.test(detail) || LOST.test(detail)) && tries === 1) {
          console.log(`The browser was lost on ${name} (${detail}); opening it again`)
          await driver.reopen()
          continue
        }
        findings = [{ kind: 'failed', detail }]
        if (CLOSED.test(detail)) await driver.reopen()
      }
      break
    }
    if (findings.length) await driver.shot(join(out, `${report.length}.png`)).catch(() => undefined)
    report.push({ name, path, note, findings })
    if (report.length % 50 === 0) console.log(`${report.length} checks done`)
    for (const { kind, detail } of findings) console.log(`✖ ${name}: ${kind}: ${detail}`)
  }
  for (const [name, path, work] of PATHS) await check(`tap ${name}`, path, () => work(driver))
  for (const path of targets(values.scope))
    await check(path, path, async () => {
      const geometry = [
        ...(await driver.run(findDoubledLines)).map((line) => `doubled line ${line.first}`),
        ...(await driver.run(findTightRegions)).map((region) => JSON.stringify(region))
      ]
      if (geometry.length) throw new Error(geometry[0])
      const { opened, out: flat } = await driver.run(openPanels)
      if (flat.length) throw new Error(`a panel opened with its content at no height: ${flat[0]}`)
      panelsOpened += opened
    })
  await driver.close()
  stop()
  writeFileSync(join(out, 'report.json'), JSON.stringify({ device: driver.name, report }, null, 2))
  for (const { name, note } of report) if (note) console.log(`${name}: ${note}`)
  console.log(`${panelsOpened} panels opened`)
  const failed = report.filter((entry) => entry.findings.length)
  const seconds = Math.round((Date.now() - started) / 1000)
  console.log(`${report.length - failed.length} of ${report.length} checks passed in ${seconds} s.`)
  process.exitCode = failed.length ? 1 : 0
}

await main()
