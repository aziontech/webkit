import { describe, expect, it } from 'vitest'
import { effectScope, ref } from 'vue'

import { useSidebarMenuLevels } from './use-sidebar-menu-levels'

const setup = (initial: string[] = []) => {
  const path = ref(initial)
  const scope = effectScope()
  const levels = scope.run(() => useSidebarMenuLevels(path))!
  return { path, levels, scope }
}

describe('useSidebarMenuLevels', () => {
  it('pushes a level once, with its label, and plays the push motion', () => {
    const { path, levels, scope } = setup()
    levels.push({ id: 'dns', label: 'DNS' }, null)
    levels.push({ id: 'dns', label: 'DNS' }, null)
    expect(path.value).toEqual(['dns'])
    expect(levels.levels.value).toEqual([{ id: 'dns', label: 'DNS' }])
    expect(levels.motion.value).toBe('push')
    expect(levels.isCurrentLevel('dns')).toBe(true)
    scope.stop()
  })

  it('pops back to the trigger and keeps the leaving level mounted', () => {
    const trigger = document.createElement('button')
    const { path, levels, scope } = setup()
    levels.push({ id: 'dns', label: 'DNS' }, trigger)
    levels.pop()
    expect(path.value).toEqual([])
    expect(levels.motion.value).toBe('pop')
    expect(levels.isLevelMounted('dns')).toBe(true)
    expect(levels.isCurrentLevel('dns')).toBe(false)
    scope.stop()
  })

  it('pops several levels at once and refocuses the outermost removed trigger', async () => {
    const outer = document.createElement('button')
    const inner = document.createElement('button')
    document.body.append(outer, inner)
    const { path, levels, scope } = setup()
    levels.push({ id: 'product', label: 'Product UI' }, outer)
    levels.push({ id: 'components', label: 'Components' }, inner)
    levels.popTo(0)
    expect(path.value).toEqual([])
    expect(levels.isLevelMounted('components')).toBe(true)
    await Promise.resolve()
    expect(document.activeElement).toBe(outer)
    levels.popTo(3)
    expect(path.value).toEqual([])
    outer.remove()
    inner.remove()
    scope.stop()
  })

  it('returns focus to the trigger of a level opened before and reached again by a swap', async () => {
    const [first, second] = [document.createElement('button'), document.createElement('button')]
    document.body.append(first, second)
    const { path, levels, scope } = setup()
    levels.push({ id: 'components', label: 'Components' }, first)
    levels.pop()
    levels.push({ id: 'blocks', label: 'Blocks' }, second)
    levels.swap({ id: 'components', label: 'Components' })
    await Promise.resolve()
    second.focus()
    levels.pop()
    expect(path.value).toEqual([])
    await Promise.resolve()
    expect(document.activeElement).toBe(first)
    first.remove()
    second.remove()
    scope.stop()
  })

  it('names a registered level and plays the enter motion from the path', () => {
    const { levels, scope } = setup(['zones'])
    levels.registerLevel('zones', 'Zones', null)
    expect(levels.levels.value[0]?.label).toBe('Zones')
    levels.playEnter()
    expect(levels.motion.value).toBe('push')
    scope.stop()
  })
})
