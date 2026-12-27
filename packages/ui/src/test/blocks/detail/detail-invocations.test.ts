import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'

import DetailInvocations from '../../../../blocks/detail/detail-invocations/detail-invocations.vue'
import {
  sampleFunction,
  sampleInvocations
} from '../../../../blocks/detail/detail-invocations/sample'
import Failed from '../../../../blocks/detail/detail-invocations/variants/error.vue'
import Preview from '../../../../blocks/detail/detail-invocations/variants/preview.vue'
import Running from '../../../../blocks/detail/detail-invocations/variants/running.vue'
import { useToastRegion } from '../../toast-region'

const selectedSpan = () =>
  document.querySelector<HTMLElement>('[data-testid="trace__row"][aria-selected="true"]')

useToastRegion()

afterEach(() => cleanup())
describe('invocations', () => {
  it('selects the span of a request path node and scrolls the trace into view', async () => {
    render(Preview)
    expect(selectedSpan()).toBeNull()
    await fireEvent.click(screen.getByRole('button', { name: 'Show origin-assets in the trace' }))
    await waitFor(() => expect(selectedSpan()?.dataset.spanId).toBe('origin'))
  })

  it('holds skeletons while loading and never shows the sample', () => {
    const view = render(DetailInvocations, { props: { loading: true } })
    expect(view.getByTestId('detail-invocations__loading').getAttribute('aria-busy')).toBe('true')
    expect(view.container.textContent).not.toContain('inv_8f2c1a9d')
  })

  it('shows the load error with Try again and emits retry', async () => {
    const view = render(DetailInvocations, { props: { error: 'The API answered 503.' } })
    expect(view.container.textContent).toContain(
      'Could not load the invocations. The API answered 503.'
    )
    expect(view.container.textContent).not.toContain('inv_8f2c1a9d')
    await fireEvent.click(view.getByRole('button', { name: 'Try again' }))
    expect(view.emitted('retry')).toHaveLength(1)
  })

  it('puts loading and error in place of the runs it was given', async () => {
    const view = render(DetailInvocations, {
      props: { functionDetail: sampleFunction, invocations: sampleInvocations, loading: true }
    })
    expect(view.getByTestId('detail-invocations__loading')).toBeTruthy()
    expect(view.container.textContent).not.toContain('inv_8f2c1a9d')
    expect(view.queryByRole('region', { name: 'Trace' })).toBeNull()
    await view.rerender({ loading: false, error: 'The API answered 503.' })
    expect(view.getByTestId('detail-invocations__error')).toBeTruthy()
    expect(view.queryByRole('region', { name: 'Logs' })).toBeNull()
    await view.rerender({ error: '' })
    expect(view.container.textContent).toContain('inv_8f2c1a9d')
  })

  it.each(['Failed', 'Completed'] as const)(
    'says Not reached for the origin a %s run never called',
    (status) => {
      const base = sampleInvocations.find((run) => run.status === status)!
      const run = { ...base, spans: base.spans.filter((span) => span.id !== 'origin') }
      const view = render(DetailInvocations, {
        props: { functionDetail: sampleFunction, invocations: [run] }
      })
      const path = within(view.getByRole('region', { name: 'Request path' }))
      expect(path.getAllByText('Not reached')).toHaveLength(2)
      expect(path.queryByText('Timed out')).toBeNull()
      expect(path.queryByText('Answered')).toBeNull()
      expect(path.queryByRole('button', { name: 'Show origin-assets in the trace' })).toBeNull()
    }
  )

  it('shows the empty state and no sample when it is given nothing', () => {
    const view = render(DetailInvocations)
    expect(view.getByTestId('detail-invocations__empty')).toBeTruthy()
    expect(view.container.textContent).not.toContain('image-resizer')
    expect(view.container.textContent).not.toContain('inv_8f2c1a9d')
  })

  it('shows an empty state when there are no invocations', () => {
    const view = render(DetailInvocations, { props: { invocations: [] } })
    expect(view.getByTestId('detail-invocations__empty').textContent).toContain(
      'No invocations yet'
    )
  })

  it('swaps the whole page to the run picked in Recent', async () => {
    render(Preview)
    expect(screen.getByText('inv_8f2c1a9d')).toBeTruthy()
    await fireEvent.click(screen.getByText('Recent'))
    await fireEvent.click(await screen.findByRole('menuitem', { name: /inv_7d41be02/ }))
    await waitFor(() =>
      expect(screen.getByText('502, the origin did not answer within the 1 s budget.')).toBeTruthy()
    )
  })

  it('prints the log level once, in its column, not again in the message', () => {
    render(Preview)
    const messages = [...document.querySelectorAll('[data-testid$="__line-message"]')]
    expect(messages.length).toBeGreaterThan(2)
    for (const message of messages) {
      expect(message.textContent?.trim()).not.toMatch(/^(INFO|DEBUG|WARN|ERROR)\b/)
    }
  })

  it('opens a failed run on its failing span', async () => {
    render(Failed)
    expect(selectedSpan()?.dataset.spanId).toBe('response')
    expect(screen.getAllByText('Timed out').length).toBeGreaterThan(0)
  })
})

describe('detail/detail-invocations', () => {
  it('isolates its figures so right-to-left keeps the unit after the number', () => {
    const view = render(Preview)
    for (const label of ['Duration', 'Time in function']) {
      const figure = view.getAllByText(label)[0]!.nextElementSibling!
      expect(figure.querySelector('bdi')?.textContent).toBe('412 ms')
    }
  })

  it('keeps the printed lines of a running invocation on screen while it streams', async () => {
    const view = render(Running)
    await waitFor(() =>
      expect(view.container.textContent).toContain('Cache miss, fetching assets.example.com')
    )
    expect(view.container.textContent).toContain('Streaming')
    expect(view.getByRole('heading', { name: 'Invocation' })).toBeTruthy()
  })

  it('renders the function and runs it is given and emits replay instead of faking it', async () => {
    const view = render(DetailInvocations, {
      props: {
        functionDetail: {
          id: '9001',
          name: 'acme-auth',
          runtime: 'JavaScript',
          service: 'acme-prod',
          serviceAddress: 'app.example.com',
          resource: 'acme-app',
          rule: 'Check session',
          phase: 'Request',
          origin: 'acme-origin',
          originHost: 'origin.example.com'
        },
        invocations: [
          {
            id: 'inv_0000abcd',
            status: 'Completed',
            startedAt: new Date(Date.UTC(2026, 10, 3, 9, 15, 0)),
            completedAt: new Date(Date.UTC(2026, 10, 3, 9, 15, 1)),
            duration: 88,
            location: 'Chicago, US',
            trigger: 'GET https://app.example.com/session',
            outcome: '200 OK, the session is valid.',
            logs: [{ at: 0, level: 'info', message: 'Session checked' }],
            spans: [
              {
                id: 'root',
                name: 'acme-auth',
                service: 'Function',
                icon: 'az az-functions',
                start: 0,
                duration: 88
              }
            ]
          }
        ]
      }
    })
    expect(view.getByRole('link', { name: 'acme-auth' }).getAttribute('href')).toBe(
      '/functions/9001'
    )
    expect(view.container.textContent).toContain('inv_0000abcd')
    expect(view.container.textContent).toContain('Nov 3, 09:15:00 UTC')
    expect(view.container.textContent).toContain('200 OK, the session is valid.')
    expect(view.container.textContent).not.toContain('image-resizer')
    await fireEvent.click(view.getByRole('button', { name: 'Replay' }))
    const replay = view.emitted('replay') as [MouseEvent, { id: string }][]
    expect(replay).toHaveLength(1)
    expect(replay[0][0]).toBeInstanceOf(MouseEvent)
    expect(replay[0][1].id).toBe('inv_0000abcd')
    expect(document.body.textContent).not.toContain('Replaying')
  })

  it('opens Recent from a real button and links the function', () => {
    const view = render(Running)
    expect(view.getByRole('button', { name: /Recent/ })).toBeTruthy()
    expect(view.getByRole('link', { name: 'image-resizer' }).getAttribute('href')).toBe(
      '/functions/40122'
    )
  })

  it('rewords its heading, sections and actions through labels', () => {
    const view = render(DetailInvocations, {
      props: {
        functionDetail: sampleFunction,
        invocations: sampleInvocations,
        labels: { title: 'Invocação', traceTitle: 'Rastro', replay: 'Repetir' }
      }
    })
    expect(view.container.textContent).toContain('Invocação')
    expect(view.container.textContent).toContain('Rastro')
    expect(view.getByRole('button', { name: 'Repetir' })).toBeTruthy()
    expect(view.container.textContent).toContain('Request path')
  })
})
