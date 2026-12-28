import '../../reflow.css'

import { cleanup, render, waitFor } from '@testing-library/vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { computed, defineComponent, h, nextTick } from 'vue'

import {
  asyncSubmitRunMessages,
  type AsyncSubmitRunMessagesOptions
} from '../../../../blocks/state/state-async-submit/async-submit-messages'
import AsyncSubmit from '../../../../blocks/state/state-async-submit/state-async-submit.vue'
import AsyncSubmitFailed from '../../../../blocks/state/state-async-submit/variants/error.vue'
import AsyncSubmitSucceeded from '../../../../blocks/state/state-async-submit/variants/success.vue'
import { toast, toastStore } from '../../../components/feedback/toast'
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
  let sequence = 0
  let id = ''
  const service = { name: 'storefront', scope: 'acme', domain: 'storefront.example.com' }
  const toastOf = (toastId: string) => toastStore.toasts.find((entry) => entry.id === toastId)
  const answer = (error?: string) => () =>
    new Promise<void>((resolve, reject) =>
      setTimeout(() => (error ? reject(new Error(error)) : resolve()), 6000)
    )

  const deploy = (
    work: () => Promise<unknown>,
    onEdit = vi.fn(),
    options: Partial<AsyncSubmitRunMessagesOptions> = {}
  ) =>
    useAsyncRun().startRun(
      {
        id,
        kind: 'deploy',
        label: service.name,
        ...asyncSubmitRunMessages(service, { domain: service.domain, ...options }),
        onEdit
      },
      work
    )

  const BoundPage = defineComponent({
    setup() {
      const { getRun } = useAsyncRun()
      const run = computed(() => getRun(id))
      return () =>
        h(AsyncSubmit, {
          showToasts: false,
          service,
          loading: run.value?.status === 'running',
          error: run.value?.status === 'failed' ? run.value.error : '',
          deployment:
            run.value?.status === 'succeeded'
              ? { domain: service.domain, attempts: run.value.attempt }
              : undefined
        })
    }
  })

  beforeEach(() => {
    sequence += 1
    id = `deploy-svc-${sequence}`
  })

  afterEach(() => {
    vi.useRealTimers()
    toast.dismiss(id)
    toast.dismiss('async-submit-run')
  })

  it('reports progress, then the live outcome with Edit and Redeploy', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const { getRun } = useAsyncRun()
    const onEdit = vi.fn(() => expect(toastOf(id)).toBeUndefined())
    const markLive = vi.fn(() => expect(toastOf(id)?.loading).toBe(true))

    deploy(async () => {
      await answer()()
      markLive()
    }, onEdit)
    expect(getRun(id)?.status).toBe('running')
    expect(getRun('deploy-another')).toBeUndefined()
    expect(toastOf(id)?.loading).toBe(true)
    expect(toastOf(id)?.message).toBe('Deploying storefront…')
    expect(toastOf(id)?.description).toBe('acme/storefront. It keeps running if you leave.')

    await vi.advanceTimersByTimeAsync(6000)
    expect(getRun(id)?.status).toBe('succeeded')
    expect(markLive).toHaveBeenCalledOnce()
    expect(toastOf(id)?.severity).toBe('success')
    expect(toastOf(id)?.message).toBe('storefront is live.')
    expect(toastOf(id)?.description).toBe('It is available at storefront.example.com.')
    expect(toastOf(id)?.actions?.map((action) => action.label)).toEqual(['Edit', 'Redeploy'])

    toastOf(id)?.actions?.[0]?.onClick(new MouseEvent('click'))
    expect(onEdit).toHaveBeenCalledOnce()
  })

  it('keeps a failure toast until it is closed, and Redeploy starts over', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const { getRun } = useAsyncRun()
    const markLive = vi.fn()

    deploy(
      async () => {
        await answer('409 Conflict')()
        markLive()
      },
      vi.fn(),
      { errorSummary: 'The routing rules were refused.' }
    )
    await vi.advanceTimersByTimeAsync(6000)
    expect(getRun(id)).toMatchObject({ status: 'failed', error: '409 Conflict', attempt: 1 })
    expect(markLive).not.toHaveBeenCalled()
    expect(toastOf(id)?.severity).toBe('danger')
    expect(toastOf(id)?.message).toBe("storefront wasn't deployed.")
    expect(toastOf(id)?.description).toBe('The routing rules were refused.')
    expect(toastOf(id)?.duration).toBe(0)
    expect(toastOf(id)?.closable).toBe(true)
    expect(toastOf(id)?.actions?.map((action) => action.label)).toEqual(['Edit', 'Redeploy'])

    toastOf(id)?.actions?.[1]?.onClick(new MouseEvent('click'))
    expect(getRun(id)).toMatchObject({ status: 'running', attempt: 2 })
    expect(toastOf(id)?.loading).toBe(true)
  })

  it('says the deploy failed when the app gives no summary', () => {
    const messages = asyncSubmitRunMessages(service, { domain: service.domain })
    expect(messages.failure?.(new Error('500'))).toEqual({
      title: "storefront wasn't deployed.",
      description: 'The deploy failed.'
    })
  })

  it('reads its toasts from the copy catalog through labels', () => {
    const { getRun } = useAsyncRun()
    deploy(answer(), vi.fn(), {
      labels: () => ({ toastRunning: (name: string) => `Implantando ${name}…` })
    })
    expect(toastOf(id)?.message).toBe('Implantando storefront…')
    toast.dismiss(id)
    expect(toastOf(id)).toBeUndefined()
    expect(getRun(id)?.status).toBe('running')
  })

  it('carries a run a list started into the page, and keeps reporting after the page unmounts', async () => {
    setVisibility('visible')
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    const onEdit = vi.fn()
    deploy(answer(), onEdit)
    const view = render(BoundPage)
    await nextTick()
    expect(view.container.textContent).toContain('Deploy storefront')
    expect(view.getByTestId('state-async-submit__status').textContent).toContain('Deploying')
    expect(toastOf('async-submit-run')).toBeUndefined()
    view.unmount()
    expect(toastOf(id)?.message).toBe('Deploying storefront…')

    await vi.advanceTimersByTimeAsync(6000)
    expect(toastOf(id)?.message).toBe('storefront is live.')
    toastOf(id)?.actions?.[0]?.onClick(new MouseEvent('click'))
    expect(onEdit).toHaveBeenCalledOnce()
    const back = render(BoundPage)
    expect(back.container.textContent).toContain('storefront is live at storefront.example.com')
  })

  it('shows the run on the page while in view, and keeps it in the shared store after unmount', async () => {
    setVisibility('visible')
    const { getRun } = useAsyncRun()
    const view = render(AsyncSubmit, { props: { loading: true } })
    await waitFor(() => expect(getRun('async-submit-run')?.status).toBe('running'))
    expect(toastOf('async-submit-run')).toBeUndefined()
    view.unmount()
    expect(getRun('async-submit-run')?.status).toBe('running')
  })
})
