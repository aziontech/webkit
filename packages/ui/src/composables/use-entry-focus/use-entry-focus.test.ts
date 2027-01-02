import { render } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'
import { commands, server } from 'vitest/browser'
import { defineComponent, h, ref } from 'vue'

import { useEntryFocus } from './index'

const Host = defineComponent({
  setup() {
    const nameEl = ref<HTMLInputElement | null>(null)
    const { focusUnlessTouch } = useEntryFocus(() => nameEl.value?.focus())
    return () => [
      h('input', { ref: nameEl, 'aria-label': 'Name' }),
      h('button', { onClick: () => focusUnlessTouch(() => nameEl.value?.focus()) }, 'Again')
    ]
  }
})

const Page = defineComponent({
  props: { ready: Boolean },
  setup: (props) => () => (props.ready ? h(Host) : null)
})

async function arrive() {
  const view = render(Page)
  await view.rerender({ ready: true })
  return view
}

describe('useEntryFocus', () => {
  afterEach(async () => {
    await commands.emulateTouch(false)
  })

  it('puts the cursor in the field on arrival with a mouse', async () => {
    const { getByRole } = await arrive()
    expect(document.activeElement).toBe(getByRole('textbox', { name: 'Name' }))
  })

  it.skipIf(server.browser !== 'chromium')(
    'leaves the field alone on a touch screen, on arrival and later',
    async () => {
      await commands.emulateTouch(true)
      const { getByRole } = await arrive()
      const field = getByRole('textbox', { name: 'Name' })
      expect(document.activeElement).not.toBe(field)
      getByRole('button', { name: 'Again' }).click()
      expect(document.activeElement).not.toBe(field)
    }
  )
})
