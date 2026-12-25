import './reflow.css'

import { render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'

import ClientMosaicSection from '../components/section/client-mosaic-section/client-mosaic-section.vue'

const luminance = (color: string): number => {
  const canvas = document.createElement('canvas')
  canvas.width = 1
  canvas.height = 1
  const context = canvas.getContext('2d', { willReadFrequently: true })!
  context.fillStyle = color
  context.fillRect(0, 0, 1, 1)
  const [r, g, b] = Array.from(context.getImageData(0, 0, 1, 1).data)
    .slice(0, 3)
    .map((value) => value / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}

const contrast = (a: string, b: string): number => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light! + 0.05) / (dark! + 0.05)
}

const TEXT = 'Acme cut its costs by 30%'

const cell = (photo?: string) => {
  const { getByText, getByRole, container } = render(ClientMosaicSection, {
    props: {
      ariaLabel: 'Client stories',
      linkLabel: 'Read story',
      cells: [
        {
          logo: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg"/%3E',
          logoAlt: 'Acme',
          href: '/acme',
          text: TEXT,
          fill: 'primary',
          photo
        }
      ]
    }
  })
  return {
    fill: getComputedStyle(container.querySelector('[data-fill="primary"]')!).backgroundColor,
    text: getComputedStyle(getByText(TEXT)).color,
    link: getComputedStyle(getByRole('link', { name: /Read story/ })).color
  }
}

afterEach(() => {
  delete document.documentElement.dataset['theme']
})

describe('a story cell on the primary fill (styled)', () => {
  it.each(['light', 'dark'] as const)('reads its text and link at AA in %s', (theme) => {
    document.documentElement.dataset['theme'] = theme
    const { fill, text, link } = cell()

    expect(contrast(text, fill), `${text} on ${fill}`).toBeGreaterThanOrEqual(4.5)
    expect(contrast(link, fill), `${link} on ${fill}`).toBeGreaterThanOrEqual(4.5)
  })

  it('keeps the theme text over a photo, whose scrim is the canvas', () => {
    document.documentElement.dataset['theme'] = 'dark'
    const { text } = cell('data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg"/%3E')

    expect(luminance(text)).toBeGreaterThan(0.8)
  })
})
