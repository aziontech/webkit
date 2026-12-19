import { render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { type App, createApp, h, ref } from 'vue'

import EditRuleBuilder, {
  type RuleBuilderRule
} from '../../../../blocks/edit/edit-rule-builder/edit-rule-builder.vue'
import CodeEditor from '../../../components/code/code-editor/code-editor.vue'
import type { CodeEditorMonacoModule } from '../../../components/code/code-editor/monaco'

const rule: RuleBuilderRule = {
  name: 'Block admin',
  description: '',
  phase: 'request',
  criteria: [[{ join: null, variable: '${uri}', operator: 'starts-with', argument: '/admin' }]],
  behaviors: [{ type: 'deny' }],
  active: true
}

const loadMonaco = async (): Promise<CodeEditorMonacoModule> => {
  const { default: EditorWorker } = await import('monaco-editor/editor/editor.worker?worker')
  globalThis.MonacoEnvironment = { getWorker: () => new EditorWorker() }
  return import('monaco-editor')
}

const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]')

let app: App | null = null

afterEach(() => {
  app?.unmount()
  app = null
  document.documentElement.style.overflow = ''
  document.body.style.overflow = ''
})

const mountEditorIn = (form: HTMLFormElement) => {
  const host = document.createElement('div')
  form.querySelector('fieldset')!.appendChild(host)
  const value = ref('Access denied.')
  const submits: KeyboardEvent[] = []
  app = createApp({
    render: () =>
      h(CodeEditor, {
        modelValue: value.value,
        'onUpdate:modelValue': (next: string) => (value.value = next),
        loader: loadMonaco,
        height: '6rem',
        ariaLabel: 'Note',
        onSubmit: (event: KeyboardEvent) => submits.push(event)
      })
  })
  app.mount(host)
  return { host, value, submits }
}

describe('edit-rule-builder with a CodeEditor in its form', () => {
  it('runs Save on Command Enter pressed inside Monaco, once, without a new line', async () => {
    const { emitted } = render(EditRuleBuilder, { props: { rule, defaultOpen: true } })
    await waitFor(() => expect(dialog()).not.toBeNull())
    const form = dialog()!.querySelector<HTMLFormElement>('form')!
    const editor = mountEditorIn(form)
    await waitFor(
      () => {
        expect(editor.host.querySelector('[data-testid="code-editor"]')).toHaveAttribute(
          'data-mode',
          'monaco'
        )
        expect(editor.host.querySelector('.monaco-editor .view-lines')).toBeTruthy()
      },
      { timeout: 30_000, interval: 100 }
    )
    editor.host.querySelector<HTMLElement>('.monaco-editor [role="textbox"]')!.focus()
    await waitFor(() => expect(editor.host.contains(document.activeElement)).toBe(true))
    const before = editor.value.value
    const apple = /mac/i.test(navigator.platform || navigator.userAgent)
    await userEvent.keyboard(apple ? '{Meta>}{Enter}{/Meta}' : '{Control>}{Enter}{/Control}')
    await waitFor(() => expect(emitted().submit).toHaveLength(1))
    const [[, values]] = emitted().submit as [[Event, RuleBuilderRule]]
    expect(values).toEqual(rule)
    expect(editor.submits).toHaveLength(1)
    expect(editor.value.value).toBe(before)
    await waitFor(() => expect(dialog()).toBeNull())
  }, 60_000)
})
