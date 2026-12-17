import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import Accent from '../../../../examples/tag/accent.vue'
import Contrast from '../../../../examples/tag/contrast.vue'
import DangerExample from '../../../../examples/tag/danger.vue'
import Default from '../../../../examples/tag/default.vue'
import Info from '../../../../examples/tag/info.vue'
import LinkExample from '../../../../examples/tag/link.vue'
import Neutral from '../../../../examples/tag/neutral.vue'
import Sizes from '../../../../examples/tag/sizes.vue'
import Success from '../../../../examples/tag/success.vue'
import Warning from '../../../../examples/tag/warning.vue'
import WithIcon from '../../../../examples/tag/with-icon.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import Tag from './tag.vue'

const SEVERITIES = ['neutral', 'success', 'info', 'warning', 'danger'] as const
const VARIANTS = ['primary', 'accent', 'contrast'] as const

const SIZES = ['small', 'medium'] as const

describe('Tag', () => {
  it('renders with the default testid, default variant and default size', () => {
    const { getByTestId } = render(Tag, { props: { label: 'Label' } })

    const root = getByTestId('tag')
    expect(root).toBeTruthy()
    expect(root.getAttribute('data-variant')).toBe('primary')
    expect(root.hasAttribute('data-severity')).toBe(false)
    expect(root.getAttribute('data-size')).toBe('medium')
  })

  it('honors a consumer-supplied data-testid', () => {
    const { getByTestId } = render(Tag, {
      props: { label: 'Label' },
      attrs: { 'data-testid': 'my-tag' }
    })

    expect(getByTestId('my-tag')).toBeTruthy()
  })

  it('renders the value prop inside the value span when no slot is provided', () => {
    const { getByTestId } = render(Tag, { props: { label: 'Online' } })

    const valueEl = getByTestId('tag__label')
    expect(valueEl.textContent?.trim()).toBe('Online')
  })

  it('renders default slot content and lets the slot take precedence over value', () => {
    const { getByTestId, queryByTestId } = render(Tag, {
      props: { label: 'ignored' },
      slots: { default: 'Slotted' }
    })

    const root = getByTestId('tag')
    expect(root.textContent).toContain('Slotted')
    // With a slot present the value fallback span is not rendered (v-if/v-else-if).
    expect(queryByTestId('tag__label')).toBeNull()
    expect(root.textContent).not.toContain('ignored')
  })

  it('reflects the severity prop on data-severity for every option', () => {
    for (const severity of SEVERITIES) {
      const { getByTestId, unmount } = render(Tag, {
        props: { label: 'Label', severity }
      })
      expect(getByTestId('tag').getAttribute('data-severity')).toBe(severity)
      unmount()
    }
  })

  it('reflects the variant prop on data-variant for every brand look', () => {
    for (const variant of VARIANTS) {
      const { getByTestId, unmount } = render(Tag, { props: { label: 'Label', variant } })
      expect(getByTestId('tag').getAttribute('data-variant')).toBe(variant)
      unmount()
    }
  })

  it('lets severity win over variant when both are set', () => {
    const { getByTestId } = render(Tag, {
      props: { label: 'Label', variant: 'accent', severity: 'danger' }
    })

    const root = getByTestId('tag')
    expect(root.getAttribute('data-severity')).toBe('danger')
    expect(root.hasAttribute('data-variant')).toBe(false)
  })

  it('reflects the size prop on data-size for every option', () => {
    for (const size of SIZES) {
      const { getByTestId, unmount } = render(Tag, {
        props: { label: 'Label', size }
      })
      expect(getByTestId('tag').getAttribute('data-size')).toBe(size)
      unmount()
    }
  })

  it('renders the leading icon element with the provided class and hides it from a11y', () => {
    const { getByTestId } = render(Tag, {
      props: { label: 'Label', icon: 'az az-box' }
    })

    const iconEl = getByTestId('tag__icon')
    expect(iconEl.getAttribute('aria-hidden')).toBe('true')
    expect(iconEl.classList.contains('az')).toBe(true)
    expect(iconEl.classList.contains('az-box')).toBe(true)
  })

  it('treats an empty icon string as no icon and keeps the tag out of the tab order', () => {
    const { queryByTestId, getByTestId } = render(Tag, { props: { label: 'Label', icon: '' } })
    expect(queryByTestId('tag__icon')).toBeNull()
    expect(getByTestId('tag')).not.toHaveAttribute('tabindex')
  })

  it('does not render an icon element when no icon prop is given', () => {
    const { queryByTestId } = render(Tag, { props: { label: 'Label' } })

    expect(queryByTestId('tag__icon')).toBeNull()
  })

  it('merges a consumer-supplied class onto the root', () => {
    const { getByTestId } = render(Tag, {
      props: { label: 'Label' },
      attrs: { class: 'consumer-class' }
    })

    expect(getByTestId('tag').classList.contains('consumer-class')).toBe(true)
  })

  it.each([...SEVERITIES])('has no a11y violations for severity "%s"', async (severity) => {
    const { container } = render(Tag, {
      props: { label: 'Label', severity }
    })

    await expectNoA11yViolations(container)
  })

  it('has no a11y violations with an icon at the small size', async () => {
    const { container } = render(Tag, {
      props: { label: 'Label', icon: 'az az-box', size: 'small' }
    })

    await expectNoA11yViolations(container)
  })

  it('falls back to the primary variant for a severity outside the scale', () => {
    for (const severity of ['bogus', 'primary', 'secondary']) {
      const { getByTestId, unmount } = render(Tag, {
        props: { label: 'Inactive', severity: severity as never }
      })
      const root = getByTestId('tag')
      expect(root.hasAttribute('data-severity')).toBe(false)
      expect(root.getAttribute('data-variant')).toBe('primary')
      unmount()
    }
  })

  it.each([
    ['Default', Default, 'primary'],
    ['Accent', Accent, 'accent'],
    ['Contrast', Contrast, 'contrast'],
    ['Neutral', Neutral, 'neutral'],
    ['Info', Info, 'info'],
    ['Success', Success, 'success'],
    ['Warning', Warning, 'warning'],
    ['Danger', DangerExample, 'danger']
  ])('renders exactly the look its name says in the %s example', (_, example, look) => {
    const tags = render(example).getAllByTestId('tag')
    expect(tags).toHaveLength(1)
    expect(tags[0]?.getAttribute('data-severity') ?? tags[0]?.getAttribute('data-variant')).toBe(
      look
    )
  })

  it('renders the whole scale, each size with and without an icon, in the Sizes example', () => {
    const tags = render(Sizes).getAllByTestId('tag')
    expect(tags.map((tag) => tag.getAttribute('data-size'))).toEqual([
      'medium',
      'medium',
      'small',
      'small'
    ])
  })

  it.each([['WithIcon', WithIcon]])(
    'names each look in words in the %s example, never by colour alone',
    (_, example) => {
      const tags = render(example).getAllByTestId('tag')
      const words = tags.map((tag) => tag.textContent?.trim().toLowerCase())
      const looks = tags.map(
        (tag) => tag.getAttribute('data-severity') ?? tag.getAttribute('data-variant')
      )

      expect(words).toEqual(looks)
    }
  )

  it('gives each severity its own glyph in the WithIcon example', () => {
    const glyphs = render(WithIcon)
      .getAllByTestId('tag__icon')
      .map((icon) => icon.className)

    expect(new Set(glyphs).size).toBe(glyphs.length)
  })

  it('renders as a link to the record it names with href, and stays static text without it', async () => {
    const linked = render(Tag, {
      props: {
        label: '20261209172725',
        severity: 'neutral',
        icon: 'az az-tag',
        href: '/storage/web-app-assets?version=20261209172725'
      },
      attrs: { 'aria-label': 'Version 20261209172725 of web-app-assets' }
    })
    const anchor = linked.getByRole('link', { name: 'Version 20261209172725 of web-app-assets' })
    expect(anchor.getAttribute('href')).toBe('/storage/web-app-assets?version=20261209172725')
    expect(anchor.hasAttribute('data-link')).toBe(true)
    expect(anchor.getAttribute('data-testid')).toBe('tag')
    await expectNoA11yViolations(linked.container)

    const unsafe = render(Tag, { props: { label: 'v2', href: 'javascript:alert(1)' } })
    expect(unsafe.container.querySelector('a')).toBeNull()
    expect(unsafe.getByText('v2').closest('[data-slot="tag"]')?.tagName).toBe('SPAN')
  })

  it('renders the Link example as a resource name followed by its version tag', async () => {
    const view = render(LinkExample)
    expect(view.getByRole('link', { name: 'web-app-assets' })).toBeTruthy()
    expect(
      view
        .getByRole('link', { name: 'Version 20261209172725 of web-app-assets' })
        .getAttribute('href')
    ).toBe('/storage/web-app-assets?version=20261209172725')
    await expectNoA11yViolations(view.container)
  })

  it('renders the Default story fixture cleanly', async () => {
    const { getByTestId, container } = render(Default)

    expect(getByTestId('tag')).toBeTruthy()
    await expectNoA11yViolations(container)
  })
})
