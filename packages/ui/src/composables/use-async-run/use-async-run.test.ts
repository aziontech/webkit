import { afterEach, describe, expect, it, vi } from 'vitest'
import { effectScope } from 'vue'

import { toast, toastStore } from '../../components/feedback/toast/composables/use-toast-store'
import { installAsyncRuns, useAsyncRun } from './index'

const scopes: ReturnType<typeof effectScope>[] = []
afterEach(() => {
  scopes.splice(0).forEach((scope) => scope.stop())
  toast.dismiss()
})

const setup = () => {
  const scope = effectScope()
  scopes.push(scope)
  return scope.run(() => useAsyncRun())!
}

const deferred = () => {
  let resolve!: (value?: unknown) => void
  let reject!: (error: unknown) => void
  const promise = new Promise((ok, fail) => {
    resolve = ok
    reject = fail
  })
  return { promise, resolve, reject }
}

const toastOf = (id: string) => toastStore.toasts.find((entry) => entry.id === id)

describe('useAsyncRun', () => {
  it('raises one progress toast and turns it into the success toast', async () => {
    const runs = setup()
    const work = deferred()
    const run = runs.startRun(
      { id: 'deploy-a', kind: 'deploy', label: 'storefront', onEdit: () => {} },
      () => work.promise
    )
    expect(run.status).toBe('running')
    expect(toastOf('deploy-a')).toMatchObject({ loading: true, message: 'Deploying storefront…' })
    expect(runs.running.value).toHaveLength(1)
    work.resolve()
    await vi.waitFor(() => expect(runs.getRun('deploy-a')?.status).toBe('succeeded'))
    const entry = toastOf('deploy-a')!
    expect(entry).toMatchObject({
      severity: 'success',
      message: 'storefront is live.',
      closable: true
    })
    expect(entry.actions?.map((action) => action.label)).toEqual(['Edit', 'Redeploy'])
    expect(toastStore.toasts.filter((item) => item.id === 'deploy-a')).toHaveLength(1)
  })

  it('keeps a failure toast until closed, with Edit and Try again for another kind', async () => {
    const runs = setup()
    const work = deferred()
    runs.startRun(
      { id: 'purge-a', kind: 'purge', label: 'cache', href: '/edge/1' },
      () => work.promise
    )
    work.reject(new Error('The purge was refused.'))
    await vi.waitFor(() => expect(runs.getRun('purge-a')?.status).toBe('failed'))
    const entry = toastOf('purge-a')!
    expect(entry).toMatchObject({ severity: 'danger', duration: 0, message: 'cache failed.' })
    expect(entry.description).toBe('The purge was refused.')
    expect(entry.actions?.map((action) => action.label)).toEqual(['Edit', 'Try again'])
  })

  it('reports after the scope that started it stops', async () => {
    const runs = setup()
    const work = deferred()
    runs.startRun({ id: 'deploy-b', kind: 'deploy', label: 'api' }, () => work.promise)
    scopes.splice(0).forEach((scope) => scope.stop())
    work.resolve()
    await vi.waitFor(() => expect(toastOf('deploy-b')?.severity).toBe('success'))
  })

  it('Edit opens href through the installed router and Redeploy reruns under the same id', async () => {
    const push = vi.fn()
    const uninstall = installAsyncRuns({ push })
    const runs = setup()
    const work = vi.fn(() => Promise.resolve())
    runs.startRun({ id: 'deploy-c', kind: 'deploy', label: 'web', href: '/applications/1' }, work)
    await vi.waitFor(() => expect(runs.getRun('deploy-c')?.status).toBe('succeeded'))
    const [edit, redeploy] = toastOf('deploy-c')!.actions!
    redeploy!.onClick(new MouseEvent('click'))
    expect(runs.getRun('deploy-c')).toMatchObject({ status: 'running', attempt: 2 })
    await vi.waitFor(() => expect(runs.getRun('deploy-c')?.status).toBe('succeeded'))
    edit!.onClick(new MouseEvent('click'))
    expect(push).toHaveBeenCalledWith('/applications/1')
    expect(work).toHaveBeenCalledTimes(2)
    uninstall()
  })

  it('reports a run the app drives with settleRun, and stays quiet while it reports inline', () => {
    const runs = setup()
    let inline = true
    runs.startRun({ id: 'deploy-d', kind: 'deploy', label: 'web', reportsInline: () => inline })
    expect(toastOf('deploy-d')).toBeUndefined()
    runs.startRun({ id: 'deploy-d', kind: 'deploy', label: 'web' })
    expect(runs.getRun('deploy-d')?.attempt).toBe(1)
    expect(toastOf('deploy-d')).toMatchObject({ loading: true })
    runs.startRun({ id: 'deploy-d', kind: 'deploy', label: 'web', reportsInline: () => inline })
    expect(toastOf('deploy-d')).toBeUndefined()
    runs.settleRun('deploy-d', { status: 'failed', error: 'Refused.' })
    expect(toastOf('deploy-d')).toBeUndefined()
    inline = false
    runs.startRun({ id: 'deploy-d', kind: 'deploy', label: 'web', reportsInline: () => inline })
    runs.settleRun('deploy-d', { status: 'failed', message: { title: 'web was not deployed.' } })
    expect(toastOf('deploy-d')).toMatchObject({
      severity: 'danger',
      message: 'web was not deployed.'
    })
  })

  it('ignores the outcome of an attempt a restart replaced', async () => {
    const runs = setup()
    const first = deferred()
    const second = deferred()
    const attempts = [first, second]
    runs.startRun({ id: 'build-a', kind: 'build', label: 'site' }, () => attempts.shift()!.promise)
    runs.restartRun('build-a')
    first.reject(new Error('old'))
    await Promise.resolve()
    expect(runs.getRun('build-a')?.status).toBe('running')
    second.resolve()
    await vi.waitFor(() => expect(runs.getRun('build-a')?.status).toBe('succeeded'))
  })
})
