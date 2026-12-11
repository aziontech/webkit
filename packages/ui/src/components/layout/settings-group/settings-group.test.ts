import { fireEvent, render, waitFor, within } from '@testing-library/vue'
import { describe, expect, it, vi } from 'vitest'

import Collapsible from '../../../../examples/settings-group/collapsible.vue'
import Default from '../../../../examples/settings-group/default.vue'
import Stacked from '../../../../examples/settings-group/stacked.vue'
import WithInfo from '../../../../examples/settings-group/with-info.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import SettingsGroup from './settings-group.vue'

describe('SettingsGroup', () => {
  it('renders a section with the label as an h2 and the body', () => {
    const { getByTestId, getByRole } = within(
      render(SettingsGroup, {
        props: { label: 'General' },
        slots: { default: '<p>Body</p>' }
      }).container as HTMLElement
    )

    expect(getByTestId('settings-group').tagName).toBe('SECTION')
    expect(getByRole('heading', { level: 2 }).textContent?.trim()).toBe('General')
    expect(getByTestId('settings-group__body').textContent?.trim()).toBe('Body')
  })

  it('honours a consumer data-testid', () => {
    const { getByTestId } = within(
      render(SettingsGroup, {
        props: { label: 'General' },
        attrs: { 'data-testid': 'general-band' }
      }).container as HTMLElement
    )

    expect(getByTestId('general-band__label')).toBeTruthy()
  })

  it('renders the Hint only when hint is set', async () => {
    const bare = within(
      render(SettingsGroup, { props: { label: 'General' } }).container as HTMLElement
    )
    expect(bare.queryByTestId('hint')).toBeNull()

    const hinted = within(
      render(SettingsGroup, { props: { label: 'General', hint: 'What this band holds.' } })
        .container as HTMLElement
    )
    expect(await hinted.findByTestId('hint')).toBeTruthy()
  })

  it('renders the info slot beside the heading, outside the h2 and the disclosure', async () => {
    const view = render(SettingsGroup, {
      props: { label: 'Advanced', collapsible: true, hint: 'Defaults suit most apps.' },
      slots: { info: '<button type="button" aria-label="Help: Advanced">?</button>' }
    })
    const { getByTestId, getByRole } = within(view.container as HTMLElement)

    const info = getByTestId('settings-group__info')
    const heading = getByRole('heading', { level: 2 })
    const trigger = getByTestId('settings-group__trigger')
    expect(heading.contains(info)).toBe(false)
    expect(trigger.contains(info)).toBe(false)
    expect(heading.parentElement).toBe(info.parentElement)
    expect(getByRole('button', { name: 'Advanced' })).toBe(trigger)

    await fireEvent.click(getByRole('button', { name: 'Help: Advanced' }))
    expect(view.emitted()['update:open']).toBeUndefined()
  })

  it('renders no info wrapper without the slot', () => {
    const { queryByTestId } = within(
      render(SettingsGroup, { props: { label: 'General' } }).container as HTMLElement
    )
    expect(queryByTestId('settings-group__info')).toBeNull()
  })

  it('renders the gutter copy-link and the h2 id only with an anchor', () => {
    const bare = within(
      render(SettingsGroup, { props: { label: 'General' } }).container as HTMLElement
    )
    expect(bare.queryByTestId('settings-group__copy-link')).toBeNull()

    const anchored = within(
      render(SettingsGroup, { props: { label: 'General', anchor: 'general' } })
        .container as HTMLElement
    )
    expect(anchored.getByRole('heading', { level: 2 }).id).toBe('general')
    const copy = anchored.getByRole('button', { name: 'Copy section link' })
    expect(copy.getAttribute('aria-describedby')).toBe('general')
    expect(anchored.queryAllByRole('button', { name: /General/ })).toHaveLength(0)
  })

  it('keeps the gutter copy-link hit area inside the 24px gutter, so it never crosses the page edge', () => {
    const view = render(SettingsGroup, { props: { label: 'General', anchor: 'general' } })
    const button = view.getByTestId('settings-group__copy-link')
    const targets = button.querySelectorAll('[data-slot="touch-target"]')
    expect(button.classList.contains('size-6')).toBe(true)
    expect(button.classList.contains('-start-(--size-6)')).toBe(true)
    expect(targets).toHaveLength(1)
    expect(targets[0].classList.contains('hidden')).toBe(true)
    expect(targets[0].classList.contains('pointer-coarse:block')).toBe(true)
  })

  it('confirms a copied link on the button itself', async () => {
    const write = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
    const view = within(
      render(SettingsGroup, { props: { label: 'General', anchor: 'general' } })
        .container as HTMLElement
    )
    await fireEvent.click(view.getByRole('button', { name: 'Copy section link' }))
    expect(write).toHaveBeenCalledWith(expect.stringMatching(/#general$/))
    await vi.waitFor(() => expect(view.getByRole('button', { name: 'Link copied' })).toBeTruthy())
    write.mockRestore()
  })

  it('keeps a non-collapsible body open and has no disclosure', () => {
    const { getByTestId, queryByTestId } = within(
      render(SettingsGroup, { props: { label: 'General' } }).container as HTMLElement
    )

    expect(queryByTestId('settings-group__trigger')).toBeNull()
    expect(getByTestId('settings-group__body').getAttribute('data-state')).toBe('open')
    expect(getByTestId('settings-group__body').hasAttribute('inert')).toBe(false)
    expect(getByTestId('settings-group__body').hasAttribute('data-collapsible')).toBe(false)
  })

  it('toggles a collapsible band and emits update:open', async () => {
    const { container, emitted } = render(SettingsGroup, {
      props: { label: 'Advanced', collapsible: true, icon: 'az az-settings' }
    })
    const scope = within(container as HTMLElement)
    const trigger = scope.getByTestId('settings-group__trigger')
    const body = scope.getByTestId('settings-group__body')

    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(trigger.getAttribute('aria-controls')).toBe(body.id)
    expect(body.hasAttribute('inert')).toBe(true)
    expect(body.getAttribute('aria-hidden')).toBe('true')
    expect(body.hasAttribute('data-collapsible')).toBe(true)

    await fireEvent.click(trigger)

    expect(emitted()['update:open']).toEqual([[true]])
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(body.hasAttribute('inert')).toBe(false)
    expect(scope.getByTestId('settings-group').getAttribute('data-state')).toBe('open')
  })

  it('renders the examples', async () => {
    expect(
      within(render(Default).container as HTMLElement).getAllByTestId('settings-row')
    ).toHaveLength(2)
    expect(
      within(render(Stacked).container as HTMLElement).getAllByTestId('settings-group')
    ).toHaveLength(2)

    const collapsible = within(render(Collapsible).container as HTMLElement)
    const trigger = collapsible.getByRole('button', { name: 'Advanced' })
    await fireEvent.click(trigger)
    expect(trigger.getAttribute('aria-expanded')).toBe('true')

    const withInfo = within(render(WithInfo).container as HTMLElement)
    await fireEvent.click(withInfo.getByRole('button', { name: 'Help: Advanced' }))
    expect(withInfo.getByRole('button', { name: 'Advanced' }).getAttribute('aria-expanded')).toBe(
      'false'
    )
    await waitFor(() =>
      expect(document.body.querySelector('[data-testid="help-panel"]')).toBeTruthy()
    )
  })

  it('has no accessibility violations, open or folded', async () => {
    await expectNoA11yViolations(render(Default).container)
    await expectNoA11yViolations(render(Collapsible).container)
  })

  describe('on devices', () => {
    it('makes its body a named container for the rows inside', () => {
      const view = render(SettingsGroup, {
        props: { label: 'Cache' },
        slots: { default: 'Rows' }
      })

      expect(view.getByText('Rows').className).toContain('@container/settings-group')
    })

    it('hides the copy-link where there is no hover', () => {
      const view = render(SettingsGroup, { props: { label: 'Cache', anchor: 'cache' } })

      expect(view.getByTestId('settings-group__copy-link').className).toContain(
        '[@media(hover:none)]:hidden'
      )
    })
  })
})
