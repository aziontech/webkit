import '../../../test/reflow.css'

import userEvent from '@testing-library/user-event'
import { fireEvent, render } from '@testing-library/vue'
import axe from 'axe-core'
import { describe, expect, it, onTestFinished, vi } from 'vitest'
import { page, userEvent as pointer } from 'vitest/browser'
import { defineComponent, h, nextTick, ref } from 'vue'

import CollapsibleExample from '../../../../examples/search-trigger/collapsible.vue'
import DefaultExample from '../../../../examples/search-trigger/default.vue'
import DisabledExample from '../../../../examples/search-trigger/disabled.vue'
import DisabledReasonExample from '../../../../examples/search-trigger/disabled-reason.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { LOCALES } from '../../../test/locales'
import ConfigProvider from '../../layout/config-provider/config-provider.vue'
import Command from '../../overlay/command/command.vue'
import IconButton from '../icon-button/icon-button.vue'
import SearchTrigger from './search-trigger.vue'

describe('SearchTrigger', () => {
  describe('basics', () => {
    it('renders a button with the fallback data-testid and the catalog label', () => {
      const { getByTestId, getByRole } = render(SearchTrigger)
      const root = getByTestId('search-trigger')
      expect(root.tagName).toBe('BUTTON')
      expect(root).toHaveAttribute('type', 'button')
      expect(getByRole('button', { name: 'Search' })).toBe(root)
      expect(getByTestId('search-trigger__label')).toMatchTextContent('Search')
    })

    it('lets a consumer override data-testid and derives the part ids from it', () => {
      const { getByTestId } = render(SearchTrigger, { attrs: { 'data-testid': 'top-search' } })
      expect(getByTestId('top-search')).toBeTruthy()
      expect(getByTestId('top-search__icon')).toHaveAttribute('aria-hidden', 'true')
      expect(getByTestId('top-search__shortcut')).toBeTruthy()
    })

    it('uses the label prop as visible text and accessible name', () => {
      const { getByRole, getByTestId } = render(SearchTrigger, { props: { label: 'Search docs' } })
      expect(getByRole('button', { name: 'Search docs' })).toBeTruthy()
      expect(getByTestId('search-trigger__label')).toMatchTextContent('Search docs')
    })

    it('announces the shortcut and hides the keycap from the accessible name', () => {
      const { getByTestId } = render(SearchTrigger)
      expect(getByTestId('search-trigger')).toHaveAttribute('aria-keyshortcuts', 'Meta+K Control+K')
      const keycap = getByTestId('search-trigger__shortcut')
      expect(keycap.tagName).toBe('KBD')
      expect(keycap).toHaveAttribute('aria-hidden', 'true')
      expect(keycap).toMatchTextContent('K')
    })

    it('drops the keycap on a coarse pointer, where no keyboard is at hand', () => {
      const { getByTestId } = render(SearchTrigger)
      expect(getByTestId('search-trigger__shortcut').classList).toContain('pointer-coarse:hidden!')
    })

    it('maps another shortcut key and drops the keycap when shortcut is empty', () => {
      const slash = render(SearchTrigger, { props: { shortcut: 'p' } })
      expect(slash.getByTestId('search-trigger')).toHaveAttribute(
        'aria-keyshortcuts',
        'Meta+P Control+P'
      )
      expect(slash.getByTestId('search-trigger__shortcut')).toMatchTextContent('P')
      slash.unmount()
      const none = render(SearchTrigger, { props: { shortcut: '' } })
      expect(none.getByTestId('search-trigger')).not.toHaveAttribute('aria-keyshortcuts')
      expect(none.queryByTestId('search-trigger__shortcut')).toBeNull()
    })

    it('maps collapsible to data-collapsible', () => {
      const off = render(SearchTrigger)
      expect(off.getByTestId('search-trigger')).toHaveAttribute('data-collapsible', 'false')
      off.unmount()
      const on = render(SearchTrigger, { props: { collapsible: true } })
      expect(on.getByTestId('search-trigger')).toHaveAttribute('data-collapsible', 'true')
      expect(on.getByRole('button', { name: 'Search' })).toBeTruthy()
    })

    it('keeps an invisible coarse-pointer hit area inside the button', () => {
      const { getByTestId } = render(SearchTrigger, { props: { collapsible: true } })
      const root = getByTestId('search-trigger')
      const target = root.querySelector('[data-slot="touch-target"]')
      expect(target).not.toBeNull()
      expect(target).toHaveAttribute('aria-hidden', 'true')
      expect(target).toBeEmptyDOMElement()
    })

    it('wraps only the collapsible trigger in a tooltip', () => {
      const plain = render(SearchTrigger)
      expect(plain.queryByTestId('search-trigger__tooltip')).toBeNull()
      plain.unmount()
      const folding = render(SearchTrigger, { props: { collapsible: true } })
      const wrapper = folding.getByTestId('search-trigger__tooltip')
      expect(wrapper.contains(folding.getByTestId('search-trigger'))).toBe(true)
    })

    const settle = () =>
      new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))

    it('shows the label as a tooltip on focus only while folded', async () => {
      const { getByTestId } = render(SearchTrigger, {
        props: { collapsible: true, label: 'Search docs' }
      })
      const button = getByTestId('search-trigger')
      const label = getByTestId('search-trigger__label')
      button.style.width = '224px'
      label.style.display = 'inline'
      await settle()
      button.focus()
      await nextTick()
      expect(document.body.querySelector('[role="tooltip"]')).toBeNull()
      button.blur()
      label.style.display = 'none'
      button.style.width = '32px'
      await settle()
      button.focus()
      await nextTick()
      const tip = document.body.querySelector('[role="tooltip"]')
      expect(tip).toMatchTextContent('Search docs')
      expect(button.getAttribute('aria-describedby')).toBe(tip?.id)
      button.blur()
    })

    it('keeps the folded tooltip closed while disabled', async () => {
      const { getByTestId } = render(SearchTrigger, {
        props: { collapsible: true, disabled: true }
      })
      getByTestId('search-trigger__label').style.display = 'none'
      getByTestId('search-trigger').style.width = '32px'
      await settle()
      getByTestId('search-trigger__tooltip').dispatchEvent(
        new FocusEvent('focusin', { bubbles: true })
      )
      await nextTick()
      expect(document.body.querySelector('[role="tooltip"]')).toBeNull()
    })

    it('emits open with the MouseEvent on pointer, Enter and Space', async () => {
      const user = userEvent.setup()
      const { getByRole, emitted } = render(SearchTrigger)
      const button = getByRole('button', { name: 'Search' })
      await user.click(button)
      button.focus()
      await user.keyboard('{Enter}')
      await user.keyboard(' ')
      const clicks = emitted('open') as [MouseEvent][]
      expect(clicks).toHaveLength(3)
      expect(clicks[0][0]).toBeInstanceOf(MouseEvent)
    })

    it('does not emit open and leaves the tab order when disabled', async () => {
      const user = userEvent.setup()
      const { getByTestId, emitted } = render(SearchTrigger, { props: { disabled: true } })
      const root = getByTestId('search-trigger')
      expect(root).toBeDisabled()
      expect(root).toHaveAttribute('data-disabled')
      await user.click(root)
      await user.tab()
      expect(document.activeElement).not.toBe(root)
      expect(emitted('open')).toBeUndefined()
    })

    it('stays in the tab order with a disabled reason, shows it as the title and does not emit open', async () => {
      const user = userEvent.setup()
      const { getByTestId, emitted } = render(SearchTrigger, {
        props: { disabled: true, disabledReason: 'Search is indexing' }
      })
      const root = getByTestId('search-trigger')
      expect(root.hasAttribute('disabled')).toBe(false)
      expect(root).toHaveAttribute('aria-disabled', 'true')
      expect(root).toHaveAttribute('title', 'Search is indexing')
      expect(root).toHaveAttribute('data-disabled')
      await user.tab()
      expect(document.activeElement).toBe(root)
      await user.keyboard('{Enter}')
      await user.click(root)
      expect(emitted('open')).toBeUndefined()
    })

    const press = (init: globalThis.KeyboardEventInit) => {
      const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init })
      document.body.dispatchEvent(event)
      return event
    }

    it('binds Ctrl+K and ⌘K on the window and emits open with the KeyboardEvent', () => {
      const { emitted, unmount } = render(SearchTrigger)
      const ctrl = press({ key: 'k', ctrlKey: true })
      const meta = press({ key: 'K', metaKey: true })
      press({ key: 'k' })
      press({ key: 'k', ctrlKey: true, shiftKey: true })
      const opens = emitted('open') as [KeyboardEvent][]
      expect(opens).toHaveLength(2)
      expect(opens[0][0]).toBe(ctrl)
      expect(ctrl.defaultPrevented).toBe(true)
      expect(meta.defaultPrevented).toBe(true)
      unmount()
      expect(press({ key: 'k', ctrlKey: true }).defaultPrevented).toBe(false)
    })

    it('leaves the shortcut alone when disabled or when shortcut is empty', () => {
      const off = render(SearchTrigger, { props: { disabled: true } })
      const a = press({ key: 'k', ctrlKey: true })
      expect(off.emitted('open')).toBeUndefined()
      expect(a.defaultPrevented).toBe(false)
      off.unmount()
      const none = render(SearchTrigger, { props: { shortcut: '' } })
      press({ key: 'k', ctrlKey: true })
      expect(none.emitted('open')).toBeUndefined()
    })

    it('stands down when a mounted Command claims the same shortcut', async () => {
      const Both = defineComponent({
        setup() {
          const open = ref(false)
          return () => [
            h(SearchTrigger, { onOpen: () => (open.value = true) }),
            h(Command, { open: open.value, 'onUpdate:open': (v: boolean) => (open.value = v) })
          ]
        }
      })
      const { emitted } = render(Both)
      await nextTick()
      press({ key: 'k', ctrlKey: true })
      await nextTick()
      expect(document.body.querySelector('[role="dialog"]')).not.toBeNull()
      expect(emitted('open')).toBeUndefined()
      press({ key: 'k', ctrlKey: true })
      await nextTick()
      expect(emitted('open')).toBeUndefined()
    })

    it('opens the Command palette from the Default example', async () => {
      const user = userEvent.setup()
      const { getByRole } = render(DefaultExample)
      await user.click(getByRole('button', { name: 'Search' }))
      expect(document.body.querySelector('[role="dialog"]')).not.toBeNull()
    })

    it('draws the magnifier at the medium IconButton glyph size (A8-V-Layout-1-4)', () => {
      const { getByTestId } = render({
        setup: () => () =>
          h('div', { class: 'flex' }, [
            h(SearchTrigger, { collapsible: true }),
            h(IconButton, { icon: 'az az-menu', size: 'medium', ariaLabel: 'Menu' })
          ])
      })
      const glyph = getByTestId('search-trigger__icon').querySelector('i')!
      const neighbour = getByTestId('icon-button').querySelector('i')!
      expect(getComputedStyle(glyph).fontSize).toBe(getComputedStyle(neighbour).fontSize)
    })

    it('draws the field outline on the field form and the button outline when folded (CR-ACT-2)', async () => {
      const park = document.createElement('div')
      park.dataset['testid'] = 'pointer-park'
      park.style.cssText =
        'position: fixed; right: 0; bottom: 0; width: 4px; height: 4px; z-index: 2147483647'
      document.body.append(park)
      onTestFinished(() => park.remove())
      await pointer.hover(park)

      const sentinels = '--border-input: rgb(255, 0, 3); --border-default: rgb(255, 0, 1)'
      const inContainer = (width: string, collapsible: boolean) =>
        render({
          setup: () => () =>
            h('div', { style: `container-type: inline-size; width: ${width}; ${sentinels}` }, [
              h(SearchTrigger, { collapsible })
            ])
        })
      const outline = (element: HTMLElement) => getComputedStyle(element).borderTopColor

      const field = inContainer('320px', false)
      await settle()
      const wide = field.getByTestId('search-trigger')
      expect(wide).not.toHaveAttribute('data-folded')
      await vi.waitFor(() => expect(outline(wide)).toBe('rgb(255, 0, 3)'))
      field.unmount()

      const folding = inContainer('320px', true)
      await settle()
      const square = folding.getByTestId('search-trigger')
      expect(square).toHaveAttribute('data-folded')
      await vi.waitFor(() => expect(outline(square)).toBe('rgb(255, 0, 1)'))
      folding.unmount()

      const roomy = inContainer('960px', true)
      await settle()
      const unfolded = roomy.getByTestId('search-trigger')
      expect(unfolded).not.toHaveAttribute('data-folded')
      await vi.waitFor(() => expect(outline(unfolded)).toBe('rgb(255, 0, 3)'))
    })

    it('shows the full field in the wide Collapsible row on a phone (A8-V-Action-1-1)', async () => {
      await page.viewport(390, 844)
      try {
        const { getByRole } = render(CollapsibleExample)
        const wide = getByRole('button', { name: 'Search docs' })
        const narrow = getByRole('button', { name: 'Search' })
        expect(narrow.getBoundingClientRect().width).toBe(32)
        expect(wide.getBoundingClientRect().width).toBeGreaterThan(32)
      } finally {
        await page.viewport(414, 896)
      }
    })

    it('renders the Collapsible and Disabled examples', async () => {
      const collapsible = render(CollapsibleExample)
      const wide = collapsible.getByRole('button', { name: 'Search docs' })
      expect(wide.hasAttribute('aria-keyshortcuts')).toBe(false)
      await fireEvent.click(wide)
      expect(collapsible.getByTestId('search-trigger-collapsible__opened').textContent).toContain(
        'Opened: Wide trigger'
      )
      collapsible.unmount()
      const disabled = render(DisabledExample)
      expect(disabled.getByRole('button', { name: 'Search' })).toBeDisabled()
    })

    it('keeps the DisabledReason example focusable with its reason', async () => {
      const reason = 'Search is available once the docs finish indexing.'
      const view = render(DisabledReasonExample)
      const button = view.getByRole('button', { name: 'Search' })
      expect(button.hasAttribute('disabled')).toBe(false)
      expect(button).toHaveAttribute('aria-disabled', 'true')
      expect(button).toHaveAttribute('title', reason)
      expect(button).toHaveAccessibleDescription(reason)
      await expectNoA11yViolations(view.container)
    })

    it('reads the label from the provider locale', () => {
      const InProvider = defineComponent({
        setup: () => () =>
          h(
            ConfigProvider,
            { catalogs: LOCALES, locale: 'pt-BR' },
            { default: () => h(SearchTrigger) }
          )
      })
      const { getByRole } = render(InProvider)
      expect(getByRole('button', { name: 'Buscar' })).toBeTruthy()
    })

    it('renders under dir="rtl" with the same name and shortcut', () => {
      const InRtl = defineComponent({
        setup: () => () => h('div', { dir: 'rtl' }, [h(SearchTrigger)])
      })
      const { getByRole } = render(InRtl)
      expect(getByRole('button', { name: 'Search' })).toHaveAttribute(
        'aria-keyshortcuts',
        'Meta+K Control+K'
      )
    })

    it('has no axe violations in the default, collapsible and disabled renders', async () => {
      const a = render(SearchTrigger)
      await expectNoA11yViolations(a.container)
      a.unmount()
      const b = render(SearchTrigger, { props: { collapsible: true } })
      await expectNoA11yViolations(b.container)
      b.unmount()
      const c = render(SearchTrigger, { props: { disabled: true } })
      await expectNoA11yViolations(c.container)
    })

    const labelInName = async (container: Element) => {
      const results = await axe.run(container, {
        runOnly: { type: 'rule', values: ['label-content-name-mismatch'] }
      })
      return results.violations
    }

    it('names the button from its visible label, so the label is in the name (2.5.3)', async () => {
      const plain = render(SearchTrigger)
      const button = plain.getByTestId('search-trigger')
      expect(button).not.toHaveAttribute('aria-label')
      expect(plain.getByTestId('search-trigger__name')).toMatchTextContent('Search')
      expect(plain.getByTestId('search-trigger__label')).toHaveAttribute('aria-hidden', 'true')
      expect(button).toHaveAttribute('aria-keyshortcuts', 'Meta+K Control+K')
      expect(plain.getByRole('button', { name: 'Search' })).toBe(button)
      expect(await labelInName(plain.container)).toEqual([])
      plain.unmount()
      const folding = render(SearchTrigger, { props: { collapsible: true, label: 'Search docs' } })
      folding.getByTestId('search-trigger__label').style.display = 'none'
      expect(folding.getByRole('button', { name: 'Search docs' })).toBeTruthy()
      expect(await labelInName(folding.container)).toEqual([])
    })

    it('lets a consumer aria-label win over the label', () => {
      const { getByRole } = render(SearchTrigger, {
        attrs: { 'aria-label': 'Search Ctrl K projects' }
      })
      expect(getByRole('button', { name: 'Search Ctrl K projects' })).toBeTruthy()
    })
  })

  describe('on a page with two triggers', () => {
    it('emits open from one trigger only for one Cmd+K', async () => {
      let opened = 0
      const view = render({
        components: { SearchTrigger },
        template: '<div><SearchTrigger @open="count" /><SearchTrigger @open="count" /></div>',
        setup: () => ({ count: () => (opened += 1) })
      })
      await userEvent.keyboard('{Meta>}k{/Meta}')
      expect(opened).toBe(1)
      view.unmount()
    })

    it('renders a consumer class once on the button', () => {
      const { getByTestId } = render(SearchTrigger, { attrs: { class: 'ms-auto' } })
      const classes = getByTestId('search-trigger').className.split(/\s+/)
      expect(classes.filter((name) => name === 'ms-auto')).toHaveLength(1)
    })
  })
})
