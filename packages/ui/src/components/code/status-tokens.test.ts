import { describe, expect, it } from 'vitest'

import monacoTheme from './code-editor/lib/monaco-theme.ts?raw'
import editorPane from './code-editor/parts/code-editor-pane.vue?raw'
import editorProblems from './code-editor/parts/code-editor-problems.vue?raw'
import logContent from './log-viewer/log-viewer-content.vue?raw'
import traceDetail from './trace/parts/trace-detail.vue?raw'
import traceRows from './trace/parts/trace-rows.vue?raw'

// A status `-foreground` is near black in light mode, made for its pale fill: off that fill it
// reads as no colour (rules/azion-ui-tokens.md). Text on a surface is --text-danger or
// --text-default, a mark on a surface is -mark (A7-R2-27).
describe('Code', () => {
  describe('status tokens in the code components', () => {
    it('keeps -foreground off the surface: trace message, problem icons, gutter numbers', () => {
      expect(traceDetail).not.toMatch(/text-\(--danger-foreground\)/)
      expect(traceDetail).toMatch(/text-\(--text-danger\)/)
      expect(editorProblems).not.toMatch(/-foreground\)/)
      expect(editorProblems).toMatch(/data-\[severity=danger\]:text-\(--danger-mark\)/)
      expect(editorPane).not.toMatch(/data-\[severity=[a-z]+\]:text-\(--[a-z]+-foreground\)/)
    })

    it('keeps -foreground off the canvas in the log viewer: info level, success line, suffixes', () => {
      expect(logContent).not.toMatch(/info-foreground/)
      expect(logContent).not.toMatch(/success-foreground/)
      expect(logContent.match(/warning-foreground/g)?.length).toBe(2)
    })

    it('draws the duration beside a trace bar in text tokens, its -foreground only inside the bar', () => {
      expect(traceRows).toMatch(/not-data-wide:data-\[status=error\]:text-\(--text-danger\)/)
      expect(traceRows).not.toMatch(/data-\[status=running\]:text-\(--warning-foreground\)"/)
    })

    it('paints Monaco markers with -mark and an invalid token with --text-danger', () => {
      expect(monacoTheme).not.toMatch(/'--(danger|warning|info)-foreground'/)
      expect(monacoTheme).toMatch(/'editorError\.foreground': '--danger-mark'/)
    })
  })
})
