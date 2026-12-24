import './reflow.css'

import { cleanup, render } from '@testing-library/vue'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { commands, page, server } from 'vitest/browser'
import type { Component } from 'vue'
import { defineComponent, h, markRaw, nextTick } from 'vue'

import { takesTyping } from '../utils/on-screen-keyboard'

const blocks = import.meta.glob<{ default: Component }>([
  '../../blocks/*/*/*.vue',
  '../../blocks/*/*/variants/*.vue'
])

const Arrival = defineComponent({
  props: { screen: { type: Object, default: null } },
  setup: (props) => () => (props.screen ? h(props.screen) : null)
})

const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))

describe.skipIf(server.browser !== 'chromium')(
  'blocks · a touch screen opens with no keyboard over the page',
  () => {
    beforeEach(async () => {
      await commands.emulateTouch(true)
      await page.viewport(390, 844)
    })

    afterEach(async () => {
      cleanup()
      await commands.emulateTouch(false)
    })

    it.each(
      Object.keys(blocks)
        .sort()
        .map((file) => [file.replace('../../blocks/', '')])
    )('%s', { timeout: 60_000 }, async (file) => {
      const mod = await blocks[`../../blocks/${file}`]!()
      const view = render(Arrival)
      await view.rerender({ screen: markRaw(mod.default) })
      for (let tick = 0; tick < 4; tick++) {
        await nextTick()
        await frame()
      }
      const active = document.activeElement
      expect(
        takesTyping(active) ? active!.outerHTML.slice(0, 200) : '',
        'the reader opens the keyboard by tapping a field; on touch, use useEntryFocus for a focus on arrival'
      ).toBe('')
    })
  }
)
