import '../../../test/reflow.css'

import { render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'

import CodeEditor from './code-editor.vue'
import { themeFromTokens } from './lib/monaco-theme'
import type { CodeEditorMonacoTheme } from './monaco'

type Rule = CodeEditorMonacoTheme['rules'][number]
type BaseTheme = { rules: Rule[] }

const loadBaseThemes = async (): Promise<Record<'vs' | 'vs-dark', BaseTheme>> => {
  const themes = await import('monaco-editor/editor/standalone/common/themes.js')
  return { vs: themes.vs, 'vs-dark': themes.vs_dark }
}

const channels = (hex: string): [number, number, number, number] => {
  const value = hex.replace('#', '')
  const read = (index: number) => parseInt(value.slice(index, index + 2), 16) / 255
  return [read(0), read(2), read(4), value.length === 8 ? read(6) : 1]
}

const over = (top: string, bottom: string): string => {
  const [r, g, b, alpha] = channels(top)
  const [br, bg, bb] = channels(bottom)
  const mix = (front: number, back: number) =>
    Math.round((front * alpha + back * (1 - alpha)) * 255)
      .toString(16)
      .padStart(2, '0')
  return `#${mix(r, br)}${mix(g, bg)}${mix(b, bb)}`
}

const luminance = (hex: string): number => {
  const [r, g, b] = channels(hex).map((c) =>
    c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  ) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

const contrast = (a: string, b: string): number => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (high + 0.05) / (low + 0.05)
}

const matches = (rule: string, token: string) =>
  rule === '' || rule === token || token.startsWith(`${rule}.`)

const foregroundOf = (token: string, rules: Rule[]): string => {
  let best: Rule | undefined
  for (const rule of rules) {
    if (!rule.foreground || !matches(rule.token, token)) continue
    if (!best || rule.token.length >= best.token.length) best = rule
  }
  return `#${best?.foreground ?? '000000'}`
}

const tokensOf = (rules: Rule[]) => [...new Set(rules.map((rule) => rule.token))]

const themeIn = (variant: 'light' | 'dark') => {
  document.documentElement.dataset['theme'] = variant
  const host = document.createElement('div')
  document.body.appendChild(host)
  const theme = themeFromTokens(host)
  host.remove()
  return theme
}

const messageSide = (dir: 'ltr' | 'rtl') => {
  const view = render(CodeEditor, {
    props: {
      modelValue: 'a',
      ariaLabel: 'Code',
      markers: [{ line: 1, severity: 'warning', message: 'name can be null.' }]
    },
    container: document.body.appendChild(Object.assign(document.createElement('div'), { dir }))
  })
  const box = view.getByTestId('code-editor__problem-message')
  const text = document.createRange()
  text.selectNodeContents(box)
  const [outer, inner] = [box.getBoundingClientRect(), text.getBoundingClientRect()]
  expect(inner.width).toBeLessThan(outer.width / 2)
  return dir === 'ltr' ? inner.left - outer.left : outer.right - inner.right
}

const failures = (
  pairs: [label: string, foreground: string, background: string][],
  floor: number
): string[] =>
  pairs
    .map(([label, foreground, background]) => ({
      label,
      ratio: contrast(over(foreground, background), background)
    }))
    .filter(({ ratio }) => ratio < floor)
    .map(({ label, ratio }) => `${label} ${ratio.toFixed(2)}:1`)

afterEach(() => {
  delete document.documentElement.dataset['theme']
})

describe('CodeEditor', () => {
  describe('Monaco theme', () => {
    for (const variant of ['light', 'dark'] as const) {
      it(`gives every token Monaco can paint at least 4.5:1 in the ${variant} theme`, async () => {
        const theme = themeIn(variant)
        expect(theme.base).toBe(variant === 'light' ? 'vs' : 'vs-dark')
        const base = (await loadBaseThemes())[theme.base as 'vs' | 'vs-dark']
        const rules = [...base.rules, ...theme.rules]
        const editor = theme.colors['editor.background']!
        const grounds: [string, string][] = [
          ['editor', editor],
          ['current line', over(theme.colors['editor.lineHighlightBackground']!, editor)],
          ['selection', over(theme.colors['editor.selectionBackground']!, editor)]
        ]
        const pairs = tokensOf(rules).flatMap((token) =>
          grounds.map(
            ([ground, color]) =>
              [`"${token}" on ${ground}`, foregroundOf(token, rules), color] as [
                string,
                string,
                string
              ]
          )
        )
        expect(pairs.length).toBeGreaterThan(100)
        expect(failures(pairs, 4.5)).toEqual([])
      })

      it(`gives the editor's own text at least 4.5:1 in the ${variant} theme`, () => {
        const { colors } = themeIn(variant)
        const text: [string, string, string][] = [
          [
            'line numbers',
            colors['editorLineNumber.foreground']!,
            colors['editorGutter.background']!
          ],
          [
            'current line number',
            colors['editorLineNumber.activeForeground']!,
            colors['editorGutter.background']!
          ],
          ['widget', colors['editorWidget.foreground']!, colors['editorWidget.background']!],
          [
            'suggestions',
            colors['editorSuggestWidget.foreground']!,
            colors['editorSuggestWidget.background']!
          ],
          [
            'suggestion picked',
            colors['editorSuggestWidget.foreground']!,
            over(
              colors['editorSuggestWidget.selectedBackground']!,
              colors['editorSuggestWidget.background']!
            )
          ],
          [
            'hover',
            colors['editorHoverWidget.foreground']!,
            colors['editorHoverWidget.background']!
          ],
          ['find field', colors['input.foreground']!, colors['input.background']!]
        ]
        expect(failures(text, 4.5)).toEqual([])
        const marks: [string, string, string][] = [
          'editorError.foreground',
          'editorWarning.foreground',
          'editorInfo.foreground',
          'editorCursor.foreground',
          'focusBorder'
        ].map((id) => [id, colors[id]!, colors['editor.background']!])
        expect(failures(marks, 3)).toEqual([])
      })
    }
  })

  describe('plain editor width', () => {
    it.each([
      ['a long line', 'x'.repeat(200)],
      ['a tab-indented line', `${'\t'.repeat(40)}return true`],
      ['tabs between words', 'a\tbb\tccc\t'.repeat(30)]
    ])('grows to hold %s, so the frame scrolls to its end', async (_name, modelValue) => {
      const view = render(CodeEditor, { props: { modelValue, ariaLabel: 'Code' } })
      view.container.setAttribute('style', 'width: 320px')
      await document.fonts.ready
      const input = view.getByRole('textbox') as HTMLTextAreaElement
      const scroller = view.getByTestId('code-editor__scroller')
      expect(input.scrollWidth).toBeLessThanOrEqual(input.clientWidth)
      expect(scroller.scrollWidth).toBeGreaterThan(scroller.clientWidth)
      view.unmount()
    })
  })
})

describe('CodeEditor problems', () => {
  it.each(['ltr', 'rtl'] as const)('keeps a message beside its line number (%s)', (dir) => {
    expect(Math.abs(messageSide(dir))).toBeLessThanOrEqual(1)
  })
})
