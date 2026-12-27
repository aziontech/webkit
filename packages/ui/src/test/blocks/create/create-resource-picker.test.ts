import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { h } from 'vue'

import CreateResourcePicker from '../../../../blocks/create/create-resource-picker/create-resource-picker.vue'
import FirewallBinding from '../../../../blocks/create/create-resource-picker/parts/firewall-binding.vue'
import {
  sampleFirewalls,
  sampleProjects
} from '../../../../blocks/create/create-resource-picker/sample'
import ResourcePickerEmpty from '../../../../blocks/create/create-resource-picker/variants/empty.vue'
import OptionalBinding from '../../../../blocks/create/create-resource-picker/variants/optional-binding.vue'
import OwnCreateFlow from '../../../../blocks/create/create-resource-picker/variants/own-create-flow.vue'
import { announced, clearAnnouncer } from '../../announcer'
import { expectNoA11yViolations } from '../../axe'

const sampleProps = { projects: sampleProjects }
const firewallProps = { projectName: 'web-app', firewalls: sampleFirewalls }

describe('create-resource-picker', () => {
  it('opens on New with no toggle when nothing exists to bind', async () => {
    const view = render(ResourcePickerEmpty)
    expect(screen.queryByRole('radiogroup')).toBeNull()
    expect(screen.queryByRole('radio', { name: 'Existing project' })).toBeNull()
    expect(screen.getByRole('textbox', { name: /Name/ })).toBeTruthy()
    await expectNoA11yViolations(view.container as HTMLElement)
  })

  it('keeps the toggle and gives every project a repository when projects exist', () => {
    render(CreateResourcePicker, { props: sampleProps })
    expect(screen.getByRole('radio', { name: 'Existing project' })).toBeTruthy()
    expect(document.body.textContent).not.toMatch(/· \s*(\n|$)/)
    expect(document.body.textContent).not.toContain('shopco')
  })

  it('lists the projects it is given and emits the chosen one', async () => {
    const view = render(CreateResourcePicker, {
      props: {
        ...sampleProps,
        projects: [
          { value: 'acme-store', label: 'acme-store', description: 'Nuxt, acme/acme-store' },
          { value: 'docs-site', label: 'docs-site', description: 'Astro, acme/docs-site' }
        ]
      }
    })
    expect(screen.queryByText('web-app')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Load more' })).toBeNull()
    expect(screen.queryByRole('status')).toBeNull()
    await fireEvent.click(screen.getByRole('radio', { name: /docs-site/ }))
    expect(view.emitted<unknown[]>('update:modelValue')).toEqual([['docs-site']])
  })

  it('is one tab stop and moves the project choice with the arrow keys', async () => {
    const view = render(CreateResourcePicker, {
      props: {
        ...sampleProps,
        projects: [
          { value: 'acme-store', label: 'acme-store', description: 'Nuxt, acme/acme-store' },
          { value: 'docs-site', label: 'docs-site', description: 'Astro, acme/docs-site' }
        ]
      }
    })
    const first = screen.getByRole('radio', { name: /acme-store/ })
    const second = screen.getByRole('radio', { name: /docs-site/ })
    expect([first.tabIndex, second.tabIndex]).toEqual([0, -1])
    first.focus()
    await userEvent.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(second)
    expect(view.emitted<unknown[]>('update:modelValue')).toEqual([['docs-site']])
  })

  it('emits load-more through ListState, outside the radiogroup, and reveals the next batch', async () => {
    const view = render(CreateResourcePicker, { props: sampleProps })
    const group = screen.getByRole('radiogroup', { name: 'Projects' })
    expect(within(group).getAllByRole('radio')).toHaveLength(5)
    const more = screen.getByRole('button', { name: 'Load more' })
    expect(more.closest('[data-slot="list-state"]')).not.toBeNull()
    expect(group.contains(more)).toBe(false)
    await fireEvent.click(more)
    expect(view.emitted<unknown[]>('load-more')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
    expect(within(group).getAllByRole('radio')).toHaveLength(10)
    await view.rerender({ loading: true })
    expect(more.getAttribute('aria-busy')).toBe('true')
    await fireEvent.click(more)
    expect(view.emitted<unknown[]>('load-more')).toHaveLength(1)
  })

  it('shows the no-match line through ListState and announces it once', async () => {
    clearAnnouncer()
    render(CreateResourcePicker, { props: sampleProps })
    await fireEvent.update(screen.getByRole('textbox', { name: 'Search projects' }), 'zzz')
    const state = document.querySelector('[data-slot="list-state"]') as HTMLElement
    expect(state.getAttribute('data-type')).toBe('no-match')
    expect(state.textContent).toContain('No project matches “zzz”')
    expect(screen.queryByRole('button', { name: 'Load more' })).toBeNull()
    expect(document.querySelectorAll('[role="status"]:not([data-azion-announcer])')).toHaveLength(0)
    await waitFor(() => expect(announced()).toContain('No project matches “zzz”'))
  })

  it('keeps the list and the Existing mode when loading or error is set', () => {
    const view = render(CreateResourcePicker, { props: { ...sampleProps, loading: true } })
    expect(screen.getByText('web-app')).toBeTruthy()
    view.unmount()
    render(CreateResourcePicker, { props: { ...sampleProps, error: 'Select a project.' } })
    expect(screen.getByText('web-app')).toBeTruthy()
    expect(screen.getByText('Select a project.')).toBeTruthy()
  })
})

describe('create-resource-picker#OptionalBinding', () => {
  it('opens on New with the name prefilled and the DDoS module locked on', async () => {
    const view = render(OptionalBinding)
    await expectNoA11yViolations(view.container)
    const name = screen.getByRole<HTMLInputElement>('textbox', { name: /Firewall name/ })
    expect(name.value).toBe('web-app-firewall')
    const ddos = screen.getByRole<HTMLInputElement>('switch', { name: 'DDoS Protection' })
    expect(ddos.hasAttribute('disabled') || ddos.getAttribute('aria-disabled') === 'true').toBe(
      true
    )
    expect(screen.getByRole('switch', { name: 'WAF' }).getAttribute('aria-checked')).toBe('true')
  })

  it('switches to Existing and pages the firewalls with a search', async () => {
    render(OptionalBinding)
    await fireEvent.click(screen.getByRole('radio', { name: 'Existing firewall' }))
    const group = screen.getByRole('radiogroup', { name: 'Firewalls' })
    expect(within(group).getAllByRole('radio')).toHaveLength(5)
    await fireEvent.click(screen.getByRole('radio', { name: /api-firewall/ }))
    expect(screen.getByRole('radio', { name: /api-firewall/, checked: true })).toBeTruthy()
    await fireEvent.click(screen.getByRole('button', { name: 'Load more' }))
    await waitFor(() => expect(within(group).getAllByRole('radio')).toHaveLength(7))
    expect(screen.queryByRole('button', { name: 'Load more' })).toBeNull()
    await fireEvent.update(screen.getByRole('textbox', { name: 'Search firewalls' }), 'zzz')
    const state = document.querySelector('[data-slot="list-state"]') as HTMLElement
    expect(state).toHaveAttribute('data-type', 'no-match')
    expect(state.textContent).toContain('No firewall matches “zzz”')
  })

  it('emits load-more and reveals the next page, with no timer of its own', async () => {
    const view = render(FirewallBinding, { props: firewallProps })
    await fireEvent.click(screen.getByRole('radio', { name: 'Existing firewall' }))
    await fireEvent.click(screen.getByRole('button', { name: 'Load more' }))
    const emitted = view.emitted<unknown[]>('load-more')
    expect(emitted).toHaveLength(1)
    expect(emitted?.[0]?.[0]).toBeInstanceOf(MouseEvent)
    const group = screen.getByRole('radiogroup', { name: 'Firewalls' })
    expect(within(group).getAllByRole('radio')).toHaveLength(7)
  })

  it('draws the next page loading from the loading prop and asks for no other page', async () => {
    const view = render(FirewallBinding, { props: { ...firewallProps, loading: true } })
    await fireEvent.click(screen.getByRole('radio', { name: 'Existing firewall' }))
    const group = screen.getByRole('radiogroup', { name: 'Firewalls' })
    expect(
      group.querySelectorAll('[aria-hidden="true"] [data-slot="skeleton"]').length
    ).toBeGreaterThan(0)
    expect(view.emitted('load-more')).toBeUndefined()
  })

  it('hands the whole answer to the app through its models', async () => {
    const view = render(FirewallBinding, { props: { ...firewallProps, projectName: 'acme-store' } })
    expect(view.emitted('update:name')?.at(-1)).toEqual(['acme-store-firewall'])
    await fireEvent.click(screen.getByRole('switch', { name: 'Bot Manager' }))
    expect(view.emitted('update:moduleKeys')?.at(-1)).toEqual([['waf', 'botManager']])
    await fireEvent.click(screen.getByRole('switch', { name: 'WAF' }))
    expect(view.emitted('update:moduleKeys')?.at(-1)).toEqual([['botManager']])
    await fireEvent.click(screen.getByRole('radio', { name: 'Existing firewall' }))
    expect(view.emitted('update:mode')?.at(-1)).toEqual(['existing'])
    await fireEvent.click(screen.getByRole('radio', { name: /^docs-firewall/ }))
    expect(view.emitted('update:selectedKey')?.at(-1)).toEqual(['docs-firewall'])
    await fireEvent.click(screen.getByRole('switch', { name: 'Protect with a firewall' }))
    expect(view.emitted('update:bound')?.at(-1)).toEqual([false])
  })

  it('turning the switch off makes the binding inert', async () => {
    render(OptionalBinding)
    await fireEvent.click(screen.getByRole('switch', { name: 'Protect with a firewall' }))
    const name = screen.getByRole('textbox', { name: /Firewall name/ })
    expect(name.closest('[inert]')).not.toBeNull()
  })

  it('renames its toggle and search through labels', () => {
    render(CreateResourcePicker, {
      props: {
        ...sampleProps,
        labels: { existingProject: 'Projeto existente', searchProjects: 'Buscar projetos' }
      }
    })
    expect(screen.getByRole('radio', { name: 'Projeto existente' })).toBeTruthy()
    expect(screen.getByRole('textbox', { name: 'Buscar projetos' })).toBeTruthy()
    expect(screen.getByRole('radio', { name: 'New project' })).toBeTruthy()
  })

  it('replaces the Name field with the #create slot, which emits create', async () => {
    const view = render(CreateResourcePicker, {
      props: { ...sampleProps, mode: 'new', error: 'Create a project to continue.' },
      slots: {
        create: ({ create, error }: { create: (event: Event) => void; error: string }) =>
          h('button', { type: 'button', onClick: create }, `Create project (${error})`)
      }
    })
    expect(screen.queryByRole('textbox', { name: /Name/ })).toBeNull()
    await fireEvent.click(
      screen.getByRole('button', { name: 'Create project (Create a project to continue.)' })
    )
    const emitted = view.emitted<[Event]>('create')
    expect(emitted).toHaveLength(1)
    expect(emitted?.[0]?.[0]).toBeInstanceOf(MouseEvent)
  })

  it('keeps the inline Name field by default and renders the OwnCreateFlow variant', async () => {
    render(CreateResourcePicker, { props: { ...sampleProps, mode: 'new' } })
    expect(screen.getByRole('textbox', { name: /Name/ })).toBeTruthy()
    cleanup()
    const view = render(OwnCreateFlow)
    expect(screen.getByRole('button', { name: 'Create project' })).toBeTruthy()
    await expectNoA11yViolations(view.container as HTMLElement)
  })
})

describe('create-resource-picker with no data', () => {
  it('opens on New with no toggle and no sample project', () => {
    const view = render(CreateResourcePicker)
    expect(screen.queryByRole('radiogroup')).toBeNull()
    expect(screen.getByRole('textbox', { name: /Name/ })).toBeTruthy()
    expect(view.container.textContent).not.toContain('web-app')
  })

  it('holds the list with skeletons while the first projects load', async () => {
    const view = render(CreateResourcePicker, { props: { loading: true } })
    expect(screen.getByRole('radio', { name: 'Existing project' })).toBeTruthy()
    expect(view.container.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThan(0)
    await view.rerender({ loading: false, projects: sampleProjects })
    expect(screen.getByRole('radio', { name: /^web-app/ })).toBeTruthy()
  })

  it('offers only a new firewall, with a blank name, when there is none to bind', () => {
    const view = render(FirewallBinding)
    expect(screen.queryByRole('radio', { name: 'Existing firewall' })).toBeNull()
    expect(screen.getByRole<HTMLInputElement>('textbox', { name: /Firewall name/ }).value).toBe('')
    expect(view.container.textContent).toContain('There is no firewall to bind yet')
  })
})
