import { afterEach, describe, expect, it } from 'vitest'
import { effectScope, ref } from 'vue'

import { useChartReading } from './use-chart-reading'

const setup = (value: number | null = null) => {
  const plot = document.createElement('div')
  plot.tabIndex = 0
  document.body.append(plot)
  const model = ref<number | null>(value)
  const scope = effectScope()
  const reading = scope.run(() =>
    useChartReading({ focusEl: ref(plot), model, hasActive: () => model.value !== null })
  )!
  cleanups.push(() => {
    scope.stop()
    plot.remove()
  })
  return { plot, model, reading }
}

const cleanups: Array<() => void> = []

afterEach(() => {
  for (const cleanup of cleanups.splice(0)) cleanup()
})

describe('useChartReading', () => {
  it('clears on focusout only the value the keyboard set', () => {
    const { plot, model, reading } = setup()
    plot.focus()
    reading.setActiveByKey(2)
    plot.blur()
    expect(model.value).toBeNull()

    plot.focus()
    reading.setActiveByKey(2)
    reading.setActive(3)
    plot.blur()
    expect(model.value).toBe(3)
  })

  it('keeps a value a sibling chart set after the keyboard', () => {
    const { plot, model, reading } = setup()
    plot.focus()
    reading.setActiveByKey(2)
    model.value = 5
    plot.blur()
    expect(model.value).toBe(5)
  })

  it('says whether there was a reading to clear', () => {
    const { model, reading } = setup(1)
    expect(reading.clearActive()).toBe(true)
    expect(model.value).toBeNull()
    expect(reading.clearActive()).toBe(false)
  })
})
