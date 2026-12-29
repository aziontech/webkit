import { cleanup } from '@testing-library/vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { modules, mountInBox } from './reflow-harness'

const PHONE = 390
const DESKTOP = 1280

const SINGLE_TOKEN = /^\S{4,}$/
const CLIMB = 3

export interface CopyValue {
  /** The element that holds the value. */
  el: HTMLElement
  /** What the value reads. */
  text: string
  /** How many lines the value takes. */
  lines: number
  /** Distance in px between the middle of the value and the middle of the copy button. */
  off: number
}

const shown = (el: Element): boolean => {
  const box = el.getBoundingClientRect()
  return box.width > 1 && box.height > 1 && getComputedStyle(el).visibility === 'visible'
}

const middle = (box: DOMRect): number => (box.top + box.bottom) / 2

function textLines(el: Element): DOMRect[] {
  const range = document.createRange()
  range.selectNodeContents(el)
  const rows: DOMRect[] = []
  for (const box of range.getClientRects()) {
    if (box.width <= 1 || rows.some((row) => Math.abs(middle(row) - middle(box)) < 4)) continue
    rows.push(box)
  }
  return rows
}

function valueIn(sibling: Element): HTMLElement | null {
  const field = sibling.matches('input') ? sibling : sibling.querySelector('input')
  if (field instanceof HTMLInputElement) return field.readOnly ? field : null
  const known = sibling.matches('[data-slot=copy-text-value]')
    ? sibling
    : sibling.querySelector('[data-slot=copy-text-value]')
  if (known instanceof HTMLElement) return known
  const leaves = [sibling, ...sibling.querySelectorAll('*')].filter(
    (el): el is HTMLElement =>
      el instanceof HTMLElement &&
      el.childElementCount === 0 &&
      shown(el) &&
      SINGLE_TOKEN.test(el.textContent?.trim() ?? '')
  )
  const [leaf] = leaves
  if (!leaf || leaves.length > 1) return null
  return leaf.textContent?.trim() === sibling.textContent?.trim() ? leaf : null
}

function valueBeside(button: Element): HTMLElement | null {
  let at: Element | null = button
  for (let step = 0; at && step < CLIMB; step++) {
    const before: Element | null = at.previousElementSibling
    if (before && shown(before)) return valueIn(before)
    at = at.parentElement
  }
  return null
}

export function copyValues(root: Document | Element): CopyValue[] {
  return [...root.querySelectorAll('[data-slot=copy-button]')].filter(shown).flatMap((button) => {
    const el = valueBeside(button)
    if (!el || !shown(el)) return []
    const field = el instanceof HTMLInputElement
    const rows = field ? [el.getBoundingClientRect()] : textLines(el)
    const box = button.getBoundingClientRect()
    const own = el.getBoundingClientRect()
    if (rows.length === 0 || own.top > box.bottom || own.bottom < box.top) return []
    return [
      {
        el,
        text: field ? el.value : (el.textContent?.trim() ?? ''),
        lines: rows.length,
        off: Math.abs(middle(own) - middle(box))
      }
    ]
  })
}

const frame = () => new Promise((resolve) => requestAnimationFrame(() => resolve(null)))

async function problemsAt(file: string, width: number): Promise<{ copies: number; bad: string[] }> {
  const mod = await modules[file]!()
  const host = await mountInBox(mod.default, width)
  await frame()
  const values = copyValues(document)
  const bad = values
    .filter(({ lines, off }) => lines !== 1 || off > 1)
    .map(
      ({ text, lines, off }) =>
        `${width}px "${text}": ${lines} lines, copy button ${off.toFixed(1)}px off the middle`
    )
  const copies = document.querySelectorAll('[data-slot=copy-button]').length
  cleanup()
  host.remove()
  return { copies, bad }
}

export function defineCopyValueSuite(folder: 'blocks' | 'examples'): void {
  const files = Object.keys(modules).filter((file) => file.startsWith(`../../${folder}/`))
  describe('a value beside a copy button keeps one line, with the button in the middle', () => {
    beforeEach(() => {
      vi.spyOn(console, 'warn').mockImplementation(() => {})
    })
    afterEach(() => {
      cleanup()
      vi.restoreAllMocks()
    })

    it.each(files.map((file) => [file.replace('../../', ''), file]))('%s', async (_, file) => {
      const phone = await problemsAt(file, PHONE)
      const desktop = phone.copies > 0 ? await problemsAt(file, DESKTOP) : { bad: [] }
      expect([...phone.bad, ...desktop.bad]).toEqual([])
    })
  })
}
