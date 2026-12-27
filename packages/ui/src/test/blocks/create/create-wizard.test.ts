import { fireEvent, render, screen, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { type Component, createApp, nextTick } from 'vue'

import MultipageCreate from '../../../../blocks/create/create-wizard/create-wizard.vue'
import ServiceWizard from '../../../../blocks/create/create-wizard/parts/service-wizard.vue'
import { sampleServiceWizard, sampleWizard } from '../../../../blocks/create/create-wizard/sample'
import MultipageCreateAndDeploy from '../../../../blocks/create/create-wizard/variants/create-and-deploy.vue'
import MultipageListSettings from '../../../../blocks/create/create-wizard/variants/list-settings.vue'
import Pipeline from '../../../../blocks/create/create-wizard/variants/pipeline.vue'
import Review from '../../../../blocks/create/create-wizard/variants/review.vue'
import { useToastRegion } from '../../toast-region'

useToastRegion()

const wait = { timeout: 4000 }

afterEach(() => {
  document.documentElement.style.overflow = ''
  document.body.style.overflow = ''
})

describe('create-wizard pick lists', () => {
  it('reads the policy list as one named group of radios, checking only the picked row', () => {
    render(MultipageCreate, { props: sampleWizard })
    const group = screen.getByRole('radiogroup', { name: 'Policies' })
    const rows = within(group).getAllByRole('radio')
    expect(rows.length).toBeGreaterThan(1)
    expect(rows.length).toBeLessThanOrEqual(6)
    for (const row of rows) {
      expect(row.hasAttribute('aria-pressed')).toBe(false)
      expect(row.getAttribute('aria-checked')).toBe('false')
      expect(row.querySelector('.az-circle, .az-circle-on, .az-check')).toBeNull()
    }
  })

  it('opens Where it runs as a chooser: its own heading, no page heading and no Next', async () => {
    render(MultipageCreate, { props: sampleWizard })
    await nextTick()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1, name: 'Create access list' })).toBeTruthy()
    expect(screen.getByText('Select a policy to continue')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Next' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Previous' })).toBeNull()
  })

  it('moves along the policies with the arrow keys and answers the step with Space', async () => {
    render(MultipageCreate, { props: sampleWizard })
    const radios = screen.getAllByRole('radio')
    radios[0]!.focus()
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    expect(document.activeElement).toBe(radios[2])
    expect(screen.getByText('Select a policy to continue')).toBeTruthy()
    await userEvent.keyboard(' ')
    await waitFor(() => expect(screen.queryByText('Select a policy to continue')).toBeNull())
  })

  it('emits create-policy from the Create policy row under the list', async () => {
    const view = render(MultipageCreate, { props: sampleWizard })
    const create = screen.getByRole('button', { name: 'Create policy' })
    const group = screen.getByRole('radiogroup', { name: 'Policies' })
    expect(group.contains(create)).toBe(false)
    await userEvent.click(create)
    expect(view.emitted<[MouseEvent]>('create-policy')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
  })

  it('reads the project list of CreateAndDeploy as a named group of radios', async () => {
    render(MultipageCreateAndDeploy)
    const group = screen.getByRole('radiogroup', { name: 'Projects' })
    const row = within(group).getByRole('radio', { name: /web-app/ })
    expect(row.getAttribute('aria-checked')).toBe('false')
    await fireEvent.click(row)
    expect(row.getAttribute('aria-checked')).toBe('true')
  })
})

describe('create-wizard#CreateAndDeploy', () => {
  it('gates Next on the project, then shows the loading state on Create and deploy', async () => {
    render(MultipageCreateAndDeploy)
    expect(screen.getByTestId('wizard')).toBeTruthy()
    await fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(
      await screen.findByText('Select the project this service serves, or create a new one.')
    ).toBeTruthy()
    await fireEvent.click(screen.getByRole('radio', { name: /web-app/ }))
    await fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Domain and deployment' })
    ).toBeTruthy()
    const prefix = screen.getByRole('textbox', { name: /^Domain prefix\b/ })
    expect(prefix).toHaveAccessibleDescription(/^Ends in \.example\.com\b/)
    await fireEvent.update(prefix, 'my-first-app')
    const submit = screen.getByRole('button', { name: 'Create and deploy' })
    await fireEvent.click(submit)
    await waitFor(() => expect(submit.getAttribute('aria-busy')).toBe('true'), wait)
  })
  it('leaves at once on Back to services while nothing is answered', async () => {
    const view = render(MultipageCreateAndDeploy)
    await fireEvent.click(screen.getByRole('button', { name: 'Back to services' }))
    await waitFor(() => expect(view.emitted('cancel')).toHaveLength(1), wait)
    expect(screen.queryByRole('alertdialog')).toBeNull()
  })

  it('runs the Back path on Escape: leaves when clean, asks when answered', async () => {
    const view = render(MultipageCreateAndDeploy)
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(view.emitted('cancel')).toHaveLength(1), wait)
    view.unmount()
    const dirty = render(MultipageCreateAndDeploy)
    await fireEvent.click(screen.getByRole('radio', { name: /web-app/ }))
    await userEvent.keyboard('{Escape}')
    const confirm = await screen.findByRole('alertdialog')
    await fireEvent.click(within(confirm).getByRole('button', { name: 'Keep editing' }))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull(), wait)
    expect(dirty.emitted('cancel')).toBeUndefined()
  })

  it('asks before Escape or Back to services discards the answers', async () => {
    const view = render(MultipageCreateAndDeploy)
    await fireEvent.click(screen.getByRole('radio', { name: /web-app/ }))
    await userEvent.keyboard('{Escape}')
    const confirm = await screen.findByRole('alertdialog')
    expect(within(confirm).getByText('Unsaved changes')).toBeTruthy()
    await fireEvent.click(within(confirm).getByRole('button', { name: 'Keep editing' }))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull(), wait)
    expect(view.emitted('cancel')).toBeUndefined()
    await fireEvent.click(screen.getByRole('button', { name: 'Back to services' }))
    const again = await screen.findByRole('alertdialog')
    await fireEvent.click(within(again).getByRole('button', { name: 'Discard changes' }))
    await waitFor(() => expect(view.emitted('cancel')).toHaveLength(1), wait)
  })
})

describe('create-wizard', () => {
  it('renames its title, search and policy hint through labels', async () => {
    const view = render(MultipageCreate, {
      props: {
        ...sampleWizard,
        labels: {
          title: 'Criar lista de acesso',
          findPolicy: 'Buscar política',
          moduleOffTag: 'Filtro de IP desligado'
        }
      }
    })
    await nextTick()
    expect(view.getByRole('heading', { level: 1, name: 'Criar lista de acesso' })).toBeTruthy()
    expect(view.getByRole('searchbox', { name: 'Buscar política' })).toBeTruthy()
    expect(view.getAllByText('Filtro de IP desligado').length).toBeGreaterThan(0)
    expect(view.getByRole('button', { name: 'Continue without a policy' })).toBeTruthy()
  })

  it('moves from List settings to Review with Next, so every flow reaches the create', async () => {
    render(MultipageListSettings)
    expect(screen.queryByRole('button', { name: 'Create access list' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'Cancel' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Previous' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Next' })).toBeTruthy()
  })

  it('emits submit with the values from Review, and edits Name on General', async () => {
    const view = render(MultipageCreate, {
      props: {
        ...sampleWizard,
        defaultStep: 'review',
        defaultPolicy: 'acme-production',
        defaultValues: { name: 'office-ranges', items: '13335\n13335\n64512' }
      }
    })
    await fireEvent.click(await screen.findByRole('button', { name: 'Create access list' }))
    const [event, values] = view.emitted<unknown[]>('submit')?.[0] ?? []
    expect(event).toBeInstanceOf(MouseEvent)
    expect(values).toEqual({
      name: 'office-ranges',
      type: 'asn',
      items: '13335\n64512',
      policy: 'acme-production',
      enableModule: false
    })
    await fireEvent.click(screen.getByRole('button', { name: 'Edit name' }))
    expect(await screen.findByRole('heading', { level: 2, name: 'General' }, wait)).toBeTruthy()
  })

  it('leaves at once on Back to access lists while nothing is answered', async () => {
    const view = render(MultipageCreate, { props: sampleWizard })
    await fireEvent.click(screen.getByRole('button', { name: 'Back to access lists' }))
    await waitFor(() => expect(view.emitted('cancel')).toHaveLength(1), wait)
    expect(screen.queryByRole('alertdialog')).toBeNull()
  })

  it('runs the Back path on Escape: leaves when clean, asks when answered', async () => {
    const view = render(MultipageCreate, { props: sampleWizard })
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(view.emitted('cancel')).toHaveLength(1), wait)
    view.unmount()
    const dirty = render(MultipageCreate, { props: sampleWizard })
    await fireEvent.click(screen.getByRole('radio', { name: /acme-staging/ }))
    await userEvent.keyboard('{Escape}')
    const confirm = await screen.findByRole('alertdialog')
    await fireEvent.click(within(confirm).getByRole('button', { name: 'Keep editing' }))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull(), wait)
    expect(dirty.emitted('cancel')).toBeUndefined()
  })

  it('asks before Escape discards the answers, and stays on Keep editing', async () => {
    const view = render(MultipageCreate, { props: sampleWizard })
    await fireEvent.click(screen.getByRole('radio', { name: /acme-staging/ }))
    await userEvent.keyboard('{Escape}')
    const confirm = await screen.findByRole('alertdialog')
    await fireEvent.click(within(confirm).getByRole('button', { name: 'Keep editing' }))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull(), wait)
    expect(view.emitted('cancel')).toBeUndefined()
    await fireEvent.click(screen.getByRole('button', { name: 'Back to access lists' }))
    const again = await screen.findByRole('alertdialog')
    await fireEvent.click(within(again).getByRole('button', { name: 'Discard changes' }))
    await waitFor(() => expect(view.emitted('cancel')).toHaveLength(1), wait)
  })

  it('lists the policies it is given and spins the submit while loading', async () => {
    const view = render(MultipageCreate, {
      props: {
        ...sampleWizard,
        policies: [
          { value: 'docs-site', label: 'docs-site', description: 'acme-docs', ready: true }
        ]
      }
    })
    expect(screen.getByRole('radio', { name: /docs-site/ })).toBeTruthy()
    expect(screen.queryByRole('radio', { name: /acme-staging/ })).toBeNull()
    view.unmount()
    const busy = render(MultipageCreate, {
      props: {
        ...sampleWizard,
        defaultStep: 'review',
        defaultValues: { name: 'office-ranges', items: '13335' },
        loading: true
      }
    })
    const create = await screen.findByRole('button', { name: 'Create access list' }, wait)
    expect(create.getAttribute('aria-busy')).toBe('true')
    await fireEvent.click(create)
    expect(busy.emitted<unknown[]>('submit')).toBeUndefined()
  })

  it('runs on the Wizard: picking a policy advances, and a host with the module off adds a step', async () => {
    render(MultipageCreate, { props: sampleWizard })
    await nextTick()
    expect(screen.getByTestId('wizard')).toBeTruthy()
    expect(screen.getByRole('heading', { level: 1, name: 'Create access list' })).toBeTruthy()
    await fireEvent.click(screen.getByRole('radio', { name: /acme-staging/ }))
    expect(await screen.findByRole('heading', { level: 2, name: 'IP filtering' })).toBeTruthy()
    expect(
      screen.getByText('Turns on IP filtering for acme-staging when this access list is created.')
    ).toBeTruthy()
    expect(document.body.textContent).not.toContain('modules.ip_filtering')
    await fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(await screen.findByRole('heading', { level: 2, name: 'General' })).toBeTruthy()
    await fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(await screen.findByText('This field is required.')).toBeTruthy()
    expect(screen.getByRole('heading', { level: 2, name: 'General' })).toBeTruthy()
  })
})

describe('create-wizard frame, pipeline and options', () => {
  it('takes the account, the home link and the leave message as props', async () => {
    render(MultipageCreate, {
      props: {
        ...sampleWizard,
        accountName: 'Quinn Zane',
        homeHref: '/dashboard',
        leaveDescription: 'The policy you picked is not saved.'
      }
    })
    expect(screen.getByRole('link', { name: 'Azion home' }).getAttribute('href')).toBe('/dashboard')
    expect(
      screen.getByRole('button', { name: /Account settings$/ }).getAttribute('aria-label')
    ).toBe('QZ, Quinn Zane, Account settings')
    await fireEvent.click(screen.getByRole('radio', { name: /acme-staging/ }))
    await fireEvent.click(screen.getByRole('button', { name: 'Back to access lists' }))
    const confirm = await screen.findByRole('alertdialog')
    expect(confirm.textContent).toContain('The policy you picked is not saved.')
  })

  it('shows each provisioning stage with its status on Review', async () => {
    render(Pipeline)
    const list = await screen.findByRole('list', { name: 'Progress' }, wait)
    const stages = within(list).getAllByRole('listitem')
    expect(stages.map((stage) => stage.dataset['status'])).toEqual([
      'success',
      'running',
      'pending'
    ])
    expect(stages[1]!.getAttribute('aria-current')).toBe('step')
    expect(stages[0]!.textContent).toContain('Done')
    expect(stages[2]!.textContent).toContain('Waiting')
  })

  it('re-renders the project picker when the projects arrive after mount', async () => {
    const view = render(ServiceWizard, { props: { ...sampleServiceWizard, projects: [] } })
    const group = screen.getByRole('radiogroup', { name: 'Projects' })
    expect(within(group).queryAllByRole('radio')).toHaveLength(0)
    await view.rerender({ projects: [{ value: 'late-app', label: 'late-app' }] })
    await waitFor(() => expect(within(group).getByRole('radio', { name: /late-app/ })).toBeTruthy())
  })
})

describe('create-wizard#Review', () => {
  const policies = [{ value: '4821', label: 'acme-edge', description: 'acme-site', ready: false }]

  it('names the policy by its label and sends its key', async () => {
    const view = render(MultipageCreate, {
      props: {
        ...sampleWizard,
        policies,
        defaultPolicy: '4821',
        defaultStep: 'module',
        defaultValues: { name: 'office', items: '13335' }
      }
    })
    expect(screen.getAllByText(/acme-edge/).length).toBeGreaterThan(1)
    for (let step = 0; step < 3; step += 1) {
      await fireEvent.click(screen.getByRole('button', { name: /^Next/ }))
      await nextTick()
    }
    expect(screen.getByText(/IP filtering is off on acme-edge/)).toBeTruthy()
    expect(screen.queryByText(/^Runs on/)).toBeNull()
    expect(screen.queryByText(/4821/)).toBeNull()
    await fireEvent.click(screen.getByRole('button', { name: /^Create access list/ }))
    expect((view.emitted('submit') as [[Event, object]])[0][1]).toMatchObject({ policy: '4821' })
  })

  it('says a list bound to no policy is unbound, and never that it runs somewhere', () => {
    render(MultipageCreate, {
      props: { ...sampleWizard, defaultStep: 'review', defaultValues: { name: 'office' } }
    })
    expect(screen.getByText(/^Bound to no policy\./)).toBeTruthy()
    expect(screen.queryByText(/^Runs on/)).toBeNull()
  })

  it('shows what gets created and jumps back to a step with Edit', async () => {
    render(Review)
    expect(screen.getByText('Runs on acme-production.')).toBeTruthy()
    expect(screen.getByText('7 entries')).toBeTruthy()
    expect(screen.getByText('and 2 more')).toBeTruthy()
    for (const property of ['name', 'type', 'items'])
      expect(screen.queryByText(property, { exact: true })).toBeNull()
    await fireEvent.click(screen.getByRole('button', { name: 'Edit list settings' }))
    expect(await screen.findByRole('heading', { name: 'List settings' })).toBeTruthy()
  })
})

const apple = /mac/i.test(navigator.platform || navigator.userAgent)

const mountAttached = (component: Component, props: Record<string, unknown> = {}) => {
  const host = document.body.appendChild(document.createElement('div'))
  const app = createApp(component, props)
  app.mount(host)
  return () => {
    app.unmount()
    host.remove()
  }
}

const pressSubmitShortcut = (target: Element) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Enter',
      metaKey: apple,
      ctrlKey: !apple,
      bubbles: true,
      cancelable: true
    })
  )

describe('create-wizard keyboard', () => {
  it('opens with the cursor in the first field of the first step', async () => {
    const unmount = mountAttached(MultipageCreate, sampleWizard)
    await waitFor(
      () =>
        expect(document.activeElement).toBe(screen.getByRole('searchbox', { name: 'Find policy' })),
      wait
    )
    unmount()
  })

  it('advances the current step with Cmd or Ctrl Enter through the same check as Next', async () => {
    const unmount = mountAttached(MultipageListSettings)
    const wizard = screen.getByTestId('wizard')
    await waitFor(() => expect(wizard.contains(document.activeElement)).toBe(true), wait)
    unmount()
    render(MultipageListSettings)
    const items = screen.getByRole('textbox', { name: 'List' }) as HTMLTextAreaElement
    pressSubmitShortcut(items)
    expect(await screen.findByText('This field is required.', {}, wait)).toBeTruthy()
    expect(screen.queryByRole('heading', { level: 2, name: 'Review' })).toBeNull()
    await fireEvent.update(items, '13335')
    pressSubmitShortcut(items)
    expect(await screen.findByRole('heading', { level: 2, name: 'Review' }, wait)).toBeTruthy()
  })

  it('creates from Review with the shortcut', async () => {
    const view = render(MultipageCreate, {
      props: {
        ...sampleWizard,
        defaultStep: 'review',
        defaultPolicy: 'acme-production',
        defaultValues: { name: 'office-ranges', items: '13335' }
      }
    })
    await screen.findByRole('button', { name: 'Create access list' })
    pressSubmitShortcut(document.body)
    await waitFor(() => expect(view.emitted('submit')).toHaveLength(1), wait)
    const [event, values] = view.emitted<unknown[]>('submit')?.[0] ?? []
    expect(event).toBeInstanceOf(MouseEvent)
    expect(values).toMatchObject({ name: 'office-ranges', items: '13335' })
  })

  it('opens CreateAndDeploy on the project choice', async () => {
    const unmount = mountAttached(MultipageCreateAndDeploy)
    await waitFor(() => {
      const active = document.activeElement as HTMLElement | null
      expect(active?.getAttribute('role')).toBe('radio')
      expect(active?.closest('[role="radiogroup"]')?.getAttribute('aria-label')).toBe(
        'Where the project comes from'
      )
    }, wait)
    unmount()
  })
})

describe('create-wizard ServiceWizard data contract', () => {
  it('hands Create and deploy to the app with the answers, and spins only on loading', async () => {
    const view = render(ServiceWizard, { props: sampleServiceWizard })
    await fireEvent.click(screen.getByRole('radio', { name: /web-app/ }))
    await fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    await fireEvent.update(
      await screen.findByRole('textbox', { name: /^Domain prefix\b/ }),
      'my-first-app'
    )
    const submit = screen.getByRole('button', { name: 'Create and deploy' })
    await fireEvent.click(submit)
    const [[event, values]] = view.emitted('submit') as [[Event, Record<string, unknown>]]
    expect(event).toBeInstanceOf(Event)
    expect(values).toMatchObject({
      projectMode: 'existing',
      project: 'web-app',
      domainPrefix: 'my-first-app'
    })
    await new Promise((resolve) => setTimeout(resolve, 1300))
    expect(submit.getAttribute('aria-busy')).not.toBe('true')
    await view.rerender({ loading: true })
    expect(submit.getAttribute('aria-busy')).toBe('true')
  })

  it.each(['---', '日本'])('refuses the prefix %s, which leaves no name', async (prefix) => {
    const view = render(ServiceWizard, { props: sampleServiceWizard })
    await fireEvent.click(screen.getByRole('radio', { name: /web-app/ }))
    await fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    await fireEvent.update(await screen.findByRole('textbox', { name: /^Domain prefix/ }), prefix)
    await fireEvent.click(screen.getByRole('button', { name: 'Create and deploy' }))
    expect(
      await screen.findByText('Use at least one letter from a to z or one number.')
    ).toBeTruthy()
    expect(view.emitted('submit')).toBeUndefined()
  })

  it('names the bound project by its label and sends its key', async () => {
    const view = render(ServiceWizard, {
      props: { ...sampleServiceWizard, projects: [{ value: '4821', label: 'acme-store' }] }
    })
    await fireEvent.click(screen.getByRole('radio', { name: /acme-store/ }))
    await fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    await fireEvent.update(await screen.findByRole('textbox', { name: /^Domain prefix/ }), 'store')
    expect(screen.queryByText('4821')).toBeNull()
    expect(screen.getByText('acme-store')).toBeTruthy()
    await fireEvent.click(screen.getByRole('button', { name: 'Create and deploy' }))
    expect((view.emitted('submit') as [[Event, object]])[0][1]).toMatchObject({ project: '4821' })
  })

  it('asks the app for the next page of projects and shows it once loadingMore ends', async () => {
    const view = render(ServiceWizard, { props: sampleServiceWizard })
    const group = screen.getByRole('radiogroup', { name: 'Projects' })
    const before = within(group).getAllByRole('radio').length
    const more = within(group.parentElement as HTMLElement).getByRole('button', {
      name: 'Load more'
    })
    expect(group.contains(more)).toBe(false)
    await fireEvent.click(more)
    expect((view.emitted('load-more') as [[Event, string]])[0][1]).toBe('projects')
    await view.rerender({ loadingMore: 'projects' })
    await view.rerender({ loadingMore: '' })
    await waitFor(() => expect(within(group).getAllByRole('radio').length).toBeGreaterThan(before))
  })
})

describe('create-wizard links', () => {
  it('points Home and the list crumb at the app routes it is given', () => {
    const view = render(MultipageCreate, {
      props: { ...sampleWizard, homeHref: '/app', listHref: '/app/lists' }
    })
    expect(view.container.querySelector('a[href="/app"]')).toBeTruthy()
    expect(view.container.querySelector('a[href="/app/lists"]')).toBeTruthy()
    expect(view.container.querySelector('a[href="/home"]')).toBeNull()
  })
})

describe('create-wizard header', () => {
  it('names the account it is given and hides the breadcrumb on a phone', () => {
    const view = render(Review)
    const account = screen.getByRole('button', { name: /Account settings$/ })
    expect(account.getAttribute('aria-label')).toBe('JD, Jane Doe, Account settings')
    const trail = view.container.querySelector('nav[aria-label]')?.parentElement
    expect(trail?.classList.contains('max-sm:hidden')).toBe(true)
  })
})

describe('create-wizard with no data', () => {
  it('says there is no policy yet and still lets the list go on without one', async () => {
    const view = render(MultipageCreate)
    expect(screen.getByText(/^No policies yet\./)).toBeTruthy()
    expect(screen.queryAllByRole('radio')).toHaveLength(0)
    expect(view.container.innerHTML).not.toMatch(/acme|Jane Doe/)
    await fireEvent.click(screen.getByRole('button', { name: 'Continue without a policy' }))
    expect(await screen.findByRole('heading', { level: 2, name: 'General' })).toBeTruthy()
  })

  it('says there is no project yet in Create and deploy, and ends domains in azion.app', async () => {
    const view = render(ServiceWizard)
    expect(screen.getByText(/^No projects yet\./)).toBeTruthy()
    expect(view.container.textContent).not.toContain('web-app')
    await fireEvent.click(screen.getByRole('radio', { name: 'New project' }))
    await fireEvent.update(screen.getByRole('textbox', { name: /^Name/ }), 'acme-store')
    await fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    const prefix = await screen.findByRole('textbox', { name: /^Domain prefix/ })
    expect(prefix).toHaveAccessibleDescription(/^Ends in \.azion\.app/)
  })
})
