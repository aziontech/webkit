import '../../../test/reflow.css'

import userEvent from '@testing-library/user-event'
import { fireEvent, render, within } from '@testing-library/vue'
import axe from 'axe-core'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { createCommentVNode, defineComponent, h, nextTick, ref } from 'vue'

import AccordionWithLog from '../../../../examples/accordion/with-log-viewer.vue'
import Borderless from '../../../../examples/log-viewer/borderless.vue'
import Default from '../../../../examples/log-viewer/default.vue'
import DisabledExample from '../../../../examples/log-viewer/disabled.vue'
import EmptyExample from '../../../../examples/log-viewer/empty.vue'
import ErrorExample from '../../../../examples/log-viewer/error.vue'
import Levels from '../../../../examples/log-viewer/levels.vue'
import LoadingExample from '../../../../examples/log-viewer/loading.vue'
import NoMatchExample from '../../../../examples/log-viewer/no-match.vue'
import StepsExample from '../../../../examples/log-viewer/step-logs.vue'
import StepsError from '../../../../examples/log-viewer/step-logs-error.vue'
import StepsRunning from '../../../../examples/log-viewer/step-logs-running.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import Tag from '../../content/tag/tag.vue'
import LogViewerCompound from './index'
import type { LogViewerLine, LogViewerLineLevel, LogViewerStep } from './injection-key'
import LogViewer from './log-viewer.vue'
import LogViewerContent from './log-viewer-content.vue'
import LogViewerFooter from './log-viewer-footer.vue'
import LogViewerHeader from './log-viewer-header.vue'
import LogViewerSteps from './log-viewer-steps.vue'

// The real Clipboard API rejects in headless Chromium; stub writeText to resolve
// so CopyButton's own logic (await write -> emit 'copy') runs. Not a layout mock.
function stubClipboardResolved() {
  return vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
}

afterEach(() => {
  vi.restoreAllMocks()
})

// Grounded in complete-deploy-log.js shapes: text / success / folder lines and one warn line.
const LINES: LogViewerLine[] = [
  { id: '1', time: '13:47:33', type: 'text', message: 'Deploy started successfully!' },
  { id: '2', time: '13:47:41', type: 'success', message: 'Build finished' },
  {
    id: '3',
    time: '13:47:42',
    type: 'folder',
    message: 'dist/index.js',
    folderType: 'asset',
    size: '12.4 kB',
    gzipSize: '4.1 kB'
  },
  {
    id: '4',
    time: '13:47:43',
    type: 'text',
    level: 'warn',
    message: 'Bundle larger than recommended'
  }
]

/**
 * Composes the real tree (LogViewer + Header + Content + Footer) around parent-owned
 * refs so v-model:search / v-model:level round-trips are observable, and the
 * root `copy` event can be captured. Mirrors the documented composition usage.
 */
function makeHost(options: {
  lines?: LogViewerLine[]
  copyable?: boolean
  disabled?: boolean
  searchPlaceholder?: string
  withFooter?: boolean
  onCopy?: (event: Event, value: string) => void
}) {
  const search = ref('')
  const level = ref<LogViewerLineLevel | ''>('')

  const Host = defineComponent({
    setup() {
      return () =>
        h(
          LogViewer,
          {
            lines: options.lines ?? LINES,
            copyable: options.copyable ?? true,
            disabled: options.disabled ?? false,
            searchPlaceholder: options.searchPlaceholder,
            search: search.value,
            'onUpdate:search': (v: string) => {
              search.value = v
            },
            level: level.value,
            'onUpdate:level': (v: LogViewerLineLevel | '') => {
              level.value = v
            },
            onCopy: options.onCopy,
            class: 'h-[480px]'
          },
          () => [
            h(LogViewerHeader),
            h(LogViewerContent),
            ...(options.withFooter ? [h(LogViewerFooter, () => 'Footer content')] : [])
          ]
        )
    }
  })

  return { Host, search, level }
}

describe('LogViewer', () => {
  describe('composition: provide/inject over Header/Content/Footer', () => {
    it('mounts a long log in chunks while the count, search and copy cover every line', async () => {
      const lines: LogViewerLine[] = Array.from({ length: 2000 }, (_, i) => ({
        id: String(i),
        time: '13:47:33',
        type: 'text',
        message: `Line ${i}`
      }))
      const { Host, search } = makeHost({ lines })
      const { getAllByTestId, getByTestId } = render(Host)
      const mounted = getAllByTestId('log-viewer__line').length
      expect(mounted).toBeGreaterThan(0)
      expect(mounted).toBeLessThan(2000)
      expect(getByTestId('log-viewer-header__line-count').textContent).toMatch(/2[,. ]?000/)
      search.value = 'Line 1999'
      await new Promise((resolve) => setTimeout(resolve, 0))
      expect(getAllByTestId('log-viewer__line')).toHaveLength(1)
    })

    describe('composition wiring — the public sub-components are real components sharing one context', () => {
      it('resolves each sub-component as a Vue component with its own defineOptions name', () => {
        // These are the exact modules published as @aziontech/ui/log-viewer-*.
        expect(LogViewer.name).toBe('LogViewer')
        expect(LogViewerHeader.name).toBe('LogViewerHeader')
        expect(LogViewerContent.name).toBe('LogViewerContent')
        expect(LogViewerFooter.name).toBe('LogViewerFooter')
      })

      it('renders the root <div> with the fallback testid and composed regions inside it', () => {
        const { Host } = makeHost({})
        const { getByTestId } = render(Host)

        const root = getByTestId('log-viewer')
        expect(root.tagName).toBe('DIV')

        // Derived region testids from the injected ctx.testId.
        const header = getByTestId('log-viewer-header')
        const content = getByTestId('log-viewer-content')
        expect(header.tagName).toBe('HEADER')
        expect(root.contains(header)).toBe(true)
        expect(root.contains(content)).toBe(true)
      })

      // The outline AND the corner radius hang off data-bordered (Tailwind
      // `data-[bordered]:` variants), so dropping the attribute drops both.
      it('sets data-bordered by default and drops it when bordered is false', () => {
        const bordered = render(LogViewer, { props: { lines: LINES } })
        expect(
          within(bordered.container as HTMLElement)
            .getByTestId('log-viewer')
            .getAttribute('data-bordered')
        ).toBe('true')

        const flush = render(LogViewer, { props: { lines: LINES, bordered: false } })
        expect(
          within(flush.container as HTMLElement)
            .getByTestId('log-viewer')
            .hasAttribute('data-bordered')
        ).toBe(false)
      })

      it('throws a helpful error when a sub-component is used outside LogViewer', () => {
        // useLogViewerContext() has no provider -> inject returns undefined -> throw.
        expect(() => render(LogViewerHeader)).toThrow(/must be used within LogViewer/)
      })
    })

    describe('injected state drives the sub-components (consumer wires nothing)', () => {
      it('renders one line row per entry through LogViewerContent, keyed by ctx.filteredLines', () => {
        const { Host } = makeHost({})
        const { getAllByTestId } = render(Host)
        // Template: v-for line in ctx.filteredLines -> `${testId}__line`.
        expect(getAllByTestId('log-viewer__line')).toHaveLength(LINES.length)
      })

      it('keeps a polite log region that starts empty instead of the scrolling body', () => {
        const { Host } = makeHost({})
        const { getByRole, getByTestId } = render(Host)
        const log = getByRole('log')
        expect(log.getAttribute('aria-live')).toBe('polite')
        expect(log.textContent?.trim()).toBe('')
        expect(getByTestId('log-viewer-content__body').hasAttribute('aria-live')).toBe(false)
      })

      it('announces appended lines only, not chunks that mount on scroll', async () => {
        const lines = ref<LogViewerLine[]>(
          Array.from({ length: 2000 }, (_, i) => ({
            id: String(i),
            time: '13:47:33',
            type: 'text' as const,
            message: `Line ${i}`
          }))
        )
        const Host = defineComponent({
          setup() {
            return () =>
              h(LogViewer, { lines: lines.value, class: 'h-[480px]' }, () => [h(LogViewerContent)])
          }
        })
        const { container, getAllByTestId, getByRole } = render(Host)
        const log = getByRole('log')
        const before = getAllByTestId('log-viewer__line').length
        container.querySelector('[data-chunk="19"]')?.scrollIntoView()
        await vi.waitFor(() => {
          expect(getAllByTestId('log-viewer__line').length).toBeGreaterThan(before)
        })
        expect(log.textContent?.trim()).toBe('')

        lines.value = [
          ...lines.value,
          { id: 'new-1', time: '13:48:00', type: 'success', message: 'Deploy finished' }
        ]
        await new Promise((resolve) => setTimeout(resolve, 0))
        expect(log.textContent).toContain('Deploy finished')
        expect(log.textContent).not.toContain('Line 0')

        lines.value = [{ id: 'other', time: '00:00:00', type: 'text', message: 'Fresh log' }]
        await new Promise((resolve) => setTimeout(resolve, 0))
        expect(log.textContent?.trim()).toBe('')
      })

      it('without levels, offers the warn level alone as the same toggle, with its count', () => {
        const { Host } = makeHost({})
        const { getByTestId, getAllByTestId, queryByTestId } = render(Host)
        expect(getByTestId('log-viewer-header__line-count').textContent?.trim()).toBe('4 lines')
        const toggles = getAllByTestId('log-viewer-header__level')
        expect(toggles).toHaveLength(1)
        expect(toggles[0]!.getAttribute('data-level')).toBe('warn')
        expect(toggles[0]!.getAttribute('aria-label')).toBe('warn, 1 line')
        expect(toggles[0]!.getAttribute('aria-pressed')).toBe('false')
        expect(
          within(toggles[0]!).getByTestId('log-viewer-header__level-count').textContent?.trim()
        ).toBe('1')
        expect(queryByTestId('log-viewer-header__warnings-filter')).toBeNull()
      })

      it('omits the level filter entirely when there are no levels and no warning lines', () => {
        const noWarnings = LINES.filter((l) => l.level !== 'warn')
        const { Host } = makeHost({ lines: noWarnings })
        const { queryByTestId, getByTestId } = render(Host)
        expect(queryByTestId('log-viewer-header__levels')).toBeNull()
        expect(getByTestId('log-viewer-header__line-count').textContent?.trim()).toBe('3 lines')
      })

      it('renders the empty region (default text) when no lines are provided', async () => {
        const { Host } = makeHost({ lines: [] })
        const { findByTestId, queryAllByTestId } = render(Host)
        expect(queryAllByTestId('log-viewer__line')).toHaveLength(0)
        const empty = await findByTestId('log-viewer-content__state__empty')
        expect(await within(empty).findByTestId('empty-state')).toBeTruthy()
        expect(empty.textContent).toContain('No log lines yet.')
      })
    })

    describe('search: context-aware header input drives the filter and highlights matches', () => {
      it('emits update:search from the header search input and round-trips into the content filter', async () => {
        const { Host, search } = makeHost({})
        const { getByTestId, getAllByTestId } = render(Host)

        const input = getByTestId('log-viewer-header__search') as HTMLInputElement
        expect(input.getAttribute('aria-label')).toBe('Search logs')

        // Type a query matching only the "Build finished" success line.
        await fireEvent.update(input, 'Build')

        // v-model:search updated in the parent (round-trip via update:search).
        expect(search.value).toBe('Build')

        // ctx.filteredLines re-filtered -> only the matching row remains.
        const rows = getAllByTestId('log-viewer__line')
        expect(rows).toHaveLength(1)
        expect(rows[0].textContent).toContain('Build finished')
      })

      it('highlights the matched substring with a <mark> inside the surviving line', async () => {
        const { Host } = makeHost({})
        const { getByTestId, getAllByTestId } = render(Host)

        await fireEvent.update(getByTestId('log-viewer-header__search'), 'finished')

        const rows = getAllByTestId('log-viewer__line')
        expect(rows).toHaveLength(1)
        const mark = within(rows[0]).getByText('finished')
        expect(mark.tagName).toBe('MARK')
      })

      it('moves the highlight when the query changes on a line that stays', async () => {
        const { Host } = makeHost({})
        const { getByTestId, getAllByTestId } = render(Host)
        const search = getByTestId('log-viewer-header__search')

        await fireEvent.update(search, 'Build')
        const row = getAllByTestId('log-viewer__line').find((line) =>
          line.textContent?.includes('Build finished')
        )!
        expect(within(row).getByText('Build').tagName).toBe('MARK')

        await fireEvent.update(search, 'Build fin')
        expect(row.isConnected).toBe(true)
        expect([...row.querySelectorAll('mark')].map((mark) => mark.textContent)).toEqual([
          'Build fin'
        ])
      })

      it('shows the empty region when the query matches nothing', async () => {
        const { Host } = makeHost({})
        const { findByTestId, getByTestId, queryAllByTestId } = render(Host)

        await fireEvent.update(getByTestId('log-viewer-header__search'), 'zzz-no-match-zzz')

        expect(queryAllByTestId('log-viewer__line')).toHaveLength(0)
        const noMatch = await findByTestId('log-viewer-content__state__no-match')
        expect(await within(noMatch).findByText('No line matches “zzz-no-match-zzz”.')).toBeTruthy()
        await fireEvent.click(within(noMatch).getByRole('button', { name: 'Clear search' }))
        expect(queryAllByTestId('log-viewer__line')).toHaveLength(LINES.length)
      })
    })

    describe('warn toggle: the context-aware button toggles the warn level', () => {
      it('sets v-model:level to warn on click and filters content to warnings', async () => {
        const { Host, level } = makeHost({})
        const { getByTestId, getAllByTestId } = render(Host)

        const filter = getByTestId('log-viewer-header__level')
        expect(filter.getAttribute('aria-pressed')).toBe('false')

        await fireEvent.click(filter)

        expect(level.value).toBe('warn')
        // aria-pressed reflects the injected state.
        expect(filter.getAttribute('aria-pressed')).toBe('true')

        // Only the single warning line survives the filter.
        const rows = getAllByTestId('log-viewer__line')
        expect(rows).toHaveLength(1)
        expect(rows[0].getAttribute('data-level')).toBe('warn')
        expect(getByTestId('log-viewer').getAttribute('data-level')).toBe('warn')
        expect(getByTestId('log-viewer').hasAttribute('data-warnings-only')).toBe(false)

        await fireEvent.click(filter)
        expect(level.value).toBe('')
        expect(getAllByTestId('log-viewer__line')).toHaveLength(LINES.length)
      })

      it('toggles the warn level via keyboard (Enter) on the filter button', async () => {
        const { Host, level } = makeHost({})
        const { getByTestId } = render(Host)

        const filter = getByTestId('log-viewer-header__level')
        filter.focus()
        await userEvent.keyboard('{Enter}')

        expect(level.value).toBe('warn')
        expect(filter.getAttribute('aria-pressed')).toBe('true')
      })
    })

    it('keeps the pressed warn toggle when the next log has no warning, so the filter can be cleared', async () => {
      const { Host, level } = makeHost({})
      const view = render(Host)
      await fireEvent.click(view.getByTestId('log-viewer-header__level'))
      expect(level.value).toBe('warn')
      view.unmount()

      const calm = makeHost({ lines: LINES.slice(0, 2) })
      calm.level.value = 'warn'
      const next = render(calm.Host)
      expect(next.queryAllByTestId('log-viewer__line')).toHaveLength(0)
      const toggle = next.getByTestId('log-viewer-header__level')
      expect(toggle.getAttribute('aria-pressed')).toBe('true')
      toggle.focus()
      await fireEvent.click(toggle)
      expect(next.getAllByTestId('log-viewer__line')).toHaveLength(2)
      expect(next.queryByTestId('log-viewer-header__level')).toBeNull()
      await vi.waitFor(() => expect(document.activeElement).toBe(next.getByRole('textbox')))
    })

    describe('copy: the header control emits the root copy event with the formatted text', () => {
      it('fires copy with the plain-text join of the filtered lines on click', async () => {
        const copied: string[] = []
        const { Host } = makeHost({
          onCopy: (event, v) => {
            if (event instanceof MouseEvent) copied.push(v)
          }
        })
        const { getByTestId } = render(Host)

        stubClipboardResolved()
        await fireEvent.click(within(getByTestId('log-viewer__copy')).getByRole('button'))

        // Emitted exactly once; payload is formatLogLineText joined by newlines.
        expect(copied).toHaveLength(1)
        const payload = copied[0]
        // text line -> "time message"
        expect(payload).toContain('13:47:33 Deploy started successfully!')
        // success line -> prefixes a check glyph when absent
        expect(payload).toContain('13:47:41 ✓ Build finished')
        // folder line -> "time message folderType size | gzip: gzipSize"
        expect(payload).toContain('13:47:42 dist/index.js asset 12.4 kB | gzip: 4.1 kB')
        // 4 lines joined by newline
        expect(payload.split('\n')).toHaveLength(LINES.length)
      })

      it('puts the copy control in the header toolbar, so the body keeps its full width', () => {
        const { Host } = makeHost({})
        const { getByTestId } = render(Host)
        expect(getByTestId('log-viewer__copy').closest('header')).toBe(
          getByTestId('log-viewer-header')
        )
        expect(getByTestId('log-viewer-content').hasAttribute('data-copyable')).toBe(false)
      })

      it.each([
        [640, 'ltr'],
        [1232, 'ltr'],
        [744, 'rtl']
      ])('keeps the header copy control inside the header at %ipx (%s)', async (width, dir) => {
        await page.viewport(Math.max(width + 48, 414), 800)
        try {
          const { Host } = makeHost({})
          const view = render({
            render: () => h('div', { dir, style: `width: ${width}px` }, [h(Host)])
          })
          const header = view.getByTestId('log-viewer-header').getBoundingClientRect()
          const copy = view.getByTestId('log-viewer__copy').getBoundingClientRect()
          expect(copy.left).toBeGreaterThanOrEqual(header.left)
          expect(copy.right).toBeLessThanOrEqual(header.right)
        } finally {
          await page.viewport(414, 896)
        }
      })

      it.each(['ltr', 'rtl'])(
        'pins the copy control on the side of the reserved column, never over the lines (%s)',
        (dir) => {
          const view = render({
            render: () =>
              h('div', { dir, style: 'width: 600px' }, [
                h(LogViewer, { lines: LINES }, { default: () => [h(LogViewerContent)] })
              ])
          })
          const copy = view.getByTestId('log-viewer__copy').getBoundingClientRect()
          for (const time of view.getAllByTestId('log-viewer__line-time')) {
            const box = time.getBoundingClientRect()
            const overlaps =
              box.left < copy.right &&
              box.right > copy.left &&
              box.top < copy.bottom &&
              box.bottom > copy.top
            expect(overlaps).toBe(false)
          }
          const body = view.getByTestId('log-viewer-content__body').getBoundingClientRect()
          expect(copy.left).toBeGreaterThanOrEqual(body.right - 1)
        }
      )

      it('reserves a column beside the body for the copy control when no header is composed', () => {
        const view = render(LogViewer, {
          props: { lines: LINES },
          slots: { default: () => [h(LogViewerContent)] }
        })
        expect(view.getByTestId('log-viewer__copy-anchor')).toBeTruthy()
        expect(view.getByTestId('log-viewer-content').hasAttribute('data-copyable')).toBe(true)
        expect(
          view
            .getByTestId('log-viewer-content__body')
            .classList.contains('group-data-[copyable]/log-viewer-content:me-10')
        ).toBe(true)
      })

      it('does not render the copy control when copyable is false', () => {
        const { Host } = makeHost({ copyable: false })
        const { queryByTestId } = render(Host)
        // Header template: v-if="ctx.copyable.value" on the default copy IconButton.
        expect(queryByTestId('log-viewer__copy')).toBeNull()
      })
    })

    describe('disabled: toolbar controls are inert', () => {
      it('flags data-disabled on the root and disables the warn toggle', () => {
        const { Host } = makeHost({ disabled: true })
        const { getByTestId } = render(Host)

        expect(getByTestId('log-viewer').getAttribute('data-disabled')).toBe('true')
        expect((getByTestId('log-viewer-header__level') as HTMLButtonElement).disabled).toBe(true)
      })

      it('does not toggle the warn level while disabled (click is a no-op)', async () => {
        const { Host, level } = makeHost({ disabled: true })
        const { getByTestId } = render(Host)

        await fireEvent.click(getByTestId('log-viewer-header__level'))
        expect(level.value).toBe('')
      })

      it('keeps the copy control in place but disabled', () => {
        const { Host } = makeHost({ disabled: true })
        const { getByTestId } = render(Host)

        const copy = within(getByTestId('log-viewer__copy')).getByRole('button')
        expect((copy as HTMLButtonElement).disabled).toBe(true)
      })
    })

    describe('LogViewerFooter renders as a footer landmark inside the root', () => {
      it('renders default slot content in a <footer> with the derived testid', () => {
        const { Host } = makeHost({ withFooter: true })
        const { getByTestId } = render(Host)

        const footer = getByTestId('log-viewer-footer')
        expect(footer.tagName).toBe('FOOTER')
        expect(footer.textContent).toContain('Footer content')
      })
    })

    describe('scroll fade: the log body fades the edges that still have lines beyond them', () => {
      const FIXTURE_CSS = `[data-testid$='__body'][data-orientation='both'] { height: 80px; overflow: auto; }`
      const MANY_LINES: LogViewerLine[] = Array.from({ length: 40 }, (_, index) => ({
        id: String(index),
        time: '13:47:33',
        type: 'text',
        message: `Log line ${index}`
      }))
      let fixtureSheet: globalThis.HTMLStyleElement

      beforeAll(() => {
        fixtureSheet = document.createElement('style')
        fixtureSheet.textContent = FIXTURE_CSS
        document.head.appendChild(fixtureSheet)
      })

      afterAll(() => {
        fixtureSheet.remove()
      })

      it('marks the log body with data-fade while lines overflow it', async () => {
        const { Host } = makeHost({ lines: MANY_LINES })
        const { container } = render(Host)
        const log = container.querySelector('[data-testid$="__body"]') as globalThis.HTMLElement
        await vi.waitFor(() => expect(log.hasAttribute('data-fade')).toBe(true))
      })

      it('does not render a hand-built fade overlay over the log body', async () => {
        const { Host } = makeHost({ lines: MANY_LINES })
        const { container, queryByTestId } = render(Host)
        const log = container.querySelector('[data-testid$="__body"]') as globalThis.HTMLElement
        await vi.waitFor(() => expect(log.hasAttribute('data-fade')).toBe(true))
        expect(queryByTestId('log-viewer-content__fade-bottom')).toBeNull()
      })
    })

    describe('log levels', () => {
      const RUN: LogViewerLine[] = [
        { id: 'r1', time: '0 ms', level: 'info', type: 'text', message: 'Request received' },
        { id: 'r2', time: '4 ms', level: 'debug', type: 'text', message: 'Arguments parsed' },
        { id: 'r3', time: '180 ms', level: 'warn', type: 'text', message: 'Slow origin' },
        { id: 'r4', time: '', level: 'error', type: 'text', message: 'Webhook failed' },
        { id: 'r5', time: '1.2 s', level: 'info', type: 'text', message: 'Response sent' }
      ]

      const renderLevels = (props: { disabled?: boolean } = {}) => {
        const level = ref<'' | LogViewerLineLevel>('')
        const onCopy = vi.fn()
        const view = render(
          defineComponent({
            setup: () => () =>
              h(
                LogViewer,
                {
                  lines: RUN,
                  levels: ['debug', 'info', 'warn', 'error'],
                  disabled: props.disabled ?? false,
                  level: level.value,
                  'onUpdate:level': (next: '' | LogViewerLineLevel) => (level.value = next),
                  onCopy
                },
                () => [h(LogViewerHeader), h(LogViewerContent)]
              )
          })
        )
        return { view, level, onCopy }
      }

      it('offers one toggle per level, named with its count, in a labelled group', () => {
        const { view } = renderLevels()
        const group = view.getByRole('group', { name: 'Log levels' })
        const toggles = within(group).getAllByRole('button')
        expect(toggles.map((toggle) => toggle.getAttribute('aria-label'))).toEqual([
          'debug, 1 line',
          'info, 2 lines',
          'warn, 1 line',
          'error, 1 line'
        ])
        expect(toggles.every((toggle) => toggle.getAttribute('aria-pressed') === 'false')).toBe(
          true
        )
      })

      it('with levels empty, keeps only the warn toggle', () => {
        const { Host } = makeHost({ lines: RUN })
        const view = render(Host)
        const group = view.getByRole('group', { name: 'Log levels' })
        expect(
          within(group)
            .getAllByRole('button')
            .map((toggle) => toggle.getAttribute('aria-label'))
        ).toEqual(['warn, 1 line'])
      })

      it('filters to a level on click, round-trips v-model:level and clears on a second click', async () => {
        const { view, level } = renderLevels()
        const info = view.getByRole('button', { name: 'info, 2 lines' })
        await fireEvent.click(info)
        expect(level.value).toBe('info')
        expect(info.getAttribute('aria-pressed')).toBe('true')
        expect(view.getByTestId('log-viewer').getAttribute('data-level')).toBe('info')
        expect(view.getAllByTestId('log-viewer__line').map((row) => row.textContent)).toEqual([
          expect.stringContaining('Request received'),
          expect.stringContaining('Response sent')
        ])
        await fireEvent.click(view.getByRole('button', { name: 'error, 1 line' }))
        expect(level.value).toBe('error')
        await fireEvent.click(view.getByRole('button', { name: 'error, 1 line' }))
        expect(level.value).toBe('')
        expect(view.getAllByTestId('log-viewer__line')).toHaveLength(5)
      })

      it('does not change the level while disabled', async () => {
        const { view, level } = renderLevels({ disabled: true })
        const debug = view.getByRole('button', { name: 'debug, 1 line' })
        expect(debug).toBeDisabled()
        await fireEvent.click(debug)
        expect(level.value).toBe('')
      })

      it('renders the level column and data-level on rows, and keeps an empty time cell', () => {
        const { view } = renderLevels()
        const rows = view.getAllByTestId('log-viewer__line')
        expect(rows.map((row) => row.getAttribute('data-level'))).toEqual([
          'info',
          'debug',
          'warn',
          'error',
          'info'
        ])
        expect(within(rows[2]!).getByTestId('log-viewer__line-level').textContent?.trim()).toBe(
          'warn'
        )
        expect(within(rows[3]!).getByTestId('log-viewer__line-time').textContent?.trim()).toBe('')
        expect(within(rows[0]!).getByTestId('log-viewer__line-time').textContent?.trim()).toBe(
          '0 ms'
        )
      })

      it('copies the level with each line', async () => {
        stubClipboardResolved()
        const { view, onCopy } = renderLevels()
        await fireEvent.click(view.getByRole('button', { name: 'warn, 1 line' }))
        await fireEvent.click(within(view.getByTestId('log-viewer__copy')).getByRole('button'))
        await vi.waitFor(() =>
          expect(onCopy).toHaveBeenCalledWith(expect.any(MouseEvent), '180 ms WARN Slow origin')
        )
      })

      it('draws every toolbar control in one style: one height, one font, no second warning control', () => {
        const { getAllByTestId, getByTestId, queryByTestId } = render(Levels)
        expect(queryByTestId('log-viewer-header__warnings-filter')).toBeNull()
        const toggles = getAllByTestId('log-viewer-header__level')
        const heights = toggles.map((toggle) => toggle.getBoundingClientRect().height)
        expect(new Set(heights)).toEqual(new Set([28]))
        const lineCount = getByTestId('log-viewer-header__line-count')
        const fontOf = (el: Element) => {
          const style = getComputedStyle(el)
          return `${style.fontFamily}|${style.fontSize}`
        }
        const fonts = new Set([lineCount, ...toggles].map(fontOf))
        expect(fonts.size).toBe(1)
        for (const toggle of toggles) {
          expect(toggle.classList.contains('text-label-sm')).toBe(true)
          expect(
            getComputedStyle(within(toggle).getByTestId('log-viewer-header__level-count'))
              .fontVariantNumeric
          ).toContain('tabular-nums')
        }
        expect(
          toggles.map((t) => within(t).getByTestId('log-viewer-header__level-count').textContent)
        ).toEqual(['2', '3', '1', '1'])
      })

      it('keeps the line count and every toggle on one row at phone width, scrolling sideways', () => {
        const host = document.createElement('div')
        host.style.width = '320px'
        document.body.appendChild(host)
        const { getAllByTestId, getByTestId, unmount } = render(Levels, { container: host })
        const toggles = getAllByTestId('log-viewer-header__level')
        const tops = new Set(
          [getByTestId('log-viewer-header__line-count'), ...toggles].map((el) =>
            Math.round(el.getBoundingClientRect().top + el.getBoundingClientRect().height / 2)
          )
        )
        expect(tops.size).toBe(1)
        const strip = getByTestId('log-viewer-header__start')
        expect(getComputedStyle(strip).overflowX).toBe('auto')
        expect(strip.scrollWidth).toBeGreaterThan(strip.clientWidth)
        expect(strip.getBoundingClientRect().right).toBeLessThanOrEqual(
          host.getBoundingClientRect().right + 8
        )
        unmount()
        host.remove()
      })

      it('the Levels example has no a11y violations', async () => {
        const { container, getAllByTestId } = render(Levels)
        expect(getAllByTestId('log-viewer-header__level')).toHaveLength(4)
        await expectNoA11yViolations(container)
      })

      it('keeps the level toggles 28 px, the height of the small search and copy controls, and widens only their hit area on touch screens', () => {
        const { getAllByTestId } = render(Levels)
        expect(getAllByTestId('log-viewer-header__level')).toHaveLength(4)
        for (const control of getAllByTestId('log-viewer-header__level')) {
          expect(control.classList.contains('h-(--height-control-sm)')).toBe(true)
          expect(control.classList.contains('pointer-coarse:h-(--height-touch)')).toBe(false)
          expect(control.classList.contains('pointer-coarse:before:-inset-y-2.25')).toBe(true)
        }
      })
    })

    describe('a11y (axe against styled, composed DOM)', () => {
      it('the composed Header + Content tree has no violations', async () => {
        const { Host } = makeHost({ withFooter: true })
        const { container } = render(Host)
        await expectNoA11yViolations(container)
      })
    })

    describe('compound API', () => {
      it('attaches Header / Content / Footer to the root for dot-notation', () => {
        expect(LogViewerCompound).toBe(LogViewer)
        expect(LogViewerCompound.Header).toBe(LogViewerHeader)
        expect(LogViewerCompound.Content).toBe(LogViewerContent)
        expect(LogViewerCompound.Footer).toBe(LogViewerFooter)
        expect(LogViewerCompound.Steps).toBe(LogViewerSteps)
      })
    })

    describe('loading, error and test ids', () => {
      it('replaces the body with the loading state while loading and hides copy', async () => {
        const view = render(LogViewer, {
          props: { lines: LINES, loading: true, loadingLabel: 'Fetching logs' },
          slots: { default: () => [h(LogViewerHeader), h(LogViewerContent)] }
        })
        const loading = await view.findByTestId('log-viewer-content__state__loading')
        expect(loading.textContent).toContain('Fetching logs')
        expect(view.queryAllByTestId('log-viewer__line')).toHaveLength(0)
        expect(view.queryByTestId('log-viewer__copy')).toBeNull()
        expect(view.getByTestId('log-viewer').hasAttribute('data-loading')).toBe(true)
        expect(view.queryByTestId('log-viewer-header__line-count')).toBeNull()
        expect(view.getByTestId('log-viewer-header__line-count-loading')).toBeTruthy()
        expect(view.queryByTestId('log-viewer-header__levels')).toBeNull()
        expect(view.getByRole('textbox', { name: 'Search logs' })).toHaveProperty('disabled', true)
      })

      it('shows the error message in place of the body and hides copy', async () => {
        const view = render(LogViewer, {
          props: { lines: LINES, error: 'The log could not be loaded.' },
          slots: { default: () => [h(LogViewerContent)] }
        })
        const error = await view.findByTestId('log-viewer-content__state__error')
        expect(await within(error).findByText('The log could not be loaded.')).toBeTruthy()
        expect(view.queryAllByTestId('log-viewer__line')).toHaveLength(0)
        expect(view.queryByTestId('log-viewer__copy')).toBeNull()
      })

      it('disables the search and drops the line count and level filter on a failed load', () => {
        const view = render(LogViewer, {
          props: { lines: LINES, error: 'The log could not be loaded.' },
          slots: { default: () => [h(LogViewerHeader), h(LogViewerContent)] }
        })
        expect(view.queryByTestId('log-viewer-header__line-count')).toBeNull()
        expect(view.queryByTestId('log-viewer-header__levels')).toBeNull()
        expect(view.getByRole('textbox', { name: 'Search logs' })).toHaveProperty('disabled', true)
      })

      it('shows a failed load as the failed state, never as the empty state', async () => {
        const view = render(LogViewer, {
          props: { lines: [], error: 'The log service timed out.' },
          slots: { default: () => [h(LogViewerHeader), h(LogViewerContent)] }
        })
        const error = await view.findByTestId('log-viewer-content__state__error')
        expect(await within(error).findByText('Could not load the logs')).toBeTruthy()
        expect(error.textContent).toContain('The log service timed out.')
        expect(view.queryByTestId('log-viewer-content__state__empty')).toBeNull()
        expect(view.getByTestId('log-viewer').hasAttribute('data-error')).toBe(true)
      })

      it('offers Try again only when the page listens to retry', async () => {
        const silent = render(LogViewer, {
          props: { error: 'Timed out.' },
          slots: { default: () => [h(LogViewerContent)] }
        })
        await silent.findByTestId('log-viewer-content__state__error')
        await silent.findByText('Could not load the logs')
        expect(silent.queryByRole('button', { name: 'Try again' })).toBeNull()
        silent.unmount()
        const view = render(LogViewer, {
          props: { error: 'Timed out.', onRetry: () => undefined },
          slots: { default: () => [h(LogViewerContent)] }
        })
        await fireEvent.click(await view.findByTestId('log-viewer-content__state__retry'))
        expect(view.emitted<unknown[]>('retry')[0]?.[0]).toBeInstanceOf(MouseEvent)
      })

      it('loads the lines from the Error example when Try again is pressed, with no axe violations', async () => {
        const view = render(ErrorExample)
        await expectNoA11yViolations(view.container)
        await fireEvent.click(await view.findByRole('button', { name: 'Try again' }))
        expect(view.queryByTestId('log-viewer-content__state__error')).toBeNull()
        expect(view.getAllByTestId('log-viewer__line')).toHaveLength(3)
      })

      it('shows the loading state in the Loading example', async () => {
        const view = render(LoadingExample)
        expect(view.getByTestId('log-viewer').hasAttribute('data-loading')).toBe(true)
        expect(view.queryAllByTestId('log-viewer__line')).toHaveLength(0)
        expect(await view.findByTestId('log-viewer-content__state__loading')).toBeTruthy()
      })

      it('shows the empty state in the Empty example', async () => {
        const view = render(EmptyExample)
        const empty = await view.findByTestId('log-viewer-content__state__empty')
        expect(await within(empty).findByText('No log lines yet.')).toBeTruthy()
      })

      it('shows the no-match state in the NoMatch example and clears the search', async () => {
        const view = render(NoMatchExample)
        const noMatch = await view.findByTestId('log-viewer-content__state__no-match')
        expect(await within(noMatch).findByText('No line matches “timeout”.')).toBeTruthy()
        const clear = within(noMatch).getByRole('button', { name: 'Clear search' })
        clear.focus()
        await fireEvent.click(clear)
        expect(view.getAllByTestId('log-viewer__line')).toHaveLength(3)
        expect(document.activeElement).toBe(view.getByRole('textbox'))
      })

      it('moves focus to the log body after Clear search when no header has a search field', async () => {
        const view = render(LogViewer, {
          props: { lines: LINES, search: 'nothing' },
          slots: { default: () => h(LogViewerContent) }
        })
        const clear = await view.findByRole('button', { name: 'Clear search' })
        clear.focus()
        await fireEvent.click(clear)
        await vi.waitFor(() =>
          expect(document.activeElement).toBe(view.getByTestId('log-viewer-content__body'))
        )
      })

      it('locks the controls of the Disabled example and keeps its lines', async () => {
        const view = render(DisabledExample)
        expect(view.getByTestId('log-viewer').getAttribute('data-disabled')).toBe('true')
        expect(view.getByRole('textbox', { name: 'Search logs' })).toHaveProperty('disabled', true)
        expect(view.getAllByTestId('log-viewer__line')).toHaveLength(3)
        await expectNoA11yViolations(view.container)
      })

      it('keeps the same box height while loading, empty and failed', async () => {
        const heightOf = async (props: Record<string, unknown>) => {
          const view = render(LogViewer, {
            props: { lines: [], ...props },
            slots: { default: () => [h(LogViewerHeader), h(LogViewerContent)] }
          })
          await view.findByTestId('log-viewer-content__state')
          const height = view.getByTestId('log-viewer').getBoundingClientRect().height
          view.unmount()
          return height
        }
        const loading = await heightOf({ loading: true })
        expect(loading).toBeGreaterThan(200)
        expect(await heightOf({})).toBe(loading)
        expect(
          await heightOf({ error: 'The log service timed out.', onRetry: () => undefined })
        ).toBe(loading)
      })

      it('takes the consumer data-testid on the root, which prefixes the lines; parts keep their own names', async () => {
        const testid = ref('deploy-log')
        const view = render(
          defineComponent({
            setup: () => () =>
              h(LogViewer, { lines: LINES, 'data-testid': testid.value }, () => [
                h(LogViewerHeader),
                h(LogViewerContent)
              ])
          })
        )
        expect(view.getByTestId('deploy-log').getAttribute('data-slot')).toBe('log-viewer')
        expect(view.queryByTestId('log-viewer')).toBeNull()
        expect(view.getByTestId('log-viewer-header')).toBeTruthy()
        testid.value = 'build-log'
        await nextTick()
        expect(view.getByTestId('log-viewer-header')).toBeTruthy()
        expect(view.getAllByTestId('build-log__line')).toHaveLength(LINES.length)
      })
    })

    describe('one severity axis', () => {
      it('counts and filters a warn line through the level toggle', async () => {
        const level = ref<'' | LogViewerLineLevel>('')
        const view = render(
          defineComponent({
            setup: () => () =>
              h(
                LogViewer,
                {
                  lines: LINES,
                  levels: ['warn'],
                  level: level.value,
                  'onUpdate:level': (v: '' | LogViewerLineLevel) => (level.value = v)
                },
                () => [h(LogViewerHeader), h(LogViewerContent)]
              )
          })
        )
        const toggle = view.getByRole('button', { name: 'warn, 1 line' })
        await fireEvent.click(toggle)
        const rows = view.getAllByTestId('log-viewer__line')
        expect(rows).toHaveLength(1)
        expect(rows[0]?.getAttribute('data-level')).toBe('warn')
      })
    })

    describe('documented examples (the example file runs in-test)', () => {
      it('Default story renders the composed viewer over the deploy log with rows', () => {
        const { getByTestId, getAllByTestId } = render(Default)
        expect(getByTestId('log-viewer').tagName).toBe('DIV')
        expect(getByTestId('log-viewer-header')).toBeTruthy()
        expect(getByTestId('log-viewer-content')).toBeTruthy()
        // The deploy log fixture has many lines.
        expect(getAllByTestId('log-viewer__line').length).toBeGreaterThan(0)
      })

      // The frame-inside-a-frame this story exists to prevent is only visible with
      // real styling, so the pixels are the visual layer's job; here we prove the
      // fixture composes and that it is the borderless shell being shot.
      it('Borderless story renders the shell without the outer border', () => {
        const { getByTestId } = render(Borderless)

        expect(getByTestId('log-viewer').hasAttribute('data-bordered')).toBe(false)
        expect(getByTestId('log-viewer-content')).toBeTruthy()
      })
    })

    describe('LogViewer.Steps: a run with known steps', () => {
      const STEPS: LogViewerStep[] = [
        {
          id: 'build',
          title: 'Build',
          description: 'Assets bundled',
          status: 'success',
          duration: '9s',
          lines: [
            { id: '1', time: '13:47:41', type: 'text', message: 'Running build' },
            { id: '2', time: '13:47:50', type: 'success', message: 'Build finished' }
          ]
        },
        {
          id: 'rules',
          title: 'Routing Rules',
          description: 'Applying rules',
          status: 'running',
          lines: [{ id: '1', time: '13:48:08', type: 'text', message: 'Configuring rules' }]
        },
        { id: 'publish', title: 'Publish', status: 'pending', lines: [] }
      ]

      const stepsHost = (props: Record<string, unknown> = {}, slots = {}) => {
        const view = ref<'phased' | 'complete'>('phased')
        const open = ref<string | undefined>(undefined)
        const Host = defineComponent({
          setup: () => () =>
            h(
              LogViewerSteps,
              {
                steps: STEPS,
                view: view.value,
                'onUpdate:view': (v: 'phased' | 'complete') => (view.value = v),
                openStep: open.value,
                'onUpdate:openStep': (v: string | undefined) => (open.value = v),
                ...props
              },
              slots
            )
        })
        return { Host, view, open }
      }

      it('renders one step per entry, with its status in words, and opens the running step', () => {
        const { Host } = stepsHost()
        const { getAllByTestId, getByTestId, getByText } = render(Host)
        const items = getAllByTestId('log-viewer-steps__step')
        expect(items.map((item) => item.getAttribute('data-status'))).toEqual([
          'success',
          'running',
          'pending'
        ])
        expect(within(items[0]!).getByText('Done')).toBeTruthy()
        expect(within(items[1]!).getByText('Running')).toBeTruthy()
        expect(within(items[2]!).getByText('Not started')).toBeTruthy()
        expect(getByText('Configuring rules')).toBeTruthy()
        expect(getByTestId('log-viewer-steps').getAttribute('data-view')).toBe('phased')
      })

      it('draws the pending glyph in the muted icon colour, not a border token', () => {
        const { Host } = stepsHost()
        const view = render(Host)
        const pending = view
          .getAllByTestId('log-viewer-steps__step')
          .find((step) => step.getAttribute('data-status') === 'pending')!
        const glyph = pending.querySelector('.border-dashed') as HTMLElement
        const probe = document.createElement('span')
        probe.style.color = 'var(--text-muted)'
        document.body.appendChild(probe)
        expect(getComputedStyle(glyph).borderTopColor).toBe(getComputedStyle(probe).color)
        probe.remove()
      })

      it('keeps a failed step glyph on its title line when the description wraps on a phone', () => {
        const failed: LogViewerStep[] = [
          STEPS[0]!,
          {
            id: 'rules',
            title: 'Routing Rules',
            description: 'The rules rejected this deployment (409 Conflict).',
            status: 'error',
            duration: '4s',
            lines: [{ id: '1', time: '13:48:08', type: 'text', message: 'Configuring rules' }]
          }
        ]
        const view = render({
          render: () => h('div', { style: 'width: 340px' }, [h(LogViewerSteps, { steps: failed })])
        })
        const step = view
          .getAllByTestId('log-viewer-steps__step')
          .find((node) => node.getAttribute('data-status') === 'error')!
        const glyph = step.querySelector('.az-circle-x')!.getBoundingClientRect()
        const title = within(step).getByText('Routing Rules').getBoundingClientRect()
        const middle = (box: DOMRect) => box.top + box.height / 2
        expect(Math.abs(middle(glyph) - middle(title))).toBeLessThan(4)
      })

      it('marks a running step with a spinner and keeps its description still', () => {
        const { getAllByTestId } = render(LogViewerSteps, { props: { steps: STEPS } })
        const running = getAllByTestId('log-viewer-steps__step')[1]!
        expect(within(running).getByTestId('spinner')).toBeTruthy()
        const description = within(running).getByText('Applying rules')
        expect(description.getAttribute('data-status')).toBe('running')
        expect(description.className).toContain('data-[status=running]:motion-safe:animate-shimmer')
        expect(description.className).toContain('motion-reduce:animate-none')
      })

      it('opens the failed step when no step runs', () => {
        const failed: LogViewerStep[] = [
          { ...STEPS[0]!, status: 'success' },
          { ...STEPS[1]!, status: 'error', description: 'Origin not found' },
          { id: 'publish', title: 'Publish', status: 'skipped', lines: [] }
        ]
        const { getByText } = render(LogViewerSteps, { props: { steps: failed } })
        expect(getByText('Configuring rules').checkVisibility()).toBe(true)
        expect(getByText('Running build').checkVisibility()).toBe(false)
      })

      it('round-trips v-model:open-step when a step trigger is pressed', async () => {
        const { Host, open } = stepsHost()
        const { getByRole, findByText } = render(Host)
        await fireEvent.click(getByRole('button', { name: /Build/ }))
        expect(open.value).toBe('build')
        expect(await findByText('Running build')).toBeTruthy()
      })

      it('switches to the complete view, one log with every line', async () => {
        const { Host, view } = stepsHost()
        const { getByRole, getByTestId, getAllByTestId } = render(Host)
        const group = getByTestId('log-viewer-steps__view-switch')
        expect(group).toBeTruthy()
        await fireEvent.click(getByRole('radio', { name: 'Complete' }))
        expect(view.value).toBe('complete')
        expect(getByTestId('log-viewer-steps__complete')).toBeTruthy()
        expect(getAllByTestId('log-viewer-steps__complete__line')).toHaveLength(3)
      })

      it('hides the view switch with view-switch false and has no toolbar without a header', () => {
        const { queryByTestId } = render(LogViewerSteps, {
          props: { steps: STEPS, viewSwitch: false }
        })
        expect(queryByTestId('log-viewer-steps__view-switch')).toBeNull()
        expect(queryByTestId('log-viewer-steps__toolbar')).toBeNull()
      })

      it('shows the toolbar when a header slot appears after mount', async () => {
        const shown = ref(false)
        const Host = defineComponent({
          setup: () => () =>
            h(
              LogViewerSteps,
              { steps: STEPS, viewSwitch: false },
              shown.value ? { header: () => h('span', 'Run 42') } : {}
            )
        })
        const { queryByTestId, findByText } = render(Host)
        expect(queryByTestId('log-viewer-steps__toolbar')).toBeNull()
        shown.value = true
        await findByText('Run 42')
        expect(queryByTestId('log-viewer-steps__toolbar')).toBeTruthy()
      })

      it('draws the flush progress bar valued by the share of steps done', () => {
        const { getByRole } = render(LogViewerSteps, { props: { steps: STEPS, progress: true } })
        const bar = getByRole('progressbar', { name: 'Run progress' })
        expect(bar.getAttribute('aria-valuenow')).toBe('33')
      })

      it('shows no progress bar by default', () => {
        const { queryByTestId } = render(LogViewerSteps, { props: { steps: STEPS } })
        expect(queryByTestId('log-viewer-steps__progress')).toBeNull()
      })

      it('waits on a pending step and says a skipped step never ran', async () => {
        const steps: LogViewerStep[] = [
          { id: 'a', title: 'Pending step', status: 'pending', lines: [] },
          { id: 'b', title: 'Skipped step', status: 'skipped', lines: [] }
        ]
        const pending = render(LogViewerSteps, { props: { steps, openStep: 'a' } })
        expect(
          (await pending.findByTestId('log-viewer-content__state__loading')).textContent
        ).toContain('Waiting to start…')
        pending.unmount()
        const skipped = render(LogViewerSteps, { props: { steps, openStep: 'b' } })
        expect(await skipped.findByText('Never ran.')).toBeTruthy()
      })

      it('fills the header, step-meta and step-empty slots', async () => {
        const steps: LogViewerStep[] = [{ id: 'a', title: 'Publish', status: 'skipped', lines: [] }]
        const { findByText, getByTestId, getByText } = render(LogViewerSteps, {
          props: { steps, openStep: 'a' },
          slots: {
            header: '<h2>Deployment logs</h2>',
            'step-meta': '<span>meta-tag</span>',
            'step-empty': '<span>Stopped earlier</span>'
          }
        })
        expect(
          within(getByTestId('log-viewer-steps__toolbar')).getByText('Deployment logs')
        ).toBeTruthy()
        expect(getByText('meta-tag')).toBeTruthy()
        expect(await findByText('Stopped earlier')).toBeTruthy()
      })

      it('centres the chevron of a failed step on its first line and keeps the row height', () => {
        const steps: LogViewerStep[] = [
          { id: 'a', title: 'Build', status: 'success', duration: '9s', lines: [] },
          { id: 'b', title: 'Rules', status: 'error', duration: '4s', lines: [] }
        ]
        const { getAllByTestId, getByText } = render(LogViewerSteps, {
          props: { steps, openStep: '' }
        })
        const [done, failed] = getAllByTestId('accordion-trigger').map((el) =>
          el.getBoundingClientRect()
        )
        expect(Math.abs(failed!.height - done!.height)).toBeLessThanOrEqual(1)
        const middle = (el: Element) => {
          const box = el.getBoundingClientRect()
          return box.top + box.height / 2
        }
        const chevron = getAllByTestId('accordion-trigger__chevron')[1]!
        expect(middle(chevron)).toBeCloseTo(middle(getByText('4s')), 0)
      })

      it('shows only the status, title and time on a step, and the sentence and step-meta inside it', () => {
        const { getAllByTestId } = render(LogViewerSteps, {
          props: { steps: STEPS },
          slots: { 'step-meta': '<span>meta-tag</span>' }
        })
        const step = getAllByTestId('log-viewer-steps__step')[0]!
        const trigger = within(step).getByTestId('accordion-trigger')
        expect(trigger.textContent?.replace(/\s+/g, '')).toBe('DoneBuild9s')
        const summary = within(step).getByTestId('log-viewer-steps__step-summary')
        expect(within(summary).getByText('Assets bundled')).toBeTruthy()
        expect(within(summary).getByText('meta-tag')).toBeTruthy()
        expect(within(step).getByTestId('accordion-content').contains(summary)).toBe(true)
      })

      it('draws no summary row when a step has no description and step-meta renders nothing', () => {
        const { getByTestId } = render(LogViewerSteps, {
          props: { steps: [{ id: 'a', title: 'Build', status: 'success', lines: [] }] },
          slots: { 'step-meta': () => [createCommentVNode('v-if')] }
        })
        expect(getComputedStyle(getByTestId('log-viewer-steps__step-summary')).display).toBe('none')
      })

      it('lets a consumer data-testid win and derives the parts from it', () => {
        const { getByTestId, queryByTestId } = render(LogViewerSteps, {
          props: { steps: STEPS },
          attrs: { 'data-testid': 'deploy-run' }
        })
        expect(getByTestId('deploy-run')).toBeTruthy()
        expect(getByTestId('deploy-run__view-switch')).toBeTruthy()
        expect(queryByTestId('log-viewer-steps')).toBeNull()
      })

      it('renders the Steps, StepsRunning and StepsError examples without violations', async () => {
        for (const Example of [StepsExample, StepsRunning, StepsError]) {
          const view = render(Example)
          expect(view.getAllByTestId('log-viewer-steps__step').length).toBeGreaterThan(0)
          await expectNoA11yViolations(view.container)
          view.unmount()
        }
      })
    })
  })

  describe('columns', () => {
    const left = (el: Element) => el.getBoundingClientRect().left
    const right = (el: Element) => el.getBoundingClientRect().right

    const renderLines = (lines: LogViewerLine[], dir: 'ltr' | 'rtl' = 'ltr') =>
      render(
        defineComponent({
          setup: () => () =>
            h('div', { dir, style: { width: '640px', height: '480px' } }, [
              h(LogViewer, { lines, class: 'h-full' }, () => [h(LogViewerContent)])
            ])
        })
      )

    const RAGGED: LogViewerLine[] = [
      { id: 'c1', time: '0 ms', level: 'info', type: 'text', message: 'Invocation started' },
      { id: 'c2', time: '4 ms', level: 'debug', type: 'text', message: 'Arguments parsed' },
      { id: 'c3', time: '202 ms', level: 'info', type: 'text', message: 'Origin answered' },
      { id: 'c4', time: '1.24 s', level: 'error', type: 'text', message: 'Webhook failed' },
      { id: 'c5', time: '', type: 'text', message: 'No time or level' },
      { id: 'c6', time: '412 ms', level: 'info', type: 'success', message: 'Done' }
    ]

    it('starts every message at the same x whatever the time and level lengths', () => {
      const view = renderLines(RAGGED)
      const messages = view.getAllByTestId('log-viewer__line-message')
      const starts = messages.map(left)
      expect(new Set(starts).size).toBe(1)
      const levels = view.getAllByTestId('log-viewer__line-level').map(left)
      expect(new Set(levels).size).toBe(1)
    })

    it('right-aligns the time column and sizes it to the longest time', () => {
      const view = renderLines(RAGGED)
      const times = view.getAllByTestId('log-viewer__line-time')
      expect(new Set(times.map(right)).size).toBe(1)
      for (const time of times) {
        const text = document.createRange()
        text.selectNodeContents(time)
        expect(text.getBoundingClientRect().width).toBeLessThanOrEqual(
          time.getBoundingClientRect().width + 0.5
        )
      }
      const longest = times[3]!
      const range = document.createRange()
      range.selectNodeContents(longest)
      expect(range.getBoundingClientRect().right).toBeCloseTo(right(longest), 0)
    })

    it('reads log lines left to right from their start inside a right-to-left page', () => {
      const view = renderLines(RAGGED, 'rtl')
      const body = view.getByTestId('log-viewer-content__body')
      expect(getComputedStyle(body).direction).toBe('ltr')
      const messages = view.getAllByTestId('log-viewer__line-message')
      expect(new Set(messages.map(left)).size).toBe(1)
      const times = view.getAllByTestId('log-viewer__line-time')
      expect(left(times[0]!)).toBeGreaterThanOrEqual(left(body) - 0.5)
      expect(left(times[0]!)).toBeLessThan(left(messages[0]!))
    })

    const textRowsUnder = (message: HTMLElement, copy: DOMRect) => {
      const text = document.createRange()
      text.selectNodeContents(message)
      return Array.from(text.getClientRects()).filter((rect) => rect.top < copy.bottom)
    }

    it('keeps the copy button off the text of a long first line', async () => {
      await page.viewport(1280, 900)
      try {
        const message = 'Deploy started successfully and the build is now running '.repeat(4)
        const view = renderLines([{ id: 'g1', time: '13:47:33', type: 'text', message }])
        const copy = view.getByTestId('log-viewer__copy').getBoundingClientRect()
        const rows = textRowsUnder(view.getByTestId('log-viewer__line-message'), copy)
        expect(rows.length).toBeGreaterThan(0)
        for (const rect of rows) expect(rect.right).toBeLessThanOrEqual(copy.left + 0.5)
      } finally {
        await page.viewport(414, 896)
      }
    })

    it('moves the copy button into the header of the accordion example on a phone', async () => {
      const view = render(AccordionWithLog)
      await nextTick()
      const copy = view.getByTestId('log-viewer__copy')
      const header = view.getByTestId('log-viewer-header')
      expect(copy.closest('header')).toBe(header)
      const first = view.getAllByTestId('log-viewer__line-message')[0]!
      expect(first.getBoundingClientRect().top).toBeGreaterThanOrEqual(
        header.getBoundingClientRect().bottom - 0.5
      )
      expect(view.getByTestId('log-viewer-content').hasAttribute('data-copyable')).toBe(false)
    })

    it('sizes a short log to its lines inside the accordion example', async () => {
      const view = render(AccordionWithLog)
      await nextTick()
      const root = view.getByTestId('log-viewer')
      const lines = view.getAllByTestId('log-viewer__line')
      const body = view.getByTestId('log-viewer-content__body')
      expect(root.getBoundingClientRect().height).toBeLessThan(420)
      expect(
        body.getBoundingClientRect().bottom - lines.at(-1)!.getBoundingClientRect().bottom
      ).toBeLessThan(32)
    })

    it('drops the time and level columns when no line has them', () => {
      const view = renderLines([{ id: 'p1', time: '', type: 'text', message: 'Plain line' }])
      expect(view.queryByTestId('log-viewer__line-time')).toBeNull()
      expect(view.queryByTestId('log-viewer__line-level')).toBeNull()
    })
  })

  describe('LogViewer level chips', () => {
    it('paints each level dot in the mark colour meant for a mark on a surface', () => {
      const view = render(Levels)
      const probe = document.createElement('span')
      document.body.appendChild(probe)
      const colourOf = (token: string): string => {
        probe.style.backgroundColor = `var(${token})`
        return getComputedStyle(probe).backgroundColor
      }
      const marks: Record<string, string> = {
        error: '--danger-mark',
        warn: '--warning-mark',
        info: '--info-mark'
      }
      let checked = 0
      for (const chip of view.getAllByTestId('log-viewer-header__level')) {
        const dot = chip.querySelector<HTMLElement>('[data-level]')!
        const token = marks[dot.dataset['level'] ?? '']
        if (!token) continue
        expect(getComputedStyle(dot).backgroundColor, dot.dataset['level']).toBe(colourOf(token))
        checked += 1
      }
      probe.remove()
      expect(checked).toBeGreaterThan(0)
    })
  })

  describe('steps on a narrow screen', () => {
    const STEPS = [
      {
        id: 'install',
        title: 'Install dependencies',
        status: 'skipped' as const,
        description: '478 packages installed and added to the CLI cache for the next run',
        lines: []
      }
    ]
    const renderSteps = (dir: 'ltr' | 'rtl') =>
      render(
        defineComponent({
          setup: () => () =>
            h('div', { dir, style: { width: '300px' } }, [
              h(
                LogViewerSteps,
                { steps: STEPS, viewSwitch: false, openStep: 'install' },
                {
                  'step-meta': () => h(Tag, { label: 'Skipped', 'data-testid': 'meta' })
                }
              )
            ])
        })
      )

    it.each(['ltr', 'rtl'] as const)(
      'keeps the step-meta Tag whole and the summary in its own order (%s)',
      (dir) => {
        const view = renderSteps(dir)
        const meta = view.getByTestId('meta')
        expect(meta.scrollWidth).toBeLessThanOrEqual(meta.clientWidth + 0.5)
        expect(meta.textContent?.trim()).toBe('Skipped')
        const summary = view.getByText(/478 packages installed/)
        expect(summary.getAttribute('dir')).toBe('auto')
        expect(summary.scrollWidth).toBeLessThanOrEqual(summary.clientWidth + 0.5)
        expect(summary.getBoundingClientRect().height).toBeGreaterThan(20)
      }
    )
  })

  it('wraps long folder and version lines in a narrow panel on a wide screen', async () => {
    await page.viewport(1280, 900)
    try {
      const lines: LogViewerLine[] = [
        {
          id: 'f1',
          time: '13:47:42',
          type: 'folder',
          message: 'dist/assets/vendor-very-long-chunk-name-3f9a1c2b7d.js',
          folderType: 'asset',
          size: '412.4 kB',
          gzipSize: '120.1 kB'
        },
        {
          id: 'v1',
          time: '13:47:43',
          type: 'framework-version',
          message: 'framework-with-a-long-name v5.0.0',
          suffix: 'building client environment for production'
        }
      ]
      const view = render(() =>
        h('div', { style: 'width: 340px' }, [
          h(LogViewer, { lines, copyable: false }, () => h(LogViewerContent))
        ])
      )
      const body = view.getByTestId('log-viewer-content__body')
      expect(body.scrollWidth).toBeLessThanOrEqual(body.clientWidth)
      const edge = body.getBoundingClientRect().right
      for (const message of view.getAllByTestId('log-viewer__line-message'))
        for (const part of message.children)
          expect(part.getBoundingClientRect().right).toBeLessThanOrEqual(edge)
    } finally {
      await page.viewport(414, 896)
    }
  })

  it('prints a folder size alone when the line has no gzip size', () => {
    const lines: LogViewerLine[] = [
      { id: 'f1', time: '', type: 'folder', message: 'dist/logo.png', size: '12.4 kB' }
    ]
    const view = render(() => h(LogViewer, { lines }, () => h(LogViewerContent)))
    expect(view.getByTestId('log-viewer__line-size').textContent?.trim()).toBe('12.4 kB')
  })

  it('sets the copy control beside the search in the header of the default example', async () => {
    await page.viewport(1280, 900)
    try {
      const { container } = render(() => h('div', { style: 'width: 720px' }, [h(Default)]))
      const copy = await vi.waitFor(() => {
        const found = container.querySelector<HTMLElement>('[data-testid="log-viewer__copy"]')
        expect(found).toBeTruthy()
        return found as HTMLElement
      })
      expect(container.querySelector('[data-testid$="__copy-anchor"]')).toBeNull()
      const end = container.querySelector<HTMLElement>('[data-testid="log-viewer-header__end"]')!
      expect(end.contains(copy)).toBe(true)
    } finally {
      await page.viewport(414, 896)
    }
  })

  describe('visible label inside the name', () => {
    it('reads the level filters as their visible words, with a space before the count', async () => {
      const { container } = render(Default)
      const buttons = [...container.querySelectorAll<HTMLElement>('[data-testid$="__level"]')]
      expect(buttons.length).toBeGreaterThan(0)
      for (const button of buttons) {
        const results = await axe.run(button, {
          runOnly: { type: 'rule', values: ['label-content-name-mismatch'] }
        })
        expect(results.violations, button.outerHTML).toEqual([])
        expect(results.passes.map((rule) => rule.id)).toContain('label-content-name-mismatch')
      }
      for (const button of buttons) expect(button.textContent).toMatch(/\S\s+\d+\s*$/)
    })
  })
})
