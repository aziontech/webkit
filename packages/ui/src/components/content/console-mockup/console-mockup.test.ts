import userEvent from '@testing-library/user-event'
import { render, within } from '@testing-library/vue'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import {
  type Component,
  computed,
  createSSRApp,
  defineComponent,
  h,
  nextTick,
  onMounted,
  provide,
  ref,
  transformVNodeArgs
} from 'vue'
import { renderToString, type SSRContext } from 'vue/server-renderer'

import Bare from '../../../../examples/console-mockup/bare.vue'
import Default from '../../../../examples/console-mockup/default.vue'
import StillFragment from '../../../../examples/console-mockup/still-fragment.vue'
import WindowExample from '../../../../examples/console-mockup/window.vue'
import ObjectStorageBrowser from '../../../assets/visuals/object-storage-browser-fragment.vue'
import WorkloadDeployFragment from '../../../assets/visuals/workload-deploy-fragment.vue'
import { createMessageHelpers } from '../../../composables/use-translate'
import type { Messages } from '../../../i18n/types'
import { consoleMockup } from '../../../locales/console-mockup/en'
import { consoleMockupEs } from '../../../locales/console-mockup/es'
import { consoleMockupPtBR } from '../../../locales/console-mockup/pt-BR'
import { es } from '../../../locales/es'
import { ptBR } from '../../../locales/pt-BR'
import { expectNoA11yViolations } from '../../../test/axe'
import { useHydrationHost } from '../../../test/hydration-shared'
import ConfigProvider from '../../layout/config-provider/config-provider.vue'
import ConsoleMockup, { type ConsoleMockupName } from './console-mockup.vue'
import { ConsoleMockupInjectionKey } from './injection-key'
import { applicationVersionTabs } from './lib/application-version-data'
import DeploymentLogs from './parts/deployment-logs.vue'
import MockupCursor from './parts/mockup-cursor.vue'
import WorkloadDeployDrawer from './parts/workload-deploy-drawer.vue'
import { productWidgets } from './registry'

const TESTID = 'console-mockup'
const { t: englishT } = createMessageHelpers(
  () => 'en',
  () => ({ consoleMockup })
)
const APPLICATION_VERSION_TABS = applicationVersionTabs(englishT)
const FRAME_TESTID = 'console-mockup-shell'
const WINDOW_TESTID = `${TESTID}__frame`
const BODY_TESTID = `${TESTID}__frame-body`
const NAMES = Object.keys(productWidgets) as ConsoleMockupName[]

const reducedMotion = () => globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches

const FIXTURE_CSS = `
  [data-testid='${FRAME_TESTID}'] { position: relative; }
  [data-testid='${FRAME_TESTID}'] > :first-child { position: absolute; }
`

const host = (props: Record<string, unknown>) =>
  defineComponent({
    components: { ConsoleMockup },
    setup: () => ({ props }),
    template: `
      <div style="width: 860px; height: 480px">
        <ConsoleMockup v-bind="props" />
      </div>
    `
  })

const frameOf = (view: ReturnType<typeof render>) =>
  within(view.container as HTMLElement).findByTestId(FRAME_TESTID, {}, { timeout: 5000 })

const windowOf = (view: ReturnType<typeof render>) =>
  within(view.container as HTMLElement).findByTestId(WINDOW_TESTID, {}, { timeout: 5000 })

const drawnOf = async (frame: HTMLElement) => {
  let previous: string | null | undefined
  await vi.waitFor(
    () => {
      const current = frame.textContent
      const steady = current === previous
      previous = current
      if (!steady) throw new Error('the frame is still drawing')
    },
    { timeout: 3000, interval: 150 }
  )
  return frame.textContent
}

const barText = (plated: HTMLElement) =>
  (plated.textContent ?? '').replace(within(plated).getByTestId(BODY_TESTID).textContent ?? '', '')

describe('ConsoleMockup', () => {
  describe('basics', () => {
    let fixtureSheet: globalThis.HTMLStyleElement

    beforeAll(() => {
      fixtureSheet = document.createElement('style')
      fixtureSheet.textContent = FIXTURE_CSS
      document.head.appendChild(fixtureSheet)
    })

    afterAll(() => {
      fixtureSheet.remove()
    })

    it('renders the default story under the fallback testid and draws its widget', async () => {
      const view = render(Default)
      const root = view.getByTestId(TESTID)

      expect(root.getAttribute('data-name')).toBe('workloads-list')
      expect(root.contains(await frameOf(view))).toBe(true)
    })

    it('lets a consumer data-testid win over the fallback', () => {
      const view = render(host({ name: 'workloads-list', 'data-testid': 'workloads-band' }))

      expect(view.getByTestId('workloads-band')).toBeInTheDocument()
      expect(view.queryByTestId(TESTID)).toBeNull()
    })

    it('keeps the widget plating when variant is unset', async () => {
      const framed = render(host({ name: 'workloads-list' }))
      expect((await frameOf(framed)).getAttribute('data-variant')).toBe('window')
      framed.unmount()

      const bare = render(host({ name: 'workload-rollout-rows' }))
      expect((await frameOf(bare)).getAttribute('data-variant')).toBe('bare')
    })

    it('keeps the application-version breadcrumb and tabs on one line at any width', async () => {
      const view = render(host({ name: 'application-version' }))
      const frame = await frameOf(view)
      const crumbs = frame.querySelector('[data-slot="application-version-breadcrumb"]')!
      const tabList = frame.querySelector(
        '[data-slot="application-version-tabs"] [role="tablist"]'
      )!
      const tabs = [...tabList.querySelectorAll('[role="tab"]')]

      expect(crumbs.tagName).toBe('NAV')
      expect(crumbs.querySelector('ol')!.classList.contains('flex-nowrap')).toBe(true)
      expect(crumbs.textContent).toContain('A7TEE0XR')
      expect(tabList.classList.contains('overflow-x-auto')).toBe(true)
      expect(tabs.map((tab) => tab.textContent?.trim())).toEqual(
        APPLICATION_VERSION_TABS.map((tab) => tab.label)
      )
      expect(
        tabs.find((tab) => tab.getAttribute('aria-selected') === 'true')?.textContent
      ).toContain('Main settings')
    })

    it('forwards variant and fade to a widget that declares them', async () => {
      const view = render(host({ name: 'workloads-list', variant: 'bare', fade: 'bottom' }))
      const frame = await frameOf(view)

      expect(frame.getAttribute('data-variant')).toBe('bare')
      expect(frame.getAttribute('data-fade')).toBe('bottom')
    })

    it.each([
      ['Window', WindowExample, 'window'],
      ['Bare', Bare, 'bare']
    ])('plates every widget of the %s example as its name says', async (_, example, plate) => {
      const view = render(example)

      await expect
        .poll(
          () =>
            Array.from(view.container.querySelectorAll(`[data-testid="${TESTID}"]`)).map((root) => [
              root.getAttribute('data-name'),
              root.getAttribute('data-variant'),
              root
                .querySelector(`[data-testid="${WINDOW_TESTID}"]`)
                ?.getAttribute('data-variant') ??
                root.querySelector(`[data-testid="${FRAME_TESTID}"]`)?.getAttribute('data-variant')
            ]),
          { timeout: 3000 }
        )
        .toEqual([
          ['workload-topology', null, plate],
          ['edge-dns-record', plate, plate]
        ])
    })

    it('draws the fragment without its collaborator cursor in the StillFragment example', async () => {
      const view = render(StillFragment)
      const frame = await frameOf(view)

      expect(view.getByTestId(TESTID).getAttribute('data-name')).toBe('data-stream-source')
      expect(frame.textContent).toContain('Data Source')
      expect(frame.textContent).not.toContain('Priya')
    })

    it('frames a fragment the registry plates as a window, titled with its module', async () => {
      const view = render(host({ name: 'data-stream-source' }))
      const plated = await windowOf(view)
      const root = view.getByTestId(TESTID)

      expect(root.getAttribute('data-variant')).toBe('window')
      expect(plated.getAttribute('data-variant')).toBe('window')
      expect(plated.getAttribute('data-fade')).toBe('bottom')
      expect(plated.hasAttribute('inert')).toBe(true)
      expect(plated.getAttribute('aria-hidden')).toBe('true')
      expect(barText(plated)).toContain('Data Stream')
      expect(
        within(plated)
          .getByTestId(BODY_TESTID)
          .contains(await frameOf(view))
      ).toBe(true)
    })

    it('resets the fade color and start to the window body for the fragment inside', async () => {
      const view = render(host({ name: 'waf-allowed-rule' }))
      const plated = await windowOf(view)
      const body = within(plated).getByTestId(BODY_TESTID)

      expect(body.style.getPropertyValue('--console-mockup-fade-color')).toBe('var(--bg-canvas)')
      expect(body.style.getPropertyValue('--console-mockup-fade-start')).toBe('initial')
      expect(plated.style.getPropertyValue('--console-mockup-fade-start')).toBe('80%')
    })

    it('draws a fragment the registry plates bare without a window', async () => {
      const view = render(host({ name: 'ai-inference-function' }))
      await frameOf(view)

      expect(view.getByTestId(TESTID).getAttribute('data-variant')).toBe('bare')
      expect(view.queryByTestId(WINDOW_TESTID)).toBeNull()
    })

    it('lets variant override the plating of a fragment either way', async () => {
      const bare = render(host({ name: 'data-stream-source', variant: 'bare' }))
      await frameOf(bare)
      expect(bare.getByTestId(TESTID).getAttribute('data-variant')).toBe('bare')
      expect(bare.queryByTestId(WINDOW_TESTID)).toBeNull()
      bare.unmount()

      const framed = render(host({ name: 'waf-threat', variant: 'window' }))
      const plated = await windowOf(framed)
      expect(framed.getByTestId(TESTID).getAttribute('data-variant')).toBe('window')
      expect(barText(plated)).toContain('WAF')
    })

    it('drops the console bar of a framed fragment when chrome is off', async () => {
      const view = render(host({ name: 'edge-dns-record', chrome: false }))
      const plated = await windowOf(view)

      expect(barText(plated)).not.toContain('Edge DNS')
    })

    it('leaves data-variant off the root of a workload screen and never frames one', async () => {
      const view = render(host({ name: 'workloads-list' }))
      await frameOf(view)

      expect(view.getByTestId(TESTID).hasAttribute('data-variant')).toBe(false)
      expect(view.queryByTestId(WINDOW_TESTID)).toBeNull()
    })

    it('does not warn when variant and chrome plate a fragment', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      const view = render(host({ name: 'waf-threat', variant: 'window', chrome: false }))
      await windowOf(view)

      expect(warn.mock.calls.flat().join(' ')).not.toContain('no effect')
      warn.mockRestore()
    })

    it('has no axe violations around a framed fragment', async () => {
      const view = render(host({ name: 'edge-dns-record' }))
      await windowOf(view)

      await expectNoA11yViolations(view.container)
    })

    it('never leaks a prop the widget does not declare onto its root', async () => {
      const view = render(
        host({ name: 'workloads-list', hovered: true, autoplayInterval: 80, tab: 'deploy' })
      )
      const frame = await frameOf(view)

      expect(frame.hasAttribute('hovered')).toBe(false)
      expect(frame.hasAttribute('autoplay-interval')).toBe(false)
      expect(frame.hasAttribute('tab')).toBe(false)
    })

    it('plays on its own by default and holds the last beat when motion is still', async () => {
      const playing = render(host({ name: 'workloads-list' }))
      await frameOf(playing)
      expect(playing.container.querySelector('[data-motion]')?.getAttribute('data-motion')).toBe(
        'play'
      )

      const still = render(host({ name: 'workloads-list', motion: 'still' }))
      await frameOf(still)
      expect(still.container.querySelector('[data-motion]')?.getAttribute('data-motion')).toBe(
        'still'
      )
    })

    it('swaps the widget when name changes', async () => {
      const name = ref<ConsoleMockupName>('workloads-list')
      const Host = defineComponent({
        components: { ConsoleMockup },
        setup: () => ({ name }),
        template: '<div style="width: 860px; height: 480px"><ConsoleMockup :name="name" /></div>'
      })
      const view = render(Host)
      expect((await frameOf(view)).getAttribute('data-variant')).toBe('window')

      name.value = 'workload-rollout-rows'
      await nextTick()

      expect(view.getByTestId(TESTID).getAttribute('data-name')).toBe('workload-rollout-rows')
      await expect
        .poll(() =>
          view.container
            .querySelector(`[data-testid="${FRAME_TESTID}"]`)
            ?.getAttribute('data-variant')
        )
        .toBe('bare')
    })

    it('clears the earlier widget when the next one fails to load', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      const failed = new Error('chunk failed')
      const load = vi
        .spyOn(productWidgets, 'workload-topology-chain')
        .mockImplementation(() => Promise.reject(failed))
      const name = ref<ConsoleMockupName>('workloads-list')
      const Host = defineComponent({
        components: { ConsoleMockup },
        setup: () => ({ name }),
        template: '<div style="width: 860px; height: 480px"><ConsoleMockup :name="name" /></div>'
      })
      const view = render(Host)
      await frameOf(view)

      name.value = 'workload-topology-chain'
      await nextTick()
      const root = view.getByTestId(TESTID)

      expect(root.getAttribute('data-name')).toBe('workload-topology-chain')
      expect(root.children).toHaveLength(0)
      await expect
        .poll(() => warn.mock.calls.some(([message]) => String(message).includes('could not load')))
        .toBe(true)
      expect(root.children).toHaveLength(0)

      load.mockRestore()
      warn.mockRestore()
    })

    it('draws a fragment collaborator cursor by default', async () => {
      const view = render(host({ name: 'data-stream-source' }))
      const frame = await frameOf(view)

      expect(frame.textContent).toContain('Priya')
    })

    it('hides the collaborator cursor when cursor is off, and still draws the fragment', async () => {
      const view = render(host({ name: 'data-stream-source', cursor: false }))
      const frame = await frameOf(view)

      expect(frame.textContent).toContain('Data Source')
      expect(frame.textContent).not.toContain('Priya')
    })

    it('warns in development when chrome is set on a bare fragment', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      const view = render(host({ name: 'waf-threat', chrome: false }))
      await frameOf(view)

      expect(warn).toHaveBeenCalledWith(expect.stringContaining('chrome has no effect'))
      warn.mockRestore()
    })

    it('warns in development when a plating prop is set on a fragment that ignores it', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      const view = render(host({ name: 'data-stream-source', width: 720, fade: 'top' }))
      await frameOf(view)

      expect(warn).toHaveBeenCalledWith(expect.stringContaining('width, fade have no effect'))
      expect(warn).toHaveBeenCalledWith(expect.stringContaining('name="data-stream-source"'))
      warn.mockRestore()
    })

    it('does not warn when the widget reads every plating prop it is given', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      const view = render(
        host({ name: 'workloads-list', variant: 'bare', fade: 'bottom', width: 720 })
      )
      await frameOf(view)

      expect(warn.mock.calls.flat().join(' ')).not.toContain('has no effect')
      expect(warn.mock.calls.flat().join(' ')).not.toContain('have no effect')
      warn.mockRestore()
    })

    it('warns and draws nothing for a name outside the registry', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      const view = render(host({ name: 'not-a-widget' }))
      await nextTick()

      expect(view.getByTestId(TESTID).children).toHaveLength(0)
      expect(warn).toHaveBeenCalledWith(
        '[azion-ui] <ConsoleMockup>: no widget registered under name "not-a-widget".'
      )
      warn.mockRestore()
    })

    it('holds the deploy logs still while they are off screen', async () => {
      const Host = defineComponent({
        components: { ConsoleMockup },
        template: `
        <div>
          <div style="height: 300vh"></div>
          <div style="width: 600px; height: 480px">
            <ConsoleMockup name="workload-deploy-logs" :autoplay-interval="40" />
          </div>
        </div>
      `
      })
      const view = render(Host)
      const frame = await frameOf(view)
      const drawn = await drawnOf(frame)

      await new Promise((resolve) => globalThis.setTimeout(resolve, 600))
      expect(frame.textContent).toBe(drawn)

      if (reducedMotion()) return
      frame.scrollIntoView()
      await expect.poll(() => frame.textContent).not.toBe(drawn)
    })

    it.each(NAMES)('draws %s inside a shell mockup', async (name) => {
      const view = render(host({ name }))
      const frame = await frameOf(view)

      expect(view.getByTestId(TESTID).contains(frame)).toBe(true)
      expect(frame.hasAttribute('inert')).toBe(name !== 'function-code')
    })

    it('has no axe violations', async () => {
      const view = render(Default)
      await frameOf(view)

      await expectNoA11yViolations(view.container)
    })

    it('has no axe violations in function-code, the one widget exposed to assistive technology', async () => {
      const view = render(host({ name: 'function-code' }))
      const frame = await frameOf(view)

      expect(frame.hasAttribute('aria-hidden')).toBe(false)
      expect(within(frame).getAllByRole('button').length).toBeGreaterThan(0)
      await expectNoA11yViolations(view.container)
    })

    it('scales the touch targets of an interactive scene back up by the frame scale', async () => {
      const view = render(host({ name: 'function-code' }))
      const stage = (await frameOf(view)).firstElementChild as HTMLElement
      expect(Number(stage.style.getPropertyValue('--console-mockup-shell-scale'))).toBeGreaterThan(
        0
      )
      expect(
        stage.classList.contains(
          'pointer-coarse:[&_[data-slot=touch-target]]:[scale:calc(1/var(--console-mockup-shell-scale,1))]'
        )
      ).toBe(true)
      view.unmount()

      const still = render(Default)
      const inert = (await frameOf(still)).firstElementChild as HTMLElement
      expect(inert.style.getPropertyValue('--console-mockup-shell-scale')).toBe('')
    })
  })

  describe('right-to-left', () => {
    it('pushes the closed deploy drawer past the inline end in both directions', () => {
      const { container } = render(WorkloadDeployDrawer)
      const drawer = container.querySelector('aside')
      expect(drawer?.classList.contains('end-0')).toBe(true)
      expect(drawer?.classList.contains('translate-x-full')).toBe(true)
      expect(drawer?.classList.contains('rtl:-translate-x-full')).toBe(true)
    })

    it('lays the collaborator cursor out from the left edge its position is measured from', () => {
      const Cursor = defineComponent({
        setup() {
          provide(ConsoleMockupInjectionKey, {
            cursor: computed(() => true),
            testId: computed(() => TESTID),
            motion: computed(() => 'hover' as const)
          })
          return () => h('div', { dir: 'rtl' }, [h(MockupCursor, { name: 'Priya', x: 40, y: 12 })])
        }
      })
      const { getByText } = render(Cursor)
      const cursor = getByText('Priya').parentElement
      expect(cursor?.getAttribute('dir')).toBe('ltr')
      expect(cursor?.style.left).toBe('0px')
      expect(cursor?.classList.contains('start-0')).toBe(false)
      expect(cursor?.style.translate).toBe('40px 12px')
      expect(getByText('Priya').getAttribute('dir')).toBe('auto')
    })
  })

  describe('scenes on a touch screen', () => {
    const touchScreen = (query: string) => ({
      matches: query === '(hover: none)',
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined
    })

    const Scene = defineComponent({
      setup() {
        provide(ConsoleMockupInjectionKey, {
          cursor: computed(() => false),
          testId: computed(() => TESTID),
          motion: computed(() => 'hover' as const)
        })
        return () => h(ObjectStorageBrowser)
      }
    })

    const { hydrate } = useHydrationHost()

    afterEach(() => {
      vi.unstubAllGlobals()
    })

    it('hydrates the server render without a mismatch, then shows the last frame', async () => {
      vi.stubGlobal('matchMedia', undefined)
      transformVNodeArgs()
      const ctx: SSRContext = {}
      const html = await renderToString(createSSRApp(Scene), ctx)
      expect(html).not.toContain('data-cursor="row-.."')
      vi.stubGlobal('matchMedia', touchScreen)
      const shown: boolean[] = []
      const Probe = defineComponent({
        setup() {
          onMounted(() =>
            nextTick(() => shown.push(Boolean(document.querySelector('[data-cursor="row-.."]'))))
          )
          return () => h(Scene)
        }
      })

      const mismatches = await hydrate(Probe, html, ctx.teleports ?? {})

      expect(mismatches, mismatches.join('\n')).toEqual([])
      expect(shown).toEqual([true])
    })

    it('keeps an elevator fragment parked on a device that cannot hover', async () => {
      vi.stubGlobal('matchMedia', touchScreen)
      const Elevator = defineComponent({
        setup() {
          provide(ConsoleMockupInjectionKey, {
            cursor: computed(() => false),
            testId: computed(() => TESTID),
            motion: computed(() => 'hover' as const)
          })
          return () =>
            h('div', { style: 'width: 420px; height: 320px' }, [h(WorkloadDeployFragment)])
        }
      })
      const view = render(Elevator)
      const centered = () => {
        const row = view.container.querySelector('[data-active]')
        return row ? [...row.parentElement!.children].indexOf(row) : -1
      }
      const parked = centered()
      expect(parked).toBeGreaterThanOrEqual(0)
      await new Promise((resolve) => globalThis.setTimeout(resolve, 1200))
      expect(centered()).toBe(parked)
    })
  })

  describe('looping sessions', () => {
    const PAUSE_TESTID = `${TESTID}__pause`

    afterEach(async () => {
      await page.viewport(414, 896)
    })

    const sessionHost = (props: Record<string, unknown>) =>
      defineComponent({
        components: { ConsoleMockup },
        setup: () => ({ props }),
        template: `
          <div style="width: 860px; height: 520px">
            <ConsoleMockup v-bind="props" />
          </div>
        `
      })
    const settle = () => new Promise((resolve) => globalThis.setTimeout(resolve, 500))

    it.each([
      { props: { name: 'cli-terminal-start' }, width: 414 },
      { props: { name: 'cli-terminal-deploy' }, width: 414 },
      { props: { name: 'cli-terminal-staging' }, width: 414 },
      { props: { name: 'functions-start', tab: 'cli' }, width: 414 },
      { props: { name: 'functions-start', tab: 'agents' }, width: 1280 }
    ])(
      'pauses and plays $props.name $props.tab from a keyboard-reachable control',
      async ({ props, width }) => {
        await page.viewport(width, 896)
        const view = render(sessionHost(props))
        const control = await view.findByTestId(PAUSE_TESTID, {}, { timeout: 5000 })
        const frame = await frameOf(view)

        expect(control.tagName).toBe('BUTTON')
        expect(frame.contains(control)).toBe(false)
        expect(control.closest('[inert]')).toBeNull()
        const playing = !reducedMotion()
        expect(control.getAttribute('aria-label')).toBe(
          playing ? 'Pause animation' : 'Play animation'
        )

        control.focus()
        await userEvent.keyboard('{Enter}')
        expect(control.getAttribute('aria-label')).toBe(
          playing ? 'Play animation' : 'Pause animation'
        )
        if (!playing) return

        await settle()
        const held = frame.textContent
        await settle()
        expect(frame.textContent).toBe(held)

        await userEvent.keyboard(' ')
        expect(control.getAttribute('aria-label')).toBe('Pause animation')
        await expect.poll(() => frame.textContent, { timeout: 3000 }).not.toBe(held)
      }
    )

    it('marks a running agent tool call with a spinner, not a static tag', async () => {
      if (reducedMotion()) return
      await page.viewport(1280, 896)
      const view = render(sessionHost({ name: 'functions-start', tab: 'agents' }))
      const frame = await frameOf(view)
      const running = '[data-slot="tool-call"][data-status="running"] [data-loading]'
      await expect
        .poll(() => frame.querySelector(running), { timeout: 8000, interval: 20 })
        .not.toBeNull()
      const indicator = frame.querySelector(running)!
      expect(indicator.textContent?.trim()).toBe('Running…')
      expect(indicator.querySelector('[data-testid$="__loading"]')).not.toBeNull()
    })

    it('draws the agent transcript from the AI components', async () => {
      const view = render(host({ name: 'functions-start', motion: 'still' }))
      const frame = await frameOf(view)
      await expect
        .poll(() => frame.querySelectorAll('[data-slot="tool-call"]').length, { timeout: 5000 })
        .toBe(4)
      expect(frame.querySelector('article[data-from="user"]')).not.toBeNull()
      expect(frame.querySelector('[data-testid="prompt-input"]')).not.toBeNull()
    })

    it('walks from the Overview to the template list once it plays, and pauses from its control', async () => {
      if (reducedMotion()) return
      const fixture = document.createElement('style')
      fixture.textContent = FIXTURE_CSS
      document.head.appendChild(fixture)
      try {
        await page.viewport(1280, 896)
        const view = render(sessionHost({ name: 'workload-create-template' }))
        const control = await view.findByTestId(PAUSE_TESTID, {}, { timeout: 5000 })
        const frame = await frameOf(view)
        expect(control.closest('[inert]')).toBeNull()
        await expect
          .poll(() => frame.textContent, { timeout: 5000, interval: 50 })
          .toContain('Start from Template')

        control.focus()
        await userEvent.keyboard('{Enter}')
        expect(control.getAttribute('aria-label')).toBe('Play animation')
        await expect.poll(() => frame.textContent, { timeout: 3000 }).toContain('Hello World')
      } finally {
        fixture.remove()
      }
    })

    it('settles the create-from-template walkthrough on the live workload and its page', async () => {
      const view = render(host({ name: 'workload-create-template', motion: 'still' }))
      const frame = await frameOf(view)
      await expect.poll(() => frame.textContent, { timeout: 5000 }).toContain('Hello World')
      expect(frame.textContent).toContain('h3llo9wq2x.map.azionedge.net')
      expect(frame.querySelector('[data-cursor="create"]')).not.toBeNull()
      expect(frame.querySelector('[data-cursor="domain"]')).not.toBeNull()
    })

    it('promotes the staging release to production in the staging CLI session', async () => {
      const view = render(sessionHost({ name: 'cli-terminal-staging', motion: 'still' }))
      const frame = await frameOf(view)
      await expect
        .poll(() => frame.textContent, { timeout: 5000 })
        .toContain('Release 4128 is now active')
      expect(frame.textContent).toContain('azion deploy --environment Staging --auto')
    })

    it('has no violations with the session pause control shown', async () => {
      const view = render(sessionHost({ name: 'cli-terminal-start' }))
      await view.findByTestId(PAUSE_TESTID, {}, { timeout: 5000 })
      await expectNoA11yViolations(view.container)
    })
  })

  describe('deploy logs', () => {
    const PAUSE_TESTID = `${TESTID}__pause`
    const logsHost = (props: Record<string, unknown>) =>
      defineComponent({
        components: { ConsoleMockup },
        setup: () => ({ props }),
        template: `
          <div style="width: 600px; height: 480px">
            <ConsoleMockup name="workload-deploy-logs" :autoplay-interval="40" v-bind="props" />
          </div>
        `
      })
    const settle = () => new Promise((resolve) => globalThis.setTimeout(resolve, 400))

    it('pauses and plays the looping log from a keyboard-reachable control', async () => {
      const view = render(logsHost({}))
      const frame = await frameOf(view)
      const control = await view.findByTestId(PAUSE_TESTID)

      expect(control.tagName).toBe('BUTTON')
      expect(frame.contains(control)).toBe(false)
      expect(control.closest('[inert]')).toBeNull()
      const playing = !reducedMotion()
      expect(control.getAttribute('aria-label')).toBe(
        playing ? 'Pause animation' : 'Play animation'
      )

      control.focus()
      expect(document.activeElement).toBe(control)
      await userEvent.keyboard('{Enter}')
      expect(control.getAttribute('aria-label')).toBe(
        playing ? 'Play animation' : 'Pause animation'
      )
      if (!playing) return

      const held = await drawnOf(frame)
      await settle()
      expect(frame.textContent).toBe(held)

      await userEvent.keyboard(' ')
      expect(control.getAttribute('aria-label')).toBe('Pause animation')
      await expect.poll(() => frame.textContent).not.toBe(held)
    })

    it('draws at the same scale as the other workload screens in one host from md up', async () => {
      await page.viewport(1280, 900)
      try {
        const scaleOf = async (name: ConsoleMockupName) => {
          const view = render(host({ name }))
          const frame = await frameOf(view)
          const plate = frame.firstElementChild as HTMLElement
          const style = { width: plate.style.width, transform: plate.style.transform }
          view.unmount()
          return style
        }
        const logs = await scaleOf('workload-deploy-logs')
        expect(logs).toEqual(await scaleOf('workloads-list'))
        expect(logs).toEqual(await scaleOf('workload-deployments'))
        expect(logs.width).toBe('860px')
      } finally {
        await page.viewport(414, 896)
      }
    })

    it('carries a consumer test id onto the pause control', async () => {
      const view = render(logsHost({ 'data-testid': 'deploy-band' }))
      expect(await view.findByTestId('deploy-band__pause')).toBeInTheDocument()
    })

    it('has no violations with the pause control shown', async () => {
      const view = render(logsHost({}))
      await view.findByTestId(PAUSE_TESTID)
      await expectNoA11yViolations(view.container)
    })

    it('writes its console copy in sentence case', async () => {
      expect(APPLICATION_VERSION_TABS.map((tab) => tab.label)).toEqual([
        'Main settings',
        'Cache settings',
        'Device groups',
        'Functions',
        'Rules Engine'
      ])
      const view = render(host({ name: 'workloads-list' }))
      await frameOf(view)
      await view.findByText('Create workload', {}, { timeout: 5000 })
      const text = view.container.textContent ?? ''
      expect(text).toContain('Create workload')
      expect(text).toContain('Last modified')
      expect(text).not.toMatch(/Create Workload|Last Modified/)
    })

    it('marks each step with a job status and lets a fragment take hovered', async () => {
      const view = render(DeploymentLogs, { props: { failAt: 'build' } })
      const status = (title: string) =>
        view.getByText(title, { selector: 'span[data-status]' }).getAttribute('data-status')

      expect(status('Clone template')).toBe('success')
      expect(status('Build')).toBe('error')
      expect(status('Upload')).toBe('skipped')

      expect(view.getByRole('button', { name: /^Succeeded\s*Clone template/ })).toBeTruthy()
      expect(view.getByRole('button', { name: /^Build\s*Failed/ })).toBeTruthy()
      expect(view.getByRole('button', { name: /^Upload\s*Skipped/ })).toBeTruthy()

      const { default: fragment } =
        await import('../../../assets/visuals/edge-dns-record-fragment.vue')
      const declared = Object.keys((fragment as { props?: object }).props ?? {})
      expect(declared).toContain('hovered')
      expect(declared).not.toContain('hover')
    })
  })

  describe('internationalization', () => {
    const localized = (locale: string, catalog: Messages, child: Component, props = {}) =>
      defineComponent({
        components: { ConfigProvider },
        setup: () => () =>
          h(ConfigProvider, { locale, catalogs: { [locale]: catalog } }, () => h(child, props))
      })

    it.each([
      [
        'pt-BR',
        { ...ptBR, ...consoleMockupPtBR },
        'Build iniciado',
        '2 funções',
        'Implantando v42'
      ],
      ['es', { ...es, ...consoleMockupEs }, 'Build iniciado', '2 funciones', 'Implementando v42']
    ])(
      'draws a fragment element text and lib rows from the %s console catalog',
      (locale, catalog, started, functions, deploying) => {
        const view = render(localized(locale, catalog, WorkloadDeployFragment))
        const text = view.container.textContent ?? ''
        expect(text).toContain(started)
        expect(text).toContain(functions)
        expect(text).toContain(deploying)
        expect(text).not.toContain('Deploying v42')
        expect(text).not.toContain('Functions bundled')
      }
    )

    it('translates the failed step tag of the deployment logs', () => {
      const view = render(
        localized('pt-BR', { ...ptBR, ...consoleMockupPtBR }, DeploymentLogs, { failAt: 'build' })
      )
      const text = view.container.textContent ?? ''
      expect(text).toContain('Falhou: Build')
      expect(text).not.toMatch(/\bFailed\b/)
    })

    it('falls back to English when the locale catalog has no console groups', () => {
      const view = render(localized('pt-BR', ptBR, WorkloadDeployFragment))
      expect(view.container.textContent).toContain('Deploying v42')
    })
  })
})
