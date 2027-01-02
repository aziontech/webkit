import { render } from '@testing-library/vue'
import { describe, expect, it } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'

import { useFrozenEndCue } from './use-frozen-end-cue'

const width = ref<number>(12)
const rows = ref<number>(1)

const Host = defineComponent({
  setup() {
    const frameEl = ref<HTMLElement | null>(null)
    useFrozenEndCue(frameEl, width)
    return () =>
      h(
        'div',
        { ref: frameEl, 'data-testid': 'frame' },
        Array.from({ length: rows.value }, (_, i) =>
          h('div', { key: i, 'data-row': i }, [h('span', { 'data-slot': 'table-frozen-cue' })])
        )
      )
  }
})

const cues = (frame: HTMLElement): HTMLElement[] =>
  Array.from(frame.querySelectorAll<HTMLElement>('[data-slot="table-frozen-cue"]'))

const settle = async (): Promise<void> => {
  await nextTick()
  await new Promise<void>((done) => setTimeout(done))
}

describe('useFrozenEndCue', () => {
  it('writes the cue width on every cue, including cues mounted later, and only on the cues', async () => {
    width.value = 12
    rows.value = 1
    const { getByTestId, unmount } = render(Host)
    const frame = getByTestId('frame')
    await settle()
    expect(cues(frame).map((cue) => cue.style.width)).toEqual(['12px'])

    width.value = 7
    await settle()
    expect(cues(frame).map((cue) => cue.style.width)).toEqual(['7px'])
    expect(frame.style.getPropertyValue('--table-fade-end-width')).toBe('')

    rows.value = 3
    await settle()
    expect(cues(frame).map((cue) => cue.style.width)).toEqual(['7px', '7px', '7px'])
    unmount()
  })
})
