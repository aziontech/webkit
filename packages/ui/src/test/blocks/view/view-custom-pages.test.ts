import { fireEvent, render, waitFor } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import {
  customPageErrors,
  pageErrors
} from '../../../../blocks/view/view-custom-pages/lib/custom-page-resource'
import CustomPageForm from '../../../../blocks/view/view-custom-pages/parts/custom-page-form.vue'
import { sampleCustomPage } from '../../../../blocks/view/view-custom-pages/sample'
import CustomPagesCreate from '../../../../blocks/view/view-custom-pages/variants/create.vue'
import CustomPagesEmpty from '../../../../blocks/view/view-custom-pages/variants/empty.vue'
import CustomPagesError from '../../../../blocks/view/view-custom-pages/variants/error.vue'
import CustomPagesLoading from '../../../../blocks/view/view-custom-pages/variants/loading.vue'
import CustomPagesSaveError from '../../../../blocks/view/view-custom-pages/variants/save-error.vue'
import CustomPagesSettings from '../../../../blocks/view/view-custom-pages/variants/settings.vue'
import CustomPagesSettingsLoading from '../../../../blocks/view/view-custom-pages/variants/settings-loading.vue'
import ViewCustomPages from '../../../../blocks/view/view-custom-pages/view-custom-pages.vue'
import { installLeaveGuard, type LeaveGuardHook } from '../../../composables/use-leave-guard'
import { expectNoA11yViolations } from '../../axe'

describe('view/view-custom-pages block', () => {
  it('lists the sample custom pages with their status codes and connector', async () => {
    const view = render(ViewCustomPages)
    await waitFor(() => expect(view.container.textContent).toContain('acme-store-errors'))
    expect(view.container.textContent).toContain('site-assets')
    expect(view.container.querySelector('a[href="/connectors/1742115"]')).not.toBeNull()
    expect(view.container.querySelector('[data-block="view/view-custom-pages"]')).not.toBeNull()
    await expectNoA11yViolations(view.container as HTMLElement)
  })

  it('renders the loading, error and empty states', async () => {
    const loading = render(CustomPagesLoading)
    expect(loading.container.querySelector('[aria-busy="true"]')).not.toBeNull()
    await expectNoA11yViolations(loading.container as HTMLElement)
    loading.unmount()
    const failed = render(CustomPagesError)
    expect(failed.container.textContent).toContain("Couldn't load the custom pages.")
    await expectNoA11yViolations(failed.container as HTMLElement)
    await fireEvent.click(failed.getByRole('button', { name: 'Try again' }))
    failed.unmount()
    const empty = render(CustomPagesEmpty)
    await waitFor(() => expect(empty.container.textContent).toContain('No custom pages yet'))
    expect(empty.getAllByRole('button', { name: 'Create custom page' })).toHaveLength(1)
    await expectNoA11yViolations(empty.container as HTMLElement)
  })

  it('replaces copy through labels on the page and the form', async () => {
    const view = render(ViewCustomPages, {
      props: { labels: { title: 'Error pages', createCustomPage: 'New error page' } }
    })
    await waitFor(() => expect(view.getByRole('heading', { name: 'Error pages' })).toBeTruthy())
    expect(view.getByRole('button', { name: 'New error page' })).toBeTruthy()
    view.unmount()
    const form = render(CustomPageForm, {
      props: { mode: 'create', labels: { addPage: 'Add error page' } }
    })
    expect(form.getByRole('button', { name: 'Add error page' })).toBeTruthy()
  })

  it('emits row-action with the record for Edit', async () => {
    const view = render(ViewCustomPages)
    await waitFor(() => expect(view.container.textContent).toContain('maintenance'))
    await fireEvent.click(view.getByRole('button', { name: /maintenance/ }))
    await fireEvent.click(await waitFor(() => view.getByRole('menuitem', { name: 'Edit' })))
    const [[, payload]] =
      view.emitted<[Event, { value: string; customPage: { name: string } }]>('row-action')
    expect(payload.value).toBe('edit')
    expect(payload.customPage.name).toBe('maintenance')
  })

  it('refuses a repeated status code, a relative path and an empty connector', () => {
    const [first] = sampleCustomPage.pages
    const errors = pageErrors([first, { ...first, connector: '', path: 'errors.html' }])
    expect(errors[0]).toBeUndefined()
    expect(errors[1]).toMatchObject({
      code: expect.any(String),
      connector: expect.any(String),
      path: expect.any(String)
    })
    expect(customPageErrors({ ...sampleCustomPage, pages: [] }).pages).toBeTruthy()
    expect(customPageErrors(sampleCustomPage)).toEqual({})
  })

  it('flags the blank create form, then emits submit with the pages', async () => {
    const view = render(CustomPageForm, { props: { mode: 'create' } })
    const form = view.container.querySelector('form')!
    await fireEvent.submit(form)
    await waitFor(() => expect(view.container.textContent).toContain('Enter a name.'))
    expect(view.emitted('submit')).toBeUndefined()
    view.unmount()
    const filled = render(CustomPageForm, {
      props: { mode: 'create', customPage: { ...sampleCustomPage, name: 'checkout-errors' } }
    })
    await fireEvent.submit(filled.container.querySelector('form')!)
    const submitted = filled.emitted<[Event, typeof sampleCustomPage]>('submit')
    expect(submitted![0][1].name).toBe('checkout-errors')
    expect(submitted![0][1].pages).toHaveLength(sampleCustomPage.pages.length)
  })

  it('renders the create, settings and failure states', async () => {
    const create = render(CustomPagesCreate)
    expect(create.getByRole('button', { name: 'Create custom page' })).toBeTruthy()
    await expectNoA11yViolations(create.container as HTMLElement)
    create.unmount()
    const settings = render(CustomPagesSettings)
    expect(settings.container.textContent).toContain('5 error pages')
    settings.unmount()
    const loading = render(CustomPagesSettingsLoading)
    const busy = loading.getByRole('status', { name: /^Loading / })
    expect(busy.getAttribute('aria-busy')).toBe('true')
    await expectNoA11yViolations(loading.container as HTMLElement)
    loading.unmount()
    const failed = render(CustomPagesSaveError)
    expect(failed.container.textContent).toContain('was not created')
  })

  it('asks before a route change leaves an edited custom page', async () => {
    const hooks: LeaveGuardHook[] = []
    const uninstall = installLeaveGuard({ beforeEach: (hook: LeaveGuardHook) => hooks.push(hook) })
    try {
      const view = render(CustomPageForm)
      const field = view.getByRole('textbox', { name: 'Name' }) as HTMLInputElement
      await fireEvent.update(field, 'renamed-errors')
      const leaving = hooks[0]!({ path: '/workloads' }, { path: '/current' })
      const ask = await waitFor(() => {
        const found = document.querySelector<HTMLElement>('[role="alertdialog"]')
        expect(found).toBeTruthy()
        return found!
      })
      const keep = Array.from(ask.querySelectorAll('button')).find(
        (button) => button.textContent?.trim() === 'Keep editing'
      )!
      await fireEvent.click(keep)
      expect(await leaving).toBe(false)
      expect(field.value).toBe('renamed-errors')
    } finally {
      uninstall()
    }
  })
})
