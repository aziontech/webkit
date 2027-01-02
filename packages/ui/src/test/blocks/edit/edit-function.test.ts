import { fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { defineComponent, h, nextTick, ref } from 'vue'

import { useFunctionTestRun } from '../../../../blocks/edit/edit-function/composables/use-function-test-run'
import EditFunction, {
  type FunctionEditorValues
} from '../../../../blocks/edit/edit-function/edit-function.vue'
import { FUNCTION_COPY } from '../../../../blocks/edit/edit-function/lib/function-copy'
import {
  argumentsText,
  parseArguments
} from '../../../../blocks/edit/edit-function/lib/function-editor'
import FunctionTestRunPane from '../../../../blocks/edit/edit-function/parts/function-test-run-pane.vue'
import { sampleRun, sampleService } from '../../../../blocks/edit/edit-function/sample'
import FunctionEditorArguments from '../../../../blocks/edit/edit-function/variants/arguments.vue'
import FunctionEditorForbidden from '../../../../blocks/edit/edit-function/variants/forbidden.vue'
import FunctionEditorLoadError from '../../../../blocks/edit/edit-function/variants/load-error.vue'
import FunctionEditorLoading from '../../../../blocks/edit/edit-function/variants/loading.vue'
import FunctionEditorNotFound from '../../../../blocks/edit/edit-function/variants/not-found.vue'
import FunctionEditorSaving from '../../../../blocks/edit/edit-function/variants/saving.vue'
import FunctionEditorTestRun from '../../../../blocks/edit/edit-function/variants/test-run.vue'
import ConfigProvider from '../../../components/layout/config-provider/config-provider.vue'
import { installLeaveGuard } from '../../../composables/use-leave-guard'
import { clearAnnouncer } from '../../announcer'
import { expectNoA11yViolations } from '../../axe'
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
  clearAnnouncer()
  document.documentElement.style.overflow = ''
  document.body.style.overflow = ''
})
const draftProps = {
  service: sampleService,
  defaultDraft: { defaultArgs: { defaultFormat: 'avif', quality: 80 } }
}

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

  it('shows the field error on Save when the arguments are not a JSON object', async () => {
    const view = render(EditFunction, {
      props: { service: sampleService, document: 'arguments' }
    })
    const input = await argumentsInput()
    await fireEvent.update(input, '{ "quality": ')
    await fireEvent.click(await waitFor(() => buttonIn(document, 'Save')))
    await waitFor(() => expect(view.container.textContent).toContain(FUNCTION_COPY.argumentsError))
    expect(
      view.container.querySelector('[aria-describedby~="service-arguments-error"]')
    ).not.toBeNull()
    expect(view.emitted('submit')).toBeUndefined()
  })

  it('emits submit with the parsed default arguments, then toasts when saving ends', async () => {
    const view = render(EditFunction, { props: { document: 'arguments', ...draftProps } })
    await fireEvent.click(await waitFor(() => buttonIn(document, 'Save')))
    const emitted = view.emitted<unknown[]>('submit') as [Event, FunctionEditorValues][]
    expect(emitted).toHaveLength(1)
    expect(emitted[0][0]).toBeInstanceOf(Event)
    expect(emitted[0][1].name).toBe('image-optimizer')
    expect(emitted[0][1].defaultArgs).toEqual({ defaultFormat: 'avif', quality: 80 })
    expect(emitted[0][1]).not.toHaveProperty('args')
    await view.rerender({ saving: true })
    await waitFor(() => expect(buttonIn(document, 'Discard').disabled).toBe(true))
    await view.rerender({ saving: false })
    await waitFor(() => expect(document.body.textContent).toContain('image-optimizer saved.'), wait)
  })

  it('leaves the saved toast to the page when notify is false', async () => {
    const view = render(EditFunction, { props: { ...draftProps, notify: false } })
    await fireEvent.click(await waitFor(() => buttonIn(document, 'Save')))
    await view.rerender({ saving: true })
    await view.rerender({ saving: false })
    await waitFor(() =>
      expect(document.body.textContent).not.toContain('You have unsaved changes.')
    )
    expect(document.body.textContent).not.toContain('image-optimizer saved.')
  })

  it('keeps the bar with a danger alert when the save fails', async () => {
    const view = render(EditFunction, { props: draftProps })
    await fireEvent.click(await waitFor(() => buttonIn(document, 'Save')))
    await view.rerender({ saving: true })
    await view.rerender({
      saving: false,
      saveError: 'Not saved. You are offline; check your connection and save again.'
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

  it('says the function no longer exists with no service, and shows no sample', () => {
    const view = render(EditFunction, { props: { defaultDraft: { name: 'draft' } } })
    expect(view.getByTestId('edit-function__blocked')).toBeTruthy()
    expect(view.container.querySelector('h1')?.textContent).toBe('Function')
    expect(view.container.textContent).not.toContain('image-optimizer')
    expect(document.body.textContent).not.toContain('You have unsaved changes.')
  })

  it('rewords its tabs and arguments hint through labels', async () => {
    const labels = {
      tabSettings: 'Configurações',
      argumentsHint: 'Os argumentos de cada instância.'
    }
    const view = render(EditFunction, {
      props: { service: sampleService, document: 'arguments', labels }
    })
    await waitFor(() =>
      expect(view.container.textContent).toContain('Os argumentos de cada instância.')
    )
    expect(view.container.textContent).toContain('Configurações')
    expect(view.container.textContent).toContain('Code')
  })
})

describe('edit-function#Loading', () => {
  it('holds the Code tab with skeleton lines, mounts no editor and never shows the sample', async () => {
    const view = render(FunctionEditorLoading)
    const status = view.getByRole('status', { name: 'Loading the source code' })
    expect(status.getAttribute('aria-busy')).toBe('true')
    expect(view.container.querySelector('[data-testid="code-editor"]')).toBeNull()
    expect(view.container.textContent).not.toContain('image-optimizer')
    expect(view.container.querySelector('h1')?.textContent).toBe('Function')
    expect(document.body.textContent).not.toContain('Discard')
    await userEvent.click(view.getByRole('tab', { name: 'Settings' }))
    await waitFor(() =>
      expect(view.getByRole('status', { name: 'Loading the settings' })).toBeTruthy()
    )
    await expectNoA11yViolations(view.container)
  })

  it('opens on the service once it arrives, with no unsaved changes', async () => {
    const view = render(EditFunction, { props: { loading: true } })
    await view.rerender({ loading: false, service: sampleService })
    await waitFor(() =>
      expect(view.container.querySelector('h1')?.textContent).toBe('image-optimizer')
    )
    expect(view.queryByRole('status', { name: 'Loading the source code' })).toBeNull()
    expect(document.body.textContent).not.toContain('You have unsaved changes.')
  })

  it('shows the load error with Try again and emits retry', async () => {
    const variant = render(FunctionEditorLoadError)
    expect(variant.getByText('Could not load the function')).toBeTruthy()
    expect(variant.getByText(/Could not load image-optimizer/)).toBeTruthy()
    variant.unmount()
    const view = render(EditFunction, { props: { error: { status: 500 } } })
    expect(view.queryByText('image-optimizer')).toBeNull()
    expect(view.getByText('The function did not load. Try again to edit it.')).toBeTruthy()
    await userEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted('retry')).toHaveLength(1)
  })

  it.each([
    [FunctionEditorForbidden, 'permission', "You can't edit this function"],
    [FunctionEditorNotFound, 'not-found', 'This function no longer exists']
  ] as const)(
    'fails by status with an empty state and no Try again (%#)',
    async (Variant, kind, title) => {
      const view = render(Variant)
      const blocked = view.getByTestId('edit-function__blocked')
      expect(blocked.getAttribute('data-type')).toBe(kind)
      expect(view.getByRole('heading', { level: 2, name: title })).toBeTruthy()
      expect(view.queryByRole('button', { name: 'Try again' })).toBeNull()
      expect(view.container.querySelector('[data-testid="code-editor"]')).toBeNull()
      expect(view.container.querySelector('h1')?.textContent).toBe('Function')
      await expectNoA11yViolations(view.container)
    }
  )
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
    const clean = render(EditFunction, { props: { service: sampleService } })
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

  it('says no test has run yet with no run, and shows no sample', async () => {
    const props = { basis: 300, open: true, selectedKey: '', running: false }
    const view = render(FunctionTestRunPane, { props })
    expect(view.getByTestId('edit-function__no-run')).toBeTruthy()
    expect(view.queryByRole('treegrid')).toBeNull()
    expect(view.queryByText('Completed')).toBeNull()
    await view.rerender({ ...props, run: sampleRun })
    expect(view.getByText(sampleRun.id)).toBeTruthy()
    expect(view.getByText(sampleRun.result)).toBeTruthy()
  })

  it('asks the app to run the test and reads running from it', () => {
    const running = ref(false)
    const onRun = vi.fn()
    let run: ReturnType<typeof useFunctionTestRun> | undefined
    render(
      defineComponent({
        setup() {
          run = useFunctionTestRun({ running, onRun })
          return () => null
        }
      })
    )
    run!.resultsExpanded.value = false
    run!.runTest()
    expect(onRun).toHaveBeenCalledTimes(1)
    expect(run!.resultsExpanded.value).toBe(true)
    expect(run!.running.value).toBe(false)
    running.value = true
    expect(run!.running.value).toBe(true)
    run!.runTest()
    expect(onRun).toHaveBeenCalledTimes(1)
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
    const view = render(EditFunction, { props: { service: sampleService } })
    expect(view.queryByRole('group', { name: 'Code and test run' })).toBeNull()
  })
})

describe('edit-function inside the app tabs', () => {
  it('drops its tab bar and hidden heading when pageTabs is false, and keeps the open tab', () => {
    const view = render(EditFunction, {
      props: { service: sampleService, pageTabs: false, tab: 'settings' }
    })
    expect(view.queryByRole('tablist')).toBeNull()
    expect(view.queryByRole('heading', { level: 1 })).toBeNull()
    expect(view.getByRole('textbox', { name: /Name/ })).toBeTruthy()
  })

  it('draws its own tab bar by default', () => {
    const view = render(EditFunction, { props: { service: sampleService } })
    expect(view.getAllByRole('tab')).toHaveLength(2)
    expect(view.getByRole('heading', { level: 1 })).toBeTruthy()
  })
})
