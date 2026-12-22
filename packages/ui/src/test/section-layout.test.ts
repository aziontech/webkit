import './reflow.css'

import { render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { commands, page } from 'vitest/browser'
import { type Component, h } from 'vue'

import HeroFormDefault from '../../examples/hero-form-section/default.vue'
import HeroTopology from '../../examples/hero-section/topology.vue'
import JobPostingDefault from '../../examples/job-posting-section/default.vue'
import LogoWallRegistry from '../../examples/logo-wall-section/registry.vue'
import MediaSplitIllustration from '../../examples/media-split-section/illustration.vue'
import MediaSplitVertical from '../../examples/media-split-section/vertical.vue'
import MediaSplitStackDefault from '../../examples/media-split-stack-section/default.vue'
import PlanComparisonBandLinks from '../../examples/plan-comparison-section/band-links.vue'
import ProcessScrollPinned from '../../examples/process-scroll-section/pinned.vue'
import SubjectGridDefault from '../../examples/subject-grid-section/default.vue'
import TemplateGalleryDefault from '../../examples/template-gallery-section/default.vue'
import MediaSplitSection from '../components/section/media-split-section/media-split-section.vue'
import PhotoMarqueeSection from '../components/section/photo-marquee-section/photo-marquee-section.vue'
import RecognitionMarqueeSection from '../components/section/recognition-marquee-section/recognition-marquee-section.vue'
import StepsListSection from '../components/section/steps-list-section/steps-list-section.vue'
import SubjectGridSection from '../components/section/subject-grid-section/subject-grid-section.vue'

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))

async function mountAt(component: Component, width: number) {
  await page.viewport(width, 900)
  await waitFor(() => expect(window.matchMedia(`(width: ${width}px)`).matches).toBe(true))
  const view = render(component)
  await frame()
  await frame()
  return view.container as HTMLElement
}

const box = (el: Element) => el.getBoundingClientRect()

const columnCount = (grid: Element) => getComputedStyle(grid).gridTemplateColumns.split(' ').length

const expectLastRowFilled = (grid: Element) => {
  const cells = Array.from(grid.children)
  const missing = (columnCount(grid) - (cells.length % columnCount(grid))) % columnCount(grid)
  const filler = getComputedStyle(grid, '::after')
  if (missing === 0) {
    expect(filler.display).toBe('none')
    return
  }
  const right = box(cells.at(-1)!).right + 1 + Number.parseFloat(filler.width)
  expect(filler.display).toBe('block')
  expect(filler.backgroundColor).not.toBe(getComputedStyle(grid).backgroundColor)
  expect(Math.abs(right - box(grid).right)).toBeLessThanOrEqual(1)
}

const visible = (el: Element) => {
  const rect = box(el)
  return rect.width > 0 && rect.height > 0
}

afterEach(async () => {
  await commands.emulateMedia({ reducedMotion: null })
  await page.viewport(414, 896)
})

describe('page section layouts (styled)', () => {
  it('JobPostingSection shows the rail with the posting above the description on a phone', async () => {
    const root = await mountAt(JobPostingDefault, 390)
    const rail = root.querySelector('[data-testid="job-posting-section__rail"]')!
    const section = root.querySelector('[data-testid="job-posting-section__section"]')!
    expect(visible(rail)).toBe(true)
    expect(box(rail).bottom).toBeLessThanOrEqual(box(section).top + 1)
  })

  it('HeroFormSection puts the first field before the highlights on a phone', async () => {
    const root = await mountAt(HeroFormDefault, 320)
    const field = root.querySelector('form input')!
    const highlight = root.querySelector('[data-testid="feature-item"]')!
    expect(box(field).top).toBeLessThan(box(highlight).top)
  })

  it('Quote spaces its actions and starts its attribution on the quotation edge', async () => {
    const root = await mountAt(LogoWallRegistry, 1280)
    const quote = root.querySelector<HTMLElement>('[data-testid="quote"]')!
    const buttons = Array.from(quote.querySelectorAll('[data-testid="button"]'))
    expect(buttons.length).toBeGreaterThanOrEqual(2)
    const [first, second] = buttons.map(box)
    const gap = Math.min(
      Math.abs(second!.left - first!.right),
      Math.abs(second!.top - first!.bottom)
    )
    expect(gap).toBeGreaterThanOrEqual(8)
    const name = quote.querySelector('[data-testid="quote__name"]')!
    expect(
      Math.abs(box(name).left - box(quote.querySelector('blockquote')!).left)
    ).toBeLessThanOrEqual(1)
    expect(getComputedStyle(name).paddingInlineStart).toBe('0px')
  })

  it('SubjectGridSection ends its grid flush: the closing cell fills its row', async () => {
    const root = await mountAt(SubjectGridDefault, 1280)
    const grid = root.querySelector<HTMLElement>('[data-testid="card-grid"]')!
    const cells = Array.from(grid.children)
    const last = box(cells.at(-1)!)
    expect(Math.abs(last.right - box(grid).right)).toBeLessThanOrEqual(1)
    expect(Math.abs(last.bottom - box(grid).bottom)).toBeLessThanOrEqual(1)
  })

  it.each([
    [2, 1280],
    [4, 1280],
    [5, 1280],
    [3, 768],
    [4, 768]
  ])(
    'SubjectGridSection without a closing cell leaves no rule-coloured cell: %i subjects at %ipx',
    async (count, width) => {
      const subjects = Array.from({ length: count }, (_, index) => ({
        slug: `subject-${index}`,
        title: `Subject ${index}`,
        articles: [{ label: `Article ${index}`, href: `/learning/${index}` }]
      }))
      const root = await mountAt(() => h(SubjectGridSection, { subjects }), width)
      expectLastRowFilled(root.querySelector('[data-testid="card-grid"]')!)
    }
  )

  it.each([
    [2, 1280],
    [3, 1280],
    [4, 1280],
    [5, 1280],
    [3, 768],
    [4, 768],
    [5, 768],
    [3, 390]
  ])(
    'StepsListSection card leaves no rule-coloured cell: %i steps at %ipx',
    async (count, width) => {
      const steps = Array.from({ length: count }, (_, index) => ({
        title: `Stage ${index}`,
        description: 'What happens in this stage.'
      }))
      const root = await mountAt(
        () => h(StepsListSection, { title: 'Hiring process', variant: 'card', steps }),
        width
      )
      expectLastRowFilled(root.querySelector('ol')!)
    }
  )

  it.each([
    [
      'PhotoMarqueeSection',
      () =>
        h(PhotoMarqueeSection, {
          title: 'Work at Azion',
          photos: [{ src: '/office.jpg', alt: 'An open-plan office', width: 1066, height: 1600 }]
        })
    ],
    [
      'RecognitionMarqueeSection',
      () =>
        h(RecognitionMarqueeSection, {
          title: 'Recognition',
          items: [
            {
              text: 'A strong performer.',
              reportName: 'Edge report',
              firmName: 'Acme',
              logo: '/acme.svg'
            }
          ]
        })
    ]
  ])('%s covers its strip with a single item through a whole pass', async (_name, component) => {
    const root = await mountAt(component, 1280)
    const strip = root.querySelector('[data-slot="marquee-loop-viewport"]')!
    const track = strip.firstElementChild!
    await waitFor(() =>
      expect(track.getBoundingClientRect().width / 2).toBeGreaterThanOrEqual(strip.clientWidth)
    )
    const duplicates = Array.from(track.children).slice(1)
    expect(duplicates.length).toBeGreaterThan(1)
    for (const list of duplicates) {
      expect(list.matches('[inert], [aria-hidden="true"]')).toBe(true)
    }
  })

  it('MediaSplitSection insets an illustration inside its media cell', async () => {
    const root = await mountAt(MediaSplitIllustration, 390)
    const art = await waitFor(() => {
      const found = root.querySelector('svg[data-testid="illustration"]')
      expect(found).not.toBeNull()
      return found!
    })
    const cell = art.closest<HTMLElement>('[data-testid$="__media"]')!
    expect(box(art).right).toBeLessThanOrEqual(390)
    expect(box(cell).right - box(art).right).toBeGreaterThanOrEqual(8)
    expect(box(art).top - box(cell).top).toBeGreaterThanOrEqual(8)
  })

  it('MediaSplitSection keeps the whole vertical console scene inside its frame on desktop', async () => {
    const root = await mountAt(MediaSplitVertical, 1280)
    const cards = await waitFor(() => {
      const found = Array.from(root.querySelectorAll('[class*="rounded-(--shape-card)"]')).filter(
        visible
      )
      expect(found.length).toBeGreaterThan(3)
      return found
    })
    const cell = cards[0]!.closest<HTMLElement>('[data-testid$="__media"]')!
    await waitFor(() => {
      for (const card of cards) {
        expect(box(card).bottom, card.textContent ?? '').toBeLessThanOrEqual(box(cell).bottom)
      }
    })
  })

  it.each([320, 390, 700])(
    'MediaSplitSection keeps the whole vertical console scene inside its frame at %ipx',
    async (width) => {
      const root = await mountAt(MediaSplitVertical, width)
      await waitFor(
        () => {
          const list = root.querySelector('[data-testid$="__list"]')
          expect(list).not.toBeNull()
          expect(visible(list!)).toBe(true)
          const picture = list!.closest('[data-slot="console-mockup-shell"]')!
          expect(box(list!).height).toBeGreaterThan(box(picture).height / 2)
          expect(box(list!).bottom).toBeLessThanOrEqual(box(picture).bottom)
        },
        { timeout: 5000 }
      )
    }
  )

  it('MediaSplitSection keeps a console scene that does not stack at its own height on a phone', async () => {
    const root = await mountAt(
      () =>
        h(MediaSplitSection, {
          title: 'Read the whole request path on one screen',
          orientation: 'vertical',
          widget: 'workload-topology-flow'
        }),
      390
    )
    const picture = root.querySelector('[data-testid$="__media"] [data-orientation="vertical"]')!
    expect(visible(picture)).toBe(true)
    expect(box(picture).height).toBeLessThan(box(picture).width)
  })

  it('MediaSplitStackSection keeps a fitted illustration off both rules while stacked', async () => {
    const root = await mountAt(MediaSplitStackDefault, 390)
    await waitFor(() => {
      const art = root.querySelector('[data-fit]')!
      expect(visible(art)).toBe(true)
      const cell = art.closest('[data-testid$="__media"]')!
      expect(box(art).top - box(cell).top).toBeGreaterThanOrEqual(8)
      expect(box(cell).bottom - box(art).bottom).toBeGreaterThanOrEqual(8)
    })
  })

  it('PlanComparisonSection starts a plan name on the edge of its description', async () => {
    const root = await mountAt(PlanComparisonBandLinks, 1280)
    const heads = Array.from(root.querySelectorAll('thead th')).slice(1)
    expect(heads.length).toBeGreaterThan(1)
    for (const head of heads) {
      const [name, description] = ['.text-heading-md', '.text-body-sm'].map((selector) => {
        const range = document.createRange()
        range.selectNodeContents(head.querySelector(selector)!)
        return range.getBoundingClientRect().left
      })
      expect(Math.abs(name! - description!)).toBeLessThanOrEqual(1)
    }
  })

  it('ProcessScrollSection under reduced motion fits every stage in the row on desktop', async () => {
    await commands.emulateMedia({ reducedMotion: 'reduce' })
    const root = await mountAt(ProcessScrollPinned, 1280)
    const track = root.querySelector('ol')!
    const viewport = track.parentElement!
    const stages = Array.from(track.children)
    expect(stages.length).toBeGreaterThan(3)
    for (const stage of stages) {
      expect(box(stage).right).toBeLessThanOrEqual(box(viewport).right + 1)
    }
  })

  it('TemplateGallerySection lets every card flow in the page on a phone', async () => {
    const root = await mountAt(TemplateGalleryDefault, 390)
    const region = root.querySelector<HTMLElement>('[data-testid="scroll-area"]')!
    const viewport =
      region.querySelector<HTMLElement>('[data-testid="scroll-area__viewport"]') ?? region
    expect(viewport.scrollHeight - viewport.clientHeight).toBeLessThanOrEqual(1)
  })

  it('HeroSection draws its topology inside the screen on a phone', async () => {
    const root = await mountAt(HeroTopology, 390)
    const cards = await waitFor(() => {
      const found = Array.from(root.querySelectorAll('[data-testid="flow-diagram-node"]')).filter(
        visible
      )
      expect(found.length).toBeGreaterThan(0)
      return found
    })
    for (const card of cards) {
      expect(box(card).left).toBeGreaterThanOrEqual(0)
      expect(box(card).right).toBeLessThanOrEqual(390)
    }
  })

  it('HeroSection keeps air above and below its copy over a topology on a phone', async () => {
    const root = await mountAt(HeroTopology, 390)
    const copy = root.querySelector('[data-slot="hero-title"]')!
    const content = root.querySelector('[data-slot="hero-content"]')!
    expect(box(copy).top - box(content).top).toBeGreaterThanOrEqual(24)
    expect(box(content).bottom - box(copy).bottom).toBeGreaterThanOrEqual(24)
  })
})
