import '../../../test/reflow.css'

import { render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { commands } from 'vitest/browser'

import LogoWall from './logo-wall.vue'

const ITEMS = [{ src: '/logos/purple.svg', srcDark: '/logos/purple-reversed.svg', alt: 'Purple' }]

const shown = (container: Element, file: 'light' | 'dark') =>
  getComputedStyle(container.querySelector(`img[data-theme-file="${file}"]`)!).display !== 'none'

afterEach(async () => {
  delete document.documentElement.dataset.theme
  await commands.emulateMedia({ colorScheme: null })
})

describe('LogoWall', () => {
  describe('theme files', () => {
    it('shows the dark file under the system dark theme when no theme is pinned', async () => {
      await commands.emulateMedia({ colorScheme: 'dark' })
      const { container } = render(LogoWall, { props: { items: ITEMS } })

      expect(shown(container, 'dark')).toBe(true)
      expect(shown(container, 'light')).toBe(false)
    })

    it('keeps the light file when the light theme is pinned on a dark system', async () => {
      await commands.emulateMedia({ colorScheme: 'dark' })
      document.documentElement.dataset.theme = 'light'
      const { container } = render(LogoWall, { props: { items: ITEMS } })

      expect(shown(container, 'light')).toBe(true)
      expect(shown(container, 'dark')).toBe(false)
    })

    it('shows the dark file when the dark theme is pinned on a light system', async () => {
      await commands.emulateMedia({ colorScheme: 'light' })
      document.documentElement.dataset.theme = 'dark'
      const { container } = render(LogoWall, { props: { items: ITEMS } })

      expect(shown(container, 'dark')).toBe(true)
      expect(shown(container, 'light')).toBe(false)
    })
  })
})
