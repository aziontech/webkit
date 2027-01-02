import { cleanup, fireEvent, render, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'

import DetailDeploymentLogs, {
  type DeploymentLogsStep
} from '../../../../blocks/detail/detail-deployment-logs/detail-deployment-logs.vue'
import CreateFlowCard from '../../../../blocks/detail/detail-deployment-logs/parts/create-flow-card.vue'
import DeploymentPage from '../../../../blocks/detail/detail-deployment-logs/parts/deployment-page.vue'
import {
  sampleCreateFlowFailedSteps,
  sampleDeploymentFailedSteps,
  sampleDeploymentTarget,
  sampleFailedSteps,
  sampleSteps,
  sampleSucceededSteps
} from '../../../../blocks/detail/detail-deployment-logs/sample'
import DeploymentDetail from '../../../../blocks/detail/detail-deployment-logs/variants/deployment-detail.vue'
import DeploymentError from '../../../../blocks/detail/detail-deployment-logs/variants/deployment-error.vue'
import DeploymentQueued from '../../../../blocks/detail/detail-deployment-logs/variants/deployment-queued.vue'
import DeploymentLogsFailed from '../../../../blocks/detail/detail-deployment-logs/variants/error.vue'
import InCreateFlow from '../../../../blocks/detail/detail-deployment-logs/variants/in-create-flow.vue'
import InCreateFlowError from '../../../../blocks/detail/detail-deployment-logs/variants/in-create-flow-error.vue'
import Preview from '../../../../blocks/detail/detail-deployment-logs/variants/preview.vue'
import AsyncSubmitFailed from '../../../../blocks/state/state-async-submit/variants/error.vue'
import AsyncSubmitRunning from '../../../../blocks/state/state-async-submit/variants/running.vue'
import { useToastRegion } from '../../toast-region'

useToastRegion()

afterEach(() => cleanup())

const shownStatuses = (root: HTMLElement) =>
  within(root)
    .getAllByRole('status')
    .filter((status) => !status.closest('[hidden]'))

describe('detail/detail-deployment-logs', () => {
  it('holds skeleton lines while loading and never shows the sample run', () => {
    const view = render(DetailDeploymentLogs, { props: { loading: true } })
    expect(view.getByTestId('detail-deployment-logs__loading')).toBeTruthy()
    expect(view.container.querySelector('[data-slot="log-viewer-steps"]')).toBeNull()
  })

  it('shows the load error with Try again and emits retry', async () => {
    const view = render(DetailDeploymentLogs, { props: { error: 'The API answered 503.' } })
    expect(view.container.textContent).toContain(
      'Could not load the deployment logs. The API answered 503.'
    )
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted('retry')).toHaveLength(1)
  })

  it('says there are no log lines when it gets no steps', async () => {
    const view = render(DetailDeploymentLogs)
    expect(view.getByRole('heading', { name: 'Deployment logs', level: 2 })).toBeTruthy()
    expect(await view.findByText('No log lines yet.')).toBeTruthy()
    expect(view.container.textContent).not.toContain('Access token')
    expect(view.queryByRole('progressbar')).toBeNull()
  })

  it('leaves out the facts and the address of a deployment page with no target', () => {
    const view = render(DeploymentPage, {
      props: {
        severity: 'success',
        message: 'Live.',
        live: true,
        author: 'Jane Doe',
        createdOn: '2026-11-03T12:00:00Z',
        status: { severity: 'success', label: 'Ready' },
        environment: 'Production',
        trigger: { label: 'CLI', icon: 'az az-code', command: 'platform deploy' }
      }
    })
    expect(view.container.textContent).toContain('Jane Doe')
    expect(view.container.textContent).not.toMatch(/example\.com|web-app|Deployment Settings/)
    expect(view.getByRole('button', { name: 'Visit' })).toHaveAttribute('aria-disabled', 'true')
  })

  it('derives the progress from the steps and shows no time for steps that never ran', () => {
    const view = render(DetailDeploymentLogs, { props: { steps: sampleSteps } })
    const root = view.container as HTMLElement
    expect(view.getByRole('heading', { name: 'Deployment logs', level: 2 })).toBeTruthy()
    const statuses = shownStatuses(root)
    expect(statuses).toHaveLength(1)
    expect(statuses[0]!.textContent).toMatch(/3\/8 steps\s*Build/)
    expect(view.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('38')
    const publish = within(root).getByText('Publish').closest('button') as HTMLElement
    expect(publish.textContent).not.toMatch(/\d+s/)
  })

  it('announces the run in one status region and gives every step its status in words', () => {
    const view = render(DetailDeploymentLogs, { props: { steps: sampleSteps } })
    expect(shownStatuses(view.container as HTMLElement)).toHaveLength(1)
    const triggers = view.getAllByRole('button', { expanded: false })
    expect(triggers.some((trigger) => /Done/.test(trigger.textContent ?? ''))).toBe(true)
    expect(triggers.some((trigger) => /Not started/.test(trigger.textContent ?? ''))).toBe(true)
    expect(view.getByRole('button', { expanded: true }).textContent).toContain('Running')
  })

  it.each([
    ['Running', Preview],
    ['Failed', DeploymentLogsFailed],
    ['InCreateFlowError', InCreateFlowError],
    ['DeploymentDetail', DeploymentDetail],
    ['DeploymentError', DeploymentError],
    ['state-async-submit Running', AsyncSubmitRunning],
    ['state-async-submit Failed', AsyncSubmitFailed]
  ])('%s composes LogViewer.Steps for its phased steps', (_name, block) => {
    const view = render(block)
    expect(view.container.querySelector('[data-testid="log-viewer-steps"]')).toBeTruthy()
  })

  it('opens a failed run on the failed step and says why the next one never ran', async () => {
    const view = render(DeploymentLogsFailed)
    expect(view.getByRole('button', { expanded: true }).textContent).toContain('Routing rules')
    await fireEvent.click(within(view.container as HTMLElement).getByText('Publish'))
    await waitFor(() =>
      expect(view.container.textContent).toContain(
        'Never ran. The deployment stopped at Routing rules.'
      )
    )
  })

  it('tags the failure lines of a failed step with the error level, never warnings', () => {
    const view = render(DeploymentLogsFailed)
    const failures = [...view.container.querySelectorAll('[data-testid$="__line"]')].filter((row) =>
      /rejected the configuration|finalized with errors|409 Conflict/.test(row.textContent ?? '')
    )
    expect(failures.length).toBeGreaterThan(0)
    for (const row of failures) expect(row.getAttribute('data-level')).toBe('error')
  })

  it('InCreateFlow opens on the cloning splash with a Cloning status', async () => {
    const view = render(InCreateFlow)
    expect(view.container.textContent).toContain('Cloning acme/web-app to acme')
    expect(view.container.textContent).toContain('Cloning')
    expect(view.container.querySelector('template')).toBeNull()
    expect(
      within(view.container as HTMLElement)
        .getByText('Cloning acme/web-app to acme')
        .closest('template')
    ).toBeNull()
    expect(view.container.querySelector('p[aria-live]')).toBeNull()
    await waitFor(() =>
      expect(document.querySelector('[data-azion-announcer]')?.textContent).toBe(
        'Cloning acme/web-app to acme'
      )
    )
  })

  it('InCreateFlowError ends a failure with Edit and Redeploy', async () => {
    const view = render(InCreateFlowError)
    expect(view.getByRole('link', { name: 'Edit' })).toBeTruthy()
    expect(view.getAllByLabelText('Log view')).toHaveLength(1)
    await fireEvent.click(view.getByRole('button', { name: 'Redeploy' }))
    expect(view.queryByLabelText('Log view')).toBeNull()
    expect(view.container.textContent).toContain('Redeploying')
  })

  it('InCreateFlow can skip the clone splash and leave out the failure footer (W23)', async () => {
    const pending = sampleCreateFlowFailedSteps.map((step) => ({
      ...step,
      status: 'pending' as const
    }))
    const noClone = render(CreateFlowCard, { props: { steps: pending, cloneStep: false } })
    expect(noClone.container.textContent).not.toContain('Cloning')
    expect(noClone.container.querySelector('[data-testid="log-viewer-steps"]')).toBeTruthy()
    expect(noClone.container.textContent).toContain('Building')
    noClone.unmount()

    const bare = render(CreateFlowCard, {
      props: { steps: sampleCreateFlowFailedSteps, footerActions: false }
    })
    expect(bare.queryByRole('button', { name: 'Redeploy' })).toBeNull()
    expect(bare.queryByText('Edit')).toBeNull()
    bare.unmount()

    const emits = render(CreateFlowCard, { props: { steps: sampleCreateFlowFailedSteps } })
    await fireEvent.click(emits.getByRole('button', { name: 'Edit' }))
    await fireEvent.click(emits.getByRole('button', { name: 'Redeploy' }))
    expect(emits.emitted<unknown[]>('edit')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
    expect(emits.emitted<unknown[]>('redeploy')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
    emits.unmount()

    const slotted = render(CreateFlowCard, {
      props: { steps: sampleCreateFlowFailedSteps },
      slots: { footer: '<button type="button">Back to projects</button>' }
    })
    expect(slotted.getByRole('button', { name: 'Back to projects' })).toBeTruthy()
    expect(slotted.queryByRole('button', { name: 'Redeploy' })).toBeNull()
  })

  it('renders the steps it is given instead of the sample and reports the open step', async () => {
    const steps: DeploymentLogsStep[] = [
      {
        id: 'fetch',
        title: 'Fetch source',
        description: 'Source pulled from acme/store',
        status: 'success',
        duration: '2s',
        lines: [{ id: '0', time: '09:00:01', type: 'success', message: 'Source pulled' }]
      },
      {
        id: 'compile',
        title: 'Compile',
        description: 'Compiling the storefront',
        status: 'running',
        duration: '5s',
        lines: [{ id: '0', time: '09:00:03', type: 'text', message: 'Compiling 12 modules' }]
      }
    ]
    const view = render(DetailDeploymentLogs, { props: { steps } })
    const root = view.container as HTMLElement
    expect(within(root).getByRole('status').textContent).toMatch(/1\/2 steps\s*Compile/)
    expect(root.textContent).not.toContain('Access token')
    await fireEvent.click(within(root).getByText('Fetch source'))
    expect(view.emitted('update:openStep')?.at(-1)).toEqual(['fetch'])
  })

  it('reads the outcome of a settled run from the step statuses', () => {
    const failed = render(DetailDeploymentLogs, {
      props: { steps: sampleFailedSteps, duration: '9s' }
    })
    expect(failed.container.textContent).toContain('Failed: Routing rules')
    expect(failed.container.textContent).toContain('Failed after 9s')
    expect(failed.container.textContent).not.toMatch(/\d\/8 steps/)
    failed.unmount()
    const done = render(DetailDeploymentLogs, {
      props: { steps: sampleSucceededSteps, duration: '9s' }
    })
    expect(done.container.textContent).toContain('Completed')
    expect(done.container.textContent).toContain('Deployed in 9s')
  })

  it('announces the outcome in the same status region once the run settles (A7-R6-1)', async () => {
    const view = render(DetailDeploymentLogs, { props: { steps: sampleSteps } })
    // Once settled, the open step's Copy button carries its own status region; read the header's.
    const header = view.getByTestId('log-viewer-steps__toolbar')
    const region = within(header).getByRole('status')
    await view.rerender({ steps: sampleFailedSteps, duration: '9s' })
    expect(within(header).getByRole('status')).toBe(region)
    expect(region.textContent).toContain('Failed: Routing rules')
    expect(region.textContent).toContain('Failed after 9s')
    await view.rerender({ steps: sampleSucceededSteps, duration: '9s' })
    expect(within(header).getByRole('status').textContent).toMatch(/Completed\s*Deployed in 9s/)
  })

  it('the deployment page shows the target it is given and reports Redeploy', async () => {
    const view = render(DeploymentPage, {
      props: {
        severity: 'danger',
        message: 'The deployment failed.',
        redeployable: true,
        author: 'Jane Doe',
        createdOn: '2026-11-10T11:00:00Z',
        status: { severity: 'danger', label: 'Error' },
        duration: '48s',
        environment: 'Preview',
        trigger: { label: 'Console', icon: 'az az-desktop', command: 'Azion Console' },
        storageVersion: {
          label: '20260730140211',
          to: '/object-storage/storefront-assets?version=20260730140211'
        },
        steps: sampleDeploymentFailedSteps,
        target: {
          ...sampleDeploymentTarget,
          domain: 'shop.example.com',
          service: { label: 'storefront', to: '/services/storefront' },
          bucket: { label: 'storefront-assets', to: '/object-storage/storefront-assets' },
          settings: {
            ...sampleDeploymentTarget.settings,
            label: 'acme-storefront',
            sharedWith: ['acme-store', 'image-optimizer']
          }
        }
      }
    })
    expect(view.getByText('shop.example.com')).toBeTruthy()
    expect(view.getByText('storefront')).toBeTruthy()
    expect(view.getByRole('link', { name: 'storefront-assets' }).getAttribute('href')).toBe(
      '/object-storage/storefront-assets'
    )
    expect(
      view
        .getByRole('link', { name: 'Version 20260730140211 of storefront-assets' })
        .getAttribute('href')
    ).toBe('/object-storage/storefront-assets?version=20260730140211')
    expect(view.getByText('storefront').classList.contains('underline')).toBe(false)
    expect(view.getByText('acme-storefront')).toBeTruthy()
    expect(view.getByText('Shared by 3 Workloads')).toBeTruthy()
    await fireEvent.click(view.getByRole('button', { name: /Deployment Settings/ }))
    expect(
      view.getByText(
        'This setting is shared, so a deploy with it also goes to acme-store and image-optimizer.'
      )
    ).toBeTruthy()
    await fireEvent.click(view.getByRole('button', { name: 'Redeploy' }))
    expect(view.emitted('redeploy')).toHaveLength(1)
  })

  it('DeploymentQueued shows the log loading state while it waits, with no view switch', async () => {
    const view = render(DeploymentQueued)
    await vi.waitFor(() => expect(view.container.textContent).toContain('Waiting for a runner…'))
    expect(view.queryByLabelText('Log view')).toBeNull()
  })

  it('links the service, the resource and the settings the page is given', () => {
    const sample = render(DeploymentDetail)
    expect(
      sample.container.querySelector('a[href="/services/1784675753"]'),
      'the sample service links its service page'
    ).not.toBeNull()
    expect(sample.container.querySelector('a[href="/resources/1784552864"]')).not.toBeNull()
    expect(sample.container.querySelector('a[href="/settings/build-deployment"]')).not.toBeNull()
    sample.unmount()
    const view = render(DeploymentPage, {
      props: {
        severity: 'success',
        message: 'Live.',
        author: 'Jane Doe',
        createdOn: '2026-11-03T12:00:00Z',
        status: { severity: 'success', label: 'Ready' },
        environment: 'Production',
        trigger: { label: 'CLI', icon: 'az az-code', command: 'platform deploy' },
        target: {
          ...sampleDeploymentTarget,
          service: { label: 'checkout', to: '/services/checkout' },
          resource: { label: 'acme-store', to: '/resources/1020711' },
          settings: { ...sampleDeploymentTarget.settings, to: '/settings/deployments' }
        }
      }
    })
    expect(view.container.querySelector('a[href="/services/checkout"]')).not.toBeNull()
    expect(view.container.querySelector('a[href="/resources/1020711"]')).not.toBeNull()
    expect(view.container.querySelector('a[href="/settings/deployments"]')).not.toBeNull()
  })

  it('reports Redeploy on a failed deployment', async () => {
    const view = render(DeploymentPage, {
      props: {
        severity: 'danger',
        message: 'The build failed.',
        redeployable: true,
        author: 'Jane Doe',
        createdOn: '2026-11-03T12:00:00Z',
        status: { severity: 'danger', label: 'Error' },
        environment: 'Production',
        trigger: { label: 'CLI', icon: 'az az-code', command: 'platform deploy' }
      }
    })
    await fireEvent.click(view.getByRole('button', { name: 'Redeploy' }))
    const emitted = view.emitted<unknown[]>('redeploy')
    expect(emitted).toHaveLength(1)
    expect(emitted?.[0]?.[0]).toBeInstanceOf(MouseEvent)
  })

  it('keeps a running step free of its finished output and duration', () => {
    const running = sampleSteps.find((step) => step.status === 'running')
    expect(running?.duration).toBe('')
    expect(running?.lines.some((line) => /completed successfully/.test(line.message))).toBe(false)
  })

  it('titles every step in sentence case', () => {
    for (const step of [...sampleSucceededSteps, ...sampleFailedSteps]) {
      expect(step.title.split(' ').slice(1).join(' ')).toBe(
        step.title.split(' ').slice(1).join(' ').toLowerCase()
      )
    }
  })

  it('wraps the log view switch under the whole Deployment logs title instead of cutting it', () => {
    const view = render(DeploymentDetail)
    const title = within(view.container as HTMLElement).getByText('Deployment logs')
    expect(title.classList.contains('truncate')).toBe(false)
    expect(title.parentElement?.classList.contains('flex-wrap')).toBe(true)
  })

  it('rewords its heading and progress through labels', () => {
    const view = render(DetailDeploymentLogs, {
      props: {
        steps: sampleSteps,
        labels: {
          title: 'Logs da implantação',
          stepsProgress: (done: number, total: number) => `${done} de ${total} etapas`
        }
      }
    })
    expect(view.container.textContent).toContain('Logs da implantação')
    expect(view.container.textContent).toMatch(/\d+ de \d+ etapas/)
    expect(view.container.textContent).not.toContain('Deployment logs')
  })
})
