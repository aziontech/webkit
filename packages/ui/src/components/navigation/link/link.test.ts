import '../../../test/reflow.css'

import { fireEvent, render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import Default from '../../../../examples/link/default.vue'
import Disabled from '../../../../examples/link/disabled.vue'
import Inline from '../../../../examples/link/inline.vue'
import Sizes from '../../../../examples/link/sizes.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { UNSAFE_URLS } from '../../../test/unsafe-urls'
import Link from './link.vue'

describe('Link', () => {
  it('renders as an anchor with the default testid and label', () => {
    const { getByTestId } = render(Link, { props: { label: 'Learn More' } })
    const root = getByTestId('link')

    expect(root.tagName).toBe('A')
    expect(getByTestId('link__label').textContent?.trim()).toBe('Learn More')
  })

  it.each(UNSAFE_URLS)('points at # instead of the unsafe href %j', (href) => {
    const { getByTestId } = render(Link, { props: { label: 'Docs', href } })
    expect(getByTestId('link')).toHaveAttribute('href', '#')
  })

  it('honors a consumer-provided data-testid across sub-elements', () => {
    const { getByTestId } = render(Link, {
      props: { label: 'Docs' },
      attrs: { 'data-testid': 'custom-link' }
    })

    expect(getByTestId('custom-link').tagName).toBe('A')
    expect(getByTestId('custom-link__content')).toBeTruthy()
    expect(getByTestId('custom-link__label').textContent?.trim()).toBe('Docs')
  })

  it('renders no surface element behind the label', () => {
    const { queryByTestId } = render(Link, { props: { label: 'Docs' } })
    expect(queryByTestId('link__ghost')).toBeNull()
  })

  it.each([false, true])('says a target="_blank" link opens a new tab (inline %s)', (inline) => {
    const { getByRole } = render(Link, {
      props: { label: 'CLI docs', href: 'https://example.com', target: '_blank', inline }
    })
    expect(getByRole('link')).toHaveAccessibleName('CLI docs (opens in a new tab)')
  })

  it.each([false, true])(
    'keeps the separating space inside the hidden new-tab text (inline %s)',
    (inline) => {
      const { getByTestId } = render(Link, {
        props: { label: 'CLI docs', href: 'https://example.com', target: '_blank', inline }
      })
      expect(getByTestId('link__new-tab').textContent).toBe(' (opens in a new tab)')
      const newTab = getByTestId('link__new-tab').textContent ?? ''
      const visible = (getByTestId('link').textContent ?? '').replace(newTab, '')
      expect(visible.replace('\u2060', '')).toBe('CLI docs')
    }
  )

  it('keeps the external glyph of an inline link on the line of its last word', () => {
    const { getByTestId } = render(Link, {
      props: { label: 'CLI docs', href: 'https://example.com', target: '_blank', inline: true }
    })
    const wrap = getByTestId('link__icon').parentElement as HTMLElement
    expect(wrap.classList.contains('whitespace-nowrap')).toBe(true)
    expect(wrap.textContent).toBe('\u2060')
  })

  it('centres the external glyph on the text without growing the line', async () => {
    await document.fonts.ready
    const line = (target: '_self' | '_blank') => {
      const view = render({
        components: { Link },
        template: `<p class="text-body-sm">Read <Link label="CLI docs" href="https://example.com" target="${target}" inline /><span data-testid="base" style="display: inline-block"></span></p>`
      })
      const box = view.container.querySelector('p')!.getBoundingClientRect()
      const baseline = view.getByTestId('base').getBoundingClientRect().bottom
      const glyph = view.queryByTestId('link__icon')?.getBoundingClientRect()
      view.unmount()
      return { height: box.height, baseline, glyph }
    }
    const { height, baseline, glyph } = line('_blank')
    expect(glyph!.bottom - baseline).toBeCloseTo(1.75, 0)
    expect(height).toBeCloseTo(line('_self').height, 0)
  })

  it('gives a standalone link a touch hit area and an inline link none', () => {
    const standalone = render(Link, { props: { label: 'Docs', href: '/docs' } })
    expect(
      standalone.getByTestId('link').querySelector('[data-slot="touch-target"]')
    ).not.toBeNull()
    standalone.unmount()
    const inline = render(Link, { props: { label: 'Docs', href: '/docs', inline: true } })
    expect(inline.getByTestId('link').querySelector('[data-slot="touch-target"]')).toBeNull()
  })

  it('adds no new-tab text to a same-tab link', () => {
    const { getByRole } = render(Link, { props: { label: 'Docs', href: 'https://example.com' } })
    expect(getByRole('link')).toHaveAccessibleName('Docs')
  })

  it('applies href and defaults target to _self with no rel', () => {
    const { getByTestId } = render(Link, {
      props: { href: 'https://example.com', target: '_self' }
    })
    const root = getByTestId('link')

    expect(root.getAttribute('href')).toBe('https://example.com')
    expect(root.getAttribute('target')).toBe('_self')
    expect(root.getAttribute('rel')).toBeNull()
  })

  it('adds rel="noopener noreferrer" when target is _blank', () => {
    const { getByTestId } = render(Link, {
      props: { href: 'https://example.com', target: '_blank' }
    })
    const root = getByTestId('link')

    expect(root.getAttribute('target')).toBe('_blank')
    expect(root.getAttribute('rel')).toBe('noopener noreferrer')
  })

  it('renders the trailing icon when icon is set, hidden from assistive tech', () => {
    const { getByTestId } = render(Link, { props: { icon: 'az az-arrow-right' } })
    const icon = getByTestId('link__icon')

    expect(icon.classList.contains('az-arrow-right')).toBe(true)
    expect(icon.getAttribute('aria-hidden')).toBe('true')
  })

  it('renders no icon for a same-tab link by default', () => {
    const { queryByTestId } = render(Link, { props: { href: '/domains' } })

    expect(queryByTestId('link__icon')).toBeNull()
  })

  it('shows the external-link glyph for a _blank target when icon is empty', () => {
    const { getByTestId } = render(Link, {
      props: { href: 'https://example.com', target: '_blank' }
    })

    expect(getByTestId('link__icon').classList.contains('az-external-link')).toBe(true)
  })

  it.each([false, true])(
    'tells a screen reader that a _blank link opens a new tab (inline: %s)',
    (inline) => {
      const { getByRole } = render(Link, {
        props: { href: 'https://example.com', target: '_blank', inline, label: 'Docs' }
      })

      expect(getByRole('link', { name: 'Docs (opens in a new tab)' })).toBeTruthy()
    }
  )

  it('says nothing about a new tab for a same-tab link', () => {
    const { getByRole, queryByTestId } = render(Link, {
      props: { href: 'https://example.com', label: 'Docs' }
    })

    expect(getByRole('link', { name: 'Docs' })).toBeTruthy()
    expect(queryByTestId('link__new-tab')).toBeNull()
  })

  it('ignores a removed showIcon attribute', () => {
    const { queryByTestId, getByTestId } = render(Link, { attrs: { showIcon: true } })

    expect(queryByTestId('link__icon')).toBeNull()
    expect(getByTestId('link').hasAttribute('showicon')).toBe(true)
  })

  it('renders the default slot as the label, falling back to label and the catalog', () => {
    const slotted = render(Link, {
      props: { label: 'Prop label' },
      slots: { default: 'Slotted label' }
    })
    expect(slotted.getByTestId('link__label').textContent?.trim()).toBe('Slotted label')
    slotted.unmount()

    const fallback = render(Link)
    expect(fallback.getByTestId('link__label').textContent?.trim()).toBe('Learn more')
  })

  it('renders # when href is empty so the anchor stays focusable', () => {
    const { getByTestId } = render(Link)

    expect(getByTestId('link').getAttribute('href')).toBe('#')
  })

  it('forwards consumer attributes and listeners to the anchor', async () => {
    let focused = 0
    const { getByTestId } = render(Link, {
      props: { label: 'Report', href: '/report.csv' },
      attrs: {
        id: 'report-link',
        'aria-describedby': 'report-hint',
        download: 'report.csv',
        'data-track': 'report',
        class: 'consumer-class',
        onFocus: () => {
          focused += 1
        }
      }
    })
    const root = getByTestId('link')

    expect(root.id).toBe('report-link')
    expect(root.getAttribute('aria-describedby')).toBe('report-hint')
    expect(root.getAttribute('download')).toBe('report.csv')
    expect(root.getAttribute('data-track')).toBe('report')
    expect(root.classList.contains('consumer-class')).toBe(true)

    root.focus()
    expect(focused).toBe(1)
  })

  it('omits the trailing icon when no icon is set and the target stays in the tab', () => {
    const { queryByTestId } = render(Link, { props: { icon: '', target: '_self' } })

    expect(queryByTestId('link__icon')).toBeNull()
  })

  it('emits click with the MouseEvent when enabled', async () => {
    const { getByTestId, emitted } = render(Link, { props: { disabled: false } })

    await fireEvent.click(getByTestId('link'))

    const clicks = emitted<unknown[]>().click
    expect(clicks).toHaveLength(1)
    expect(clicks[0][0]).toBeInstanceOf(MouseEvent)
  })

  it('does not emit click and exposes disabled a11y state when disabled', async () => {
    const { getByTestId, emitted } = render(Link, { props: { disabled: true } })
    const root = getByTestId('link')

    expect(root.getAttribute('aria-disabled')).toBe('true')
    expect(root.getAttribute('tabindex')).toBe('-1')
    expect(root.getAttribute('data-disabled')).toBe('true')

    await fireEvent.click(root)

    expect(emitted().click).toBeUndefined()
  })

  it.each([false, true])(
    'has no destination while disabled, so no click of any button can open it (inline=%s)',
    async (inline) => {
      const href = 'https://example.com/docs'
      const { getByTestId, rerender } = render(Link, {
        props: { href, inline, disabled: true, label: 'Docs' }
      })
      const root = getByTestId('link')
      expect(root.hasAttribute('href')).toBe(false)
      expect(root.getAttribute('role')).toBe('link')
      await rerender({ disabled: false })
      expect(root.getAttribute('href')).toBe(href)
      expect(root.hasAttribute('role')).toBe(false)
    }
  )

  it('reflects the size prop on data-size and has no disabled attrs when enabled', () => {
    const { getByTestId } = render(Link, { props: { size: 'medium', disabled: false } })
    const root = getByTestId('link')

    expect(root.getAttribute('data-size')).toBe('medium')
    expect(root.getAttribute('aria-disabled')).toBeNull()
    expect(root.getAttribute('data-disabled')).toBeNull()
    expect(root.getAttribute('tabindex')).toBeNull()
  })

  it.each(['small', 'medium', 'large'] as const)('renders size variant %s', (size) => {
    const { getByTestId } = render(Link, { props: { size } })
    expect(getByTestId('link').getAttribute('data-size')).toBe(size)
  })

  it('has no a11y violations in the default render', async () => {
    const { container } = render(Link, { props: { label: 'Learn More' } })
    await expectNoA11yViolations(container)
  })

  it('has no a11y violations in the disabled render', async () => {
    const { container } = render(Link, { props: { label: 'Learn More', disabled: true } })
    await expectNoA11yViolations(container)
  })

  it('renders the composed Default story', () => {
    const { getByTestId } = render(Default)
    expect(getByTestId('link').tagName).toBe('A')
  })

  it('renders the composed Sizes story', () => {
    const { getAllByTestId } = render(Sizes)
    const sizes = getAllByTestId('link').map((el) => el.getAttribute('data-size'))
    expect(sizes).toContain('large')
    expect(sizes).toContain('medium')
    expect(sizes).toContain('small')
  })

  it('renders the composed Disabled story with disabled a11y state', () => {
    const { getByTestId } = render(Disabled)
    expect(getByTestId('link').getAttribute('aria-disabled')).toBe('true')
  })

  it('renders an inline link with the text-link style, no size and the slot as its text', () => {
    const { getByTestId } = render(Link, {
      props: { href: '/docs', inline: true, size: 'small' },
      slots: { default: 'domains guide' }
    })
    const root = getByTestId('link')

    expect(root.tagName).toBe('A')
    expect(root.getAttribute('href')).toBe('/docs')
    expect(root.hasAttribute('data-inline')).toBe(true)
    expect(root.getAttribute('data-size')).toBeNull()
    expect(root.classList.contains('text-link')).toBe(true)
    expect(root.textContent).toBe('domains guide')
  })

  it('adds rel and the external mark to an inline _blank link', () => {
    const { getByTestId } = render(Link, {
      props: { href: 'https://example.com', target: '_blank', inline: true, label: 'Guide' }
    })

    expect(getByTestId('link').getAttribute('rel')).toBe('noopener noreferrer')
    expect(getByTestId('link__icon').getAttribute('aria-hidden')).toBe('true')
  })

  it('does not emit click from a disabled inline link', async () => {
    const { getByTestId, emitted } = render(Link, {
      props: { inline: true, disabled: true, label: 'Guide' }
    })
    const root = getByTestId('link')

    expect(root.getAttribute('aria-disabled')).toBe('true')
    await fireEvent.click(root)
    expect(emitted().click).toBeUndefined()
  })

  it('renders the composed Inline story without a11y violations', async () => {
    const { container, getAllByTestId } = render(Inline)

    expect(getAllByTestId('link').every((el) => el.hasAttribute('data-inline'))).toBe(true)
    await expectNoA11yViolations(container)
  })
})
