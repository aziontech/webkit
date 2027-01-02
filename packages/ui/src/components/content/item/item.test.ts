import '../../../test/reflow.css'

import { fireEvent, render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'

import Default from '../../../../examples/item/default.vue'
import Groups from '../../../../examples/item/groups.vue'
import Inline from '../../../../examples/item/inline.vue'
import Muted from '../../../../examples/item/muted.vue'
import Option from '../../../../examples/item/option.vue'
import Outline from '../../../../examples/item/outline.vue'
import Sizes from '../../../../examples/item/sizes.vue'
import WithAvatar from '../../../../examples/item/with-avatar.vue'
import WithIconMedia from '../../../../examples/item/with-icon-media.vue'
import WithImageMedia from '../../../../examples/item/with-image-media.vue'
import WithLink from '../../../../examples/item/with-link.vue'
import WithList from '../../../../examples/item/with-list.vue'
import WithListLinks from '../../../../examples/item/with-list-links.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { useItemContext } from './composables/use-item-context'
import Item from './index'

describe('Item', () => {
  describe('composition', () => {
    describe('compound dot-notation resolves (index.ts Object.assign)', () => {
      it.each([
        ['Group', 'ItemGroup'],
        ['Separator', 'ItemSeparator'],
        ['Media', 'ItemMedia'],
        ['Content', 'ItemContent'],
        ['Title', 'ItemTitle'],
        ['Description', 'ItemDescription'],
        ['Actions', 'ItemActions'],
        ['Header', 'ItemHeader'],
        ['Footer', 'ItemFooter']
      ])('Item.%s is the %s component', (key, name) => {
        const sub = (Item as unknown as Record<string, { name?: string }>)[key]
        expect(sub).toBeTruthy()
        expect(sub.name).toBe(name)
      })
    })

    describe('root rendering (grounded in item.vue template)', () => {
      it('renders a <div data-slot="item"> carrying the default testid and data-variant/data-size', () => {
        const { getByTestId } = render(Item, {
          slots: { default: '<span data-testid="child">x</span>' }
        })
        const root = getByTestId('item')
        expect(root.tagName).toBe('DIV')
        expect(root.getAttribute('data-slot')).toBe('item')
        expect(root.getAttribute('data-variant')).toBe('default')
        expect(root.getAttribute('data-size')).toBe('medium')
      })

      it('reflects variant and size props on the root data-* attributes', () => {
        const { getByTestId } = render(Item, {
          props: { variant: 'outline', size: 'small' },
          slots: { default: '<span>y</span>' }
        })
        const root = getByTestId('item')
        expect(root.getAttribute('data-variant')).toBe('outline')
        expect(root.getAttribute('data-size')).toBe('small')
      })

      it('renders default slot content inside the root wrapper', () => {
        const { getByTestId } = render(Item, {
          slots: { default: '<span data-testid="inner">hello</span>' }
        })
        const root = getByTestId('item')
        const inner = getByTestId('inner')
        expect(root.contains(inner)).toBe(true)
        expect(inner.textContent).toBe('hello')
      })
    })

    describe('test ids of the parts', () => {
      it('derives every sub-component testid from the root context testId (default)', () => {
        const Tree = {
          components: {
            Item,
            IContent: Item.Content,
            ITitle: Item.Title,
            IDescription: Item.Description,
            IActions: Item.Actions,
            IMedia: Item.Media,
            ISeparator: Item.Separator,
            IHeader: Item.Header,
            IFooter: Item.Footer
          },
          template: `
          <Item>
            <IMedia><span>M</span></IMedia>
            <IContent>
              <IHeader><span>H</span></IHeader>
              <ITitle>Title</ITitle>
              <IDescription>Desc</IDescription>
              <IFooter><span>F</span></IFooter>
            </IContent>
            <IActions><button>Go</button></IActions>
            <ISeparator />
          </Item>
        `
        }
        const { getByTestId } = render(Tree)

        expect(getByTestId('item-media').getAttribute('data-slot')).toBe('item-media')
        expect(getByTestId('item-content').getAttribute('data-slot')).toBe('item-content')
        expect(getByTestId('item-header').getAttribute('data-slot')).toBe('item-header')
        expect(getByTestId('item-title').getAttribute('data-slot')).toBe('item-title')
        expect(getByTestId('item-description').getAttribute('data-slot')).toBe('item-description')
        expect(getByTestId('item-footer').getAttribute('data-slot')).toBe('item-footer')
        expect(getByTestId('item-actions').getAttribute('data-slot')).toBe('item-actions')
        expect(getByTestId('item-separator').getAttribute('data-slot')).toBe('item-separator')
      })

      it('keeps every part on its own test id under a consumer root testId', () => {
        const Tree = {
          components: {
            Item,
            IContent: Item.Content,
            ITitle: Item.Title,
            IDescription: Item.Description,
            ISeparator: Item.Separator
          },
          template: `
          <Item data-testid="row-1">
            <IContent>
              <ITitle>T</ITitle>
              <IDescription>D</IDescription>
            </IContent>
            <ISeparator />
          </Item>
        `
        }
        const { getByTestId, queryByTestId } = render(Tree)

        expect(getByTestId('row-1').getAttribute('data-slot')).toBe('item')
        expect(getByTestId('item-content')).toBeTruthy()
        expect(getByTestId('item-title')).toBeTruthy()
        expect(getByTestId('item-description')).toBeTruthy()
        expect(getByTestId('item-separator')).toBeTruthy()
        expect(queryByTestId('item')).toBeNull()
      })

      it('keeps its own test id when a sub-component is used with no root context', () => {
        const { getByTestId } = render(Item.Separator)
        expect(getByTestId('item-separator').getAttribute('role')).toBe('separator')
      })
    })

    describe('sub-component anatomy (roles / tags / props grounded in each .vue)', () => {
      it('ItemGroup renders role="list"', () => {
        const { getByRole, getByTestId } = render(Item.Group, {
          slots: { default: '<span>row</span>' }
        })
        expect(getByRole('list')).toBe(getByTestId('item-group'))
      })

      it('ItemSeparator renders role="separator"', () => {
        const { getByRole } = render(Item.Separator)
        expect(getByRole('separator')).toBeTruthy()
      })

      it('ItemDescription renders a <p> element', () => {
        const { getByTestId } = render(Item.Description, {
          slots: { default: 'A description' }
        })
        const el = getByTestId('item-description')
        expect(el.tagName).toBe('P')
        expect(el.textContent).toBe('A description')
      })

      it('ItemMedia defaults data-type to "default"', () => {
        const { getByTestId } = render(Item.Media, {
          slots: { default: '<span>m</span>' }
        })
        expect(getByTestId('item-media').getAttribute('data-type')).toBe('default')
      })

      it.each([['icon'], ['image']] as const)(
        'ItemMedia reflects type="%s" on data-type',
        (variant) => {
          const { getByTestId } = render(Item.Media, {
            props: { type: variant },
            slots: { default: '<span>m</span>' }
          })
          expect(getByTestId('item-media').getAttribute('data-type')).toBe(variant)
        }
      )
    })

    describe('href and clickable — the row renders its own interactive root', () => {
      it('renders an anchor root carrying href, data-slot, data-variant and data-size', () => {
        const { getByTestId } = render(Item, {
          props: { href: 'https://example.com/docs', variant: 'outline', size: 'small' },
          slots: { default: 'Docs' }
        })
        const root = getByTestId('item')
        expect(root.tagName).toBe('A')
        expect(root.getAttribute('href')).toBe('https://example.com/docs')
        expect(root.getAttribute('data-slot')).toBe('item')
        expect(root.getAttribute('data-variant')).toBe('outline')
        expect(root.getAttribute('data-size')).toBe('small')
        expect(root.hasAttribute('type')).toBe(false)
      })

      it('renders a button root with type=button when clickable and fires the bound click', async () => {
        let clicks = 0
        const { getByTestId } = render(Item, {
          props: { clickable: true },
          attrs: { onClick: () => (clicks += 1) },
          slots: { default: 'Pick' }
        })
        const root = getByTestId('item')
        expect(root.tagName).toBe('BUTTON')
        expect(root.getAttribute('type')).toBe('button')
        expect(root.hasAttribute('href')).toBe(false)
        await fireEvent.click(root)
        expect(clicks).toBe(1)
      })

      it('forwards aria-pressed to the button root of a clickable row of any variant', () => {
        const { getByRole } = render(Item, {
          props: { clickable: true, size: 'small' },
          attrs: { 'aria-pressed': 'true' },
          slots: { default: 'Chosen' }
        })
        const root = getByRole('button', { name: 'Chosen', pressed: true })
        expect(root.getAttribute('data-variant')).toBe('default')
        expect(root.hasAttribute('data-selected')).toBe(false)
      })

      it('fills a pressed, selected or checked outline row with the selected surface', () => {
        const probe = document.createElement('div')
        probe.style.backgroundColor = 'var(--bg-selected)'
        document.body.appendChild(probe)
        const selected = getComputedStyle(probe).backgroundColor
        probe.remove()
        const fill = (attrs: Record<string, string>) => {
          const view = render(Item, {
            props: { clickable: true, variant: 'outline' },
            attrs,
            slots: { default: 'Row' }
          })
          const color = getComputedStyle(view.getByTestId('item')).backgroundColor
          view.unmount()
          return color
        }
        expect(fill({ 'aria-pressed': 'false' })).not.toBe(selected)
        expect(fill({ 'aria-pressed': 'true' })).toBe(selected)
        expect(fill({ role: 'option', 'aria-selected': 'true' })).toBe(selected)
        expect(fill({ role: 'radio', 'aria-checked': 'true' })).toBe(selected)
      })

      it('fills a pressed muted row with the selected surface, not its muted fill', () => {
        const probe = document.createElement('div')
        probe.style.backgroundColor = 'var(--bg-selected)'
        document.body.appendChild(probe)
        const selected = getComputedStyle(probe).backgroundColor
        probe.remove()
        const view = render(Item, {
          props: { clickable: true, variant: 'muted' },
          attrs: { 'aria-pressed': 'true' },
          slots: { default: 'Row' }
        })
        expect(getComputedStyle(view.getByTestId('item')).backgroundColor).toBe(selected)
      })

      it('reads as a checked radio and fills like a pressed row when role is radio', () => {
        const { getByRole } = render(Item, {
          props: { clickable: true, size: 'small' },
          attrs: { role: 'radio', 'aria-checked': 'true' },
          slots: { default: 'Chosen' }
        })
        const root = getByRole('radio', { name: 'Chosen', checked: true })
        expect(root.classList.contains('aria-checked:bg-(--bg-selected)')).toBe(true)
      })

      it('prefers the anchor when both href and clickable are set', () => {
        const { getByTestId } = render(Item, {
          props: { href: '#one', clickable: true },
          slots: { default: 'One' }
        })
        expect(getByTestId('item').tagName).toBe('A')
      })

      it.each([
        'javascript:alert(1)',
        ' JaVaScRiPt:alert(1)',
        'data:text/html,x',
        '//evil.example'
      ])('never links to the unsafe URL %s', (href) => {
        const { getByTestId, unmount } = render(Item, { props: { href } })
        expect(getByTestId('item').tagName).toBe('DIV')
        expect(getByTestId('item').hasAttribute('href')).toBe(false)
        unmount()
        const row = render(Item, {
          props: { href, clickable: true }
        }).getByTestId('item')
        expect(row.tagName).toBe('BUTTON')
        expect(row.hasAttribute('href')).toBe(false)
      })

      it('renders a div root by default', () => {
        const { getByTestId } = render(Item, { slots: { default: 'Row' } })
        const root = getByTestId('item')
        expect(root.tagName).toBe('DIV')
        expect(root.hasAttribute('href')).toBe(false)
      })

      it('has no a11y violations as a link row and as a button row', async () => {
        const link = render(Item, { props: { href: '#one' }, slots: { default: 'One' } })
        await expectNoA11yViolations(link.container)
        const button = render(Item, { props: { clickable: true }, slots: { default: 'Two' } })
        await expectNoA11yViolations(button.container)
      })
    })

    describe('documented example (the real fixtures run in-test)', () => {
      it('Default story renders a titled row with a trailing action through the sub-components', () => {
        const { getByTestId, getByText } = render(Default)
        expect(getByTestId('item').getAttribute('data-slot')).toBe('item')
        expect(getByTestId('item-content')).toBeTruthy()
        expect(getByTestId('item-title').textContent?.trim()).toBe('storefront-prod')
        expect(getByTestId('item-actions')).toBeTruthy()
        expect(getByText('Deployed from main')).toBeTruthy()
      })

      it('gives every row of the list examples its own title', () => {
        for (const Story of [WithList, WithListLinks]) {
          const { getAllByTestId, unmount } = render(Story)
          const titles = getAllByTestId('item-title').map((title) => title.textContent?.trim())
          expect(new Set(titles).size).toBe(titles.length)
          expect(titles).not.toContain('Basic Item')
          unmount()
        }
      })

      it('writes the inline and icon titles in sentence case', () => {
        for (const Story of [Inline, WithIconMedia]) {
          const { getAllByTestId, unmount } = render(Story)
          for (const title of getAllByTestId('item-title')) {
            const words = title.textContent?.trim().split(/\s+/) ?? []
            expect(words.slice(1).every((word) => word === word.toLowerCase())).toBe(true)
          }
          unmount()
        }
      })

      it.each([
        ['Outline', Outline, 'outline', 'medium'],
        ['Default', Default, 'default', 'medium'],
        ['Muted', Muted, 'muted', 'medium']
      ])('%s story sets the root variant/size from its args', (_name, Story, variant, size) => {
        const { getByTestId } = render(Story)
        const root = getByTestId('item')
        expect(root.getAttribute('data-variant')).toBe(variant)
        expect(root.getAttribute('data-size')).toBe(size)
      })

      it('renders the whole size scale side by side in the Sizes example', () => {
        const rows = render(Sizes).getAllByTestId('item')
        expect(rows.map((row) => row.getAttribute('data-size'))).toEqual(['medium', 'small'])
      })

      it('marks every row of the Inline example inline', () => {
        const rows = render(Inline).getAllByTestId('item')
        expect(rows.length).toBeGreaterThan(1)
        expect(rows.every((row) => row.getAttribute('data-variant') === 'inline')).toBe(true)
      })

      it('renders every row of the Option example as an option button', () => {
        const rows = render(Option).getAllByTestId('item')
        expect(rows.every((row) => row.getAttribute('data-variant') === 'option')).toBe(true)
        expect(rows.every((row) => row.tagName === 'BUTTON')).toBe(true)
      })

      it.each([
        ['WithAvatar', WithAvatar, 'default'],
        ['WithIconMedia', WithIconMedia, 'icon'],
        ['WithImageMedia', WithImageMedia, 'image']
      ])('frames the media of the %s example with its own type', (_name, Story, type) => {
        const { getByTestId } = render(Story)
        expect(getByTestId('item-media').getAttribute('data-type')).toBe(type)
      })

      it('renders each row of the WithLink example as a link', () => {
        const rows = render(WithLink).getAllByTestId('item')
        expect(rows.every((row) => row.tagName === 'A' && row.hasAttribute('href'))).toBe(true)
      })

      it('Groups story wraps rows in a role="list" and renders separators from context', () => {
        const { getByRole, getAllByText } = render(Groups)
        expect(getByRole('list')).toBeTruthy()
        expect(getAllByText(/@example\.com/).length).toBe(3)
      })
    })

    describe('a11y (axe against styled DOM)', () => {
      it('a composed item row has no violations', async () => {
        const Tree = {
          components: {
            Item,
            IContent: Item.Content,
            ITitle: Item.Title,
            IDescription: Item.Description,
            IActions: Item.Actions
          },
          template: `
          <Item variant="outline">
            <IContent>
              <ITitle>Accessible Item</ITitle>
              <IDescription>A row with a title, description and an action.</IDescription>
            </IContent>
            <IActions><button type="button">Open</button></IActions>
          </Item>
        `
        }
        const { container } = render(Tree)
        await expectNoA11yViolations(container)
      })

      it('Groups example has no violations', async () => {
        const { container } = render(Groups)
        await expectNoA11yViolations(container)
      })
    })

    describe('variant="option" — chooser rows', () => {
      it('marks each row as an option row on its button and follows the pressed choice', async () => {
        const { getByRole, getAllByRole, container } = render(Option)
        const rows = getAllByRole('button')
        expect(rows).toHaveLength(4)
        for (const row of rows) expect(row.getAttribute('data-variant')).toBe('option')
        expect(getByRole('button', { name: 'workload_02' }).getAttribute('aria-pressed')).toBe(
          'true'
        )

        await fireEvent.click(getByRole('button', { name: 'workload_04' }))
        expect(getByRole('button', { name: 'workload_04' }).getAttribute('aria-pressed')).toBe(
          'true'
        )
        expect(getByRole('button', { name: 'workload_02' }).getAttribute('aria-pressed')).toBe(
          'false'
        )
        await expectNoA11yViolations(container)
      })

      it('narrows the rows from the search field', async () => {
        const { getByRole, getAllByRole } = render(Option)
        await fireEvent.update(getByRole('textbox', { name: 'Find workload' }), '03')
        expect(getAllByRole('button').map((row) => row.textContent?.trim())).toEqual([
          'workload_03'
        ])
      })
    })

    describe('list structure (Item.List and Item.Group render ul and li)', () => {
      it('renders Item.Group as a ul of li rows and hides its separators from the list', async () => {
        const { getByRole, container } = render(Groups)
        const list = getByRole('list')
        expect(list.tagName).toBe('UL')
        Array.from(list.children).forEach((child) => {
          expect(child.tagName).toBe('LI')
          const separator = child.getAttribute('data-slot') === 'item-separator'
          expect(child.getAttribute('role')).toBe(separator ? 'none' : null)
        })
        await expectNoA11yViolations(container)
      })

      it('wraps a link row of Item.List in a listitem and keeps the link a link', () => {
        const Tree = {
          components: { Item, ItemList: Item.List },
          template: `
          <ItemList>
            <Item href="#one">One</Item>
            <Item href="#two">Two</Item>
          </ItemList>
        `
        }
        const { getByRole } = render(Tree)
        const rows = Array.from(getByRole('list').children)
        expect(rows.length).toBe(2)
        rows.forEach((row) => {
          expect(row.tagName).toBe('LI')
          expect(row.firstElementChild?.tagName).toBe('A')
          expect(row.firstElementChild?.hasAttribute('role')).toBe(false)
        })
      })

      it('gives an Item outside a list no listitem role', () => {
        const { getByTestId } = render(Item, { slots: { default: '<span>row</span>' } })
        expect(getByTestId('item').hasAttribute('role')).toBe(false)
      })

      it('gives an Item nested inside a list row no listitem role', () => {
        const Nested = {
          components: { Item, ItemList: Item.List },
          template: `
          <ItemList>
            <Item data-testid="outer"><Item data-testid="inner">Nested</Item></Item>
          </ItemList>
        `
        }
        const { getByTestId } = render(Nested)
        expect(getByTestId('outer').tagName).toBe('LI')
        expect(getByTestId('inner').tagName).toBe('DIV')
        expect(getByTestId('inner').hasAttribute('role')).toBe(false)
      })

      it('keeps role="separator" on a separator outside a list', () => {
        const { getByRole } = render(Item.Separator)
        expect(getByRole('separator')).toBeTruthy()
      })
    })
  })

  it('ends every navigating row of the examples with the same chevron', () => {
    for (const example of [WithLink, WithListLinks, Inline]) {
      const { container, unmount } = render(example)
      expect(container.querySelectorAll('.az-chevron-right').length).toBeGreaterThan(0)
      expect(container.querySelector('.az-arrow-right')).toBeNull()
      unmount()
    }
  })

  it('lets a description wrap in full instead of clamping it to an ellipsis', () => {
    const { getByTestId } = render(Item.Description, {
      slots: { default: 'Import a repository and deploy it on every push.' }
    })
    const description = getByTestId('item-description')
    expect([...description.classList].some((name) => name.startsWith('line-clamp'))).toBe(false)
  })

  it('gives a custom part the live size, variant and test id through useItemContext', async () => {
    const Probe = defineComponent({
      setup() {
        const context = useItemContext()
        return () =>
          h(
            'span',
            { 'data-testid': 'probe' },
            [context.size.value, context.variant.value, context.testId.value].join(' ')
          )
      }
    })
    const size = ref<'small' | 'medium'>('medium')
    const variant = ref<'default' | 'outline'>('default')
    const Host = defineComponent({
      setup: () => () =>
        h(Item, { size: size.value, variant: variant.value, 'data-testid': 'row' }, () => h(Probe))
    })
    const { getByTestId } = render(Host)
    expect(getByTestId('probe').textContent).toBe('medium default row')
    size.value = 'small'
    variant.value = 'outline'
    await nextTick()
    expect(getByTestId('probe').textContent).toBe('small outline row')
  })

  it('insets the fill of a chooser row inside its border, so two filled rows never touch', () => {
    const { container } = render(Option)
    const rows = Array.from(container.querySelectorAll<HTMLElement>('[data-variant="option"]'))
    expect(rows.length).toBeGreaterThan(1)
    for (const row of rows) {
      expect(row.classList.contains('[&:not([data-variant=outline])]:bg-clip-padding')).toBe(true)
      expect(row.classList.contains('[&:not([data-variant=outline])]:forced-colors:border-0')).toBe(
        true
      )
    }
  })

  it('draws a chooser row 40px tall, the height of the large search field above it, as the spec states', () => {
    const { container } = render(Option)
    const field = container.querySelector<HTMLElement>('[data-slot="input"]')!
    const rows = Array.from(container.querySelectorAll<HTMLElement>('[data-variant="option"]'))
    for (const row of rows) expect(row.getBoundingClientRect().height).toBe(40)
    expect(field.getBoundingClientRect().height).toBe(40)
  })

  it('keeps the title beside its icon when a taller neighbour stretches the row', () => {
    const Stretched = {
      components: {
        Item,
        ItemMedia: Item.Media,
        ItemContent: Item.Content,
        ItemTitle: Item.Title,
        ItemDescription: Item.Description
      },
      template: `
        <div style="display:grid;height:200px;width:320px">
          <Item variant="outline">
            <ItemMedia><i class="az az-table" /></ItemMedia>
            <ItemContent><ItemTitle>Title</ItemTitle><ItemDescription>Text</ItemDescription></ItemContent>
          </Item>
        </div>`
    }
    const { getByTestId } = render(Stretched)
    const item = getByTestId('item').getBoundingClientRect()
    const media = getByTestId('item-media').getBoundingClientRect()
    const content = getByTestId('item-content').getBoundingClientRect()
    expect(item.height).toBe(200)
    expect(content.top - item.top).toBeLessThan(24)
    expect(Math.abs(content.top - media.top)).toBeLessThanOrEqual(4)
  })

  it('keeps the parts of a column row as wide as the row', () => {
    const { getByTestId } = render({
      components: { Item, ItemDescription: Item.Description },
      template: `
        <div style="width:320px">
          <Item variant="inline" class="flex-col items-stretch" data-testid="column">
            <ItemDescription>Text</ItemDescription>
            <div data-testid="part">Part</div>
          </Item>
        </div>`
    })
    const item = getByTestId('column')
    const part = getByTestId('part').getBoundingClientRect()
    expect(part.width).toBeCloseTo(item.clientWidth, 0)
  })
})
