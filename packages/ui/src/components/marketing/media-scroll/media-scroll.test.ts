import { render } from '@testing-library/vue'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { h, nextTick } from 'vue'

import Sizes from '../../../../examples/media-scroll/sizes.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import MediaScroll, { type MediaScrollItem } from './media-scroll.vue'

const TESTID = 'media-scroll'

const PIXEL = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='

const ITEMS: MediaScrollItem[] = [
  {
    title: 'Automated deployment via Git or CLI',
    description: 'Push to a branch or run one command and the build lands in every location.',
    src: PIXEL,
    alt: 'A push turning into a deployment'
  },
  {
    title: 'Infrastructure as code with Terraform',
    description: 'Declare workloads, rules and domains in the provider and apply them.',
    src: PIXEL,
    alt: 'A Terraform plan applying a workload'
  },
  {
    title: 'Metrics and events via GraphQL API',
    description: 'Query the same numbers the console charts, with one endpoint.',
    src: PIXEL,
    alt: 'A GraphQL query returning request metrics'
  }
]

const SPAN = 1 + ITEMS.length

function pinGeometry(): () => void {
  const style = document.createElement('style')
  style.textContent = `
    body { margin: 0 }
    [data-testid="${TESTID}"] { display: block; position: relative; height: calc(100vh * ${SPAN}) }
    [data-testid="${TESTID}"] > div {
      position: sticky; top: 0; height: 100vh; overflow: hidden
    }
  `
  document.head.append(style)
  return () => style.remove()
}

/** One claim's share of the pinned scroll, in px — the track is one screen per claim plus one. */
function slice(): number {
  return globalThis.innerHeight
}

async function scrollTo(y: number): Promise<void> {
  globalThis.scrollTo(0, y)
  for (let i = 0; i < 3; i += 1) {
    await new Promise((resolve) => globalThis.requestAnimationFrame(() => resolve(null)))
  }
  await nextTick()
}

function rowsOf(container: Element): globalThis.HTMLLIElement[] {
  const list = container.querySelector('ol')
  return list ? ([...list.children] as globalThis.HTMLLIElement[]) : []
}

function activeTitle(container: Element): string {
  const row = rowsOf(container).find((item) => item.getAttribute('data-active') !== null)
  return row?.querySelector('h3')?.textContent?.trim() ?? ''
}

function completedTitles(container: HTMLElement): string[] {
  return rowsOf(container)
    .filter((row) => row.getAttribute('data-completed') !== null)
    .map((row) => row.querySelector('h3')?.textContent?.trim() ?? '')
}

async function viewport(width: number): Promise<void> {
  await page.viewport(width, 900)
  await vi.waitFor(() => expect(globalThis.matchMedia(`(width: ${width}px)`).matches).toBe(true))
}

beforeAll(async () => {
  await viewport(1280)
})

afterAll(async () => {
  await page.viewport(414, 896)
})

afterEach(async () => {
  await scrollTo(0)
})

describe('MediaScroll', () => {
  it('renders the derived testid and lets a consumer override it', () => {
    const { container } = render(MediaScroll, { props: { items: ITEMS } })
    expect(container.querySelector(`[data-testid="${TESTID}"]`)).not.toBeNull()

    const custom = render(MediaScroll, {
      props: { items: ITEMS },
      attrs: { 'data-testid': 'dev-platform-stack' }
    })
    expect(custom.container.querySelector('[data-testid="dev-platform-stack"]')).not.toBeNull()
    expect(custom.container.querySelector(`[data-testid="${TESTID}"]`)).toBeNull()
  })

  it('lays the whole size scale side by side in the Sizes example', () => {
    const { container } = render(Sizes)
    const bands = [...container.querySelectorAll(`[data-testid="${TESTID}"]`)]

    expect(bands.map((band) => band.getAttribute('data-size'))).toEqual([
      'small',
      'medium',
      'large'
    ])
  })

  it('renders nothing when there are no items', () => {
    const { container } = render(MediaScroll, { props: { items: [] } })
    expect(container.querySelector(`[data-testid="${TESTID}"]`)).toBeNull()
  })

  it('renders every claim as an ordered list entry with its own control', async () => {
    const { container } = render(MediaScroll, { props: { items: ITEMS } })
    await nextTick()
    const rows = rowsOf(container as HTMLElement)
    expect(rows).toHaveLength(ITEMS.length)
    expect(rows.map((row) => row.querySelector('button')?.textContent?.trim())).toEqual(
      ITEMS.map((item) => item.title)
    )
    expect(container.querySelectorAll('ol')).toHaveLength(1)
  })

  it.each(['small', 'medium', 'large'] as const)('carries data-size for %s', (size) => {
    const { container } = render(MediaScroll, { props: { items: ITEMS, size } })
    expect(container.querySelector(`[data-testid="${TESTID}"]`)?.getAttribute('data-size')).toBe(
      size
    )
  })

  it('opens the first claim at rest and marks it aria-current', async () => {
    const { container } = render(MediaScroll, { props: { items: ITEMS } })
    await nextTick()
    expect(activeTitle(container as HTMLElement)).toBe(ITEMS[0].title)
    expect(completedTitles(container as HTMLElement)).toEqual([])

    const current = [...container.querySelectorAll('button[aria-current="true"]')]
    expect(current).toHaveLength(1)
    expect(current[0].textContent?.trim()).toBe(ITEMS[0].title)
  })

  it('rests a read claim at the muted text tone, never faded with opacity', () => {
    const { container } = render(MediaScroll, { props: { items: ITEMS } })
    for (const title of container.querySelectorAll('h3')) {
      expect(title.classList.contains('lg:text-(--text-muted)')).toBe(true)
      expect([...title.classList].some((name) => name.includes('opacity-'))).toBe(false)
    }
  })

  it('marks data-progress only while showProgress is on', () => {
    const on = render(MediaScroll, { props: { items: ITEMS } })
    expect(
      on.container.querySelector(`[data-testid="${TESTID}"]`)?.getAttribute('data-progress')
    ).toBe('true')

    const off = render(MediaScroll, { props: { items: ITEMS, showProgress: false } })
    expect(
      off.container.querySelector(`[data-testid="${TESTID}"]`)?.getAttribute('data-progress')
    ).toBeNull()
  })

  it('renders the media slot for the open claim, with the item and index in scope', () => {
    const seen: number[] = []
    const { container } = render(MediaScroll, {
      props: { items: ITEMS },
      slots: {
        media: ({ item, index }: { item: MediaScrollItem; index: number }) => {
          seen.push(index)
          return h('p', { 'data-scene': index }, item.title)
        }
      }
    })
    expect(seen).toContain(0)
    expect(container.querySelectorAll('[data-scene]').length).toBeGreaterThan(0)
    expect(container.querySelector('[data-scene="0"]')?.textContent).toBe(ITEMS[0].title)
  })

  it('renders each claim its own actions, with the item and index in scope', () => {
    const { container } = render(MediaScroll, {
      props: { items: ITEMS },
      slots: {
        actions: ({ item, index }: { item: MediaScrollItem; index: number }) =>
          h('a', { 'data-action': index, href: '#more' }, `More on ${item.title}`)
      }
    })
    const actions = [...container.querySelectorAll('[data-action]')]
    expect(actions.map((action) => action.getAttribute('data-action'))).toEqual(['0', '1', '2'])
    expect(actions[1].textContent).toBe(`More on ${ITEMS[1].title}`)
    const rows = [...container.querySelectorAll('ol > li')]
    expect(rows.every((row, index) => row.contains(actions[index]))).toBe(true)
  })

  it('renders the backdrop once, outside every claim medium', () => {
    const { container } = render(MediaScroll, {
      props: { items: ITEMS },
      slots: {
        media: ({ index }: { index: number }) => h('p', { 'data-scene': index }),
        backdrop: () => h('i', { 'data-backdrop': '' })
      }
    })
    const backdrops = container.querySelectorAll('[data-backdrop]')
    expect(backdrops).toHaveLength(1)
    const scenes = [...container.querySelectorAll('[data-scene]')]
    expect(scenes.some((scene) => scene.parentElement?.contains(backdrops[0]))).toBe(false)
  })

  it('adds no controls to a claim when the actions slot is empty', async () => {
    const { container } = render(MediaScroll, { props: { items: ITEMS } })
    await nextTick()
    expect(container.querySelectorAll('ol > li button')).toHaveLength(ITEMS.length)
    expect(container.querySelector('ol a')).toBeNull()
  })

  it('mounts one pinned medium per claim from lg, and leaves only the open one interactive', async () => {
    const actives: Record<number, boolean> = {}
    const { container } = render(MediaScroll, {
      props: { items: ITEMS },
      slots: {
        media: ({ index, active }: { index: number; active: boolean }) => {
          actives[index] = active
          return h('p', { 'data-scene': index })
        }
      }
    })
    await nextTick()
    await nextTick()
    expect(container.querySelectorAll('[data-scene]')).toHaveLength(ITEMS.length)
    expect(container.querySelector('ol [data-scene]')).toBeNull()
    expect(actives).toEqual({ 0: true, 1: false, 2: false })
    const media = ITEMS.map((_, index) => container.querySelector(`[data-scene="${index}"]`)!)
    expect(media.map((scene) => scene.closest('[inert]') === null)).toEqual([true, false, false])
  })

  it('keeps each medium mounted as the open claim changes, so focus inside it is never dropped', async () => {
    const release = pinGeometry()
    try {
      const { container } = render(MediaScroll, {
        props: { items: ITEMS },
        slots: { media: ({ index }: { index: number }) => h('p', { 'data-scene': index }) }
      })
      await nextTick()
      const first = container.querySelector('[data-scene="0"]')
      rowsOf(container)[2].querySelector('button')?.click()
      await scrollTo(globalThis.scrollY)
      rowsOf(container)[0].querySelector('button')?.click()
      await scrollTo(globalThis.scrollY)
      expect(container.querySelector('[data-scene="0"]')).toBe(first)
    } finally {
      release()
    }
  })

  it('probes the actions slot once per claim per render', () => {
    let probes = 0
    render(MediaScroll, {
      props: { items: ITEMS },
      slots: {
        actions: ({ index }: { index: number }) => {
          probes += 1
          return h('a', { href: '#more' }, `More ${index}`)
        }
      }
    })
    // one probe for data-actions/v-if and one real render of the slot, per claim
    expect(probes).toBe(ITEMS.length * 2)
  })

  it('falls back to the item image when the media slot is empty', () => {
    const { container } = render(MediaScroll, { props: { items: ITEMS } })
    const images = [...container.querySelectorAll('img')]
    expect(images.length).toBeGreaterThan(0)
    expect(images.every((image) => image.getAttribute('alt') !== null)).toBe(true)
  })

  it('advances the open claim as the band is scrolled through, and emits each change', async () => {
    const release = pinGeometry()
    try {
      const { container, emitted } = render(MediaScroll, { props: { items: ITEMS } })
      await scrollTo(0)
      expect(activeTitle(container as HTMLElement)).toBe(ITEMS[0].title)

      await scrollTo(slice() * 1.5)
      expect(activeTitle(container as HTMLElement)).toBe(ITEMS[1].title)
      expect(completedTitles(container as HTMLElement)).toEqual([ITEMS[0].title])

      await scrollTo(slice() * 2.5)
      expect(activeTitle(container as HTMLElement)).toBe(ITEMS[2].title)
      expect(completedTitles(container as HTMLElement)).toEqual([ITEMS[0].title, ITEMS[1].title])

      expect(emitted('active-index-change')).toEqual([[1], [2]])
    } finally {
      release()
    }
  })

  it('fills the progress line without running its slots again on scroll', async () => {
    const release = pinGeometry()
    try {
      let calls = 0
      const { container } = render(MediaScroll, {
        props: { items: ITEMS },
        slots: {
          media: ({ index }: { index: number }) => {
            calls += 1
            return h('div', `Medium ${index}`)
          }
        }
      })
      const width = (): number =>
        Number.parseFloat(
          container.querySelector<HTMLElement>('li[data-active] > span[aria-hidden="true"]')!.style
            .width
        )
      await scrollTo(slice() * 1.2)
      expect(width()).toBeCloseTo(20, 0)
      const settled = calls
      await scrollTo(slice() * 1.5)
      expect(width()).toBeCloseTo(50, 0)
      expect(calls).toBe(settled)
      await scrollTo(slice() * 0.4)
      expect(width()).toBeCloseTo(40, 0)
    } finally {
      release()
    }
  })

  it('does not re-emit while the scroll stays inside one claim', async () => {
    const release = pinGeometry()
    try {
      const { emitted } = render(MediaScroll, { props: { items: ITEMS } })

      await scrollTo(slice() * 1.2)
      await scrollTo(slice() * 1.4)
      await scrollTo(slice() * 1.8)

      expect(emitted('active-index-change')).toEqual([[1]])
    } finally {
      release()
    }
  })

  it('holds the last claim open past the end of the band', async () => {
    const release = pinGeometry()
    try {
      const { container } = render(MediaScroll, { props: { items: ITEMS } })
      await scrollTo(slice() * SPAN * 2)
      expect(activeTitle(container as HTMLElement)).toBe(ITEMS[ITEMS.length - 1].title)
    } finally {
      release()
    }
  })

  it('marks only the claims whose actions slot renders something', () => {
    const { container } = render(MediaScroll, {
      props: { items: ITEMS },
      slots: {
        actions: ({ index }: { index: number }) =>
          index === 1 ? h('a', { href: '#' }, 'Docs') : null
      }
    })
    const rows = rowsOf(container)

    expect(rows.map((row) => row.hasAttribute('data-actions'))).toEqual([false, true, false])
    expect(rows[0].textContent).not.toContain('Docs')
    expect(rows[1].textContent).toContain('Docs')
  })

  it('tightens the rows from six claims up', () => {
    const many = [...ITEMS, ...ITEMS].map((item, index) => ({
      ...item,
      title: `${item.title} ${index}`
    }))
    const few = render(MediaScroll, { props: { items: ITEMS } })
    const dense = render(MediaScroll, { props: { items: many } })

    expect(rowsOf(few.container).some((row) => row.hasAttribute('data-dense'))).toBe(false)
    expect(rowsOf(dense.container).every((row) => row.hasAttribute('data-dense'))).toBe(true)
  })

  it('opens the claim that was clicked, whatever the page scroll padding', async () => {
    const release = pinGeometry()
    document.documentElement.style.scrollPaddingTop = '78px'
    try {
      const { container } = render(MediaScroll, { props: { items: ITEMS } })
      await nextTick()
      await scrollTo(slice() * 0.2)

      for (const index of [2, 0, 1, 2, 1]) {
        rowsOf(container)[index].querySelector('button')?.click()
        await scrollTo(globalThis.scrollY)
        expect(activeTitle(container)).toBe(ITEMS[index].title)
      }
    } finally {
      document.documentElement.style.scrollPaddingTop = ''
      release()
    }
  })

  it('opens a focused claim on the next render, before the scroll settles, so Tab reaches its actions', async () => {
    const release = pinGeometry()
    try {
      const { container, emitted } = render(MediaScroll, {
        props: { items: ITEMS },
        slots: { actions: () => h('a', { href: '#' }, 'Docs') }
      })
      await nextTick()
      rowsOf(container)[2].querySelector('button')?.focus()
      await nextTick()
      expect(activeTitle(container)).toBe(ITEMS[2].title)
      await scrollTo(globalThis.scrollY)
      expect(activeTitle(container)).toBe(ITEMS[2].title)
      expect(emitted('active-index-change')).toEqual([[2]])
    } finally {
      release()
    }
  })

  it('tabs from a claim to its actions, then to its own medium, then to the next claim', async () => {
    const release = pinGeometry()
    try {
      const { container } = render(MediaScroll, {
        props: { items: ITEMS },
        slots: {
          actions: ({ index }: { index: number }) => h('a', { href: '#docs' }, `Docs ${index}`),
          media: ({ index }: { index: number }) =>
            h('button', { type: 'button', 'aria-label': `Copy sample ${index}` }, 'Copy')
        }
      })
      await nextTick()
      const name = () => {
        const el = document.activeElement
        return el?.getAttribute('aria-label') || el?.textContent?.trim() || ''
      }
      rowsOf(container)[0].querySelector('button')?.focus()
      await nextTick()
      expect(rowsOf(container).map((row) => row.querySelector('[inert] a') === null)).toEqual([
        true,
        false,
        false
      ])
      const forward = [name()]
      for (let step = 0; step < 8; step += 1) {
        await userEvent.keyboard('{Tab}')
        await nextTick()
        forward.push(name())
      }
      expect(forward).toEqual([
        ITEMS[0].title,
        'Docs 0',
        'Copy sample 0',
        ITEMS[1].title,
        'Docs 1',
        'Copy sample 1',
        ITEMS[2].title,
        'Docs 2',
        'Copy sample 2'
      ])

      rowsOf(container)[1].querySelector('button')?.focus()
      await nextTick()
      await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
      await vi.waitFor(() => expect(name()).toBe('Copy sample 0'))
      expect(activeTitle(container)).toBe(ITEMS[0].title)
      await userEvent.keyboard('{Shift>}{Tab}{/Shift}')
      expect(name()).toBe('Docs 0')
    } finally {
      release()
    }
  })

  it('renders each title as plain heading text below lg, with no control that does nothing', async () => {
    await viewport(390)
    try {
      const { container } = render(MediaScroll, { props: { items: ITEMS } })
      await nextTick()
      expect(container.querySelectorAll('ol button')).toHaveLength(0)
      expect(rowsOf(container).map((row) => row.querySelector('h3')?.textContent?.trim())).toEqual(
        ITEMS.map((item) => item.title)
      )
      await expectNoA11yViolations(container)
    } finally {
      await viewport(1280)
    }
  })

  it('hands every claim an active medium and active actions below lg, where all are open', async () => {
    await viewport(390)
    try {
      const { container } = render(MediaScroll, {
        props: { items: ITEMS },
        slots: {
          media: ({ active }: { active: boolean }) => h('div', { 'data-medium': String(active) }),
          actions: ({ active }: { active: boolean }) => [h('a', { 'data-action': String(active) })]
        }
      })
      await nextTick()
      const read = (name: string) =>
        [...container.querySelectorAll(`[${name}]`)].map((el) => el.getAttribute(name))
      expect(read('data-medium')).toEqual(ITEMS.map(() => 'true'))
      expect(read('data-action')).toEqual(ITEMS.map(() => 'true'))
    } finally {
      await viewport(1280)
    }
  })

  it('emits the reset when the list shrinks below the open claim, and only then', async () => {
    const { container, emitted, rerender } = render(MediaScroll, { props: { items: ITEMS } })
    await nextTick()
    await rerender({ items: ITEMS.slice(0, 2) })
    expect(emitted()['active-index-change']).toBeUndefined()

    await rerender({ items: ITEMS })
    rowsOf(container)[2]!.querySelector('button')!.click()
    await nextTick()
    await rerender({ items: ITEMS.slice(0, 2) })
    expect(emitted()['active-index-change']).toEqual([[2], [0]])
  })

  it('keeps every claim in the accessibility tree while the band rests', async () => {
    const { container } = render(MediaScroll, { props: { items: ITEMS } })
    for (const item of ITEMS) {
      expect(container.textContent).toContain(item.title)
      expect(container.textContent).toContain(item.description)
    }
    await expectNoA11yViolations(container)
  })
})
