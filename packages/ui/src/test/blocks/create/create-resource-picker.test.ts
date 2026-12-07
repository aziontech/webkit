import { cleanup, fireEvent, render, screen } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { h } from 'vue'

import CreateResourcePicker from '../../../../blocks/create/create-resource-picker/create-resource-picker.vue'
import ResourcePickerEmpty from '../../../../blocks/create/create-resource-picker/variants/empty.vue'
import OptionalBinding from '../../../../blocks/create/create-resource-picker/variants/optional-binding.vue'
import OwnCreateFlow from '../../../../blocks/create/create-resource-picker/variants/own-create-flow.vue'
import { expectNoA11yViolations } from '../../axe'

describe('create-resource-picker', () => {
  it('opens on New with no toggle when nothing exists to bind', async () => {
    const view = render(ResourcePickerEmpty)
    expect(screen.queryByRole('radiogroup')).toBeNull()
    expect(screen.queryByRole('radio', { name: 'Existing project' })).toBeNull()
    expect(screen.getByRole('textbox', { name: /Name/ })).toBeTruthy()
    await expectNoA11yViolations(view.container as HTMLElement)
  })

  it('keeps the toggle and gives every project a repository when projects exist', () => {
    render(CreateResourcePicker)
    expect(screen.getByRole('radio', { name: 'Existing project' })).toBeTruthy()
    expect(document.body.textContent).not.toMatch(/· \s*(\n|$)/)
    expect(document.body.textContent).not.toContain('shopco')
  })

  it('lists the projects it is given and emits the chosen one', async () => {
    const view = render(CreateResourcePicker, {
      props: {
        projects: [
          { value: 'acme-store', label: 'acme-store', description: 'Nuxt · acme/acme-store' },
          { value: 'docs-site', label: 'docs-site', description: 'Astro · acme/docs-site' }
        ]
      }
    })
    expect(screen.queryByText('web-app')).toBeNull()
    expect(screen.getByRole('status').textContent).toBe('2 projects')
    await fireEvent.click(screen.getByRole('radio', { name: /docs-site/ }))
    expect(view.emitted<unknown[]>('update:modelValue')).toEqual([['docs-site']])
  })

  it('is one tab stop and moves the project choice with the arrow keys', async () => {
    const view = render(CreateResourcePicker, {
      props: {
        projects: [
          { value: 'acme-store', label: 'acme-store', description: 'Nuxt · acme/acme-store' },
          { value: 'docs-site', label: 'docs-site', description: 'Astro · acme/docs-site' }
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

  it('emits load-more and reveals the next batch', async () => {
    const view = render(CreateResourcePicker)
    expect(screen.getByRole('status').textContent).toBe('5 of 19 projects')
    await fireEvent.click(screen.getByRole('button', { name: 'Load 5 more' }))
    expect(view.emitted<unknown[]>('load-more')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
    expect(screen.getByRole('status').textContent).toBe('10 of 19 projects')
  })

  it('shows skeleton rows instead of the sample while loading with no projects', () => {
    render(CreateResourcePicker, { props: { loading: true } })
    expect(screen.queryByText('web-app')).toBeNull()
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
    expect(screen.getByRole('status').textContent).toBe('5 of 7 firewalls')
    await fireEvent.click(screen.getByRole('radio', { name: /api-firewall/ }))
    expect(screen.getByRole('radio', { name: /api-firewall/, checked: true })).toBeTruthy()
    await fireEvent.update(screen.getByRole('textbox', { name: 'Search firewalls' }), 'zzz')
    expect(screen.getByText(/No firewall matches “zzz”/)).toBeTruthy()
  })

  it('turning the switch off makes the binding inert', async () => {
    render(OptionalBinding)
    await fireEvent.click(screen.getByRole('switch', { name: 'Protect with a firewall' }))
    const name = screen.getByRole('textbox', { name: /Firewall name/ })
    expect(name.closest('[inert]')).not.toBeNull()
  })

  it('replaces the Name field with the #create slot, which emits create', async () => {
    const view = render(CreateResourcePicker, {
      props: { mode: 'new', error: 'Create a project to continue.' },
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
    render(CreateResourcePicker, { props: { mode: 'new' } })
    expect(screen.getByRole('textbox', { name: /Name/ })).toBeTruthy()
    cleanup()
    const view = render(OwnCreateFlow)
    expect(screen.getByRole('button', { name: 'Create project' })).toBeTruthy()
    await expectNoA11yViolations(view.container as HTMLElement)
  })
})
