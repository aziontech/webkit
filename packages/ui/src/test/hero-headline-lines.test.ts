import './reflow.css'
import '../../../theme/dist/fonts.css'

import { render } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'

import HeroSection, {
  type HeroSectionTitleLength,
  type HeroSectionVariant
} from '../components/section/hero-section/hero-section.vue'

// Web Design Guide SD-07 and SD-24 (rules/azion-ui-site-pages.md): at 1280 and 1440 px a hero
// headline and the description under it hold one or two lines, never three. Each layout is
// checked at its character budget, with a plain headline and one that opens on a highlight.

type Case = {
  variant: HeroSectionVariant
  titleLength: HeroSectionTitleLength
  headline: number
  description: number
}

const CASES: Case[] = [
  { variant: 'center', titleLength: 'short', headline: 45, description: 160 },
  { variant: 'center-band', titleLength: 'short', headline: 45, description: 160 },
  { variant: 'compact-band', titleLength: 'short', headline: 45, description: 160 },
  { variant: 'copy-on-top-art', titleLength: 'short', headline: 45, description: 160 },
  { variant: 'center', titleLength: 'long', headline: 55, description: 190 },
  { variant: 'center-band', titleLength: 'long', headline: 55, description: 190 },
  { variant: 'compact-band', titleLength: 'long', headline: 55, description: 190 },
  { variant: 'title-band', titleLength: 'short', headline: 65, description: 220 },
  { variant: 'title-band', titleLength: 'long', headline: 65, description: 220 },
  { variant: 'copy-beside-art', titleLength: 'short', headline: 28, description: 110 }
]

const HEADLINES: Record<number, string[]> = {
  45: [
    'Stop bots and abuse before they reach the app',
    'Observability and authentication for all apps'
  ],
  55: [
    'Run your applications closer to users with less latency',
    'Real-time observability for distributed infrastructures'
  ],
  65: [
    'Build, secure and scale modern applications on a distributed edge',
    'Authentication, observability and compliance for infrastructures'
  ],
  28: ['Ship secure apps in a minute', 'Infrastructure observability']
}

const SENTENCE =
  'Find every exposed asset, prioritize what matters and close each gap with automated fixes, ' +
  'all from one console your team already uses, across every application, API and workload ' +
  'you run in production, in every region, for every team that ships it.'

/** The longest run of whole words that fits `limit` characters with its closing period. */
const upTo = (limit: number) => {
  const cut = SENTENCE.slice(0, limit)
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/,$/, '')}.`
}

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))

const lines = (el: Element) =>
  Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight))

async function mountAt(width: number, props: Record<string, unknown>) {
  await page.viewport(width, 900)
  await vi.waitFor(() => expect(window.matchMedia(`(width: ${width}px)`).matches).toBe(true))
  const view = render(HeroSection, {
    props: {
      eyebrow: 'Security',
      headerOffset: '',
      illustration: props.variant === 'copy-beside-art' ? 'azion-to-cloudflare' : '',
      ...props
    }
  })
  await frame()
  await frame()
  const root = view.container as HTMLElement
  return {
    headline: root.querySelector('h1') as HTMLElement,
    description: root.querySelector('[data-slot="hero-title"] > p') as HTMLElement,
    unmount: view.unmount
  }
}

describe('hero headline and description line budget (SD-07, SD-24)', () => {
  afterEach(async () => {
    await page.viewport(1280, 900)
  })

  it('loads the headline and body faces before measuring', async () => {
    await document.fonts.load('400 56px Rubik')
    await document.fonts.load('400 18px Rubik')
    expect(document.fonts.check('400 56px Rubik')).toBe(true)
  })

  for (const width of [1280, 1440]) {
    for (const { variant, titleLength, headline, description } of CASES) {
      it(`${variant} ${titleLength} holds a ${headline}-character headline and a ${description}-character description in two lines at ${width}`, async () => {
        for (const text of HEADLINES[headline]) {
          expect(text.length).toBeLessThanOrEqual(headline)
          expect(text.length).toBeGreaterThanOrEqual(headline - 2)
          const words = text.split(' ')
          const splits = [['', text]]
          if (words.length > 2) splits.push([words.slice(0, 2).join(' '), words.slice(2).join(' ')])
          for (const [titleHighlight, title] of splits) {
            const view = await mountAt(width, {
              variant,
              titleLength,
              titleHighlight,
              title,
              description: upTo(description)
            })
            expect(lines(view.headline), `${titleHighlight} | ${title}`).toBeLessThanOrEqual(2)
            expect(lines(view.description), upTo(description)).toBeLessThanOrEqual(2)
            view.unmount()
          }
        }
      })
    }
  }

  it.each([1280, 1440])(
    'sets the reported headline in two balanced lines at %i, where the old measure made three',
    async (width) => {
      const view = await mountAt(width, {
        variant: 'center',
        titleHighlight: 'Close the gap',
        title: 'between unknown, found and fixed'
      })
      expect(lines(view.headline)).toBe(2)
    }
  )

  it.each([1280, 1440])(
    'breaks a short headline over two lines and keeps a few words on one at %i',
    async (width) => {
      for (const [title, count] of [
        ['Certifications and Compliance', 2],
        ['Security for every application', 2],
        ['Learning Center', 1],
        ['Contact us', 1]
      ] as const) {
        const view = await mountAt(width, { variant: 'title-band', title })
        expect(lines(view.headline), title).toBe(count)
        view.unmount()
      }
    }
  )
})
