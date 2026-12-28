import { afterEach, describe, expect, it } from 'vitest'

import { revealFocus } from './reveal-focus'

const mount = (bar: string) => {
  const host = document.createElement('div')
  host.style.cssText = 'height: 200px; overflow-y: auto'
  host.innerHTML = `<div data-bar style="${bar}; height: 40px; background: white"></div>${Array.from(
    { length: 20 },
    (_, index) => `<button style="display: block; height: 30px">Row ${index}</button>`
  ).join('')}`
  document.body.append(host)
  host.addEventListener('focusin', (event) => revealFocus(event))
  return { host, row: host.querySelectorAll('button')[4]! }
}

const frames = () =>
  new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve(null))))

afterEach(() => document.body.replaceChildren())

describe('revealFocus', () => {
  it('brings a focused control out from under a sticky bar', async () => {
    const { host, row } = mount('position: sticky; top: 0')
    host.scrollTop = 162
    row.focus()
    await frames()
    const bar = host.querySelector('[data-bar]')!.getBoundingClientRect()
    expect(row.getBoundingClientRect().top).toBeGreaterThanOrEqual(bar.bottom)
  })

  it('leaves the scroll where it is when the control shows', async () => {
    const { host, row } = mount('position: sticky; top: 0')
    host.scrollTop = 60
    row.focus()
    await frames()
    expect(host.scrollTop).toBe(60)
  })
})
