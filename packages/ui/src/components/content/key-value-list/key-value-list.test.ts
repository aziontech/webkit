import '../../../test/reflow.css'

import { fireEvent, render, waitFor } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'

import Columns from '../../../../examples/key-value-list/columns.vue'
import Default from '../../../../examples/key-value-list/default.vue'
import EmptyValue from '../../../../examples/key-value-list/empty-value.vue'
import Groups from '../../../../examples/key-value-list/groups.vue'
import Loading from '../../../../examples/key-value-list/loading.vue'
import LongValues from '../../../../examples/key-value-list/long-values.vue'
import Split from '../../../../examples/key-value-list/split.vue'
import WithHint from '../../../../examples/key-value-list/with-hint.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import CopyButton from '../../action/copy-button/copy-button.vue'
import CopyText from '../copy-text/copy-text.vue'
import { useKeyValueListContext } from './composables/use-key-value-list-context'
import KeyValueList, {
  type KeyValueListColumns,
  KeyValueListGroup,
  KeyValueListItem
} from './index'

const Facts = defineComponent({
  components: { KeyValueList, KeyValueListItem },
  props: {
    columns: { type: Number, default: 1 },
    loading: { type: Boolean, default: false }
  },
  template: `
    <KeyValueList :columns="columns" :loading="loading" aria-label="Workload details">
      <KeyValueListItem label="Workload ID">1752167890</KeyValueListItem>
      <KeyValueListItem label="Region">
        <template #info><button type="button" aria-label="About region">i</button></template>
        South America
      </KeyValueListItem>
      <KeyValueListItem label="Certificate" />
      <KeyValueListItem label="Domain"><template v-if="false">never</template></KeyValueListItem>
    </KeyValueList>
  `
})

const Grouped = defineComponent({
  components: { KeyValueList, KeyValueListGroup, KeyValueListItem },
  template: `
    <KeyValueList :columns="2" aria-label="Workload details">
      <KeyValueListGroup label="General">
        <KeyValueListItem label="Status">Active</KeyValueListItem>
      </KeyValueListGroup>
      <KeyValueListGroup label="Networking" data-testid="networking">
        <KeyValueListItem label="Domain">shop.example.com</KeyValueListItem>
      </KeyValueListGroup>
    </KeyValueList>
  `
})

const itemsOf = (view: ReturnType<typeof render>) => view.getAllByTestId('key-value-list-item')

describe('KeyValueList', () => {
  describe('Default example', () => {
    it('draws the domain link at the same type size as every other value', () => {
      const view = render(Default)
      const values = view
        .getAllByTestId('key-value-list-item')
        .map((item) => item.querySelector('dd')!)
      const region = values.find((value) => value.textContent?.includes('US East'))!
      const link = view.getByRole('link', { name: /shop\.example\.com/ })
      expect(getComputedStyle(link).fontSize).toBe(getComputedStyle(region).fontSize)
      expect(link.getBoundingClientRect().height).toBeLessThanOrEqual(
        region.getBoundingClientRect().height + 0.5
      )
    })

    it('keeps a value with a CopyButton on the text line of its neighbours', () => {
      const { container } = render({
        components: { Columns },
        template: '<div style="width: 1200px"><Columns /></div>'
      })
      const [first, second] = Array.from(container.querySelectorAll('dd'))
      const text = first.querySelector('span')!.getBoundingClientRect()
      const other = second.getBoundingClientRect()
      const middle = (box: DOMRect) => box.top + box.height / 2
      expect(Math.abs(middle(text) - middle(other))).toBeLessThanOrEqual(1)
      expect(Math.abs(first.getBoundingClientRect().height - other.height)).toBeLessThanOrEqual(1)
    })

    it('writes the creation time in the en-US 12-hour pattern Timestamp uses', () => {
      const view = render(Default)
      const created = view
        .getAllByTestId('key-value-list-item')
        .find((item) => item.querySelector('dt')?.textContent?.includes('Created'))!
      expect(created.querySelector('dd')!.textContent?.trim()).toMatch(
        /^[A-Z][a-z]{2} \d{1,2}, \d{4}, \d{1,2}:\d{2} (AM|PM)$/
      )
    })
  })

  describe('compound API', () => {
    it('attaches Item and Group to the root for dot-notation', () => {
      expect(KeyValueList.Item).toBe(KeyValueListItem)
      expect(KeyValueList.Group).toBe(KeyValueListGroup)
    })
  })

  describe('rendering & testid', () => {
    it('renders a description list with the derived testid and accessible name', () => {
      const view = render(Facts)
      const root = view.getByTestId('key-value-list')

      expect(root.tagName).toBe('DL')
      expect(root.getAttribute('aria-label')).toBe('Workload details')
      expect(root.getAttribute('aria-busy')).toBeNull()
      expect(root.hasAttribute('data-loading')).toBe(false)
    })

    it('lets a consumer data-testid win on the root', () => {
      const view = render(KeyValueList, { attrs: { 'data-testid': 'facts' } })

      expect(view.getByTestId('facts')).toBeInTheDocument()
      expect(view.queryByTestId('key-value-list')).toBeNull()
    })

    it('keeps the Item on its own test id under a consumer root testid', () => {
      const Custom = defineComponent({
        components: { KeyValueList, KeyValueListItem },
        template: `
          <KeyValueList data-testid="facts">
            <KeyValueListItem label="ID">1</KeyValueListItem>
            <KeyValueListItem label="Name" data-testid="name-pair">Shop</KeyValueListItem>
          </KeyValueList>
        `
      })
      const view = render(Custom)

      expect(view.getByTestId('key-value-list-item')).toBeInTheDocument()
      expect(view.getByTestId('name-pair')).toBeInTheDocument()
    })

    it('omits aria-label when none is set', () => {
      const view = render(KeyValueList)
      expect(view.getByTestId('key-value-list').hasAttribute('aria-label')).toBe(false)
    })
  })

  describe('structure', () => {
    it('renders each Item as a div wrapping one dt and one dd', () => {
      const view = render(Facts)
      const items = itemsOf(view)

      expect(items).toHaveLength(4)
      for (const item of items) {
        expect(item.tagName).toBe('DIV')
        expect(item.parentElement?.tagName).toBe('DL')
        const children = Array.from(item.children).map((child) => child.tagName)
        expect(children).toEqual(['DT', 'DD'])
      }

      expect(items[0].querySelector('dt')?.textContent).toContain('Workload ID')
      expect(items[0].querySelector('dd')?.textContent).toContain('1752167890')
    })

    it('renders the info slot inside the term after the label', () => {
      const view = render(Facts)
      const info = view.getByRole('button', { name: 'About region' })
      const term = info.closest('dt')

      expect(term).not.toBeNull()
      expect(term?.textContent).toContain('Region')
    })
  })

  describe('columns', () => {
    it.each([1, 2, 3, 4])('mirrors columns=%i on data-columns', (columns) => {
      const view = render(Facts, { props: { columns } })
      expect(view.getByTestId('key-value-list').getAttribute('data-columns')).toBe(String(columns))
    })
  })

  describe('empty value', () => {
    it('shows the hidden em dash and an announced "Not set" when the value is omitted', () => {
      const view = render(Facts)
      const dd = itemsOf(view)[2].querySelector('dd') as globalThis.HTMLElement
      const dash = Array.from(dd.querySelectorAll('span')).find((span) => span.textContent === '—')

      expect(dash?.getAttribute('aria-hidden')).toBe('true')
      expect(dd.textContent).toContain('Not set')
    })

    it('shows the marker when the default slot renders nothing', () => {
      const view = render(Facts)
      const dd = itemsOf(view)[3].querySelector('dd') as globalThis.HTMLElement

      expect(dd.textContent).toContain('Not set')
      expect(dd.textContent).not.toContain('never')
    })

    it('does not show the marker when a value is present', () => {
      const view = render(Facts)
      const dd = itemsOf(view)[0].querySelector('dd') as globalThis.HTMLElement
      expect(dd.textContent).not.toContain('Not set')
    })
  })

  describe('loading', () => {
    it('replaces values with skeletons, keeps labels and sets aria-busy', () => {
      const view = render(Facts, { props: { loading: true } })
      const root = view.getByTestId('key-value-list')

      expect(root.getAttribute('aria-busy')).toBe('true')
      expect(root.hasAttribute('data-loading')).toBe(true)
      expect(view.getAllByTestId('skeleton')).toHaveLength(4)
      expect(view.queryByText('1752167890')).toBeNull()
      expect(view.getByText('Workload ID')).toBeInTheDocument()
      expect(view.getByText('Region')).toBeInTheDocument()
    })

    it('draws a visible skeleton beside the label in the split variant', () => {
      const SplitLoading = defineComponent({
        components: { KeyValueList, KeyValueListItem },
        template: `
          <div style="width: 360px">
            <KeyValueList variant="split" loading aria-label="Plan">
              <KeyValueListItem label="Next charge date">Dec 1, 2026</KeyValueListItem>
            </KeyValueList>
          </div>
        `
      })
      const view = render(SplitLoading)
      const skeleton = view.getByTestId('skeleton')
      expect(skeleton.getBoundingClientRect().width).toBeGreaterThan(40)
    })

    it('keeps the split skeleton on the line of a long label in a narrow card', () => {
      const view = render({
        components: { KeyValueList, KeyValueListItem },
        template: `
          <div style="width: 266px">
            <KeyValueList variant="split" loading aria-label="Security">
              <KeyValueListItem label="Multi-factor authentication">On</KeyValueListItem>
            </KeyValueList>
          </div>
        `
      })
      const term = view.container.querySelector('dt') as HTMLElement
      const skeleton = view.getByTestId('skeleton')
      expect(skeleton.getBoundingClientRect().top).toBeLessThan(term.getBoundingClientRect().bottom)
    })
  })

  describe('groups', () => {
    it('renders each Group as a dt title and a dd holding a nested dl of Items', () => {
      const view = render(Grouped)
      const groups = view.getAllByTestId('key-value-list-group')

      expect(groups).toHaveLength(1)
      const group = groups[0]
      expect(group.tagName).toBe('DIV')
      expect(group.parentElement?.tagName).toBe('DL')
      expect(Array.from(group.children).map((child) => child.tagName)).toEqual(['DT', 'DD'])
      expect(group.querySelector(':scope > dt')?.textContent).toBe('General')

      const nested = group.querySelector(':scope > dd > dl')
      expect(nested).not.toBeNull()
      const item = nested?.querySelector('[data-testid="key-value-list-item"]')
      expect(item?.parentElement).toBe(nested)
      expect(item?.textContent).toContain('Active')
    })

    it('lets a consumer data-testid win on a Group', () => {
      const view = render(Grouped)
      const networking = view.getByTestId('networking')
      expect(networking.querySelector(':scope > dt')?.textContent).toBe('Networking')
    })
  })

  describe('context', () => {
    it('throws when resolved outside a KeyValueList provider', () => {
      const Loose = defineComponent({
        setup() {
          useKeyValueListContext()
          return () => null
        }
      })

      expect(() => render(Loose)).toThrow(/must be used within a KeyValueList/)
    })

    it('throws when an Item renders outside the root', () => {
      expect(() => render(KeyValueListItem, { props: { label: 'Loose' } })).toThrow(
        /must be used within a KeyValueList/
      )
    })
  })

  describe('a11y', () => {
    it('has no axe violations with bare Items and an aria-label on the dl', async () => {
      const view = render(Facts)
      await expectNoA11yViolations(view.container)
    })

    it('has no axe violations with Groups', async () => {
      const view = render(Grouped)
      await expectNoA11yViolations(view.container)
    })

    it('has no axe violations while loading', async () => {
      const view = render(Facts, { props: { loading: true } })
      await expectNoA11yViolations(view.container)
    })

    it('defaults to the stacked variant on the root and on every Item', () => {
      const view = render(Facts)
      expect(view.getByTestId('key-value-list').getAttribute('data-variant')).toBe('stacked')
      for (const item of itemsOf(view)) expect(item.getAttribute('data-variant')).toBe('stacked')
    })

    it('passes variant split to every Item, inside Groups too', () => {
      const view = render({
        components: { KeyValueList, KeyValueListGroup, KeyValueListItem },
        template: `
          <KeyValueList variant="split" aria-label="Plan">
            <KeyValueListGroup label="Plan">
              <KeyValueListItem label="Plan Price">$0.00 / month</KeyValueListItem>
            </KeyValueListGroup>
          </KeyValueList>
        `
      })
      expect(view.getByTestId('key-value-list').getAttribute('data-variant')).toBe('split')
      expect(itemsOf(view)[0]?.getAttribute('data-variant')).toBe('split')
    })

    it('keeps the term and description pairs and the empty marker in the Split example', async () => {
      const view = render(Split)
      const items = itemsOf(view)
      expect(items.map((item) => item.querySelector('dt')?.textContent?.trim())).toEqual([
        'Plan price',
        'Billing period',
        'Next invoice',
        'Payment method'
      ])
      expect(items[0]?.querySelector('dd')?.textContent?.trim()).toBe('$0.00 / month')
      expect(items[3]?.querySelector('dd')?.textContent).toContain('Not set')
      await expectNoA11yViolations(view.container)
    })
  })

  const boxOf = (width: number) => {
    const host = document.createElement('div')
    host.style.width = `${width}px`
    document.body.appendChild(host)
    return host
  }

  describe('columns follow the box', () => {
    const columnsIn = (width: number, columns: KeyValueListColumns) => {
      const view = render(KeyValueList, {
        props: { columns },
        slots: {
          default: () =>
            ['Region', 'Status', 'Owner', 'Created'].map((label) =>
              h(KeyValueListItem, { label }, { default: () => 'value' })
            )
        },
        container: boxOf(width)
      })
      const tops = itemsOf(view).map((item) => Math.round(item.getBoundingClientRect().top))
      return tops.filter((top) => top === tops[0]).length
    }

    it('shows two facts to a row on a phone and in a drawer, whatever count was asked', () => {
      for (const columns of [2, 3, 4] as const) {
        expect(columnsIn(324, columns)).toBe(2)
        expect(columnsIn(468, columns)).toBe(2)
      }
    })

    it('keeps one column when one is asked, and in a very narrow box', () => {
      expect(columnsIn(1200, 1)).toBe(1)
      expect(columnsIn(260, 4)).toBe(1)
    })

    it('caps the columns at the requested count in a wide box', () => {
      expect(columnsIn(1200, 2)).toBe(2)
      expect(columnsIn(1200, 3)).toBe(3)
      expect(columnsIn(1200, 4)).toBe(4)
    })

    it('shows three of four columns before the box holds the fourth', () => {
      expect(columnsIn(900, 4)).toBe(3)
    })

    it('puts two groups side by side only when each gets --container-3xs', () => {
      const groupsIn = (width: number) => {
        const view = render(Groups, { container: boxOf(width) })
        const tops = view
          .getAllByTestId('key-value-list-group')
          .map((group) => Math.round(group.getBoundingClientRect().top))
        return tops.filter((top) => top === tops[0]).length
      }
      expect(groupsIn(480)).toBe(1)
      expect(groupsIn(560)).toBe(2)
      expect(groupsIn(1000)).toBe(3)
    })
  })

  it('shares a row between two facts of a Group on a phone, and stacks them beside other Groups', () => {
    const pairIn = (width: number) => {
      const view = render(Groups, { container: boxOf(width) })
      const [first, second] = itemsOf(view)
      return first!.getBoundingClientRect().top === second!.getBoundingClientRect().top
    }
    expect(pairIn(324)).toBe(true)
    expect(pairIn(900)).toBe(false)
  })

  describe('long values', () => {
    const factOf = (view: ReturnType<typeof render>, label: string) =>
      itemsOf(view).find((item) => item.querySelector('dt')?.textContent?.trim() === label)!
    const lineOf = (el: Element) => {
      const range = document.createRange()
      range.selectNodeContents(el)
      return range.getClientRects()[0]!
    }

    it.each([324, 468, 1198])('shows every name in full in a %i px box', (width) => {
      const view = render(LongValues, { container: boxOf(width) })
      const list = view.getByTestId('key-value-list').getBoundingClientRect()
      const [status, duration] = itemsOf(view)
      expect(status!.getBoundingClientRect().top).toBe(duration!.getBoundingClientRect().top)

      for (const label of ['Service', 'Resource', 'Storage']) {
        const fact = factOf(view, label)
        for (const part of fact.querySelectorAll('dd *')) {
          if (part.closest('[data-slot="touch-target"], .sr-only')) continue
          const box = part.getBoundingClientRect()
          expect(box.right).toBeLessThanOrEqual(list.right + 1)
          if (getComputedStyle(part).overflowX !== 'visible')
            expect(part.scrollWidth).toBeLessThanOrEqual(part.clientWidth + 1)
        }
        expect(fact.querySelector('a')!.textContent).toContain('production')
      }
    })

    it('gives a value that does not fit half a row the whole row', () => {
      const view = render(LongValues, { container: boxOf(468) })
      const service = factOf(view, 'Service').getBoundingClientRect()
      const resource = factOf(view, 'Resource').getBoundingClientRect()
      expect(resource.top).toBeGreaterThan(service.bottom)
    })

    it('keeps the glyph on the first line of a wrapped name', () => {
      const view = render(LongValues, { container: boxOf(324) })
      const service = factOf(view, 'Service')
      const label = service.querySelector('a [dir="auto"]')!
      const first = lineOf(label)
      const glyph = service.querySelector('i.az-server')!.getBoundingClientRect()
      expect(label.getBoundingClientRect().height).toBeGreaterThan(first.height * 1.5)
      expect(Math.abs(glyph.top + glyph.height / 2 - first.top - first.height / 2)).toBeLessThan(3)
    })

    it.each(['ltr', 'rtl'])(
      'keeps a copyable name on one line that scrolls under a still, centred copy button (%s)',
      async (dir) => {
        const box = boxOf(324)
        box.dir = dir
        const view = render(LongValues, { container: box })
        const domain = factOf(view, 'Domain')
        const label = domain.querySelector('a [dir="auto"]')!
        const scroller = view
          .getAllByTestId('table-cell-link__text')
          .find((el) => el.contains(label))!
        const copy = domain.querySelector('[data-slot="copy-button"]')!
        const middle = (el: Element) => {
          const rect = el.getBoundingClientRect()
          return rect.top + rect.height / 2
        }
        await waitFor(() => expect(scroller.hasAttribute('data-overflow-end')).toBe(true))
        expect(lineOf(label).height).toBeGreaterThan(label.getBoundingClientRect().height * 0.6)
        expect(Math.abs(middle(copy) - middle(label))).toBeLessThanOrEqual(1)
        expect(scroller.scrollHeight).toBeLessThanOrEqual(scroller.clientHeight + 1)
        expect(scroller.hasAttribute('tabindex')).toBe(false)
        const before = copy.getBoundingClientRect().left
        scroller.scrollLeft = scroller.scrollWidth
        await waitFor(() => expect(scroller.hasAttribute('data-overflow-end')).toBe(false))
        expect(copy.getBoundingClientRect().left).toBe(before)
      }
    )

    it('makes boxed values stacked in one list share both edges', () => {
      const view = render(
        {
          components: { KeyValueList, KeyValueListItem, CopyText },
          template: `
            <KeyValueList :columns="1" aria-label="Provider">
              <KeyValueListItem label="URL"><CopyText value="https://sso.example.com/saml/acme-store-production/acs" /></KeyValueListItem>
              <KeyValueListItem label="ID"><CopyText value="acme" /></KeyValueListItem>
            </KeyValueList>`
        },
        { container: boxOf(324) }
      )
      const [url, id] = view.getAllByTestId('copy-text').map((el) => el.getBoundingClientRect())
      expect([url!.left, url!.width]).toEqual([id!.left, id!.width])
      expect(url!.width).toBe(324)
    })

    it('keeps a copy button beside a plain value that wraps', () => {
      const view = render(
        {
          components: { KeyValueList, KeyValueListItem, CopyButton },
          template: `
            <KeyValueList aria-label="Contact">
              <KeyValueListItem label="Email">
                <bdi>jane.doe.accounts-payable.north-america@customer-portal.example.com</bdi>
                <CopyButton value="x" aria-label="Copy email" size="small" />
              </KeyValueListItem>
            </KeyValueList>`
        },
        { container: boxOf(300) }
      )
      const value = lineOf(view.container.querySelector('dd bdi bdi')!)
      const copy = view.getByRole('button', { name: 'Copy email' }).getBoundingClientRect()
      expect(copy.top).toBeLessThan(value.bottom)
      expect(copy.right).toBeLessThanOrEqual(
        view.getByTestId('key-value-list').getBoundingClientRect().right + 1
      )
    })

    it('holds an expandable text to three lines until Show more is pressed', async () => {
      const view = render(LongValues, { container: boxOf(324) })
      const more = await view.findByRole('button', { name: 'Show more' })
      const text = view.getAllByTestId('key-value-list-item__value').at(-1)!
      const closed = text.getBoundingClientRect().height
      expect(more.getAttribute('aria-expanded')).toBe('false')
      expect(text.scrollHeight).toBeGreaterThan(text.clientHeight)

      await fireEvent.click(more)
      const less = view.getByRole('button', { name: 'Show less' })
      expect(less.getAttribute('aria-expanded')).toBe('true')
      expect(text.getAttribute('data-state')).toBe('open')
      expect(text.getBoundingClientRect().height).toBeGreaterThan(closed)
      await expectNoA11yViolations(view.container)
    })

    it('shows no button when an expandable text fits in three lines', async () => {
      const view = render(
        {
          components: { KeyValueList, KeyValueListItem },
          template: `<KeyValueList aria-label="Notes"><KeyValueListItem label="Notes" expandable>Short.</KeyValueListItem></KeyValueList>`
        },
        { container: boxOf(324) }
      )
      await waitFor(() => expect(view.getByText('Short.')).toBeVisible())
      expect(view.queryByRole('button')).toBeNull()
    })
  })
  describe('right-to-left', () => {
    const xOf = (root: Element, text: string): number => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const start = node.textContent?.indexOf(text) ?? -1
        if (start < 0) continue
        const range = document.createRange()
        range.setStart(node, start)
        range.setEnd(node, start + text.length)
        return range.getBoundingClientRect().left
      }
      throw new Error(`no text ${text}`)
    }

    it('keeps a value in its own direction, so a price reads "$0.00 / month" on an rtl page', () => {
      const { container } = render({
        components: { Split },
        template: '<div dir="rtl" style="width: 480px"><Split /></div>'
      })
      const value = container.querySelectorAll('dd')[0] as HTMLElement
      expect(value.querySelector('bdi')?.getAttribute('dir')).toBe('auto')
      expect(xOf(value, '$0.00')).toBeLessThan(xOf(value, 'month'))
    })

    it('keeps the value at the end edge of an rtl split row', () => {
      const { container } = render({
        components: { Split },
        template: '<div dir="rtl" style="width: 480px"><Split /></div>'
      })
      const row = container.querySelector('[data-slot="key-value-list-item"]') as HTMLElement
      const term = row.querySelector('dt') as HTMLElement
      const value = row.querySelector('dd') as HTMLElement
      expect(value.getBoundingClientRect().right).toBeLessThan(term.getBoundingClientRect().left)
    })

    it.each([
      ['rtl', 'stacked', 'right'],
      ['rtl', 'split', 'left'],
      ['ltr', 'stacked', 'left'],
      ['ltr', 'split', 'right']
    ] as const)('keeps every line of a wrapped value in %s %s on the %s', (dir, variant, edge) => {
      const { container } = render({
        components: { KeyValueList, KeyValueListItem },
        setup: () => ({ dir, variant }),
        template: `
          <div :dir="dir" style="width: 260px">
            <KeyValueList :variant="variant" aria-label="Policy">
              <KeyValueListItem label="Policy">
                <span class="flex flex-col">
                  <span data-line>Versioned</span>
                  <span>Each version keeps its own URL, so several are reachable at once.</span>
                </span>
              </KeyValueListItem>
              <KeyValueListItem label="Parts">
                <span style="width: 240px">Wide</span><span data-line>Narrow</span>
              </KeyValueListItem>
            </KeyValueList>
          </div>
        `
      })
      const list = container.querySelector('dl') as HTMLElement
      const lines = Array.from(container.querySelectorAll('[data-line]'))
      expect(lines).toHaveLength(2)
      for (const line of lines) {
        const range = document.createRange()
        range.selectNodeContents(line)
        const gap = range.getBoundingClientRect()[edge] - list.getBoundingClientRect()[edge]
        expect(Math.abs(gap)).toBeLessThanOrEqual(1)
      }
    })
  })

  it.each([
    ['stacked', 'left'],
    ['split', 'right']
  ] as const)('keeps an rtl value of an ltr %s list on the %s', (variant, edge) => {
    const { container } = render({
      components: { KeyValueList, KeyValueListItem },
      setup: () => ({ variant }),
      template: `
        <div style="width: 260px">
          <KeyValueList :variant="variant" aria-label="Policy">
            <KeyValueListItem label="Parts">
              <span style="width: 240px">سياسة النشر</span><span data-line>نشط</span>
            </KeyValueListItem>
          </KeyValueList>
        </div>
      `
    })
    const list = container.querySelector('dl') as HTMLElement
    const line = container.querySelector('[data-line]') as HTMLElement
    const gap = line.getBoundingClientRect()[edge] - list.getBoundingClientRect()[edge]
    expect(Math.abs(gap)).toBeLessThanOrEqual(1)
  })

  describe('documented examples', () => {
    it.each([
      ['Default', Default, 'stacked'],
      ['Split', Split, 'split']
    ])('lays out the %s example as %s', (_, example, variant) => {
      expect(render(example).getByTestId('key-value-list').getAttribute('data-variant')).toBe(
        variant
      )
    })

    it('marks the Loading example busy, with a skeleton for each value', () => {
      const view = render(Loading)
      expect(view.getByTestId('key-value-list').getAttribute('aria-busy')).toBe('true')
      expect(view.getAllByTestId('skeleton')).toHaveLength(itemsOf(view).length)
    })

    it('shows the empty-value marker on the unset items of the EmptyValue example', async () => {
      const view = render(EmptyValue)
      const values = itemsOf(view).map((item) => item.querySelector('dd')?.textContent ?? '')
      expect(values.map((value) => value.includes('Not set'))).toEqual([false, true, true])
      await expectNoA11yViolations(view.container)
    })

    it('renders the hint inside the term in the WithHint example', () => {
      const term = itemsOf(render(WithHint))[0].querySelector('dt') as HTMLElement
      expect(term.textContent).toContain('Region')
      expect(term.querySelector('[data-testid="hint"]')).not.toBeNull()
    })

    it('renders 2, 3 and 4 columns in the Columns example', () => {
      const lists = render(Columns).getAllByTestId('key-value-list')
      expect(lists.map((list) => list.getAttribute('data-columns'))).toEqual(['2', '3', '4'])
    })

    it('renders one group per column in the Groups example', () => {
      expect(render(Groups).getAllByTestId('key-value-list-group')).toHaveLength(3)
    })
  })
})
