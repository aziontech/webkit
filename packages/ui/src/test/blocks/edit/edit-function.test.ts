import { fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { defineComponent, h, nextTick, ref } from 'vue'

import { useFunctionTestRun } from '../../../../blocks/edit/edit-function/composables/use-function-test-run'
import EditFunction, {
  type FunctionEditorValues
} from '../../../../blocks/edit/edit-function/edit-function.vue'
import {
  ARGUMENTS_ERROR,
  argumentsText,
  parseArguments
} from '../../../../blocks/edit/edit-function/lib/function-editor'
import FunctionEditorArguments from '../../../../blocks/edit/edit-function/variants/arguments.vue'
import FunctionEditorSaving from '../../../../blocks/edit/edit-function/variants/saving.vue'
import FunctionEditorTestRun from '../../../../blocks/edit/edit-function/variants/test-run.vue'
import ConfigProvider from '../../../components/layout/config-provider/config-provider.vue'
import { installLeaveGuard } from '../../../composables/use-leave-guard'
import { useToastRegion } from '../../toast-region'

useToastRegion()

const wait = { timeout: 4000 }

const visibleText = (element: HTMLElement) => {
  const copy = element.cloneNode(true) as HTMLElement
  copy.querySelectorAll('[aria-hidden="true"]').forEach((node) => node.remove())
  return copy.textContent?.trim()
}

const buttonIn = (root: Document | HTMLElement, text: string) =>
  Array.from(root.querySelectorAll('button')).find(
    (button) => visibleText(button) === text
  ) as HTMLButtonElement

afterEach(() => {
  document.documentElement.style.overflow = ''
  document.body.style.overflow = ''
})
const draftProps = { defaultDraft: { defaultArgs: { defaultFormat: 'avif', quality: 80 } } }

const argumentsInput = () =>
  waitFor(() => {
    const found = document.querySelector<HTMLTextAreaElement>('textarea#service-arguments')
    expect(found).toBeTruthy()
    return found!
  })

describe('edit-function#Arguments', () => {
  it('shows the default arguments as a JSON object in a CodeEditor', async () => {
    const view = render(FunctionEditorArguments)
    expect((await argumentsInput()).value).toContain('"defaultFormat": "webp"')
    expect(view.container.textContent).toContain('as a JSON object')
    expect(parseArguments(argumentsText({ quality: 80 }))).toEqual({ quality: 80 })
  })

  it('refuses arguments that are not a JSON object', () => {
    expect(parseArguments('{ "quality": 80 ')).toBeNull()
    expect(parseArguments('[1, 2]')).toBeNull()
    expect(parseArguments('42')).toBeNull()
    expect(parseArguments('')).toEqual({})
  })

  it('shows the field error on Save when the arguments are not valid JSON', async () => {
    const view = render(EditFunction, { props: { document: 'arguments' } })
    const input = await argumentsInput()
    await fireEvent.update(input, '{ "quality": ')
    await fireEvent.click(await waitFor(() => buttonIn(document, 'Save')))
    await waitFor(() => expect(view.container.textContent).toContain(ARGUMENTS_ERROR))
    expect(view.emitted('submit')).toBeUndefined()
  })

  it('emits submit with the parsed default arguments, then toasts when loading ends', async () => {
    const view = render(EditFunction, { props: { document: 'arguments', ...draftProps } })
    await fireEvent.click(await waitFor(() => buttonIn(document, 'Save')))
    const emitted = view.emitted<unknown[]>('submit') as [Event, FunctionEditorValues][]
    expect(emitted).toHaveLength(1)
    expect(emitted[0][0]).toBeInstanceOf(Event)
    expect(emitted[0][1].name).toBe('image-optimizer')
    expect(emitted[0][1].defaultArgs).toEqual({ defaultFormat: 'avif', quality: 80 })
    expect(emitted[0][1]).not.toHaveProperty('args')
    await view.rerender({ loading: true })
    await waitFor(() => expect(buttonIn(document, 'Discard').disabled).toBe(true))
    await view.rerender({ loading: false })
    await waitFor(() => expect(document.body.textContent).toContain('image-optimizer saved.'), wait)
  })

  it('keeps the bar with a danger alert when the save fails', async () => {
    const view = render(EditFunction, { props: draftProps })
    await fireEvent.click(await waitFor(() => buttonIn(document, 'Save')))
    await view.rerender({ loading: true })
    await view.rerender({
      loading: false,
      error: 'Not saved. You are offline; check your connection and save again.'
    })
    await waitFor(
      () =>
        expect(
          document.querySelector('[data-testid="code-editor-save-error"]')?.textContent
        ).toContain('Not saved.'),
      wait
    )
    expect(buttonIn(document, 'Discard').disabled).toBe(false)
    await fireEvent.click(buttonIn(document, 'Discard'))
    expect(view.emitted<unknown[]>('discard')).toHaveLength(1)
  })

  it('renders a custom save bar from the save-bar slot with the dirty and saving state', async () => {
    const view = render(EditFunction, {
      props: draftProps,
      slots: {
        'save-bar': `<template #save-bar="{ dirty, saving, save }">
          <button type="button" data-testid="lifecycle" @click="save">{{ dirty }} {{ saving }}</button>
        </template>`
      }
    })
    const custom = await waitFor(() => view.getByTestId('lifecycle'))
    expect(custom.textContent).toBe('true false')
    expect(document.querySelector('[data-testid="code-editor-save-error"]')).toBeNull()
    await fireEvent.click(custom)
    expect(view.emitted('submit')).toHaveLength(1)
  })
})

describe('edit-function data contract', () => {
  it('renders the service it is given instead of the sample', async () => {
    const view = render(EditFunction, {
      props: {
        tab: 'settings',
        service: {
          name: 'acme-router',
          executionEnvironment: 'gateway',
          active: false,
          code: 'export default () => fetch(request)',
          defaultArgs: { region: 'sa-east' }
        }
      }
    })
    await waitFor(() =>
      expect((document.getElementById('service-name') as HTMLInputElement).value).toBe(
        'acme-router'
      )
    )
    expect(view.container.textContent).not.toContain('image-optimizer')
  })
})

describe('edit-function#Saving', () => {
  it('holds Save in its loading state with Discard disabled', async () => {
    render(FunctionEditorSaving)
    await waitFor(() => expect(buttonIn(document, 'Discard').disabled).toBe(true))
    expect(buttonIn(document, 'Save').getAttribute('aria-busy')).toBe('true')
    expect(document.body.textContent).toContain('Saving changes…')
    expect(document.body.textContent).not.toContain('You have unsaved changes.')
  })
})

const apple = /mac/i.test(navigator.platform || navigator.userAgent)
const pressShortcut = (key: string, target: Element = document.body) => {
  const event = new KeyboardEvent('keydown', {
    key,
    metaKey: apple,
    ctrlKey: !apple,
    bubbles: true,
    cancelable: true
  })
  target.dispatchEvent(event)
  return event
}

describe('edit-function keyboard', () => {
  it('asks through the app-wide leave guard before a route change leaves unsaved changes', async () => {
    let hook: ((to: { path: string }, from: { path: string }) => Promise<boolean>) | undefined
    const uninstall = installLeaveGuard({
      beforeEach: (next) => {
        hook = next
      }
    })
    render(EditFunction, { props: draftProps })
    const leaving = hook!({ path: '/functions' }, { path: '/functions/1' })
    await waitFor(() => expect(document.body.textContent).toContain('Unsaved changes'))
    await fireEvent.click(buttonIn(document, 'Keep editing'))
    expect(await leaving).toBe(false)
    expect(buttonIn(document, 'Save')).toBeTruthy()
    uninstall()
  })

  it('saves on Command S only while the function has changes', async () => {
    const clean = render(EditFunction)
    expect(pressShortcut('s').defaultPrevented).toBe(false)
    expect(clean.emitted('submit')).toBeUndefined()
    clean.unmount()
    const view = render(EditFunction, { props: draftProps })
    const save = await waitFor(() => buttonIn(document, 'Save'))
    expect(save.getAttribute('aria-keyshortcuts')).toBe('Meta+S Control+S')
    expect(save.querySelector('[data-testid="kbd"]')).not.toBeNull()
    const event = pressShortcut('s')
    expect(event.defaultPrevented).toBe(true)
    const emitted = view.emitted<unknown[]>('submit') as [Event, FunctionEditorValues][]
    expect(emitted).toHaveLength(1)
    expect(emitted[0]![0]).toBe(event)
  })

  it('runs the test on Command Enter in the Test run variant', async () => {
    const view = render(FunctionEditorTestRun)
    const run = view.getByRole('button', { name: 'Run test' })
    expect(run.getAttribute('aria-keyshortcuts')).toBe('Meta+Enter Control+Enter')
    expect(run.getAttribute('aria-busy')).not.toBe('true')
    expect(pressShortcut('Enter').defaultPrevented).toBe(true)
    await waitFor(() => expect(run.getAttribute('aria-busy')).toBe('true'))
  })
})

describe('edit-function#TestRun', () => {
  it('renders the block with the test run pane under the editor and saves through it', async () => {
    const view = render(FunctionEditorTestRun)
    expect(view.getByRole('group', { name: 'Code and test run' })).toBeTruthy()
    expect(view.getByRole('group', { name: 'Source code' })).toBeTruthy()
    expect(view.getByRole('heading', { name: 'Test run' })).toBeTruthy()
    await userEvent.click(view.getByRole('tab', { name: 'Settings' }))
    expect(pressShortcut('Enter').defaultPrevented).toBe(false)
    const name = document.getElementById('service-name') as HTMLInputElement
    await userEvent.type(name, '-v2')
    await fireEvent.click(await waitFor(() => buttonIn(document, 'Save')))
    await waitFor(
      () => expect(document.body.textContent).toContain('image-optimizer-v2 saved.'),
      wait
    )
  })

  it('gates the source editor Command Enter binding on the keyboard-shortcuts switch', async () => {
    const shortcuts = ref(true)
    const runKey = { set: vi.fn() }
    const editor = {
      createContextKey: vi.fn(() => runKey),
      addCommand: vi.fn(() => 'run-test'),
      onDidDispose: vi.fn()
    }
    let ready: ((editor: unknown) => Promise<void>) | undefined
    const Probe = defineComponent({
      setup() {
        ready = useFunctionTestRun().onEditorReady
        return () => null
      }
    })
    render(
      defineComponent({
        setup: () => () => h(ConfigProvider, { keyboardShortcuts: shortcuts.value }, () => h(Probe))
      })
    )
    await ready!(editor)
    expect(editor.createContextKey).toHaveBeenCalledWith('azionRunTestShortcut', true)
    const [, , context] = editor.addCommand.mock.calls[0] as unknown as [number, unknown, string]
    expect(context).toBe('azionRunTestShortcut')
    shortcuts.value = false
    await nextTick()
    await nextTick()
    expect(runKey.set).toHaveBeenLastCalledWith(false)
  })

  it('leaves the plain block without the split', () => {
    const view = render(EditFunction)
    expect(view.queryByRole('group', { name: 'Code and test run' })).toBeNull()
  })
})
