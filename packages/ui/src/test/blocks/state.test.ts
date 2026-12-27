import { cleanup, fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'

import { sampleService } from '../../../blocks/state/state-async-submit/sample'
import AsyncSubmit from '../../../blocks/state/state-async-submit/state-async-submit.vue'
import { sampleReloadedOrigins } from '../../../blocks/state/state-form-validation/sample'
import FormValidation from '../../../blocks/state/state-form-validation/state-form-validation.vue'
import SectionRejected from '../../../blocks/state/state-form-validation/variants/section-rejected.vue'
import PageSkeleton from '../../../blocks/state/state-page-skeleton/state-page-skeleton.vue'
import { announced } from '../announcer'

afterEach(() => cleanup())
describe('state state-async-submit and state-form-validation', () => {
  it('async-submit: no simulation panel, Deploy emits deploy and loading shows the run', async () => {
    const view = render(AsyncSubmit, { props: { service: sampleService } })
    expect(view.queryByRole('complementary', { name: 'Scenario simulation' })).toBeNull()
    expect(view.getByRole('heading', { level: 1, name: 'Deploy web-app' })).toBeTruthy()
    await fireEvent.click(view.getByRole('button', { name: 'Deploy' }))
    const deploy = view.emitted<unknown[]>('deploy')
    expect(deploy).toHaveLength(1)
    expect(deploy![0]![0]).toBeInstanceOf(MouseEvent)
    expect(view.container.textContent).not.toContain('Deploying')
    await view.rerender({
      loading: true,
      steps: [
        { id: 'build', title: 'Compile bundle', status: 'running', lines: [] },
        { id: 'publish', title: 'Publish', status: 'pending', lines: [] }
      ]
    })
    await waitFor(() => expect(view.container.textContent).toContain('Deploying'))
    expect(view.container.textContent).toContain('0/2 steps')
    expect(view.container.textContent).toContain('Compile bundle')
    view.unmount()
  })

  it('async-submit: the status Tag sits beside the default-size title and one duration is stated', () => {
    const view = render(AsyncSubmit)
    const header = view.getByTestId('page-header')
    expect(header.getAttribute('data-size')).toBe('medium')
    const meta = view.getByTestId('page-header__meta')
    expect(meta.querySelector('[data-testid="state-async-submit__status"]')?.textContent).toContain(
      'Idle'
    )
    expect(view.queryByTestId('page-header__actions')).toBeNull()
    const text = view.container.textContent ?? ''
    expect(text).toContain('about half a minute')
    expect(text).not.toMatch(/\d+ seconds/)
    view.unmount()
  })

  it('async-submit: the failure shows the given reason and Redeploy emits redeploy', async () => {
    const view = render(AsyncSubmit, {
      props: {
        error: 'The build ran out of memory.',
        steps: [{ id: 'build', title: 'Build', status: 'error', lines: [] }]
      }
    })
    expect(view.container.textContent).toContain('The build ran out of memory.')
    expect(view.container.textContent).toContain('Failed: Build')
    await fireEvent.click(view.getAllByRole('button', { name: 'Redeploy' })[0]!)
    expect(view.emitted<unknown[]>('redeploy')![0]![0]).toBeInstanceOf(MouseEvent)
    view.unmount()
  })

  it('form-validation: a valid draft emits submit with its values and sends no fake request', async () => {
    const view = render(FormValidation, {
      props: {
        defaultValues: {
          key: 'API_BASE_URL',
          value: 'https://api.example.com/v2',
          environment: 'Production'
        }
      }
    })
    await fireEvent.click(view.getByRole('button', { name: 'Create' }))
    const submit = view.emitted<unknown[]>('submit')
    expect(submit).toHaveLength(1)
    expect(submit![0]![0]).toBeInstanceOf(Event)
    expect(submit![0]![1]).toEqual({
      key: 'API_BASE_URL',
      value: 'https://api.example.com/v2',
      environment: 'Production',
      description: ''
    })
    expect(view.getByRole('form').getAttribute('aria-busy')).toBe('false')
    await view.rerender({ takenKey: 'API_BASE_URL' })
    expect(view.container.textContent).toContain('A variable named API_BASE_URL already exists.')
  })

  it('form-validation: an empty submit shows the field messages and emits nothing', async () => {
    const view = render(FormValidation)
    await fireEvent.click(view.getByRole('button', { name: 'Create' }))
    expect(view.emitted<unknown[]>('submit')).toBeUndefined()
    expect(view.container.textContent).toContain('Select an environment.')
  })

  it('form-validation: required shows from the start and a failed submit adds a Field.Error under the kept description', async () => {
    const view = render(FormValidation, { props: { defaultValues: { key: 'api token' } } })
    const key = view.getByRole('textbox', { name: /Key/ })
    expect(key.getAttribute('aria-required')).toBe('true')
    expect(key.getAttribute('aria-invalid')).not.toBe('true')
    expect(view.queryAllByTestId('field-error')).toHaveLength(0)
    await fireEvent.click(view.getByRole('button', { name: 'Create' }))
    await waitFor(() => expect(key.getAttribute('aria-invalid')).toBe('true'))
    const errors = view.getAllByTestId('field-error')
    expect(errors.map((error) => error.textContent?.trim())).toEqual([
      'Use uppercase letters, digits and underscores, starting with a letter.',
      'This field is required.',
      'Select an environment.'
    ])
    expect(errors[0]!.querySelector('.az-circle-alert')).not.toBeNull()
    const descriptions = view.getAllByTestId('field-description').map((d) => d.textContent?.trim())
    expect(descriptions).toContain(
      'Uppercase letters, digits and underscores, for example API_TOKEN.'
    )
    expect(descriptions).toContain('Where this variable is available.')
    expect(key.getAttribute('aria-describedby')).toContain(errors[0]!.id)
    await fireEvent.update(key, 'API_TOKEN')
    await waitFor(() => expect(key.getAttribute('aria-invalid')).not.toBe('true'))
    expect(view.getAllByTestId('field-error')).toHaveLength(2)
  })

  it('form-validation: no required text field carries a placeholder that reads as a value', async () => {
    for (const block of [FormValidation, SectionRejected]) {
      const view = render(block)
      const fields = view.container.querySelectorAll<HTMLInputElement>(
        'input[aria-required="true"], input[required]'
      )
      expect(fields.length).toBeGreaterThan(0)
      for (const field of fields) expect(field.getAttribute('placeholder') ?? '').toBe('')
      view.unmount()
    }
  })

  it('state-form-validation SectionRejected: Reload origins emits, and a reloaded list flags the origin', async () => {
    const view = render(SectionRejected)
    expect(view.queryByRole('complementary', { name: 'Scenario simulation' })).toBeNull()
    expect(view.getByRole('link', { name: 'Services' })).toBeTruthy()
    expect(view.container.textContent).toContain('This origin no longer exists.')
    await fireEvent.click(view.getByRole('button', { name: 'Reload origins' }))
    expect(view.emitted<unknown[]>('reload-origins')![0]![0]).toBeInstanceOf(MouseEvent)
    await view.rerender({ origins: sampleReloadedOrigins, originError: '' })
    await waitFor(() =>
      expect(view.container.textContent).toContain('Select an origin to continue.')
    )
    expect(view.container.textContent).not.toContain('This origin no longer exists.')
  })

  it('state-form-validation service form: Save focuses the first field in error', async () => {
    const view = render(SectionRejected, { props: { originError: '' } })
    const save = () => fireEvent.click(view.getByRole('button', { name: /^Save/ }))
    const host = view.getByRole('textbox', { name: 'Host header' })
    const name = view.getByRole('textbox', { name: 'Name' })
    await fireEvent.update(host, '')
    await save()
    await waitFor(() => expect(document.activeElement).toBe(host))
    await view.rerender({ origins: sampleReloadedOrigins })
    await save()
    await waitFor(() => expect(document.activeElement?.id).toBe('ev-origin'))
    await fireEvent.update(name, '')
    await save()
    await waitFor(() => expect(document.activeElement).toBe(name))
    expect(view.emitted('submit')).toBeUndefined()
  })

  it('state-form-validation rewords the form and the Section variants through labels', async () => {
    const view = render(FormValidation, {
      props: { labels: { title: 'Criar variável', create: 'Criar', keyLabel: 'Chave' } }
    })
    expect(view.getByRole('heading', { name: 'Criar variável' })).toBeTruthy()
    expect(view.getByRole('button', { name: 'Criar' })).toBeTruthy()
    expect(view.getByRole('textbox', { name: /Chave/ })).toBeTruthy()
    expect(view.container.textContent).toContain('Where this variable is available.')
    view.unmount()
    const section = render(SectionRejected, {
      props: { labels: { reloadOrigins: 'Recarregar origens', services: 'Serviços' } }
    })
    expect(section.getByRole('button', { name: 'Recarregar origens' })).toBeTruthy()
    expect(section.getByRole('link', { name: 'Serviços' })).toBeTruthy()
    expect(section.container.textContent).toContain('This origin no longer exists.')
  })

  it('form-validation: focus lands in Key on opening, once loading ends', async () => {
    const view = render(FormValidation, { props: { loading: true } })
    expect(document.activeElement).toBe(document.body)
    await view.rerender({ loading: false })
    await waitFor(() => expect(document.activeElement?.id).toBe('variable-key'))
    view.unmount()
    const ready = render(FormValidation)
    await waitFor(() => expect(document.activeElement?.id).toBe('variable-key'))
    ready.unmount()
  })

  it('form-validation: Cancel and Esc emit cancel, and Esc waits while the form is busy', async () => {
    const view = render(FormValidation)
    const cancel = view.getByRole('button', { name: 'Cancel' })
    expect(cancel.tagName).toBe('BUTTON')
    expect(cancel.getAttribute('href')).toBeNull()
    await fireEvent.click(cancel)
    const clicked = view.emitted<unknown[]>('cancel')
    expect(clicked).toHaveLength(1)
    expect(clicked![0]![0]).toBeInstanceOf(MouseEvent)
    await fireEvent.keyDown(document.body, { key: 'Escape' })
    expect(view.emitted<unknown[]>('cancel')).toHaveLength(2)
    expect(view.emitted<unknown[]>('cancel')![1]![0]).toBeInstanceOf(KeyboardEvent)
    await view.rerender({ submitting: true })
    await fireEvent.keyDown(document.body, { key: 'Escape' })
    expect(view.emitted<unknown[]>('cancel')).toHaveLength(2)
    view.unmount()
  })

  it('page-skeleton: announces the label it is given', () => {
    const view = render(PageSkeleton, { props: { label: 'Loading the workloads.' } })
    expect(view.container.textContent).toContain('Loading the workloads.')
    expect(announced()).toBe('Loading the workloads.')
  })
})
