import './reflow.css'

import { render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { h } from 'vue'

import DocCallout from '../components/docs/doc-callout/doc-callout.vue'
import DocCard from '../components/docs/doc-card/doc-card.vue'
import DocCardGroup from '../components/docs/doc-card-group/doc-card-group.vue'
import DocFrame from '../components/docs/doc-frame/doc-frame.vue'
import DocLayout from '../components/docs/doc-layout/doc-layout.vue'
import DocProse from '../components/docs/doc-prose/doc-prose.vue'
import Tabs from '../components/navigation/tabs'

const LONG = 'Purge removes a cached object from every location before its time to live runs out. '

describe('docs readability (styled)', () => {
  it('styles a plain link in a DocFrame caption apart from the caption text', () => {
    const { getByTestId, getByRole } = render(() =>
      h(
        DocFrame,
        { src: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=', alt: 'Empty' },
        {
          caption: () => [
            'See the ',
            h('a', { href: 'https://example.com/docs' }, 'CLI reference'),
            '.'
          ]
        }
      )
    )
    const caption = getComputedStyle(getByTestId('doc-frame__caption'))
    const link = getComputedStyle(getByRole('link', { name: 'CLI reference' }))
    expect(link.textDecorationLine).toContain('underline')
    expect(link.color).not.toBe(caption.color)
  })

  it('sets DocCallout copy in the body style with no tightened tracking', () => {
    const { getByTestId } = render(() =>
      h(DocCallout, { variant: 'note' }, () => 'Warm-up is per location, not global.')
    )
    const copy = getByTestId('doc-callout').querySelector<HTMLElement>('[data-code-copy]')!
    const style = getComputedStyle(copy)
    expect(['normal', '0px']).toContain(style.letterSpacing)
    expect(Number.parseFloat(style.fontSize)).toBeGreaterThanOrEqual(14)
  })

  it('caps running text at a reading measure and leaves blocks full width', () => {
    const { container } = render(() =>
      h('div', { style: 'width: 1200px' }, [
        h(DocProse, null, () => [
          h('p', LONG.repeat(6)),
          h('pre', { 'data-doc-block': '' }, [h('code', 'azion deploy')])
        ])
      ])
    )
    const paragraph = container.querySelector('p')!.getBoundingClientRect()
    const block = container.querySelector('pre')!.getBoundingClientRect()
    expect(paragraph.width).toBeLessThanOrEqual(644 + 1)
    expect(block.width).toBeGreaterThan(paragraph.width)
  })

  it('leaves one gap between a tab strip in prose and the block its panel opens with', () => {
    const { getByTestId } = render(() =>
      h(DocProse, null, () => [
        h('p', 'Select an agent.'),
        h(Tabs, { 'data-doc-block': '', defaultValue: 'all' }, () => [
          h(Tabs.List, null, () => h(Tabs.Trigger, { value: 'all', label: 'All' })),
          h(Tabs.Content, { value: 'all' }, () => [
            h(DocCardGroup, { columns: 2 }, () =>
              h(DocCard, { title: 'Guide', href: '/guides/1' }, () => 'Copy.')
            ),
            h(DocCallout, { variant: 'note' }, () => 'Second block.')
          ])
        ])
      ])
    )
    const panel = getByTestId('tabs-content')
    const group = getByTestId('doc-card-group').getBoundingClientRect()
    const gap = group.top - panel.getBoundingClientRect().top
    expect(gap).toBeCloseTo(Number.parseFloat(getComputedStyle(panel).paddingTop), 0)
    const second = getByTestId('doc-callout').getBoundingClientRect()
    expect(second.top - group.bottom).toBeGreaterThanOrEqual(15)
  })

  it.each([
    [320, 'none'],
    [1280, 'inline']
  ])('at %ipx the DocLayout header shows the Docs badge only when it fits', (width, display) => {
    const { container } = render(() =>
      h('div', { style: `width: ${width}px` }, [
        h(DocLayout, {
          navigation: [{ label: 'Docs', items: [{ id: 'a', label: 'A', href: '/a' }] }]
        })
      ])
    )
    const badge = container.querySelector<HTMLElement>('[data-testid="app-header-brand__label"]')!
    expect(getComputedStyle(badge).display === 'none').toBe(display === 'none')
  })
})

describe('DocCard padding in a dense group (styled)', () => {
  afterEach(async () => {
    await page.viewport(414, 896)
  })

  const cardPadding = (columns: 2 | 3) => {
    const { container } = render(() =>
      h(DocCardGroup, { columns }, () =>
        [1, 2, 3].map((n) =>
          h(DocCard, { title: `Guide ${n}`, href: `/guides/${n}` }, () => 'Copy.')
        )
      )
    )
    const style = getComputedStyle(container.querySelector('[data-testid="doc-card"]')!)
    return { start: parseFloat(style.paddingInlineStart), end: parseFloat(style.paddingInlineEnd) }
  }

  it('pads a three-column card less than a two-column one at 1280, clearing the link glyph', async () => {
    await page.viewport(1280, 900)
    const wide = cardPadding(2)
    const dense = cardPadding(3)
    expect(wide.start).toBe(48)
    expect(dense.start).toBe(24)
    expect(dense.end).toBe(32)
  })
})
