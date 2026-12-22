import '../../../test/reflow.css'

import { cleanup, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { nextTick } from 'vue'

import Monaco from '../../../../examples/code-editor/monaco.vue'
import Schema from '../../../../examples/code-editor/schema.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import type { CodeEditorMonacoModule } from './monaco'

const typedLoader: () => Promise<CodeEditorMonacoModule> = () => import('monaco-editor')

const editors = () =>
  [...document.querySelectorAll<HTMLElement>('[data-testid="code-editor"]')].map((root) => ({
    root,
    host: root.querySelector<HTMLElement>('[data-testid="code-editor__monaco"]')!
  }))

const toRgb = (color: string): string => {
  const probe = document.createElement('div')
  probe.style.color = color
  document.body.appendChild(probe)
  const value = getComputedStyle(probe).color
  probe.remove()
  return value
}

const luminance = (color: string): number => {
  const channels = (color.match(/[\d.]+/g) ?? []).slice(0, 3).map((value) => {
    const unit = Number(value) / 255
    return unit <= 0.03928 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4
  })
  const [red = 0, green = 0, blue = 0] = channels
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

const contrast = (foreground: string, background: string): number => {
  const [light, dark] = [luminance(foreground), luminance(background)].sort((a, b) => b - a)
  return (light! + 0.05) / (dark! + 0.05)
}

const mounted = async () => {
  render(Monaco)
  await waitFor(
    () => {
      for (const { root } of editors()) expect(root).toHaveAttribute('data-mode', 'monaco')
    },
    { timeout: 30_000, interval: 100 }
  )
  await waitFor(
    () => expect(document.querySelectorAll('.monaco-editor .view-lines').length).toBeGreaterThan(1),
    {
      timeout: 10_000
    }
  )
}

afterEach(() => {
  cleanup()
  delete document.documentElement.dataset['theme']
})

describe('CodeEditor', () => {
  describe('real monaco-editor (lazy loader with workers)', () => {
    it('loads Monaco, its workers and the token theme in place of the plain editor', async () => {
      await mounted()
      const [main, diff] = editors()
      expect(main!.root.getAttribute('data-mode')).toBe('monaco')
      expect(main!.host.querySelector('.monaco-editor')).toBeTruthy()
      expect(diff!.host.querySelector('.monaco-diff-editor')).toBeTruthy()
      const background = getComputedStyle(
        main!.host.querySelector<HTMLElement>('.monaco-editor-background')!
      ).backgroundColor
      const surface = getComputedStyle(main!.root).getPropertyValue('--bg-surface').trim()
      expect(background).toBe(toRgb(surface))
      const workerReady = await waitFor(
        () => {
          const folding = main!.host.querySelectorAll(
            '.codicon-folding-expanded, .codicon-folding-collapsed, .cldr'
          )
          expect(folding.length).toBeGreaterThan(0)
          return true
        },
        { timeout: 15_000 }
      )
      expect(workerReady).toBe(true)
    }, 60_000)

    it('paints the markers and edits through v-model', async () => {
      await mounted()
      const [main] = editors()
      await waitFor(() => expect(main!.host.querySelector('.squiggly-warning')).toBeTruthy(), {
        timeout: 10_000
      })
      const input = main!.host.querySelector<HTMLElement>('[role="textbox"]')!
      expect(input).toHaveAccessibleName('Cache settings')
      // Monaco 0.57's JSON completion adapter ignores cancellation and reads the model after its
      // worker answers, which can be seconds later; if cleanup disposed the model by then it throws
      // `TextModelPart is disposed!` as an unhandled error. Completion is not under test here, so
      // no completion request is ever sent.
      const monaco = await import('monaco-editor')
      for (const editor of monaco.editor.getEditors())
        editor.updateOptions({ quickSuggestions: false, suggestOnTriggerCharacters: false })
      input.focus()
      await userEvent.keyboard('{Control>}{End}{/Control}// x')
      const text = (host: HTMLElement) =>
        [...host.querySelectorAll('.view-lines')]
          .map((lines) => lines.textContent ?? '')
          .join('\n')
          .replace(/\u00a0/g, ' ')
      await waitFor(() => expect(text(main!.host)).toContain('// x'))
      const [, diff] = editors()
      await waitFor(() => expect(text(diff!.host)).toContain('// x'))
    }, 60_000)

    it('reads the document once per edit', async () => {
      await mounted()
      const [main] = editors()
      const monaco = await import('monaco-editor')
      for (const editor of monaco.editor.getEditors())
        editor.updateOptions({ quickSuggestions: false, suggestOnTriggerCharacters: false })
      const input = main!.host.querySelector<HTMLElement>('[role="textbox"]')!
      const editor = monaco.editor
        .getEditors()
        .find((candidate) => main!.host.contains(candidate.getDomNode()))!
      const model = editor.getModel()!
      const read = model.getValue.bind(model)
      let reads = 0
      // Count the component's reads only: Monaco's own bracket-pair tree also reads the model,
      // lazily and at a moment that differs by engine.
      model.getValue = ((...args: Parameters<typeof read>) => {
        if (new Error().stack?.includes('use-code-editor-monaco')) reads += 1
        return read(...args)
      }) as typeof model.getValue
      // Put the caret at the end through the editor, not Control+End: Playwright's WebKit reports
      // a Mac user agent, so Monaco leaves Control+End to the Linux text area, whose caret then
      // disagrees with Monaco's and the next key re-types the whole document.
      editor.setPosition({ lineNumber: model.getLineCount(), column: 1 })
      input.focus()
      await userEvent.keyboard('x')
      await nextTick()
      await nextTick()
      expect(reads).toBe(1)
    }, 60_000)

    it('follows the theme: the editor background is the dark surface under data-theme="dark"', async () => {
      await mounted()
      document.documentElement.dataset['theme'] = 'dark'
      await nextTick()
      const [main] = editors()
      const expected = toRgb(getComputedStyle(main!.root).getPropertyValue('--bg-surface').trim())
      const background = () =>
        getComputedStyle(main!.host.querySelector<HTMLElement>('.monaco-editor-background')!)
          .backgroundColor
      await waitFor(() => expect(background()).toBe(expected), { timeout: 5_000 })
      expect(expected).not.toBe(toRgb('#ffffff'))
    }, 60_000)

    it.each(['light', 'dark'])(
      'draws every token, brackets included, at 4.5:1 or more on the %s editor surface',
      async (theme) => {
        document.documentElement.dataset['theme'] = theme
        await mounted()
        const [main] = editors()
        const surface = main!.host.querySelector<HTMLElement>('.monaco-editor-background')!
        const expected = toRgb(getComputedStyle(main!.root).getPropertyValue('--bg-surface').trim())
        await waitFor(() => expect(getComputedStyle(surface).backgroundColor).toBe(expected), {
          timeout: 5_000
        })
        await waitFor(
          () => expect(main!.host.querySelector('[class*="bracket-highlighting-"]')).not.toBeNull(),
          { timeout: 5_000 }
        )
        const background = getComputedStyle(surface).backgroundColor
        const low = [...main!.host.querySelectorAll<HTMLElement>('.view-lines span span')]
          .filter((span) => span.textContent?.trim())
          .map((span) => {
            const color = getComputedStyle(span).color
            return { text: `${span.className} ${color}`, ratio: contrast(color, background) }
          })
          .filter((entry) => entry.ratio < 4.5)
          .map((entry) => `${entry.text} ${entry.ratio.toFixed(2)}`)
        expect([...new Set(low)]).toEqual([])
      },
      60_000
    )

    it('names both sides of the diff editor', async () => {
      await mounted()
      const [, diff] = editors()
      const sides = [...diff!.host.querySelectorAll<HTMLElement>('[role="textbox"]')]
      expect(sides.map((side) => side.getAttribute('aria-label'))).toEqual([
        'Cache settings, compared with the saved version, Original',
        'Cache settings, compared with the saved version, Modified'
      ])
    }, 60_000)

    it('gives the change signs their own lane and draws no overview strip in the diff', async () => {
      await mounted()
      const host = editors()[1]!.host
      await waitFor(
        () => {
          for (const sign of ['.insert-sign', '.delete-sign']) {
            const lanes = [...host.querySelectorAll(sign)]
            expect(lanes.length, sign).toBeGreaterThan(0)
            for (const lane of lanes)
              expect(lane.getBoundingClientRect().width, sign).toBeGreaterThanOrEqual(16)
          }
        },
        { timeout: 10_000 }
      )
      expect(host.querySelector('.diffOverview')).toBeNull()
    }, 60_000)

    it('colours function calls with the function token and zero-pads the function editor', async () => {
      await mounted()
      const functionEditor = editors()[2]!
      await waitFor(
        () =>
          expect(
            functionEditor.host.querySelector('.margin-view-overlays .line-numbers')?.textContent
          ).toBe('01'),
        { timeout: 10_000 }
      )
      const span = (text: string) =>
        [...functionEditor.host.querySelectorAll<HTMLElement>('.view-line span span')].find(
          (node) => node.textContent === text
        )
      const expected = toRgb(
        getComputedStyle(functionEditor.root).getPropertyValue('--code-syntax-function').trim()
      )
      // Monaco tokenizes and paints the lines in passes, so wait for every token, not the first.
      const colour = (text: string) => {
        const node = span(text)
        expect(node, `token ${text}`).toBeTruthy()
        return getComputedStyle(node!).color
      }
      await waitFor(
        () => {
          expect(colour('handleRequest')).toBe(expected)
          expect(colour('fetch')).toBe(expected)
          expect(colour('request')).not.toBe(expected)
        },
        { timeout: 10_000 }
      )
    }, 60_000)

    it('types the real monaco-editor module as a loader result, languages API included', async () => {
      const module = await typedLoader()
      const api = 'editor' in module ? module : module.default
      expect(typeof api.languages?.getLanguages).toBe('function')
    }, 30_000)

    it('checks a JSON document against its schema and emits the problems through markers-change', async () => {
      const view = render(Schema)
      await waitFor(
        () => expect(view.getByTestId('code-editor')).toHaveAttribute('data-mode', 'monaco'),
        { timeout: 30_000, interval: 100 }
      )
      const warning = await waitFor(
        () => {
          const node = view.getByTestId('field-description')
          expect(node.textContent).toMatch(/^\s*Line 3: /)
          return node
        },
        { timeout: 20_000, interval: 100 }
      )
      expect(warning.textContent).toMatch(/5/)
      expect(view.queryByTestId('field-error')).toBeNull()
      expect(view.getByTestId('field')).not.toHaveAttribute('data-invalid')
      await waitFor(() => expect(view.container.querySelector('.squiggly-warning')).toBeTruthy(), {
        timeout: 10_000
      })
    }, 60_000)

    it('has no axe violations once Monaco is live', async () => {
      const view = render(Monaco)
      await waitFor(
        () => {
          for (const { root } of editors()) expect(root).toHaveAttribute('data-mode', 'monaco')
        },
        { timeout: 30_000, interval: 100 }
      )
      await expectNoA11yViolations(view.container)
    }, 60_000)
  })
})
