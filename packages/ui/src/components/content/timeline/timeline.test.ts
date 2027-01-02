import '../../../test/reflow.css'

import { cleanup, fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'

import DangerExample from '../../../../examples/timeline/danger.vue'
import Default from '../../../../examples/timeline/default.vue'
import Empty from '../../../../examples/timeline/empty.vue'
import ErrorExample from '../../../../examples/timeline/error.vue'
import Groups from '../../../../examples/timeline/groups.vue'
import Info from '../../../../examples/timeline/info.vue'
import Loading from '../../../../examples/timeline/loading.vue'
import Neutral from '../../../../examples/timeline/neutral.vue'
import Sizes from '../../../../examples/timeline/sizes.vue'
import Success from '../../../../examples/timeline/success.vue'
import Warning from '../../../../examples/timeline/warning.vue'
import WithIcon from '../../../../examples/timeline/with-icon.vue'
import WithMarker from '../../../../examples/timeline/with-marker.vue'
import { announced, clearAnnouncer, recordAnnouncements } from '../../../test/announcer'
import { expectNoA11yViolations } from '../../../test/axe'
import ConfigProvider from '../../layout/config-provider/config-provider.vue'
import { useTimelineContext } from './composables/use-timeline-context'
import Timeline, { TimelineGroup, TimelineItem } from './index'
import TimelineRoot from './timeline.vue'

const NOW = Date.UTC(2026, 10, 21, 16, 0, 0)

const items = () => [
  h(TimelineItem, {
    title: 'SLA breached',
    severity: 'danger',
    icon: 'az az-clock',
    actor: 'System',
    time: '2026-11-21T15:30:00Z'
  }),
  h(TimelineItem, { title: 'Ticket opened', description: 'Duplicate charge.' })
]

function mount(props: Record<string, unknown> = {}, children = items) {
  return render({
    render: () =>
      h(ConfigProvider, { now: NOW, timeZone: 'UTC', locale: 'en-US' }, () =>
        h(TimelineRoot, props, children)
      )
  })
}

afterEach(clearAnnouncer)

describe('Timeline', () => {
  it('exposes Item and Group on the compound', () => {
    expect(Timeline.Item).toBe(TimelineItem)
    expect(Timeline.Group).toBe(TimelineGroup)
  })

  it('renders an ordered list named by the locale catalog, with own test ids', () => {
    const { getByTestId, getAllByTestId } = mount()
    const root = getByTestId('timeline')
    expect(root.tagName).toBe('OL')
    expect(root.getAttribute('aria-label')).toBe('Activity')
    expect(root.dataset.orientation).toBe('vertical')
    expect(getAllByTestId('timeline-item')).toHaveLength(2)
    expect(getAllByTestId('timeline-item')[0].tagName).toBe('LI')
  })

  it('lets the consumer data-testid and aria-label win', () => {
    const { getByTestId } = mount({
      'data-testid': 'ticket-activity',
      ariaLabel: 'Ticket activity'
    })
    expect(getByTestId('ticket-activity').getAttribute('aria-label')).toBe('Ticket activity')
  })

  it('mirrors size on the root and on every item', () => {
    const { getByTestId, getAllByTestId } = mount({ size: 'small' })
    expect(getByTestId('timeline').dataset.size).toBe('small')
    for (const item of getAllByTestId('timeline-item')) expect(item.dataset.size).toBe('small')
  })

  it('renders title, description, actor and time, and the severity and marker kind', () => {
    const { getAllByTestId, getByText, container } = mount()
    const [breach, opened] = getAllByTestId('timeline-item')
    expect(breach.dataset.severity).toBe('danger')
    expect(breach.dataset.marker).toBe('icon')
    expect(breach.querySelector('[data-testid="timeline-item__marker"] i')?.classList).toContain(
      'az-clock'
    )
    expect(getByText('SLA breached').dataset.slot).toBe('timeline-title')
    expect(breach.querySelector('bdi')?.textContent).toBe('System')
    expect(breach.querySelector('time')?.getAttribute('datetime')).toBe('2026-11-21T15:30:00.000Z')
    expect(opened.dataset.severity).toBe('neutral')
    expect(opened.dataset.marker).toBe('dot')
    expect(opened.querySelector('time')).toBeNull()
    expect(opened.querySelector('[data-slot="timeline-meta"]')).toBeNull()
    expect(getByText('Duplicate charge.').dataset.slot).toBe('timeline-description')
    expect(container.querySelectorAll('[data-slot="timeline-body"]')).toHaveLength(0)
  })

  it('passes timeFormat to every Timestamp', () => {
    const { getAllByTestId } = mount({ timeFormat: 'relative' })
    expect(getAllByTestId('timestamp')[0].dataset.format).toBe('relative')
  })

  it('hides the marker column from assistive technology', () => {
    const { getAllByTestId } = mount()
    const marker = getAllByTestId('timeline-item__marker')[0]
    expect(marker.parentElement?.getAttribute('aria-hidden')).toBe('true')
    expect(marker.parentElement?.querySelector('[data-slot="timeline-connector"]')).not.toBeNull()
  })

  it('renders the marker slot in place of the dot', () => {
    const { getAllByTestId } = render(WithMarker)
    const item = getAllByTestId('timeline-item')[0]
    expect(item.dataset.marker).toBe('custom')
    expect(
      item.querySelector('[data-testid="timeline-item__marker"] [data-testid="avatar"]')
    ).not.toBeNull()
  })

  it('renders the title slot in place of the title text', () => {
    const { getByTestId } = mount({}, () => [
      h(
        TimelineItem,
        { title: 'Fallback' },
        { title: () => h('a', { href: '/versions/AK7D0ZX4' }, 'AK7D0ZX4') }
      )
    ])
    const title = getByTestId('timeline-item__title')
    expect(title.querySelector('a')?.getAttribute('href')).toBe('/versions/AK7D0ZX4')
    expect(title.textContent).toBe('AK7D0ZX4')
  })

  it('renders the default slot as the body', () => {
    const body = render(Default).getAllByTestId('timeline-item')[2]
    expect(body.querySelector('[data-slot="timeline-body"]')?.textContent).toContain(
      'Billing queue'
    )
  })

  it('groups items under a label that names the nested list', () => {
    const { getAllByTestId } = render(Groups)
    const groups = getAllByTestId('timeline-group')
    expect(groups).toHaveLength(2)
    const label = groups[0].querySelector<HTMLElement>('[data-testid="timeline-group__label"]')!
    expect(label.textContent).toBe('November 21, 2026')
    const list = groups[0].querySelector('ol')!
    expect(list.getAttribute('aria-labelledby')).toBe(label.id)
    expect(list.querySelectorAll(':scope > li[data-slot="timeline-item"]')).toHaveLength(2)
  })

  it('shows only the time of an item inside a group, whose label carries the date', () => {
    const grouped = render(Groups)
    const formats = grouped
      .getAllByTestId('timestamp')
      .map((stamp) => stamp.getAttribute('data-format'))
    expect(formats.length).toBeGreaterThan(0)
    expect(new Set(formats)).toEqual(new Set(['time']))
    grouped.unmount()

    const flat = mount({})
    expect(flat.getAllByTestId('timestamp')[0]?.getAttribute('data-format')).toBe('local')
  })

  it('shows placeholders and announces the loading label while loading, and hides the slot', async () => {
    const { findByTestId, getByTestId, getAllByTestId, queryByText } = mount({ loading: true })
    const root = getByTestId('timeline')
    expect(root.getAttribute('aria-busy')).toBe('true')
    expect(root.dataset.loading).toBe('true')
    expect((await findByTestId('timeline__state')).dataset.type).toBe('loading')
    expect(getAllByTestId('timeline__placeholder')).toHaveLength(3)
    expect(
      getByTestId('timeline__state__loading').firstElementChild?.getAttribute('aria-hidden')
    ).toBe('true')
    expect(announced()).toBe('Loading activity')
    expect(queryByText('SLA breached')).toBeNull()
  })

  it('draws each placeholder like an item, so the loaded list keeps its shape', async () => {
    const described = () =>
      [1, 2].map((index) =>
        h(TimelineItem, {
          title: `Status changed ${index}`,
          description: 'Duplicate charge.',
          actor: 'Sam Lee',
          time: '2026-11-21T14:05:00Z'
        })
      )
    const loaded = mount({ style: 'width: 960px' }, described)
    const [firstItem] = loaded
      .getAllByText(/Status changed/)
      .map((title) => title.closest('[data-slot="timeline-item"]') as HTMLElement)
    const itemHeight = firstItem!.getBoundingClientRect().height
    cleanup()
    const loading = mount({ loading: true, loadingCount: 2, style: 'width: 960px' })
    const [first, last] = (await loading.findAllByTestId('timeline__placeholder')) as [
      HTMLElement,
      HTMLElement
    ]
    expect(Math.abs(first.getBoundingClientRect().height - itemHeight)).toBeLessThan(1)
    const [connector, lastConnector] = loading.getAllByTestId(
      'timeline__placeholder-connector'
    ) as [HTMLElement, HTMLElement]
    expect(connector.getBoundingClientRect().height).toBeGreaterThan(0)
    expect(getComputedStyle(lastConnector).display).toBe('none')
    expect(first.contains(connector) && last.contains(lastConnector)).toBe(true)
  })

  it('draws loadingCount placeholders, never fewer than one', async () => {
    expect(
      await mount({ loading: true, loadingCount: 5 }).findAllByTestId('timeline__placeholder')
    ).toHaveLength(5)
    cleanup()
    expect(
      await mount({ loading: true, loadingCount: 0 }).findAllByTestId('timeline__placeholder')
    ).toHaveLength(1)
  })

  it('uses loadingLabel over the catalog', async () => {
    mount({ loading: true, loadingLabel: 'Loading ticket history' })
    expect(announced()).toBe('Loading ticket history')
  })

  it('is not busy when not loading', () => {
    const { getByTestId } = mount()
    expect(getByTestId('timeline').hasAttribute('aria-busy')).toBe(false)
  })

  it('shows the empty state only when the slot renders no item', async () => {
    const filled = mount()
    expect(filled.queryByTestId('timeline__state')?.checkVisibility() ?? false).toBe(false)
    await nextTick()
    expect(filled.queryByTestId('timeline__state')).toBeNull()
    filled.unmount()
    const empty = mount({}, () => [])
    const state = await empty.findByTestId('timeline__state__empty')
    expect(state.checkVisibility()).toBe(true)
    await waitFor(() => expect(state.textContent).toContain('No activity yet'))
    expect(state.textContent).toContain('Events show up here as they happen.')
    expect(state.querySelector('.az-history')).not.toBeNull()
  })

  it('uses emptyTitle and emptyDescription over the catalog', async () => {
    const state = await render(Empty).findByTestId('timeline__state__empty')
    await waitFor(() => expect(state.textContent).toContain('No activity on this ticket yet'))
    expect(state.textContent).toContain('Status changes, assignments and comments show up here.')
  })

  it('renders the empty and failed titles as h2 headings', async () => {
    const empty = mount({}, () => [])
    expect((await empty.findByRole('heading', { name: 'No activity yet' })).tagName).toBe('H2')
    empty.unmount()
    const failed = mount({ error: 'Timed out.' })
    const heading = await failed.findByRole('heading', { name: 'Could not load the activity' })
    expect(heading.tagName).toBe('H2')
  })

  it('renders the empty and failed titles at headingLevel', async () => {
    const empty = mount({ headingLevel: 3 }, () => [])
    expect((await empty.findByRole('heading', { name: 'No activity yet' })).tagName).toBe('H3')
    empty.unmount()
    const failed = mount({ error: 'Timed out.', headingLevel: 4 })
    const heading = await failed.findByRole('heading', { name: 'Could not load the activity' })
    expect(heading.tagName).toBe('H4')
  })

  it('announces the number of events when the load ends, never a false empty', async () => {
    const loading = ref(true)
    const view = render({
      render: () =>
        h(ConfigProvider, { now: NOW, timeZone: 'UTC', locale: 'en-US' }, () =>
          h(TimelineRoot, { loading: loading.value }, items)
        )
    })
    expect(announced()).toBe('Loading activity')
    const { messages, stop } = recordAnnouncements()
    loading.value = false
    await waitFor(() => expect(announced()).toBe('2 results'))
    stop()
    expect(messages).not.toContain('No activity yet')
    expect(view.getAllByTestId('timeline-item')).toHaveLength(2)
    expect(view.queryByTestId('timeline__state')).toBeNull()
  })

  it('announces a failed load through the page announcer, never as an alert', async () => {
    const error = ref('')
    const view = render({
      render: () =>
        h(ConfigProvider, { now: NOW, timeZone: 'UTC', locale: 'en-US' }, () =>
          h(TimelineRoot, { loading: !error.value, error: error.value }, items)
        )
    })
    error.value = 'The activity service timed out.'
    await waitFor(() => expect(announced()).toBe('The activity service timed out.'))
    expect(view.queryByRole('alert')).toBeNull()
  })

  it('keeps the space before the first group when the hidden empty item sits before it', () => {
    const groups = render(Groups).getAllByTestId('timeline-group')
    expect(getComputedStyle(groups[0]).paddingTop).toBe('0px')
    expect(getComputedStyle(groups[1]).paddingTop).not.toBe('0px')
  })

  it('shows a failed load in place of the items, announced, never as empty', async () => {
    const { getByTestId, findByTestId, queryByTestId, queryByText, queryByRole } = mount({
      error: 'The activity service timed out.'
    })
    const state = await findByTestId('timeline__state__error')
    expect(getByTestId('timeline').dataset.error).toBe('true')
    await waitFor(() => expect(state.textContent).toContain('Could not load the activity'))
    expect(state.textContent).toContain('The activity service timed out.')
    expect(queryByRole('alert')).toBeNull()
    expect(queryByTestId('timeline__state__empty')).toBeNull()
    expect(queryByText('SLA breached')).toBeNull()
  })

  it('keeps loading over error', () => {
    const { getByTestId, queryByTestId } = mount({ loading: true, error: 'Timed out.' })
    expect(getByTestId('timeline').hasAttribute('data-error')).toBe(false)
    expect(queryByTestId('timeline__state__error')).toBeNull()
  })

  it('offers Try again only when the page listens to retry, and emits retry from it', async () => {
    const silent = mount({ error: 'Timed out.' })
    await silent.findByText('Could not load the activity')
    expect(silent.queryByTestId('timeline__state__retry')).toBeNull()
    silent.unmount()
    const view = render(ErrorExample)
    await fireEvent.click(await view.findByRole('button', { name: 'Try again' }))
    expect(view.queryByTestId('timeline__state__error')).toBeNull()
    expect(view.getAllByTestId('timeline-item')).toHaveLength(2)
  })

  it('throws when a part is used outside a Timeline', () => {
    const Loose = defineComponent({ setup: () => () => h(TimelineItem, { title: 'Loose' }) })
    expect(() => render(Loose)).toThrow('useTimelineContext must be used within a Timeline.')
  })

  it('exports its context so an app can write its own part', () => {
    let size = ''
    const Part = defineComponent({
      setup() {
        size = useTimelineContext().size.value
        return () => h('li', 'custom')
      }
    })
    mount({ size: 'small' }, () => [h(Part)])
    expect(size).toBe('small')
  })

  it('keeps its structure under dir="rtl"', () => {
    const { getAllByTestId } = render({
      render: () =>
        h('div', { dir: 'rtl' }, [
          h(ConfigProvider, { now: NOW, timeZone: 'UTC', locale: 'en-US' }, () =>
            h(TimelineRoot, {}, items)
          )
        ])
    })
    const item = getAllByTestId('timeline-item')[0]
    expect(item.firstElementChild?.getAttribute('aria-hidden')).toBe('true')
    expect(item.className).toContain('gap-x-(--spacing-sm)')
    expect(item.className).not.toMatch(/\b(ml|mr|pl|pr|left|right)-/)
  })

  it('has no axe violations', async () => {
    await expectNoA11yViolations(render(Default).container)
    await expectNoA11yViolations(render(Groups).container)
    await expectNoA11yViolations(render(Loading).container)
    await expectNoA11yViolations(render(WithMarker).container)
    const empty = render(Empty)
    await empty.findByRole('heading', { name: 'No activity on this ticket yet' })
    await expectNoA11yViolations(empty.container)
    const failed = render(ErrorExample)
    await failed.findByRole('button', { name: 'Try again' })
    await expectNoA11yViolations(failed.container)
  })

  it.each([
    ['Neutral', Neutral, 'neutral'],
    ['Info', Info, 'info'],
    ['Success', Success, 'success'],
    ['Warning', Warning, 'warning'],
    ['Danger', DangerExample, 'danger']
  ])(
    'renders one dot event in the severity its name says in the %s example',
    async (_, example, severity) => {
      const { getAllByTestId, container } = render(example)
      const events = getAllByTestId('timeline-item')
      expect(events).toHaveLength(1)
      expect(events[0]).toHaveAttribute('data-severity', severity)
      expect(events[0]).toHaveAttribute('data-marker', 'dot')
      await expectNoA11yViolations(container)
    }
  )

  it('gives every event its own glyph in the WithIcon example', async () => {
    const { getAllByTestId, container } = render(WithIcon)
    const events = getAllByTestId('timeline-item')
    expect(events.map((event) => event.dataset.marker)).toEqual(Array(5).fill('icon'))
    expect(new Set(events.map((event) => event.dataset.severity)).size).toBe(5)
    const glyphs = events.map((event) => event.querySelector('i')?.className)
    expect(new Set(glyphs).size).toBe(5)
    await expectNoA11yViolations(container)
  })

  it('renders the whole scale, small then medium, in the Sizes example', () => {
    const lists = render(Sizes).getAllByTestId('timeline')
    expect(lists.map((list) => list.dataset.size)).toEqual(['small', 'medium'])
  })

  it('draws a custom marker in the WithMarker example', () => {
    const events = render(WithMarker).getAllByTestId('timeline-item')
    expect(events.every((event) => event.dataset.marker === 'custom')).toBe(true)
  })
})
