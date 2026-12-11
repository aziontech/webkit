import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { createCommentVNode, Fragment, h } from 'vue'

import { expectNoA11yViolations } from '../../../test/axe'
import MediaSplit from '../../marketing/media-split/media-split.vue'
import SplitStack from './split-stack.vue'

const TESTID = 'split-stack'
const BAND = `[data-testid="${TESTID}__band"]`

const band = (label: string) => h('p', label)

const EVERY_CORNER = 'top-left top-right bottom-left bottom-right'
const SRC = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='
const split = (title: string) => h(MediaSplit, { title, src: SRC, alt: title })

const renderStack = (props: Record<string, unknown> = {}, attrs: Record<string, unknown> = {}) =>
  render(SplitStack, {
    props,
    attrs,
    slots: { default: () => [band('One'), band('Two'), band('Three')] }
  })

describe('SplitStack', () => {
  it('renders with the default testid', () => {
    const { getByTestId } = renderStack()

    expect(getByTestId(TESTID)).toBeInTheDocument()
  })

  it('lets a consumer data-testid win over the fallback', () => {
    const { getByTestId, queryByTestId } = renderStack({}, { 'data-testid': 'solutions-stack' })

    expect(getByTestId('solutions-stack')).toBeInTheDocument()
    expect(queryByTestId(TESTID)).toBeNull()
    expect(
      getByTestId('solutions-stack').querySelectorAll('[data-testid="solutions-stack__band"]')
    ).toHaveLength(3)
  })

  it('wraps each direct child in its own frame', () => {
    const { getByTestId } = renderStack()
    const frames = getByTestId(TESTID).querySelectorAll(BAND)

    expect(frames).toHaveLength(3)
    expect([...frames].map((frame) => frame.textContent)).toEqual(['One', 'Two', 'Three'])
  })

  it('gives every child of a v-for style array and of a Fragment its own band, skipping comments', () => {
    const { getByTestId } = render(SplitStack, {
      slots: {
        default: () => [
          band('Lead'),
          createCommentVNode('v-if'),
          [band('Loop one'), band('Loop two')],
          h(Fragment, [band('Fragment one'), createCommentVNode('skip'), band('Fragment two')])
        ]
      }
    })
    const frames = getByTestId(TESTID).querySelectorAll(BAND)

    expect([...frames].map((frame) => frame.textContent)).toEqual([
      'Lead',
      'Loop one',
      'Loop two',
      'Fragment one',
      'Fragment two'
    ])
  })

  it('renders no band for an empty slot', () => {
    const { getByTestId } = render(SplitStack)

    expect(getByTestId(TESTID).querySelectorAll(BAND)).toHaveLength(0)
  })

  it('pins each band under the header height token, a step lower per band', () => {
    const { getByTestId } = renderStack({ sticky: true })
    const frames = [...getByTestId(TESTID).querySelectorAll<HTMLElement>(BAND)]

    expect(frames.map((frame) => frame.style.getPropertyValue('--split-stack-index'))).toEqual([
      '0',
      '1',
      '2'
    ])
    for (const frame of frames) {
      expect(frame.className).toContain(
        'lg:top-[calc(var(--layout-header-height)+var(--split-stack-index)*var(--spacing-md))]'
      )
    }
  })

  it('sets data-sticky only when sticky is on', async () => {
    const { getByTestId, rerender } = renderStack()

    expect(getByTestId(TESTID)).not.toHaveAttribute('data-sticky')

    await rerender({ sticky: true })

    expect(getByTestId(TESTID)).toHaveAttribute('data-sticky')
  })

  it('leaves every frame unflushed by default', () => {
    const { getByTestId } = renderStack()
    const frames = getByTestId(TESTID).querySelectorAll(BAND)

    expect(getByTestId(TESTID)).not.toHaveAttribute('data-flush')
    for (const frame of frames) expect(frame).not.toHaveAttribute('data-flush')
  })

  it('flushes only the first frame when flush is on', () => {
    const { getByTestId } = renderStack({ flush: true })
    const [first, ...rest] = [...getByTestId(TESTID).querySelectorAll(BAND)]

    expect(getByTestId(TESTID)).toHaveAttribute('data-flush')
    expect(first).toHaveAttribute('data-flush')
    for (const frame of rest) expect(frame).not.toHaveAttribute('data-flush')
  })

  it('draws each band its top and bottom rules and leaves the marks to the band', () => {
    const { getByTestId } = renderStack()

    for (const frame of getByTestId(TESTID).querySelectorAll(BAND)) {
      expect(frame.getAttribute('data-borders')).toBe('top bottom')
      expect(frame.getAttribute('data-marks')).toBe('none')
    }
  })

  it('splits every media-split band into two frames, left and right, each with its four marks', () => {
    const { getByTestId } = render(SplitStack, {
      slots: { default: () => [split('One'), split('Two')] }
    })
    const frames = [...getByTestId(TESTID).querySelectorAll(BAND)]

    expect(frames).toHaveLength(2)
    for (const frame of frames) {
      const copy = frame.querySelector('[data-testid="media-split__copy-cell"]')
      const media = frame.querySelector('[data-testid="media-split__media-cell"]')

      expect(copy?.getAttribute('data-marks')).toBe(EVERY_CORNER)
      expect(media?.getAttribute('data-marks')).toBe(EVERY_CORNER)
    }
  })

  it('has no accessibility violations with media-split bands', async () => {
    const { container } = render(SplitStack, {
      props: { sticky: true, flush: true },
      slots: { default: () => [split('One'), split('Two')] }
    })

    await expectNoA11yViolations(container)
  })

  it('has no accessibility violations', async () => {
    const { container } = renderStack()

    await expectNoA11yViolations(container)
  })
})
