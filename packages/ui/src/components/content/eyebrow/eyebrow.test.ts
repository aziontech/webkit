import '../../../test/reflow.css'

import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'

import AngleBrackets from '../../../../examples/eyebrow/angle-brackets.vue'
import ClosingTag from '../../../../examples/eyebrow/closing-tag.vue'
import Cursor from '../../../../examples/eyebrow/cursor.vue'
import Default from '../../../../examples/eyebrow/default.vue'
import Slashes from '../../../../examples/eyebrow/slashes.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import Eyebrow from './eyebrow.vue'

describe('Eyebrow', () => {
  it('renders the default slot content', () => {
    const { getByText } = render(Eyebrow, { slots: { default: 'SECTION LABEL' } })
    expect(getByText('SECTION LABEL')).toBeInTheDocument()
  })

  it('does not render a prefix span when prefix is the empty default', () => {
    const { container, queryByText } = render(Eyebrow, { slots: { default: 'NO PREFIX' } })
    expect(container.querySelector('span[aria-hidden]')).toBeNull()
    expect(queryByText('//')).not.toBeInTheDocument()
  })

  it('marks the label with a test id derived from the root, including an override', () => {
    const view = render(Eyebrow, { slots: { default: 'DERIVED' } })
    expect(view.getByTestId('eyebrow__label').textContent).toBe('DERIVED')

    const custom = render(Eyebrow, {
      attrs: { 'data-testid': 'hero-eyebrow' },
      slots: { default: 'CUSTOM' }
    })
    expect(custom.getByTestId('hero-eyebrow__label').textContent).toBe('CUSTOM')
  })

  it('renders the prefix text when a prefix is provided', () => {
    const { getByText } = render(Eyebrow, {
      props: { prefix: '//' },
      slots: { default: 'Functions' }
    })
    expect(getByText('//')).toBeInTheDocument()
    expect(getByText('Functions')).toBeInTheDocument()
  })

  it('hides the decorative prefix from assistive tech and keeps the label exposed', () => {
    const { getByText } = render(Eyebrow, {
      props: { prefix: '//' },
      slots: { default: 'Functions' }
    })
    expect(getByText('//').getAttribute('aria-hidden')).toBe('true')
    expect(getByText('Functions').closest('[aria-hidden]')).toBeNull()
  })

  it('spaces the prefix, label and cursor with the --spacing-2xs token', () => {
    const { getByTestId, getByText } = render(Eyebrow, {
      props: { prefix: '//', cursor: true },
      slots: { default: 'TOKENS' }
    })
    expect(getByText('//').classList.contains('me-(--spacing-2xs)')).toBe(true)
    expect(getByTestId('eyebrow__cursor').classList.contains('ms-(--spacing-2xs)')).toBe(true)
  })

  it('sets the prefix in the same text run as the label, joined so it cannot strand on its own line', () => {
    const { getByText, getByTestId } = render(Eyebrow, {
      props: { prefix: '//' },
      slots: { default: 'APPLICATION PERFORMANCE AND RELIABILITY' }
    })
    const prefix = getByText('//')
    const label = getByTestId('eyebrow__label')
    expect(prefix.parentElement).toBe(getByTestId('eyebrow'))
    expect(label.parentElement).toBe(getByTestId('eyebrow'))
    expect(prefix.classList.contains("after:content-['\\2060']")).toBe(true)
    expect(prefix.nextElementSibling).toBe(label)
  })

  it('renders angle-bracket and closing-tag prefixes verbatim', () => {
    const angle = render(Eyebrow, { props: { prefix: '<>' }, slots: { default: 'CODE' } })
    expect(angle.getByText('<>')).toBeInTheDocument()

    const closing = render(Eyebrow, { props: { prefix: '</>' }, slots: { default: 'TAG' } })
    expect(closing.getByText('</>')).toBeInTheDocument()
  })

  it('does not render the cursor span by default (cursor=false)', () => {
    const { container } = render(Eyebrow, { slots: { default: 'NO CURSOR' } })
    // The cursor is the only span carrying the blink animation utility.
    expect(container.querySelector('.animate-blink-settle')).toBeNull()
  })

  it('renders the cursor span when cursor is true', () => {
    const { container } = render(Eyebrow, {
      props: { cursor: true },
      slots: { default: 'WITH CURSOR' }
    })
    expect(container.querySelector('.animate-blink-settle')).not.toBeNull()
  })

  it('hides the cursor from assistive tech and mirrors it and singleLine on data attributes', () => {
    const { getByTestId, container } = render(Eyebrow, {
      props: { cursor: true },
      slots: { default: 'MIRRORED' }
    })
    const root = getByTestId('eyebrow')
    expect(root).toHaveAttribute('data-cursor')
    expect(root).toHaveAttribute('data-single-line')
    expect(container.querySelector('.animate-blink-settle')).toHaveAttribute('aria-hidden', 'true')
  })

  it('sets the cursor inline at the end of the label, so a wrapped label keeps it on its last line', () => {
    const { getByTestId } = render(Eyebrow, {
      props: { cursor: true },
      slots: { default: 'TRUSTED BY TEAMS RUNNING IN PRODUCTION' }
    })
    const label = getByTestId('eyebrow__label')
    const cursor = getByTestId('eyebrow__cursor')
    expect(label.contains(cursor)).toBe(true)
    expect(label.lastElementChild).toBe(cursor)
    expect(label).toMatchTextContent(/^TRUSTED BY TEAMS RUNNING IN PRODUCTION$/)
  })

  it('renders prefix and cursor together', () => {
    const { getByText, container } = render(Eyebrow, {
      props: { prefix: '//', cursor: true },
      slots: { default: 'TERMINAL OUTPUT' }
    })
    expect(getByText('//')).toBeInTheDocument()
    expect(getByText('TERMINAL OUTPUT')).toBeInTheDocument()
    expect(container.querySelector('.animate-blink-settle')).not.toBeNull()
  })

  it.each([
    ['', 'PLAIN'],
    ['//', 'DOUBLE SLASH'],
    ['<>', 'ANGLE'],
    ['</>', 'CLOSING']
  ] as const)('renders the slot content for prefix %j', (prefix, label) => {
    const { getByText } = render(Eyebrow, {
      props: { prefix },
      slots: { default: label }
    })
    expect(getByText(label)).toBeInTheDocument()
  })

  it('has no accessibility violations in its default form', async () => {
    const { container } = render(Eyebrow, { slots: { default: 'ACCESSIBLE LABEL' } })
    await expectNoA11yViolations(container)
  })

  it('has no accessibility violations with a prefix and cursor', async () => {
    const { container } = render(Eyebrow, {
      props: { prefix: '</>', cursor: true },
      slots: { default: 'ACCESSIBLE TERMINAL' }
    })
    await expectNoA11yViolations(container)
  })

  it('composes and renders the Default story', () => {
    const { getByText } = render(Default)
    expect(getByText('Platform')).toBeInTheDocument()
  })

  it('composes the Cursor story: a blinking cursor after a prefixed label', () => {
    const { getByText, getAllByTestId, container } = render(Cursor)

    expect(getAllByTestId('eyebrow')).toHaveLength(1)
    expect(getByText('Developer platform')).toBeInTheDocument()
    expect(getByText('//')).toBeInTheDocument()
    expect(getAllByTestId('eyebrow')[0]).toHaveAttribute('data-cursor')
    expect(container.querySelectorAll('.animate-blink-settle')).toHaveLength(1)
  })

  it.each([
    ['Slashes', Slashes, '//', 'Functions'],
    ['AngleBrackets', AngleBrackets, '<>', 'Open source'],
    ['ClosingTag', ClosingTag, '</>', 'Built for developers']
  ])('renders the one prefix its name says in the %s example', (_, example, prefix, label) => {
    const { getAllByTestId, getByText, container } = render(example)

    expect(getAllByTestId('eyebrow')).toHaveLength(1)
    expect(getByText(prefix)).toBeInTheDocument()
    expect(getByText(label)).toBeInTheDocument()
    expect(container.querySelector('.animate-blink-settle')).toBeNull()
  })

  it('writes the example labels in sentence case and leaves the capitals to the component', () => {
    for (const example of [Default, Cursor, Slashes, AngleBrackets, ClosingTag]) {
      const { getAllByTestId, unmount } = render(example)
      for (const root of getAllByTestId('eyebrow')) {
        const text = root.textContent?.replace(/\/\/|<\/?>/g, '').trim() ?? ''
        expect(text).not.toBe(text.toUpperCase())
      }
      unmount()
    }
  })

  describe('geometry', () => {
    const labelText = (view: ReturnType<typeof render>) =>
      [...view.getByTestId('eyebrow__label').childNodes].find((node) => node.textContent)!
    const edges = (view: ReturnType<typeof render>) => {
      const root = view.getByTestId('eyebrow')
      const range = document.createRange()
      range.selectNodeContents(labelText(view))
      return {
        root: root.getBoundingClientRect(),
        prefix: root.querySelector('[aria-hidden]')!.getBoundingClientRect(),
        label: range.getBoundingClientRect(),
        cursor: view.getByTestId('eyebrow__cursor').getBoundingClientRect()
      }
    }

    it.each(['//', '<>', '</>'] as const)(
      'keeps the gap of %s between the prefix and a Latin label in both directions',
      (prefix) => {
        const mount = (dir: string) =>
          render(Eyebrow, {
            props: { prefix, cursor: true },
            attrs: { dir },
            slots: { default: 'Platform' }
          })
        const ltrView = mount('ltr')
        const ltr = edges(ltrView)
        ltrView.unmount()
        const rtl = edges(mount('rtl'))

        expect(ltr.label.left - ltr.prefix.right).toBeCloseTo(4, 0)
        expect(ltr.cursor.left - ltr.label.right).toBeCloseTo(4, 0)
        expect(rtl.prefix.left - rtl.label.right).toBeCloseTo(4, 0)
        expect(rtl.label.left - rtl.cursor.right).toBeCloseTo(4, 0)
        expect(rtl.root.width).toBeCloseTo(ltr.root.width, 0)
      }
    )

    it.each(['ltr', 'rtl'])('starts on the edge of its container in %s', (dir) => {
      const { prefix, root } = edges(
        render(Eyebrow, {
          props: { prefix: '//', cursor: true },
          attrs: { dir },
          slots: { default: 'Platform' }
        })
      )
      if (dir === 'ltr') expect(prefix.left).toBeCloseTo(root.left, 0)
      else expect(prefix.right).toBeCloseTo(root.right, 0)
    })

    it.each(['ltr', 'rtl'])(
      'keeps the prefix beside the first word of a wrapped label in %s',
      (dir) => {
        const view = render(Eyebrow, {
          props: { prefix: '//', singleLine: false },
          attrs: { dir, style: 'width: 90px; text-align: center' },
          slots: { default: 'Performance reliability' }
        })
        const label = view.getByTestId('eyebrow__label')
        const range = document.createRange()
        range.setStart(labelText(view), 0)
        range.setEnd(labelText(view), 1)
        const prefix = view.getByText('//')
        expect(label.getClientRects().length).toBeGreaterThan(1)
        expect(prefix.getClientRects()).toHaveLength(1)
        expect(range.getBoundingClientRect().top).toBeCloseTo(prefix.getBoundingClientRect().top, 0)
      }
    )

    it('centres the cursor on the capitals without growing the line', async () => {
      await document.fonts.ready
      const plain = render(Eyebrow, { slots: { default: 'Platform' } })
      const height = plain.getByTestId('eyebrow').getBoundingClientRect().height
      plain.unmount()

      const view = render(Eyebrow, {
        props: { cursor: true },
        slots: { default: 'Platform' }
      })
      const root = view.getByTestId('eyebrow')
      const cursor = view.getByTestId('eyebrow__cursor').getBoundingClientRect()
      expect(root.getBoundingClientRect().height).toBeCloseTo(height, 0)

      const probe = document.createElement('span')
      probe.style.cssText = 'display:inline-block;width:0;height:0'
      view.getByTestId('eyebrow__label').prepend(probe)
      const baseline = probe.getBoundingClientRect().bottom
      const style = getComputedStyle(root)
      const context = document.createElement('canvas').getContext('2d')!
      context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
      const capHeight = context.measureText('H').actualBoundingBoxAscent
      const offset = Math.abs((cursor.top + cursor.bottom) / 2 - (baseline - capHeight / 2))
      expect(offset).toBeLessThanOrEqual(1)
    })
  })

  describe('on phones', () => {
    it('lets a single-line label wrap at any width or zoom so it never overflows', () => {
      const view = render(Eyebrow, { slots: { default: 'Trusted by mission-critical workloads' } })

      expect(view.getByText('Trusted by mission-critical workloads').className).not.toContain(
        'whitespace-nowrap'
      )
      expect(view.getByTestId('eyebrow').className).toContain('max-w-full')
    })
  })

  describe('colors', () => {
    it('paints the label and the prefix through real token utilities', () => {
      const view = render(Eyebrow, { props: { prefix: '//' }, slots: { default: 'LABEL' } })

      expect(view.getByText('LABEL').className).toContain('text-(--primary)')
      expect(view.queryByTestId('eyebrow__mark')).toBeNull()
      expect(view.getByText('//').className).toContain('text-(--text-default)')
      expect(view.getByText('//').className).not.toContain('text-(--primary)')
      expect(view.getByText('LABEL').className).not.toMatch(/(^|\s)text-primary(\s|$)/)
    })

    it('draws the cursor in the brand blue', () => {
      const { container } = render(Eyebrow, {
        props: { cursor: true },
        slots: { default: 'LABEL' }
      })

      expect(container.querySelector('.animate-blink-settle')?.className).toContain(
        'bg-(--brand-blue)'
      )
    })
  })
})
