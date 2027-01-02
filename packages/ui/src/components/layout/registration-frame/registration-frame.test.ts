import { render } from '@testing-library/vue'
import { describe, expect, it, vi } from 'vitest'

import BordersList from '../../../../examples/registration-frame/borders-list.vue'
import BordersNone from '../../../../examples/registration-frame/borders-none.vue'
import BordersX from '../../../../examples/registration-frame/borders-x.vue'
import BordersY from '../../../../examples/registration-frame/borders-y.vue'
import Default from '../../../../examples/registration-frame/default.vue'
import Flush from '../../../../examples/registration-frame/flush.vue'
import FlushStart from '../../../../examples/registration-frame/flush-start.vue'
import Hatch from '../../../../examples/registration-frame/hatch.vue'
import MarksCorner from '../../../../examples/registration-frame/marks-corner.vue'
import MarksList from '../../../../examples/registration-frame/marks-list.vue'
import MarksNone from '../../../../examples/registration-frame/marks-none.vue'
import MarksStart from '../../../../examples/registration-frame/marks-start.vue'
import MarksTop from '../../../../examples/registration-frame/marks-top.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import RegistrationFrame, { type RegistrationFrameProps } from './registration-frame.vue'

const TESTID = 'registration-frame'

/** The resolved side/corner list off a `data-*` attribute, sorted so order is not asserted. */
const sides = (el: HTMLElement, attr: string) => {
  const value = el.getAttribute(attr)
  return value && value !== 'none' ? value.split(' ').sort() : []
}

const DEPRECATED_VALUES: [RegistrationFrameProps, string, string[]][] = [
  [{ borders: 'left' }, 'data-borders', ['start']],
  [{ borders: ['top', 'right'] }, 'data-borders', ['end', 'top']],
  [{ flush: 'left' }, 'data-flush', ['start']],
  [{ marks: 'right' }, 'data-marks', ['bottom-end', 'top-end']],
  [{ marks: ['top-left', 'bottom-right'] }, 'data-marks', ['bottom-end', 'top-start']]
]

describe('RegistrationFrame', () => {
  it('renders with the default testid and the default frame configuration', () => {
    const { getByTestId } = render(RegistrationFrame)
    const root = getByTestId(TESTID)

    expect(root).toBeInTheDocument()
    // borders/marks carry the RESOLVED side and corner lists, not the raw keyword.
    expect(sides(root, 'data-borders')).toEqual(['bottom', 'end', 'start', 'top'])
    expect(sides(root, 'data-marks')).toEqual([
      'bottom-end',
      'bottom-start',
      'top-end',
      'top-start'
    ])
    expect(root).not.toHaveAttribute('data-hatch')
    expect(root).not.toHaveAttribute('data-flush')
  })

  it.each([
    ['all', ['bottom', 'end', 'start', 'top']],
    ['x', ['end', 'start']],
    ['y', ['bottom', 'top']],
    ['top', ['top']],
    ['start', ['start']],
    ['none', []]
  ] as const)('resolves borders="%s" to its sides', (borders, expected) => {
    const { getByTestId } = render(RegistrationFrame, { props: { borders } })

    expect(sides(getByTestId(TESTID), 'data-borders')).toEqual([...expected])
  })

  it('accepts an explicit list of sides', () => {
    const { getByTestId } = render(RegistrationFrame, { props: { borders: ['start', 'top'] } })
    const root = getByTestId(TESTID)

    expect(sides(root, 'data-borders')).toEqual(['start', 'top'])
  })

  it('renders the four corner marks by default', () => {
    const { getByTestId } = render(RegistrationFrame)

    expect(getByTestId(TESTID).querySelectorAll('span[aria-hidden="true"]')).toHaveLength(4)
  })

  it.each([
    ['all', ['bottom-end', 'bottom-start', 'top-end', 'top-start']],
    ['top', ['top-end', 'top-start']],
    ['bottom', ['bottom-end', 'bottom-start']],
    ['start', ['bottom-start', 'top-start']],
    ['end', ['bottom-end', 'top-end']],
    ['top-end', ['top-end']],
    ['none', []]
  ] as const)('resolves marks="%s" to its corners', (marks, expected) => {
    const { getByTestId } = render(RegistrationFrame, { props: { marks } })
    const root = getByTestId(TESTID)

    expect(sides(root, 'data-marks')).toEqual([...expected])
    expect(root.querySelectorAll('span[aria-hidden="true"]')).toHaveLength(expected.length)
  })

  it('accepts an explicit list of corners', () => {
    const { getByTestId } = render(RegistrationFrame, {
      props: { marks: ['bottom-end', 'top-start'] }
    })
    const root = getByTestId(TESTID)

    expect(sides(root, 'data-marks')).toEqual(['bottom-end', 'top-start'])
    expect(root.querySelectorAll('span[aria-hidden="true"]')).toHaveLength(2)
  })

  it.each([
    ['top', 'top-0'],
    ['bottom', 'bottom-0'],
    ['start', 'start-0'],
    ['end', 'end-0']
  ] as const)('anchors the marks="%s" pair to its own edge', (marks, edgeClass) => {
    const { getByTestId } = render(RegistrationFrame, { props: { marks } })
    const squares = [...getByTestId(TESTID).querySelectorAll('span[aria-hidden="true"]')]

    expect(squares).toHaveLength(2)
    expect(squares.every((square) => square.className.includes(edgeClass))).toBe(true)
  })

  it('renders the decorative hatch layer only when hatch is set', () => {
    const { getByTestId } = render(RegistrationFrame, { props: { hatch: true } })
    const root = getByTestId(TESTID)

    expect(root).toHaveAttribute('data-hatch', 'true')
    // The hatch is a decorative div (the marks are spans), hidden from a11y.
    expect(root.querySelectorAll('div[aria-hidden="true"]')).toHaveLength(1)
  })

  it('keeps a consumer-set data-hatch without drawing its own hatch layer', () => {
    const { getByTestId } = render(RegistrationFrame, { attrs: { 'data-hatch': 'lines' } })
    const root = getByTestId(TESTID)

    expect(root).toHaveAttribute('data-hatch', 'lines')
    expect(root.querySelectorAll('div[aria-hidden="true"]')).toHaveLength(0)
  })

  it('treats a bare flush as the top side and drops that rule', () => {
    const { getByTestId } = render(RegistrationFrame, { props: { flush: true } })
    const root = getByTestId(TESTID)

    expect(root).toHaveAttribute('data-flush', 'top')
    expect(sides(root, 'data-borders')).toEqual(['bottom', 'end', 'start'])
  })

  it.each([
    ['top', ['bottom', 'end', 'start']],
    ['end', ['bottom', 'start', 'top']],
    ['bottom', ['end', 'start', 'top']],
    ['start', ['bottom', 'end', 'top']]
  ] as const)('flushes the %s side on either axis', (flush, remaining) => {
    const { getByTestId } = render(RegistrationFrame, { props: { flush } })
    const root = getByTestId(TESTID)

    expect(root).toHaveAttribute('data-flush', flush)
    expect(sides(root, 'data-borders')).toEqual([...remaining])
  })

  it('flushes several sides at once for a grid cell', () => {
    const { getByTestId } = render(RegistrationFrame, { props: { flush: ['start', 'top'] } })
    const root = getByTestId(TESTID)

    expect(sides(root, 'data-flush')).toEqual(['start', 'top'])
    expect(sides(root, 'data-borders')).toEqual(['bottom', 'end'])
  })

  it('never leaves a flushed side in the border set', () => {
    const { getByTestId } = render(RegistrationFrame, { props: { borders: 'y', flush: 'top' } })
    const root = getByTestId(TESTID)

    expect(sides(root, 'data-borders')).toEqual(['bottom'])
  })

  it.each(DEPRECATED_VALUES)(
    'still reads the deprecated physical value %o as its logical side',
    (props, attr, expected) => {
      const { getByTestId } = render(RegistrationFrame, { props })

      expect(sides(getByTestId(TESTID), attr)).toEqual([...expected])
    }
  )

  it('warns once in development when a deprecated physical value is used', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(RegistrationFrame, { props: { marks: 'bottom-left' } })
    render(RegistrationFrame, { props: { marks: 'bottom-left' } })

    const calls = warn.mock.calls.filter(([message]) => String(message).includes('"bottom-left"'))
    expect(calls).toHaveLength(1)
    expect(String(calls[0][0])).toContain('use "bottom-start"')
    warn.mockRestore()
  })

  it('does not warn for the logical values', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(RegistrationFrame, { props: { borders: 'x', marks: 'start', flush: ['top', 'end'] } })

    expect(warn).not.toHaveBeenCalled()
    warn.mockRestore()
  })

  it('renders default slot content above the decorative layers', () => {
    const { getByTestId, getByText } = render(RegistrationFrame, {
      props: { hatch: true },
      slots: { default: '<p>Framed content</p>' }
    })

    const content = getByText('Framed content')
    expect(getByTestId(TESTID)).toContainElement(content)
  })

  it('forwards a consumer data-testid and class onto the root', () => {
    const { getByTestId } = render(RegistrationFrame, {
      attrs: { 'data-testid': 'my-frame', class: 'h-40' }
    })

    const root = getByTestId('my-frame')
    expect(sides(root, 'data-borders')).toEqual(['bottom', 'end', 'start', 'top'])
    expect(root.className).toContain('h-40')
  })

  it('has no a11y violations in its default configuration', async () => {
    const { container } = render(RegistrationFrame, { slots: { default: '<p>Framed content</p>' } })
    await expectNoA11yViolations(container)
  })

  it('has no a11y violations with the hatch texture on', async () => {
    const { container } = render(RegistrationFrame, {
      props: { hatch: true },
      slots: { default: '<p>Framed content</p>' }
    })
    await expectNoA11yViolations(container)
  })

  describe('stories', () => {
    it('renders the Default story fixture', () => {
      const { getByTestId, getByText } = render(Default)
      const root = getByTestId(TESTID)

      expect(sides(root, 'data-borders')).toEqual(['bottom', 'end', 'start', 'top'])
      expect(getByText('Framed content')).toBeInTheDocument()
    })

    it.each([
      ['BordersX', BordersX, ['end', 'start']],
      ['BordersY', BordersY, ['bottom', 'top']],
      ['BordersList', BordersList, ['start', 'top']],
      ['BordersNone', BordersNone, []]
    ])('draws exactly the rules its name says in the %s example', (_, example, expected) => {
      const frames = render(example).getAllByTestId(TESTID)

      expect(frames).toHaveLength(1)
      expect(sides(frames[0], 'data-borders')).toEqual(expected)
    })

    it('renders the Hatch story with the texture on', () => {
      const { getByTestId } = render(Hatch)

      expect(getByTestId(TESTID)).toHaveAttribute('data-hatch', 'true')
    })

    it.each([
      ['MarksTop', MarksTop, ['top-end', 'top-start']],
      ['MarksStart', MarksStart, ['bottom-start', 'top-start']],
      ['MarksCorner', MarksCorner, ['top-end']],
      ['MarksList', MarksList, ['bottom-end', 'top-start']],
      ['MarksNone', MarksNone, []]
    ])('draws exactly the corners its name says in the %s example', (_, example, expected) => {
      const frames = render(example).getAllByTestId(TESTID)

      expect(frames).toHaveLength(1)
      expect(sides(frames[0], 'data-marks')).toEqual(expected)
      expect(frames[0].querySelectorAll('span[aria-hidden="true"]')).toHaveLength(expected.length)
    })

    it('renders the Flush story as a stack sharing one top rule', () => {
      const [above, below] = render(Flush).getAllByTestId(TESTID)

      expect(above).not.toHaveAttribute('data-flush')
      expect(below).toHaveAttribute('data-flush', 'top')
      expect(sides(below, 'data-borders')).toEqual(['bottom', 'end', 'start'])
      expect(sides(below, 'data-marks')).toEqual(['bottom-end', 'bottom-start'])
    })

    it('renders the FlushStart story as a row sharing one start rule', () => {
      const [first, second] = render(FlushStart).getAllByTestId(TESTID)

      expect(first).not.toHaveAttribute('data-flush')
      expect(second).toHaveAttribute('data-flush', 'start')
      expect(sides(second, 'data-borders')).toEqual(['bottom', 'end', 'top'])
      expect(sides(second, 'data-marks')).toEqual(['bottom-end', 'top-end'])
    })
  })
})
