import userEvent from '@testing-library/user-event'
import { fireEvent, render, waitFor } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import Contained from '../../../../examples/button-group/contained.vue'
import Default from '../../../../examples/button-group/default.vue'
import Outline from '../../../../examples/button-group/outline.vue'
import Sizes from '../../../../examples/button-group/sizes.vue'
import WithOverflow from '../../../../examples/button-group/with-overflow.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { describeToolbarPattern } from '../../../test/patterns'
import ButtonGroup, { type ButtonGroupItem } from './button-group.vue'

const items: ButtonGroupItem[] = [
  { id: 'copy', label: 'Copy', icon: 'az az-copy' },
  { id: 'off', label: 'Disabled', icon: 'az az-ban', disabled: true },
  { id: 'wrap', type: 'toggle', label: 'Wrap lines', icon: 'az az-move-horizontal', pressed: true },
  {
    id: 'download',
    type: 'menu',
    label: 'Download',
    icon: 'az az-download',
    options: [
      { id: 'js', label: 'As .js' },
      { id: 'zip', label: 'As .zip' }
    ]
  }
]

const buttons = (root: HTMLElement) =>
  Array.from(root.querySelectorAll<HTMLButtonElement>('[data-slot="button-group-item"]'))

const menuItems = () =>
  Array.from(
    document.body.querySelectorAll<HTMLElement>('[role="menuitem"], [role="menuitemcheckbox"]')
  )

describe('ButtonGroup', () => {
  it('renders a named toolbar with one icon button per item', () => {
    const { getByRole } = render(ButtonGroup, { props: { items, ariaLabel: 'Editor actions' } })
    const toolbar = getByRole('toolbar')
    expect(toolbar.getAttribute('aria-label')).toBe('Editor actions')
    expect(toolbar.getAttribute('data-testid')).toBe('button-group')
    expect(buttons(toolbar).map((b) => b.getAttribute('aria-label'))).toEqual([
      'Copy',
      'Disabled',
      'Wrap lines',
      'Download'
    ])
  })

  it('emits click with the id, and toggle with the event and the next pressed state', async () => {
    const view = render(ButtonGroup, { props: { items, ariaLabel: 'Actions' } })
    const [copy, disabled, wrap] = buttons(view.getByRole('toolbar'))
    expect(wrap!.getAttribute('aria-pressed')).toBe('true')
    expect(copy!.hasAttribute('aria-pressed')).toBe(false)
    await fireEvent.click(copy!)
    await fireEvent.click(disabled!)
    await fireEvent.click(wrap!)
    const clicks = view.emitted('click') as [Event, string][]
    expect(clicks).toHaveLength(1)
    expect(clicks[0]![0]).toBeInstanceOf(MouseEvent)
    expect(clicks[0]![1]).toBe('copy')
    const toggles = view.emitted('toggle') as [Event, { id: string; pressed: boolean }][]
    expect(toggles).toHaveLength(1)
    expect(toggles[0]![0]).toBeInstanceOf(MouseEvent)
    expect(toggles[0]![1]).toEqual({ id: 'wrap', pressed: false })
  })

  it('emits click with the keyboard event first when an action is activated with Enter', async () => {
    const user = userEvent.setup()
    const view = render(ButtonGroup, { props: { items, ariaLabel: 'Actions' } })
    const [copy] = buttons(view.getByRole('toolbar'))
    copy!.focus()
    await user.keyboard('{Enter}')
    const clicks = view.emitted('click') as [Event, string][]
    expect(clicks).toHaveLength(1)
    expect(clicks[0]![0]).toBeInstanceOf(Event)
    expect(clicks[0]![1]).toBe('copy')
  })

  it('keeps one tab stop and moves with arrows, Home and End, skipping disabled items', async () => {
    const view = render(ButtonGroup, { props: { items, ariaLabel: 'Actions' } })
    const [copy, disabled, wrap, download] = buttons(view.getByRole('toolbar'))
    expect([copy, wrap, download].map((b) => b!.tabIndex)).toEqual([0, -1, -1])
    expect(disabled!.disabled).toBe(true)
    copy!.focus()
    await fireEvent.keyDown(copy!, { key: 'ArrowRight' })
    expect(document.activeElement).toBe(wrap)
    await waitFor(() => expect(wrap!.tabIndex).toBe(0))
    expect(copy!.tabIndex).toBe(-1)
    await fireEvent.keyDown(wrap!, { key: 'End' })
    expect(document.activeElement).toBe(download)
    await fireEvent.keyDown(download!, { key: 'ArrowRight' })
    expect(document.activeElement).toBe(copy)
    await fireEvent.keyDown(copy!, { key: 'ArrowLeft' })
    expect(document.activeElement).toBe(download)
    await fireEvent.keyDown(download!, { key: 'Home' })
    expect(document.activeElement).toBe(copy)
  })

  it('swaps the arrow keys under rtl', async () => {
    const view = render(
      {
        components: { ButtonGroup },
        setup: () => ({ items }),
        template: '<div dir="rtl"><ButtonGroup :items="items" aria-label="Actions" /></div>'
      },
      {}
    )
    const [copy, , wrap] = buttons(view.getByRole('toolbar'))
    copy!.focus()
    await fireEvent.keyDown(copy!, { key: 'ArrowLeft' })
    expect(document.activeElement).toBe(wrap)
  })

  it('opens a menu item and emits click with the chosen option', async () => {
    const view = render(ButtonGroup, { props: { items, ariaLabel: 'Actions' } })
    const download = buttons(view.getByRole('toolbar'))[3]!
    expect(download.getAttribute('aria-haspopup')).toBe('menu')
    await fireEvent.click(download)
    await waitFor(() => expect(menuItems().length).toBe(2))
    await fireEvent.click(menuItems()[1]!)
    const clicks = view.emitted('click') as [Event, string][]
    expect(clicks).toHaveLength(1)
    expect(clicks[0]![0]).toBeInstanceOf(MouseEvent)
    expect(clicks[0]![1]).toBe('zip')
  })

  it('moves items past visibleCount into the More actions menu', async () => {
    const view = render(ButtonGroup, {
      props: { items, ariaLabel: 'Actions', visibleCount: 1 }
    })
    const toolbar = view.getByRole('toolbar')
    const controls = buttons(toolbar)
    expect(controls.map((b) => b.getAttribute('aria-label'))).toEqual(['Copy', 'More actions'])
    const more = view.getByTestId('button-group__overflow-trigger')
    await fireEvent.click(more)
    await waitFor(() => expect(menuItems().length).toBe(4))
    expect(menuItems().map((m) => m.textContent?.trim())).toEqual([
      'Disabled',
      'Wrap lines',
      'As .js',
      'As .zip'
    ])
    expect(menuItems()[0]!.getAttribute('aria-disabled')).toBe('true')
    expect(menuItems()[1]!.getAttribute('role')).toBe('menuitemcheckbox')
    expect(menuItems()[1]!.getAttribute('aria-checked')).toBe('true')
    await fireEvent.click(menuItems()[1]!)
    const toggles = view.emitted('toggle') as [Event, { id: string; pressed: boolean }][]
    expect(toggles).toHaveLength(1)
    expect(toggles[0]![0]).toBeInstanceOf(Event)
    expect(toggles[0]![1]).toEqual({ id: 'wrap', pressed: false })
  })

  it('shows a loading action as busy and unavailable in the More actions menu', async () => {
    const view = render(ButtonGroup, {
      props: {
        items: [
          items[0]!,
          { id: 'export', label: 'Export', icon: 'az az-file-export', loading: true }
        ],
        ariaLabel: 'Actions',
        visibleCount: 1
      }
    })
    await fireEvent.click(view.getByTestId('button-group__overflow-trigger'))
    await waitFor(() => expect(menuItems().length).toBe(1))
    const row = menuItems()[0]!
    expect(row.getAttribute('aria-disabled')).toBe('true')
    expect(row.getAttribute('aria-busy')).toBe('true')
    expect(row.querySelector('[data-slot="spinner"]')).toBeTruthy()
    await fireEvent.click(row)
    expect(view.emitted('click')).toBeUndefined()
    expect(view.getByTestId('button-group__overflow-trigger')).toHaveAttribute(
      'aria-expanded',
      'true'
    )
  })

  it('leaves an arrow pressed with Alt, Ctrl or Meta to the browser', async () => {
    const view = render(ButtonGroup, { props: { items, ariaLabel: 'Actions' } })
    const [copy] = buttons(view.getByRole('toolbar'))
    copy!.focus()
    for (const modifier of ['altKey', 'ctrlKey', 'metaKey']) {
      const notPrevented = await fireEvent.keyDown(copy!, { key: 'ArrowLeft', [modifier]: true })
      expect(notPrevented).not.toBe(false)
      expect(document.activeElement).toBe(copy)
    }
  })

  describe('disabledReason', () => {
    const reason = 'Only an owner can do this.'
    const blocked: ButtonGroupItem[] = [
      { id: 'copy', label: 'Copy', icon: 'az az-copy' },
      {
        id: 'archive',
        label: 'Archive',
        icon: 'az az-inbox',
        disabled: true,
        disabledReason: reason
      },
      {
        id: 'pin',
        type: 'toggle',
        label: 'Pin',
        icon: 'az az-star',
        disabled: true,
        disabledReason: reason
      },
      {
        id: 'export',
        type: 'menu',
        label: 'Export',
        icon: 'az az-file-export',
        disabled: true,
        disabledReason: reason,
        options: [{ id: 'csv', label: 'As CSV' }]
      }
    ]

    it('keeps a disabled item in the roving order with its reason and blocks it', async () => {
      const view = render(ButtonGroup, { props: { items: blocked, ariaLabel: 'Actions' } })
      const controls = buttons(view.getByRole('toolbar'))
      controls[0]!.focus()
      for (const control of controls.slice(1)) {
        await fireEvent.keyDown(document.activeElement!, { key: 'ArrowRight' })
        expect(document.activeElement).toBe(control)
        await waitFor(() => expect(control.tabIndex).toBe(0))
        expect(control.getAttribute('aria-disabled')).toBe('true')
        expect(control.getAttribute('title')).toBe(reason)
        await waitFor(() => {
          const id = control.getAttribute('aria-describedby') ?? ''
          expect(document.getElementById(id)?.textContent).toContain(reason)
        })
        await fireEvent.click(control)
      }
      expect(view.emitted('click')).toBeUndefined()
      expect(view.emitted('toggle')).toBeUndefined()
      expect(menuItems()).toHaveLength(0)
      await expectNoA11yViolations(view.container)
    })

    it('carries the reason onto the overflow rows, a menu passing its own to its options', async () => {
      const view = render(ButtonGroup, {
        props: { items: blocked, ariaLabel: 'Actions', visibleCount: 1 }
      })
      await fireEvent.click(view.getByTestId('button-group__overflow-trigger'))
      await waitFor(() => expect(menuItems().length).toBe(3))
      expect(menuItems().map((row) => row.getAttribute('title'))).toEqual([reason, reason, reason])
    })

    it('carries the reason of one menu option', async () => {
      const view = render(ButtonGroup, {
        props: {
          items: [
            {
              id: 'export',
              type: 'menu',
              label: 'Export',
              icon: 'az az-file-export',
              options: [
                { id: 'csv', label: 'As CSV' },
                { id: 'json', label: 'As JSON', disabled: true, disabledReason: reason }
              ]
            }
          ],
          ariaLabel: 'Actions'
        }
      })
      await fireEvent.click(buttons(view.getByRole('toolbar'))[0]!)
      await waitFor(() => expect(menuItems().length).toBe(2))
      expect(menuItems().map((row) => row.getAttribute('title'))).toEqual([null, reason])
    })
  })

  it('uses the overflowLabel override', () => {
    const view = render(ButtonGroup, {
      props: { items, ariaLabel: 'Actions', visibleCount: 0, overflowLabel: 'Options' }
    })
    expect(buttons(view.getByRole('toolbar')).map((b) => b.getAttribute('aria-label'))).toEqual([
      'Options'
    ])
  })

  it('defaults to the large action size', () => {
    const view = render(ButtonGroup, { props: { items, ariaLabel: 'Actions' } })
    expect(view.getByRole('toolbar').getAttribute('data-size')).toBe('large')
  })

  it('widens every button to the 44px touch floor on a coarse pointer', () => {
    const view = render(WithOverflow)
    expect(view.getByRole('toolbar').className).toContain(
      'pointer-coarse:[&_[data-slot=button-group-item]]:min-w-11'
    )
  })

  it('maps variant and size onto the buttons', () => {
    const view = render(ButtonGroup, {
      props: { items, ariaLabel: 'Actions', variant: 'outline', size: 'small' }
    })
    const root = view.getByRole('toolbar')
    expect(root.getAttribute('data-variant')).toBe('outline')
    expect(root.getAttribute('data-size')).toBe('small')
    expect(buttons(root)[0]!.className).toContain('size-(--height-control-sm)')
  })

  it('turns every button ghost when the variant is contained', () => {
    const view = render(ButtonGroup, {
      props: { items, ariaLabel: 'Actions', variant: 'contained' }
    })
    const root = view.getByRole('toolbar')
    expect(root.getAttribute('data-variant')).toBe('contained')
    const controls = buttons(root)
    expect(controls).toHaveLength(items.length)
    expect(controls.map((b) => b.getAttribute('data-variant'))).toEqual([
      'ghost',
      'ghost',
      'ghost',
      'ghost'
    ])
  })

  it('renders the examples without axe violations', async () => {
    for (const example of [Default, Outline, Sizes, WithOverflow, Contained]) {
      const { container, unmount } = render(example)
      await expectNoA11yViolations(container)
      unmount()
    }
  })

  it.each([
    ['Default', Default, 'ghost'],
    ['Outline', Outline, 'outline']
  ])('renders exactly the variant its name says in the %s example', (_, example, variant) => {
    const toolbars = render(example).getAllByRole('toolbar')
    expect(toolbars).toHaveLength(1)
    expect(toolbars[0]!.getAttribute('data-variant')).toBe(variant)
  })

  it('renders the whole scale in order in the Sizes example', () => {
    const toolbars = render(Sizes).getAllByRole('toolbar')
    expect(toolbars.map((toolbar) => toolbar.getAttribute('data-size'))).toEqual([
      'small',
      'medium',
      'large'
    ])
  })

  describe('accessible name', () => {
    it('takes its name from the kebab aria-label attribute a template writes', () => {
      const { getByRole } = render({
        components: { ButtonGroup },
        data: () => ({ items }),
        template: '<ButtonGroup :items="items" aria-label="Editor actions" />'
      })

      expect(getByRole('toolbar', { name: 'Editor actions' })).toHaveAttribute(
        'aria-label',
        'Editor actions'
      )
    })

    it('takes a bound :aria-label and follows its changes', async () => {
      const { getByRole, getByTestId } = render({
        components: { ButtonGroup },
        data: () => ({ items, surface: 'Editor' }),
        template: `
        <div>
          <ButtonGroup :items="items" :aria-label="surface + ' actions'" />
          <button type="button" data-testid="rename" @click="surface = 'Preview'">rename</button>
        </div>
      `
      })

      expect(getByRole('toolbar', { name: 'Editor actions' })).toBeTruthy()
      await fireEvent.click(getByTestId('rename'))
      expect(getByRole('toolbar', { name: 'Preview actions' })).toBeTruthy()
    })

    it('renders no empty aria-label when aria-labelledby names it', async () => {
      const { getByRole, container } = render({
        components: { ButtonGroup },
        data: () => ({ items }),
        template: `
        <div>
          <h2 id="records-title">Records</h2>
          <ButtonGroup :items="items" aria-labelledby="records-title" />
        </div>
      `
      })

      const toolbar = getByRole('toolbar', { name: 'Records' })
      expect(toolbar).not.toHaveAttribute('aria-label')
      expect(toolbar).toHaveAttribute('aria-labelledby', 'records-title')
      await expectNoA11yViolations(container)
    })
  })
})

describeToolbarPattern(Default)
