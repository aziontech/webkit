import { render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'

import { useOverscroll } from './index'

const settle = async (): Promise<void> => {
  await nextTick()
  for (let frame = 0; frame < 3; frame++)
    await new Promise((done) => requestAnimationFrame(() => done(null)))
}

const mount = (
  width: number,
  height: number,
  axes = { inline: true, block: true },
  around = ''
) => {
  const Scroller = defineComponent({
    setup() {
      const el = ref<HTMLElement | null>(null)
      const { overscroll } = useOverscroll(el, axes)
      return () =>
        h('div', { style: around }, [
          h(
            'div',
            {
              ref: el,
              'data-testid': 'scroller',
              'data-overscroll': overscroll.value,
              style: 'width: 100px; height: 100px; overflow: auto; scrollbar-width: none'
            },
            [
              h('div', {
                'data-testid': 'content',
                style: `width: ${width}px; height: ${height}px`
              })
            ]
          )
        ])
    }
  })
  const view = render(Scroller)
  return {
    held: () => view.getByTestId('scroller').getAttribute('data-overscroll'),
    content: view.getByTestId('content')
  }
}

describe('useOverscroll', () => {
  afterEach(() => document.documentElement.removeAttribute('style'))

  it.each([
    [400, 50, 'inline'],
    [50, 400, 'block'],
    [400, 400, 'inline block'],
    [50, 50, null]
  ])('holds only the axes with something to scroll (%i x %i)', async (width, height, axes) => {
    const { held } = mount(width, height)
    await settle()
    expect(held()).toBe(axes)
  })

  it('leaves the block axis to a scroller around it', async () => {
    const { held } = mount(400, 400, undefined, 'height: 60px; overflow-y: auto')
    await settle()
    expect(held()).toBe('inline')
  })

  it('leaves the block axis to a page that scrolls', async () => {
    const { held } = mount(400, 400, undefined, 'padding-bottom: 3000px')
    await settle()
    expect(held()).toBe('inline')
  })

  it('holds the block axis over a page locked behind it', async () => {
    document.documentElement.style.overflow = 'hidden'
    const { held } = mount(400, 400, undefined, 'padding-bottom: 3000px')
    await settle()
    expect(held()).toBe('inline block')
  })

  it('ignores an axis the owner does not scroll', async () => {
    const { held } = mount(400, 400, { inline: true, block: false })
    await settle()
    expect(held()).toBe('inline')
  })

  it('follows the content as it grows and shrinks', async () => {
    const { held, content } = mount(50, 50)
    await settle()
    expect(held()).toBeNull()
    content.style.width = '400px'
    await settle()
    expect(held()).toBe('inline')
    content.style.width = '50px'
    await settle()
    expect(held()).toBeNull()
  })
  it.each(['touchstart', 'pointerenter', 'wheel'])(
    'lets the page take the block axis at the next %s after the page grew',
    async (gesture) => {
      const { held, content } = mount(50, 400)
      await settle()
      expect(held()).toBe('block')
      const scroller = content.parentElement!
      scroller.parentElement!.style.paddingBottom = '3000px'
      scroller.dispatchEvent(new Event(gesture))
      await nextTick()
      expect(held()).toBeNull()
    }
  )
})
