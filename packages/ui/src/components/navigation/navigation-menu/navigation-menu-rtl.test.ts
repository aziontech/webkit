import '../../../test/reflow.css'

import { fireEvent, render, waitFor } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { defineComponent } from 'vue'

import { parkPointerForTest } from '../../../test/park-pointer'
import NavigationMenu from './navigation-menu.vue'
import NavigationMenuItem from './navigation-menu-item.vue'
import NavigationMenuLink from './navigation-menu-link.vue'
import NavigationMenuList from './navigation-menu-list.vue'
import NavigationMenuTrigger from './navigation-menu-trigger.vue'
import NavigationMenuArrow from './parts/navigation-menu-arrow.vue'

const arrowIn = (dir: 'ltr' | 'rtl') => {
  const host = document.createElement('div')
  host.setAttribute('dir', dir)
  document.body.appendChild(host)
  const view = render(NavigationMenuArrow, { container: host })
  const arrow = view.getByTestId('navigation-menu-arrow')
  arrow.setAttribute('data-side', 'bottom')
  return { arrow, host }
}

describe('NavigationMenu', () => {
  describe('the Viewport arrow in a right-to-left subtree (styled)', () => {
    it('keeps its visible corner pointing at the trigger by flipping on the inline axis', () => {
      const ltr = arrowIn('ltr')
      const ltrStyle = getComputedStyle(ltr.arrow)
      expect(ltrStyle.borderRightWidth).toBe('0px')
      expect(ltrStyle.scale).toBe('none')
      ltr.host.remove()

      const rtl = arrowIn('rtl')
      const rtlStyle = getComputedStyle(rtl.arrow)
      expect(rtlStyle.borderLeftWidth).toBe('0px')
      expect(rtlStyle.scale).toBe('-1 1')
      rtl.host.remove()
    })
  })

  describe('the list highlight when the text direction changes (styled)', () => {
    it('moves back onto its item after the subtree flips to right-to-left', async () => {
      const host = document.createElement('div')
      host.setAttribute('dir', 'ltr')
      host.style.width = '900px'
      document.body.appendChild(host)
      const view = render(
        defineComponent({
          components: {
            NavigationMenu,
            NavigationMenuItem,
            NavigationMenuList,
            NavigationMenuTrigger
          },
          template: `<NavigationMenu aria-label="Primary" class="w-full"><NavigationMenuList class="w-full">
            <NavigationMenuItem><NavigationMenuTrigger href="https://example.com/a">Foundations</NavigationMenuTrigger></NavigationMenuItem>
            <NavigationMenuItem><NavigationMenuTrigger href="https://example.com/b">Components</NavigationMenuTrigger></NavigationMenuItem>
            <NavigationMenuItem><NavigationMenuTrigger href="https://example.com/c">Brand</NavigationMenuTrigger></NavigationMenuItem>
          </NavigationMenuList></NavigationMenu>`
        }),
        { container: host }
      )
      const first = view.getByRole('link', { name: 'Foundations' })
      const selector = view.getByTestId('navigation-menu-list__selector')
      await fireEvent.pointerEnter(first)
      const onItem = () =>
        Math.abs(selector.getBoundingClientRect().left - first.getBoundingClientRect().left)
      await waitFor(() => expect(onItem()).toBeLessThanOrEqual(1))

      await new Promise((resolve) => setTimeout(resolve, 300))
      const ltrLeft = first.getBoundingClientRect().left
      host.setAttribute('dir', 'rtl')
      await waitFor(() => expect(first.getBoundingClientRect().left).toBeGreaterThan(ltrLeft + 100))
      await waitFor(() => expect(onItem()).toBeLessThanOrEqual(1))
      host.remove()
    })

    it('stays on its item after an earlier item grows', async () => {
      await parkPointerForTest()
      const view = render(
        defineComponent({
          components: {
            NavigationMenu,
            NavigationMenuItem,
            NavigationMenuLink,
            NavigationMenuList
          },
          props: { first: { type: String, default: 'One' } },
          template: `<NavigationMenu aria-label="Primary" class="w-full"><NavigationMenuList>
            <NavigationMenuItem><NavigationMenuLink href="https://example.com/a">{{ first }}</NavigationMenuLink></NavigationMenuItem>
            <NavigationMenuItem><NavigationMenuLink href="https://example.com/b" active>Pricing</NavigationMenuLink></NavigationMenuItem>
          </NavigationMenuList></NavigationMenu>`
        })
      )
      const current = view.getByRole('link', { name: 'Pricing' })
      const selector = view.getByTestId('navigation-menu-list__selector')
      const offset = () =>
        Math.abs(selector.getBoundingClientRect().left - current.getBoundingClientRect().left)
      await waitFor(() => expect(offset()).toBeLessThanOrEqual(1))
      const before = current.getBoundingClientRect().left
      await view.rerender({ first: 'A longer first item' })
      expect(current.getBoundingClientRect().left).toBeGreaterThan(before + 20)
      await waitFor(() => expect(offset()).toBeLessThanOrEqual(1))
    })
  })
})
