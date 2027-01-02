import '../../../theme/dist/fonts.css'

import { describe, expect, inject, it } from 'vitest'

const TEXT =
  'Deploy functions to every edge location in seconds, then watch requests, errors and latency stream back into one dashboard while the cache keeps every asset close to the people who load it.'
const LABELS =
  'Settings Billing Domains Workloads Firewall Save changes Cancel Create workload Learn more'
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz 0123456789'

const advance = (family: string, weight: number) => {
  let total = 0
  for (const text of [TEXT, LABELS, GLYPHS]) {
    const el = globalThis.document.createElement('span')
    el.textContent = text
    el.style.cssText = `white-space:nowrap;text-rendering:geometricPrecision;font:${weight} 16px/24px ${family}`
    globalThis.document.body.append(el)
    total += el.getBoundingClientRect().width
    el.remove()
  }
  return total
}

const lineBox = (family: string, weight: number) => {
  const el = globalThis.document.createElement('p')
  el.style.cssText = `margin:0;width:max-content;font:${weight} 16px/normal ${family}`
  const text = globalThis.document.createElement('span')
  text.textContent = 'Hxgy'
  const baseline = globalThis.document.createElement('span')
  baseline.style.cssText = 'display:inline-block;width:0;height:0'
  el.append(text, baseline)
  globalThis.document.body.append(el)
  const box = {
    height: el.getBoundingClientRect().height,
    baseline: baseline.getBoundingClientRect().top - el.getBoundingClientRect().top
  }
  el.remove()
  return box
}

const LOCAL_FACES = ['Arial', 'Liberation Sans', 'Arimo', 'Helvetica']

const hasLocalFace = await new globalThis.FontFace(
  'Rubik Fallback Probe',
  LOCAL_FACES.map((name) => `local('${name}')`).join(', ')
)
  .load()
  .then(
    () => true,
    () => false
  )

describe.skipIf(!hasLocalFace && !inject('perfOnCi'))('Rubik fallback face', () => {
  it.each([300, 400, 500, 600, 700, 800, 900])(
    'sets text at weight %i in the space Rubik takes, so the swap shifts nothing',
    async (weight) => {
      await globalThis.document.fonts.load(`${weight} 16px Rubik`)
      await globalThis.document.fonts.load(`${weight} 16px 'Rubik Fallback'`)
      expect(globalThis.document.fonts.check(`${weight} 16px 'Rubik Fallback'`)).toBe(true)

      const rubik = advance('Rubik', weight)
      const fallback = advance("'Rubik Fallback'", weight)
      expect(Math.abs(fallback - rubik) / rubik).toBeLessThan(0.01)

      const rubikLine = lineBox('Rubik', weight)
      const fallbackLine = lineBox("'Rubik Fallback'", weight)
      expect(Math.abs(fallbackLine.height - rubikLine.height)).toBeLessThanOrEqual(1)
      expect(Math.abs(fallbackLine.baseline - rubikLine.baseline)).toBeLessThanOrEqual(1)
    }
  )
})
