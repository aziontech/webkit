import './reflow.css'

import { render } from '@testing-library/vue'
import { afterEach, beforeEach, describe, expect, it, onTestFinished } from 'vitest'
import { commands, page, userEvent } from 'vitest/browser'
import { defineComponent, nextTick } from 'vue'

import { toast, Toaster } from '../components/feedback/toast'
import UploadProgress from '../components/feedback/upload-progress/upload-progress.vue'
import Dialog from '../components/overlay/dialog'

const items = [
  { id: '1', name: 'logo.svg', size: 4210, status: 'success' as const },
  { id: '2', name: 'app.js', size: 248320, status: 'running' as const, progress: 64 },
  { id: '3', name: 'styles.css', size: 52100, status: 'pending' as const }
]

const spot = (at: string) => `position: fixed; ${at}; width: 120px; height: 32px`

const Page = defineComponent({
  components: {
    Toaster,
    UploadProgress,
    DialogRoot: Dialog,
    DialogContent: Dialog.Content,
    DialogTitle: Dialog.Title
  },
  props: {
    dir: { type: String, default: 'ltr' },
    transfers: { type: Boolean, default: false },
    dialog: { type: Boolean, default: false }
  },
  setup() {
    return { items, spot }
  },
  template: `
    <div :dir="dir">
      <button data-testid="far" :style="spot('top: 300px; left: 200px')">Far</button>
      <button data-testid="under" :style="spot('bottom: 24px; inset-inline-end: 24px')">Under</button>
      <button data-testid="start" :style="spot('top: 24px; inset-inline-end: 24px')">Top</button>
      <Toaster />
      <UploadProgress v-if="transfers" :items="items" />
      <DialogRoot :open="dialog">
        <DialogContent>
          <DialogTitle>Edit</DialogTitle>
          <button data-testid="in-dialog" :style="spot('bottom: 24px; inset-inline-end: 24px')">Save</button>
        </DialogContent>
      </DialogRoot>
    </div>
  `
})

const box = (id: string) => document.querySelector(`[data-testid="${id}"]`)!.getBoundingClientRect()
const card = () => box('toast-item')

const meets = (a: DOMRect, b: DOMRect) =>
  a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top

const settled = async (wait = 50) => {
  await new Promise((resolve) => setTimeout(resolve, wait))
  await Promise.all(
    document
      .getAnimations()
      .filter((animation) => animation.effect?.getComputedTiming().iterations !== Infinity)
      .map((animation) => animation.finished.catch(() => undefined))
  )
}

const byKeyboard = { focusVisible: true, preventScroll: false }

const focus = async (id: string, wait = 50) => {
  document.querySelector<HTMLElement>(`[data-testid="${id}"]`)!.focus(byKeyboard)
  await settled(wait)
}

const raise = async (count = 1) => {
  for (let index = 0; index < count; index += 1) toast(`Saved ${index}`, { duration: 0 })
  await nextTick()
  await settled(100)
}

beforeEach(async () => {
  await page.viewport(1280, 720)
})

afterEach(async () => {
  toast.dismiss()
  await settled(400)
})

describe.each([
  ['desktop', 1280, 720],
  ['phone', 390, 844]
] as const)('a toast on a %s', (_name, width, height) => {
  it('moves to the top when keyboard focus lands under it, and comes back', async () => {
    await page.viewport(width, height)
    render(Page)
    await raise()
    const home = card()
    expect(home.top).toBeGreaterThan(height / 2)
    await focus('under')
    expect(meets(card(), box('under'))).toBe(false)
    expect(card().top).toBeLessThan(height / 4)
    expect(card().left).toBeCloseTo(home.left, 0)
    expect(document.activeElement?.getAttribute('data-testid')).toBe('under')
    await focus('far', 700)
    expect(card().top).toBeCloseTo(home.top, 0)
  })
})

describe('a toast', () => {
  it('goes straight back when focus lands where it moved to', async () => {
    render(Page)
    await raise()
    await focus('under')
    await focus('start')
    expect(meets(card(), box('start'))).toBe(false)
    expect(card().top).toBeGreaterThan(360)
  })

  it('appears at the top when the control that raised it is in its corner', async () => {
    render(Page)
    await focus('under')
    toast('Saved', { duration: 0 })
    await nextTick()
    const seen: number[] = []
    for (let index = 0; index < 20; index += 1) {
      await new Promise((resolve) => requestAnimationFrame(resolve))
      const found = document.querySelector('[data-testid="toast-item"]')
      if (found && index > 2) seen.push(found.getBoundingClientRect().top)
    }
    expect(Math.max(...seen)).toBeLessThan(180)
    expect(meets(card(), box('under'))).toBe(false)
  })

  it('leaves from where it is when it closes there', async () => {
    render(Page)
    await focus('under')
    await raise()
    const top = card().top
    toast.dismiss()
    await nextTick()
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    expect(Math.abs(card().top - top)).toBeLessThan(30)
  })

  it('stays still for a mouse', async () => {
    render(Page)
    await raise()
    const home = card()
    await userEvent.click(page.getByTestId('far'))
    await focus('under', 700)
    expect(card().top).toBeCloseTo(home.top, 0)
    await userEvent.keyboard('{ArrowDown}')
    await settled(100)
    expect(meets(card(), box('under'))).toBe(false)
  })

  it('keeps its place while focus is inside it', async () => {
    render(Page)
    toast('Saved', { duration: 0, closable: true })
    await nextTick()
    await settled(100)
    await focus('under')
    const aside = card()
    await focus('toast-close', 700)
    expect(card().top).toBeCloseTo(aside.top, 0)
  })

  it('takes the whole stack along', async () => {
    render(Page)
    await raise(3)
    await focus('under')
    const cards = Array.from(document.querySelectorAll('[data-testid="toast-item"]'))
    expect(cards).toHaveLength(3)
    for (const each of cards) {
      expect(meets(each.getBoundingClientRect(), box('under'))).toBe(false)
      expect(each.getBoundingClientRect().top).toBeGreaterThanOrEqual(0)
    }
  })

  it('moves off a control of an open dialog', async () => {
    render(Page, { props: { dialog: true } })
    await settled(300)
    await raise()
    const button = document.querySelector<HTMLElement>('[data-testid="in-dialog"]')!
    const [from, to] = [box('in-dialog'), card()]
    button.blur()
    button.style.translate = `${to.left - from.left}px ${to.top - from.top}px`
    expect(meets(card(), box('in-dialog'))).toBe(true)
    await focus('in-dialog')
    expect(meets(card(), box('in-dialog'))).toBe(false)
    expect(document.activeElement).toBe(button)
  })

  it('stays on its side in right-to-left', async () => {
    document.documentElement.dir = 'rtl'
    onTestFinished(() => void (document.documentElement.dir = ''))
    render(Page, { props: { dir: 'rtl' } })
    await raise()
    await focus('under')
    expect(card().left).toBeLessThan(100)
    expect(meets(card(), box('under'))).toBe(false)
  })

  it('moves at once under reduced motion', async () => {
    await commands.emulateMedia({ reducedMotion: 'reduce' })
    onTestFinished(() => commands.emulateMedia({ reducedMotion: null }))
    render(Page)
    await raise()
    document.querySelector<HTMLElement>('[data-testid="under"]')!.focus(byKeyboard)
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    expect(card().top).toBeLessThan(180)
  })
})

describe('the transfers panel', () => {
  it.each([
    [1280, 720],
    [390, 844]
  ])('moves off the focused control at %i by %i, and comes back', async (width, height) => {
    await page.viewport(width, height)
    render(Page, { props: { transfers: true } })
    await settled(100)
    const home = box('upload-progress')
    expect(meets(home, box('under'))).toBe(true)
    await focus('under')
    expect(meets(box('upload-progress'), box('under'))).toBe(false)
    expect(box('upload-progress').top).toBeGreaterThanOrEqual(0)
    await focus('far', 700)
    if (!meets(home, box('far'))) expect(box('upload-progress').top).toBeCloseTo(home.top, 0)
  })

  it('moves across when neither the top nor the bottom clears the control', async () => {
    render(Page, { props: { transfers: true } })
    await page.viewport(1280, 480)
    await settled(100)
    const home = box('upload-progress')
    const middle = document.querySelector<HTMLElement>('[data-testid="under"]')!
    middle.style.bottom = '224px'
    await focus('under')
    expect(meets(box('upload-progress'), box('under'))).toBe(false)
    expect(box('upload-progress').top).toBeCloseTo(home.top, 0)
    expect(box('upload-progress').left).toBeCloseTo(1280 - home.right, 0)
    await focus('far', 700)
    expect(box('upload-progress').left).toBeCloseTo(home.left, 0)
  })

  it('shares the free edge with a toast', async () => {
    render(Page, { props: { transfers: true } })
    await raise()
    await focus('under')
    expect(meets(box('upload-progress'), box('under'))).toBe(false)
    expect(meets(card(), box('under'))).toBe(false)
    expect(meets(card(), box('upload-progress'))).toBe(false)
  })

  it('stays put behind an open dialog', async () => {
    const view = render(Page, { props: { transfers: true } })
    await settled(100)
    await view.rerender({ dialog: true })
    await settled(300)
    const home = box('upload-progress')
    await focus('in-dialog')
    expect(box('upload-progress').top).toBeCloseTo(home.top, 0)
  })
})

it('scrolls the control clear when the screen is too short to move the panel', async () => {
  await page.viewport(844, 390)
  render({
    components: { UploadProgress },
    setup: () => ({ items }),
    template: `
      <div>
        <div style="height: 900px"></div>
        <button data-testid="under" style="float: inline-end; width: 120px; height: 32px">Under</button>
        <div style="height: 900px; clear: both"></div>
        <UploadProgress :items="items" />
      </div>
    `
  })
  await settled(100)
  const button = document.querySelector<HTMLElement>('[data-testid="under"]')!
  button.focus({ ...byKeyboard, preventScroll: true })
  window.scrollTo(0, 900 - 200)
  await settled(200)
  expect(meets(box('upload-progress'), box('under'))).toBe(false)
})
