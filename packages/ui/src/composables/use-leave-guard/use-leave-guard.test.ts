import { render } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { commands } from 'vitest/browser'
import { effectScope, nextTick, ref } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'

import LeaveGuardFixture from '../../test/leave-guard.fixture.vue'
import {
  hasUnsavedChanges,
  installLeaveGuard,
  type LeaveGuardHook,
  type LeaveGuardRouter,
  leaveWithoutAsking,
  useLeaveGuard
} from './index'

const scopes: ReturnType<typeof effectScope>[] = []
const uninstalls: (() => void)[] = []
afterEach(() => {
  scopes.splice(0).forEach((scope) => scope.stop())
  uninstalls.splice(0).forEach((uninstall) => uninstall())
})

const fakeRouter = () => {
  const hooks: LeaveGuardHook[] = []
  const router: LeaveGuardRouter = {
    beforeEach(hook) {
      hooks.push(hook)
      return () => hooks.splice(hooks.indexOf(hook), 1)
    }
  }
  const navigate = async (to: string, from = '/edge/1') => {
    for (const hook of hooks) if (!(await hook({ path: to }, { path: from }))) return false
    return true
  }
  uninstalls.push(installLeaveGuard(router))
  return { router, hooks, navigate }
}

const form = (initial = 'edge', enabled = ref(true)) => {
  const scope = effectScope()
  scopes.push(scope)
  const name = ref(initial)
  const guard = scope.run(() => useLeaveGuard(name, { enabled }))!
  return { name, guard, scope, enabled }
}

describe('useLeaveGuard', () => {
  it('lets a navigation through while every form is clean', async () => {
    const { navigate } = fakeRouter()
    form()
    expect(hasUnsavedChanges()).toBe(false)
    await expect(navigate('/edge')).resolves.toBe(true)
  })

  it('asks once a form is dirty and stays on Keep editing', async () => {
    const { navigate } = fakeRouter()
    const { name, guard } = form()
    name.value = 'changed'
    expect(hasUnsavedChanges()).toBe(true)
    const leaving = navigate('/edge')
    await nextTick()
    expect(guard.dialogProps.value.open).toBe(true)
    guard.keepEditing()
    await expect(leaving).resolves.toBe(false)
    expect(name.value).toBe('changed')
  })

  it('leaves and restores the baseline on Discard changes', async () => {
    const { navigate } = fakeRouter()
    const { name, guard } = form()
    name.value = 'changed'
    const leaving = navigate('/edge')
    await nextTick()
    guard.discardAndLeave()
    await expect(leaving).resolves.toBe(true)
    expect(name.value).toBe('edge')
  })

  it('never asks on a query or hash change of the same path', async () => {
    const { navigate } = fakeRouter()
    const { name } = form()
    name.value = 'changed'
    await expect(navigate('/edge/1', '/edge/1')).resolves.toBe(true)
  })

  it('asks on a ?tab= change only for a draft scoped to the tab', async () => {
    const hooks: LeaveGuardHook[] = []
    uninstalls.push(installLeaveGuard({ beforeEach: (hook: LeaveGuardHook) => hooks.push(hook) }))
    const switchTab = () =>
      hooks[0]!(
        { path: '/edge/1', query: { tab: 'rules' } },
        { path: '/edge/1', query: { tab: 'main' } }
      )
    const scope = effectScope()
    scopes.push(scope)
    const page = ref('edge')
    const tab = ref('edge')
    const pageGuard = scope.run(() => useLeaveGuard(page))!
    const tabGuard = scope.run(() => useLeaveGuard(tab, { scope: 'tab' }))!
    page.value = 'changed'
    await expect(switchTab()).resolves.toBe(true)
    expect(pageGuard.dialogProps.value.open).toBe(false)
    tab.value = 'changed'
    const leaving = switchTab()
    await nextTick()
    expect(tabGuard.dialogProps.value.open).toBe(true)
    tabGuard.keepEditing()
    await expect(leaving).resolves.toBe(false)
    await expect(
      hooks[0]!(
        { path: '/edge/1', query: { tab: 'main', page: '2' } },
        { path: '/edge/1', query: { tab: 'main' } }
      )
    ).resolves.toBe(true)
  })

  it('never asks inside leaveWithoutAsking', async () => {
    const { navigate } = fakeRouter()
    const { name } = form()
    name.value = 'changed'
    await expect(leaveWithoutAsking(() => navigate('/edge'))).resolves.toBe(true)
  })

  it('skips a form that is disabled or whose scope stopped', async () => {
    const { navigate } = fakeRouter()
    const enabled = ref(false)
    const first = form('edge', enabled)
    first.name.value = 'changed'
    await expect(navigate('/edge')).resolves.toBe(true)
    const second = form()
    second.name.value = 'changed'
    second.scope.stop()
    await expect(navigate('/edge')).resolves.toBe(true)
    expect(hasUnsavedChanges()).toBe(false)
  })

  it('installs once per router and removes its hook', () => {
    const { router, hooks } = fakeRouter()
    installLeaveGuard(router)
    expect(hooks).toHaveLength(1)
    uninstalls.splice(0).forEach((uninstall) => uninstall())
    expect(hooks).toHaveLength(0)
  })

  it('guards a vue-router navigation', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/edge/:id', component: { render: () => null } },
        { path: '/edge', component: { render: () => null } }
      ]
    })
    uninstalls.push(installLeaveGuard(router))
    await router.push('/edge/1')
    const { name, guard } = form()
    name.value = 'changed'
    const leaving = router.push('/edge')
    await vi.waitFor(() => expect(guard.dialogProps.value.open).toBe(true))
    guard.keepEditing()
    await leaving
    expect(router.currentRoute.value.path).toBe('/edge/1')
    await leaveWithoutAsking(() => router.replace('/edge'))
    expect(router.currentRoute.value.path).toBe('/edge')
  })

  it('keeps no form of a finished server render', async () => {
    const file = 'src/test/leave-guard.fixture.vue'
    const first = await commands.renderOnServer(file)
    const second = await commands.renderOnServer(file)
    expect(first.error).toBeNull()
    expect(first.html).toContain('clean')
    expect(second.html).toContain('clean')
    expect(render(LeaveGuardFixture).container.innerHTML).toBe(second.html)
  })
})
