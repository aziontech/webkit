import '../../../test/reflow.css'

import { fireEvent, render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { defineComponent, h } from 'vue'

import ColumnsExample from '../../../../examples/link-directory/columns.vue'
import UnlinkedExample from '../../../../examples/link-directory/unlinked.vue'
import WithoutDescriptionExample from '../../../../examples/link-directory/without-description.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import LinkDirectory from './index'
import LinkDirectoryColumn from './link-directory-column/link-directory-column.vue'
import LinkDirectoryItem from './link-directory-item/link-directory-item.vue'

const TESTID = 'link-directory'
const COLUMN_TESTID = 'link-directory-column'
const COLUMN_TITLE_TESTID = `${COLUMN_TESTID}__title`
const ITEM_TESTID = 'link-directory-item'
const ROW_TESTID = `${ITEM_TESTID}__row`
const ITEM_TITLE_TESTID = `${ITEM_TESTID}__title`
const ITEM_DESCRIPTION_TESTID = `${ITEM_TESTID}__description`

const groups = [
  {
    label: 'Build',
    items: [
      {
        icon: 'az az-workloads',
        title: 'Workloads',
        description: 'Put an application on a hostname, everywhere',
        href: '/workloads'
      },
      {
        icon: 'az az-functions',
        title: 'Functions',
        description: 'Run serverless code at the edge',
        href: '/functions'
      }
    ]
  },
  {
    label: 'Store',
    items: [
      {
        icon: 'az az-sql-database',
        title: 'SQL Database',
        description: 'A distributed SQL database',
        href: '/sql-database'
      }
    ]
  }
]

const host = (props: Record<string, unknown> = {}, onClick?: (...args: unknown[]) => void) =>
  defineComponent({
    components: { LinkDirectory, LinkDirectoryColumn, LinkDirectoryItem },
    setup: () => ({ props, groups, onClick: onClick ?? (() => {}) }),
    template: `
      <LinkDirectory v-bind="props">
        <LinkDirectoryColumn
          v-for="group in groups"
          :key="group.label"
          :title="group.label"
        >
          <LinkDirectoryItem
            v-for="item in group.items"
            :key="item.title"
            :icon="item.icon"
            :title="item.title"
            :description="item.description"
            :href="item.href"
            @click="onClick"
          />
        </LinkDirectoryColumn>
      </LinkDirectory>
    `
  })

describe('LinkDirectory', () => {
  describe('compound', () => {
    it('renders the block under the default testid', () => {
      const { getByTestId } = render(host())

      expect(getByTestId(TESTID)).toBeInTheDocument()
      expect(getByTestId(TESTID)).toHaveAttribute('data-slot', 'link-directory')
    })

    it('lets a consumer data-testid win over the fallback', () => {
      const { getByTestId, queryByTestId } = render(
        host({ 'data-testid': 'platform-directory-section' })
      )

      expect(getByTestId('platform-directory-section')).toBeInTheDocument()
      expect(queryByTestId(TESTID)).toBeNull()
    })

    it('attaches Column and Item to the compound root for dot-notation', () => {
      expect(LinkDirectory.Column).toBe(LinkDirectoryColumn)
      expect(LinkDirectory.Item).toBe(LinkDirectoryItem)
    })

    it('renders a column and a row reached through the compound members', () => {
      const { getByTestId, getByRole } = render(
        defineComponent({
          components: {
            LinkDirectory,
            CompoundColumn: LinkDirectory.Column,
            CompoundItem: LinkDirectory.Item
          },
          template: `
          <LinkDirectory>
            <CompoundColumn title="Build">
              <CompoundItem title="Workloads" href="/workloads" />
            </CompoundColumn>
          </LinkDirectory>
        `
        })
      )

      expect(getByTestId(COLUMN_TESTID)).toBeInTheDocument()
      expect(getByTestId(ITEM_TESTID)).toBeInTheDocument()
      expect(getByRole('link', { name: 'Workloads' })).toBeInTheDocument()
    })

    it('mirrors the track counts the block lays out at each breakpoint', () => {
      const { getByTestId } = render(host({ columns: 2, mobileColumns: 2 }))

      const block = getByTestId(TESTID)
      expect(block.getAttribute('data-columns')).toBe('2')
      expect(block.getAttribute('data-mobile-columns')).toBe('2')
    })

    it('defaults to four columns stacked to one below the small breakpoint', () => {
      const { getByTestId } = render(host())

      const block = getByTestId(TESTID)
      expect(block.getAttribute('data-columns')).toBe('4')
      expect(block.getAttribute('data-mobile-columns')).toBe('1')
    })

    it('is a navigation landmark named by ariaLabel', () => {
      const { getByRole } = render(host({ ariaLabel: 'Platform' }))

      expect(getByRole('navigation', { name: 'Platform' })).toBeInTheDocument()
    })

    it('leaves the landmark unnamed when ariaLabel is unset', () => {
      const { getByTestId } = render(host())

      expect(getByTestId(TESTID).hasAttribute('aria-label')).toBe(false)
    })

    it('renders one column per group, in DOM order, each headed by its title', () => {
      const { getAllByTestId } = render(host())

      const columns = getAllByTestId(COLUMN_TESTID)
      expect(columns).toHaveLength(groups.length)
      expect(
        columns.map(
          (column) => column.querySelector(`[data-testid="${COLUMN_TITLE_TESTID}"]`)?.textContent
        )
      ).toEqual(groups.map((group) => group.label))
    })

    it("names each column's list with that column's heading", () => {
      const { getAllByRole } = render(host())

      expect(getAllByRole('list', { name: 'Build' })).toHaveLength(1)
      expect(getAllByRole('list', { name: 'Store' })).toHaveLength(1)
    })

    it('leaves an untitled column without a heading and its list unnamed', () => {
      const { getByTestId, getByRole } = render(
        defineComponent({
          components: { LinkDirectory, LinkDirectoryColumn, LinkDirectoryItem },
          template: `
          <LinkDirectory>
            <LinkDirectoryColumn>
              <LinkDirectoryItem title="Workloads" href="/workloads" />
            </LinkDirectoryColumn>
          </LinkDirectory>
        `
        })
      )

      expect(
        getByTestId(COLUMN_TESTID).querySelector(`[data-testid="${COLUMN_TITLE_TESTID}"]`)
      ).toBeNull()
      expect(getByRole('list').hasAttribute('aria-labelledby')).toBe(false)
    })

    it('renders every row with its title and its description', () => {
      const { getAllByTestId } = render(host())

      const rows = getAllByTestId(ITEM_TESTID)
      const items = groups.flatMap((group) => group.items)
      expect(rows).toHaveLength(items.length)
      expect(
        rows.map((row) => row.querySelector(`[data-testid="${ITEM_TITLE_TESTID}"]`)?.textContent)
      ).toEqual(items.map((item) => item.title))
      expect(
        rows.map(
          (row) => row.querySelector(`[data-testid="${ITEM_DESCRIPTION_TESTID}"]`)?.textContent
        )
      ).toEqual(items.map((item) => item.description))
    })

    it('omits the second line for a row with no description', () => {
      const { getByTestId } = render(
        defineComponent({
          components: { LinkDirectory, LinkDirectoryColumn, LinkDirectoryItem },
          template: `
          <LinkDirectory>
            <LinkDirectoryColumn title="Build">
              <LinkDirectoryItem title="Workloads" href="/workloads" />
            </LinkDirectoryColumn>
          </LinkDirectory>
        `
        })
      )

      expect(
        getByTestId(ITEM_TESTID).querySelector(`[data-testid="${ITEM_DESCRIPTION_TESTID}"]`)
      ).toBeNull()
    })

    it('renders a row with an href as a link and marks it linked', () => {
      const { getAllByTestId } = render(host())

      const row = getAllByTestId(ROW_TESTID)[0]
      expect(row.tagName).toBe('A')
      expect(row.getAttribute('href')).toBe('/workloads')
      expect(row.hasAttribute('data-linked')).toBe(true)
    })

    it('fills a linked row on keyboard focus as on hover, with the inset ring', () => {
      const { getAllByTestId } = render(host())

      const row = getAllByTestId(ROW_TESTID)[0]
      expect(row.classList.contains('data-[linked]:focus-visible:bg-(--bg-hover)')).toBe(true)
      expect(row.classList.contains('focus-ring-inset')).toBe(true)
    })

    it('renders a row with nowhere to go as a plain, unfocusable row', () => {
      const { getByTestId } = render(
        defineComponent({
          components: { LinkDirectory, LinkDirectoryColumn, LinkDirectoryItem },
          template: `
          <LinkDirectory>
            <LinkDirectoryColumn title="Build">
              <LinkDirectoryItem title="AI Inference" />
            </LinkDirectoryColumn>
          </LinkDirectory>
        `
        })
      )

      const row = getByTestId(ROW_TESTID)
      expect(row.tagName).toBe('DIV')
      expect(row.hasAttribute('href')).toBe(false)
      expect(row.hasAttribute('data-linked')).toBe(false)
    })

    it('emits click with the DOM event first and the destination second', async () => {
      const calls: unknown[][] = []
      const { getAllByTestId } = render(host({}, (...args: unknown[]) => calls.push(args)))

      await fireEvent.click(getAllByTestId(ROW_TESTID)[0])

      expect(calls).toHaveLength(1)
      const [event, item] = calls[0]
      expect(event).toBeInstanceOf(MouseEvent)
      expect(item).toEqual({ title: 'Workloads', href: '/workloads' })
    })

    it('does not emit click from a row with nowhere to go', async () => {
      const calls: unknown[][] = []
      const { getByTestId } = render(
        defineComponent({
          components: { LinkDirectory, LinkDirectoryColumn, LinkDirectoryItem },
          setup: () => ({ onClick: (...args: unknown[]) => calls.push(args) }),
          template: `
          <LinkDirectory>
            <LinkDirectoryColumn title="Build">
              <LinkDirectoryItem
                title="AI Inference"
                @click="onClick"
              />
            </LinkDirectoryColumn>
          </LinkDirectory>
        `
        })
      )

      await fireEvent.click(getByTestId(ROW_TESTID))

      expect(calls).toHaveLength(0)
    })

    it('hides the glyph from the accessibility tree so a row is named by its own two lines', () => {
      const { getAllByRole, getAllByTestId } = render(host())

      const normalize = (value: string) => value.replace(/\s+/g, ' ').trim()
      expect(getAllByRole('link').map((link) => normalize(link.textContent ?? ''))).toEqual(
        groups.flatMap((group) => group.items).map((item) => `${item.title}${item.description}`)
      )
      for (const row of getAllByTestId(ROW_TESTID)) {
        expect(row.querySelector('[aria-hidden="true"]')).not.toBeNull()
      }
    })

    it('renders no columns and no rules for an empty block', () => {
      const { getByTestId, queryAllByTestId } = render(LinkDirectory)

      expect(getByTestId(TESTID)).toBeInTheDocument()
      expect(queryAllByTestId(COLUMN_TESTID)).toHaveLength(0)
    })

    it('has no a11y violations with a full directory', async () => {
      const { container } = render(host({ ariaLabel: 'Platform', columns: 2, mobileColumns: 2 }))

      await expectNoA11yViolations(container)
    })
  })

  describe('examples', () => {
    it('lists the destinations still to come as plain rows in the Unlinked example', () => {
      const { getAllByTestId } = render(UnlinkedExample)
      const rows = getAllByTestId(ROW_TESTID)

      expect(rows.map((row) => row.tagName)).toEqual(['A', 'A', 'DIV', 'DIV'])
      expect(rows.map((row) => row.hasAttribute('data-linked'))).toEqual([true, true, false, false])
    })

    it('draws every row on one line in the WithoutDescription example', () => {
      const { getAllByTestId, queryAllByTestId } = render(WithoutDescriptionExample)

      expect(getAllByTestId(ROW_TESTID)).toHaveLength(4)
      expect(queryAllByTestId(ITEM_DESCRIPTION_TESTID)).toHaveLength(0)
    })

    it('fans the same rows out to two, three and four tracks in the Columns example', () => {
      const { getAllByTestId } = render(ColumnsExample)

      expect(getAllByTestId(TESTID).map((grid) => grid.getAttribute('data-columns'))).toEqual([
        '2',
        '3',
        '4'
      ])
    })
  })

  describe('layout', () => {
    afterEach(async () => {
      await page.viewport(414, 896)
    })

    it.each([390, 768, 1280])(
      'fills every row of the grid at %ipx, so no empty cell shows the divider fill',
      async (width) => {
        await page.viewport(width, 900)
        const { getAllByRole } = render(ColumnsExample)

        for (const grid of getAllByRole('navigation')) {
          const box = grid.getBoundingClientRect()
          const rows = new Map<number, number>()
          for (const column of grid.children) {
            const rect = column.getBoundingClientRect()
            const top = Math.round(rect.top)
            rows.set(top, (rows.get(top) ?? 0) + rect.width)
          }
          const tracks = getComputedStyle(grid).gridTemplateColumns.split(' ').length
          for (const covered of rows.values()) {
            expect(covered + (tracks - 1)).toBeGreaterThanOrEqual(box.width - 1)
          }
        }
      }
    )
  })

  it.each([
    [3, 3, 0],
    [3, 4, 2],
    [3, 5, 1],
    [4, 2, 2],
    [4, 3, 1],
    [4, 4, 0],
    [4, 5, 3]
  ] as const)(
    'fills the free tracks of a %i-column block with %i groups with the canvas',
    async (columns, count, free) => {
      await page.viewport(1280, 900)
      const { getByTestId } = render(LinkDirectory, {
        props: { columns, ariaLabel: 'Platform' },
        slots: { default: () => Array.from({ length: count }, () => h('div', 'Group')) }
      })
      const nav = getByTestId(TESTID)
      const filler = getComputedStyle(nav, '::after')
      const track = nav.children[0]!.getBoundingClientRect().width

      if (!free) {
        expect(filler.display).toBe('none')
        return
      }
      expect(filler.display).toBe('block')
      expect(filler.backgroundColor).not.toBe(getComputedStyle(nav).backgroundColor)
      expect(Math.abs(parseFloat(filler.width) - (track * free + free - 1))).toBeLessThan(1)
      await page.viewport(800, 900)
      expect(getComputedStyle(nav, '::after').display).toBe('none')
    }
  )
})
