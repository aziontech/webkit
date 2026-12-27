import '../../reflow.css'

import { cleanup, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'

import {
  asyncSubmitServiceLabels,
  createAsyncSubmitRun
} from '../../../../blocks/state/state-async-submit/async-submit-run'
import AsyncSubmit from '../../../../blocks/state/state-async-submit/state-async-submit.vue'
import AsyncSubmitFailed from '../../../../blocks/state/state-async-submit/variants/error.vue'
import AsyncSubmitSucceeded from '../../../../blocks/state/state-async-submit/variants/success.vue'
import { toastStore } from '../../../components/feedback/toast'
import { useAsyncRun } from '../../../composables/use-async-run'
import { useToastRegion } from '../../toast-region'

useToastRegion()

const setVisibility = (state: 'visible' | 'hidden' | null) => {
  if (state === null) {
    Reflect.deleteProperty(document, 'visibilityState')
    return
  }
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => state })
}

const toastsSaying = (text: string) =>
  [...document.querySelectorAll('[data-toast-id]')].filter((el) => el.textContent?.includes(text))

afterEach(() => setVisibility(null))

describe('state/state-async-submit heading', () => {
  it('keeps the timing promise out of the heading lead, so a failed run does not repeat it', () => {
    const view = render(AsyncSubmitFailed)
    const lead = view.getByTestId('page-header__description')
    expect(lead?.textContent).toContain('Builds acme/web-app and publishes it to production.')
    expect(lead?.textContent).not.toContain('half a minute')
  })

  it('puts the run status beside the title, not among the header actions', () => {
    const view = render(AsyncSubmitFailed)
    const status = view.getByTestId('state-async-submit__status')
    expect(status.closest('[data-testid="page-header__meta"]')).not.toBeNull()
    expect(status.closest('[data-testid="page-header__actions"]')).toBeNull()
  })

  it('keeps the status indicator at its own width on a narrow phone', async () => {
    await page.viewport(320, 900)
    await vi.waitFor(() => expect(window.innerWidth).toBe(320))
    try {
      const view = render(AsyncSubmitFailed)
      const status = view.getByTestId('state-async-submit__status')
      expect(status.getBoundingClientRect().width).toBeLessThan(160)
    } finally {
      await page.viewport(1280, 900)
    }
  })
})

describe('state/state-async-submit outcome', () => {
  it('leaves the outcome to the on-page Alert while the page is on screen', async () => {
    setVisibility('visible')
    const failed = render(AsyncSubmitFailed)
    await waitFor(() => expect(failed.container.textContent).toContain('Edit'))
    expect(toastsSaying("wasn't deployed")).toEqual([])
    failed.unmount()
    render(AsyncSubmitSucceeded)
    await waitFor(() => expect(document.body.textContent).toContain('is live at'))
    expect(toastsSaying('is live.')).toEqual([])
  })

  it('reports the outcome as a toast when the page is out of view', async () => {
    setVisibility('hidden')
    render(AsyncSubmitFailed)
    await waitFor(() => expect(toastsSaying("wasn't deployed").length).toBe(1))
  })
})

describe('state/state-async-submit labels', () => {
  it('rewords its page through labels', () => {
    const view = render(AsyncSubmit, {
      props: {
        error: 'The build failed.',
        labels: { redeploy: 'Reimplantar', statusFailed: 'Falhou' }
      }
    })
    expect(view.getByRole('button', { name: 'Reimplantar' })).toBeTruthy()
    expect(view.getByTestId('state-async-submit__status').textContent).toContain('Falhou')
    expect(view.getByRole('button', { name: 'Edit' })).toBeTruthy()
  })
})

describe('state/state-async-submit with no service', () => {
  it('says your service and names none of its own', () => {
    const view = render(AsyncSubmit)
    expect(view.getByRole('heading', { level: 1, name: 'Deploy your service' })).toBeTruthy()
    expect(view.container.textContent).not.toMatch(/web-app|acme/)
    cleanup()
    const live = render(AsyncSubmit, {
      props: { deployment: { domain: 'shop.example.com', attempts: 1 } }
    })
    expect(live.getByText(/Your service is live at shop\.example\.com/)).toBeTruthy()
  })
})

describe('state/state-async-submit run', () => {
  const service = {
    id: 'svc-1',
    name: 'storefront',
    scope: 'acme',
    domain: 'storefront.example.com'
  }
  const runToast = () => toastStore.toasts.find((entry) => entry.id === 'async-submit-run')
  const answer = (outcome: 'success' | 'error') => () =>
    new Promise<'success' | 'error'>((resolve) => setTimeout(() => resolve(outcome), 6000))

  afterEach(() => {
    vi.useRealTimers()
  })

  it('reports progress, then the live outcome with Edit and Redeploy', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const onLive = vi.fn()
    const onEdit = vi.fn()
    const deploy = createAsyncSubmitRun({ outcome: answer('success'), onLive, onEdit })

    deploy.start(service)
    expect(deploy.run.status).toBe('running')
    expect(deploy.statusOf('svc-1')).toBe('running')
    expect(deploy.statusOf('svc-2')).toBe('idle')
    expect(runToast()?.loading).toBe(true)
    expect(runToast()?.message).toBe('Deploying storefront…')
    expect(runToast()?.description).toBe('acme/storefront. It keeps running if you leave.')

    await vi.advanceTimersByTimeAsync(6000)
    expect(deploy.run.status).toBe('success')
    expect(onLive).toHaveBeenCalledWith(expect.objectContaining({ id: 'svc-1' }))
    expect(runToast()?.severity).toBe('success')
    expect(runToast()?.message).toBe('storefront is live.')
    expect(runToast()?.description).toBe('It is available at storefront.example.com.')
    expect(runToast()?.actions?.map((action) => action.label)).toEqual(['Edit', 'Redeploy'])

    runToast()?.actions?.[0]?.onClick(new MouseEvent('click'))
    expect(onEdit).toHaveBeenCalledWith(expect.objectContaining({ id: 'svc-1' }))
    expect(runToast()).toBeUndefined()
  })

  it('keeps a failure toast until it is closed, and Redeploy starts over', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const onLive = vi.fn()
    const deploy = createAsyncSubmitRun({
      outcome: answer('error'),
      onLive,
      errorSummary: 'The routing rules were refused.'
    })

    deploy.start(service)
    await vi.advanceTimersByTimeAsync(6000)
    expect(deploy.run.status).toBe('error')
    expect(onLive).not.toHaveBeenCalled()
    expect(runToast()?.severity).toBe('danger')
    expect(runToast()?.message).toBe("storefront wasn't deployed.")
    expect(runToast()?.description).toBe('The routing rules were refused.')
    expect(runToast()?.duration).toBe(0)
    expect(runToast()?.closable).toBe(true)
    expect(runToast()?.actions?.map((action) => action.label)).toEqual(['Edit', 'Redeploy'])

    runToast()?.actions?.[1]?.onClick(new MouseEvent('click'))
    expect(deploy.run.status).toBe('running')
    expect(runToast()?.loading).toBe(true)
  })

  it('reads its toasts from the copy catalog through labels', () => {
    const deploy = createAsyncSubmitRun({
      outcome: () => 'success',
      labels: { toastRunning: (name: string) => `Implantando ${name}…` }
    })
    deploy.start(service)
    expect(runToast()?.message).toBe('Implantando storefront…')
    deploy.dismiss()
    expect(runToast()).toBeUndefined()
  })

  it('leaves the run toast up when a page that handed its toasts over unmounts', async () => {
    setVisibility('visible')
    const deploy = createAsyncSubmitRun({ outcome: answer('success') })
    deploy.start(service)
    const view = render(AsyncSubmit, {
      props: { loading: true, showToasts: false, labels: asyncSubmitServiceLabels(service) }
    })
    await waitFor(() => expect(view.container.textContent).toContain('Deploy storefront'))
    view.unmount()
    expect(runToast()?.message).toBe('Deploying storefront…')
  })

  it('shows the run on the page while in view, and keeps it in the shared store after unmount', async () => {
    setVisibility('visible')
    const { getRun } = useAsyncRun()
    const view = render(AsyncSubmit, { props: { loading: true } })
    await waitFor(() => expect(getRun('async-submit-run')?.status).toBe('running'))
    expect(runToast()).toBeUndefined()
    view.unmount()
    expect(getRun('async-submit-run')?.status).toBe('running')
  })
})
