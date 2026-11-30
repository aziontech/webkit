import { describe, expect, it } from 'vitest'
import { computed, nextTick, ref, shallowRef } from 'vue'

import type { CommandRegisteredItem } from '../injection-key'
import { useCommandActive } from './use-command-active'

const item = (value: string, activated: string[]): CommandRegisteredItem => ({
  value,
  id: `item-${value}`,
  groupId: null,
  disabled: ref(false),
  isVisible: ref(true),
  matched: ref(true),
  hint: ref(false),
  el: ref(null),
  order: ref(0),
  activate: () => activated.push(value)
})

const setup = (values: string[], query = '') => {
  const activated: string[] = []
  const list = shallowRef(values.map((value) => item(value, activated)))
  let popped = 0
  const active = useCommandActive(
    computed(() => list.value),
    ref(query),
    () => {
      popped += 1
      return true
    }
  )
  const press = (key: string) => {
    const event = new KeyboardEvent('keydown', { key, cancelable: true })
    active.onInputKeydown(event)
    return event.defaultPrevented
  }
  return { active, activated, press, popped: () => popped }
}

describe('useCommandActive', () => {
  it('roves with the arrows, wrapping at both ends, and jumps with Home and End', () => {
    const { active, press } = setup(['a', 'b', 'c'])
    expect(press('ArrowDown')).toBe(true)
    expect(active.activeValue.value).toBe('a')
    press('ArrowUp')
    expect(active.activeValue.value).toBe('c')
    press('ArrowDown')
    expect(active.activeValue.value).toBe('a')
    press('End')
    expect(active.activeValue.value).toBe('c')
    press('Home')
    expect(active.activeValue.value).toBe('a')
  })

  it('activates the active item on Enter and resets to the first item', () => {
    const { active, activated, press } = setup(['a', 'b'])
    active.setActive('b')
    expect(active.isActive('b')).toBe(true)
    press('Enter')
    expect(activated).toEqual(['b'])
    active.resetActive()
    expect(active.activeValue.value).toBe('a')
  })

  it('goes back a page on Escape, and on Backspace only with an empty query', () => {
    const empty = setup(['a'])
    expect(empty.press('Backspace')).toBe(true)
    expect(empty.press('Escape')).toBe(true)
    expect(empty.popped()).toBe(2)
    const typed = setup(['a'], 'dns')
    expect(typed.press('Backspace')).toBe(false)
    expect(typed.popped()).toBe(0)
  })

  it('clears the active item when an arrow finds nothing to rove', () => {
    const { active, press } = setup([])
    active.setActive('gone')
    press('ArrowDown')
    expect(active.activeValue.value).toBeNull()
  })

  it('asks the reveal hook first, and moves after the rows it mounts register', async () => {
    const activated: string[] = []
    const list = shallowRef(['a', 'b'].map((value) => item(value, activated)))
    const asked: string[] = []
    const active = useCommandActive(
      computed(() => list.value),
      ref(''),
      () => false,
      (key, index, length) => {
        asked.push(`${key}:${index}/${length}`)
        if (length > 2 || !(key === 'ArrowDown' && index === length - 1)) return false
        list.value = [...list.value, item('c', activated)]
        return true
      }
    )
    const press = (key: string) =>
      active.onInputKeydown(new KeyboardEvent('keydown', { key, cancelable: true }))
    active.setActive('b')
    press('ArrowDown')
    expect(active.activeValue.value).toBe('b')
    await nextTick()
    expect(active.activeValue.value).toBe('c')
    expect(asked).toEqual(['ArrowDown:1/2', 'ArrowDown:1/3'])
  })
})
