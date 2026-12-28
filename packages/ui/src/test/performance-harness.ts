// Runtime budgets (M1.7): mount and update time of the components that receive the biggest inputs.
// Budgets live in ../../perf-budgets.json, in milliseconds, set at about 3× the median measured on
// the shared development host. Budgets are relative to the machine: before the scenarios run, the
// suite times a fixed reference render (calibration.hostMs on the host) and multiplies every budget
// by how much slower this machine is, never by less than 1 (ciFactor on CI) and never by more than
// calibration.maxFactor. A slow shared runner then moves every budget with it, and a component
// that regressed still fails. A component over budget fails here; fix the component (window long
// lists, render collapsed children lazily), do not raise the number.
import { afterEach, beforeAll, expect, inject } from 'vitest'
import { server } from 'vitest/browser'
import {
  type App,
  BaseTransition,
  type Component,
  type ComponentObjectPropsOptions,
  createApp,
  defineComponent,
  h,
  nextTick,
  ref,
  type SetupContext,
  transformVNodeArgs,
  Transition,
  TransitionGroup
} from 'vue'

import budgets from '../../perf-budgets.json'

type Scenario = keyof typeof budgets.scenarios

type Phase = 'mount' | 'update'

const RUNS = 5

export const settle = async () => {
  await nextTick()
  await nextTick()
  void document.body.offsetHeight
}

// Fixtures mount with createApp, not Testing Library: Vue Test Utils keeps the payload of every
// event any component emits for the whole page, so a trigger that emits its element held each
// unmounted 1k-item fixture alive (about 6 KB per DropdownMenu, 360 MB after the first menu case)
// until Firefox ran out of memory.
// The budgets were measured under Testing Library, whose Vue Test Utils mount replaces Transition
// and TransitionGroup with a stub that renders the default slot in a transition-stub element. The
// fixtures keep the same stubs, so every scenario renders the same tree it was budgeted on.
const transitionStub = (name: string, type: unknown) =>
  defineComponent({
    name,
    props: (type as { props?: ComponentObjectPropsOptions }).props ?? {},
    setup(props: Record<string, unknown>, { slots }: SetupContext) {
      return () =>
        h(
          `${name}-stub`,
          Object.fromEntries(
            Object.entries(props).map(([key, value]) => [
              key,
              typeof value === 'function'
                ? ['[Function]']
                : typeof value === 'symbol'
                  ? [value.toString()]
                  : value
            ])
          ),
          slots.default?.({})
        )
    }
  })

const TRANSITION_STUBS = new Map<unknown, Component>([
  [Transition, transitionStub('transition', Transition)],
  [BaseTransition, transitionStub('transition', BaseTransition)],
  [TransitionGroup, transitionStub('transition-group', TransitionGroup)]
])

transformVNodeArgs((args) => {
  const stub = TRANSITION_STUBS.get(args[0])
  if (stub) args[0] = stub
  return args
})

const mounted: { app: App; host: HTMLElement }[] = []

function mountFixture(root: Component): void {
  const host = document.body.appendChild(document.createElement('div'))
  const app = createApp(root)
  app.mount(host)
  mounted.push({ app, host })
}

export function unmountFixtures(): void {
  for (const { app, host } of mounted.splice(0)) {
    app.unmount()
    host.remove()
  }
}

const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)]

export interface Case {
  mount: () => Component
  update: () => void | Promise<void>
  ready?: () => Promise<void>
}

type Measured = Record<Phase, number> & { reference: number }

export async function measure(make: () => Case): Promise<Measured> {
  const mounts: number[] = []
  const updates: number[] = []
  const references: number[] = []
  for (let i = 0; i < RUNS; i++) {
    references.push(await referenceRun())
    const c = make()
    const root = c.mount()
    let t0 = performance.now()
    mountFixture(root)
    await settle()
    await c.ready?.()
    mounts.push(performance.now() - t0)
    t0 = performance.now()
    await c.update()
    await settle()
    updates.push(performance.now() - t0)
    unmountFixtures()
  }
  return { mount: median(mounts), update: median(updates), reference: median(references) }
}

export const typeInto = async (selector: string, value: string) => {
  const input = document.body.querySelector<HTMLInputElement>(selector)
  if (!input) return
  input.focus()
  input.value = value
  input.dispatchEvent(new Event('input', { bubbles: true }))
}

declare module 'vitest' {
  export interface ProvidedContext {
    perfOnCi: boolean
    phoneOnly: boolean
  }
}

const CALIBRATION_RUNS = 9

const CALIBRATION_ROWS = 3000

const ReferenceList = defineComponent({
  props: { flag: { type: Boolean, default: false } },
  setup(props) {
    const rows = Array.from({ length: CALIBRATION_ROWS }, (_, i) => ({ id: i, label: `Row ${i}` }))
    return () =>
      h(
        'ul',
        rows.map((row) =>
          h('li', { key: row.id, 'data-flag': props.flag || undefined }, [
            h('span', row.label),
            h('span', String(row.id * 7))
          ])
        )
      )
  }
})

async function referenceRun(): Promise<number> {
  const flag = ref(false)
  const t0 = performance.now()
  mountFixture(defineComponent({ setup: () => () => h(ReferenceList, { flag: flag.value }) }))
  await settle()
  flag.value = true
  await settle()
  const elapsed = performance.now() - t0
  unmountFixtures()
  return elapsed
}

async function calibrate(): Promise<number> {
  const times: number[] = []
  for (let i = 0; i <= CALIBRATION_RUNS; i++) {
    const elapsed = await referenceRun()
    if (i > 0) times.push(elapsed)
  }
  return median(times)
}

let floor = 1
let factor = 1

const factorFor = (referenceMs: number) =>
  Math.max(floor, Math.min(referenceMs / budgets.calibration.hostMs, budgets.calibration.maxFactor))

// The suite is split in one file per group of components, so Firefox can drop each page's
// fixtures between files. The reference render is timed once per browser tab, by the first file
// that runs, and every later file reads it back: a later file runs in a warmer page and would
// otherwise time a faster reference and tighten every budget it checks. The value lives on the
// runner's top window, not in sessionStorage, so no test file finds storage it did not write.
const CALIBRATION_KEY = '__azionUiPerfCalibrationMs'

type CalibrationHost = Window & { [CALIBRATION_KEY]?: number }

function calibrationHost(): CalibrationHost {
  try {
    return (window.top ?? window) as CalibrationHost
  } catch {
    return window as CalibrationHost
  }
}

async function sharedCalibration(): Promise<{ referenceMs: number; reused: boolean }> {
  const host = calibrationHost()
  const stored = host[CALIBRATION_KEY] ?? 0
  if (stored > 0) return { referenceMs: stored, reused: true }
  const referenceMs = await calibrate()
  host[CALIBRATION_KEY] = referenceMs
  return { referenceMs, reused: false }
}

export function calibrateBudgets(): void {
  afterEach(() => unmountFixtures())
  beforeAll(async () => {
    floor = inject('perfOnCi') ? budgets.ciFactor : 1
    const { referenceMs, reused } = await sharedCalibration()
    factor = factorFor(referenceMs)
    console.warn(
      `[perf] calibration${reused ? ' (reused)' : ''}: reference ${referenceMs.toFixed(1)} ms (host ${budgets.calibration.hostMs}), budgets x${factor.toFixed(2)}`
    )
  })
}

export function check(name: Scenario, result: Measured) {
  const host = budgets.scenarios[name]
  const scale = Math.max(factor, factorFor(result.reference))
  const budget = { mount: host.mount * scale, update: host.update * scale }
  console.warn(
    `[perf] ${name}: mount ${result.mount.toFixed(1)} ms (budget ${budget.mount.toFixed(0)}), update ${result.update.toFixed(1)} ms (budget ${budget.update.toFixed(0)}), x${scale.toFixed(2)}`
  )
  if (server.browser !== 'chromium') return
  expect(result.mount, `${name} mount`).toBeLessThanOrEqual(budget.mount)
  expect(result.update, `${name} update`).toBeLessThanOrEqual(budget.update)
}

export const series = (n: number, seed: number) =>
  Array.from({ length: n }, (_, i) => Math.round(1000 + 500 * Math.sin(i / 40 + seed) + (i % 17)))
