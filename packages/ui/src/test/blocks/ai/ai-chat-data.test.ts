import { render, waitFor, within } from '@testing-library/vue'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'

import AiActionApproval from '../../../../blocks/ai/ai-action-approval/ai-action-approval.vue'
import AiChat from '../../../../blocks/ai/ai-chat/ai-chat.vue'
import type { AiChatProject, AiChatThread } from '../../../../blocks/ai/ai-chat/lib/ai-chat-history'
import { sampleChatProps } from '../../../../blocks/ai/ai-chat/sample'
import AiChatDrawer from '../../../../blocks/ai/ai-chat-drawer/ai-chat-drawer.vue'
import { toast } from '../../../components/feedback/toast'
import { useToastRegion } from '../../toast-region'

const projects: AiChatProject[] = [
  { id: 'web', code: 'WB', title: 'web-app', kind: 'workload', icon: 'az az-workloads' }
]

const threads: AiChatThread[] = [
  {
    id: 't1',
    title: 'Rotate the API keys of web-app',
    projectId: 'web',
    updatedAt: '2026-12-10T09:00:00Z',
    age: '1d',
    environment: 'Production',
    modelLabel: 'Claude Opus 4.5',
    providerIcon: 'az-color az-claude',
    products: [],
    draft: true
  }
]

const historyPanel = (container: Element) =>
  waitFor(() => {
    const panel = container.querySelector<HTMLElement>('#ai-chat-history')
    expect(panel).not.toBeNull()
    return panel!
  })

const openModelPicker = async (view: ReturnType<typeof render>) => {
  await userEvent.click(view.getByTestId('prompt-input-model-picker'))
  return waitFor(() => {
    const found = document.querySelector<HTMLElement>(
      '[data-testid="prompt-input-model-picker__panel"]'
    )
    expect(found).not.toBeNull()
    return found!
  })
}

describe('ai/ai-chat history data', () => {
  beforeEach(async () => {
    await page.viewport(1280, 900)
  })
  afterEach(async () => {
    await page.viewport(414, 896)
  })

  it('lists the conversations and projects the app passes, and titles the open one from them', async () => {
    const view = render(AiChat, { props: { threads, projects, activeKey: 't1' } })
    const panel = within(await historyPanel(view.container))
    expect(panel.getByText('Rotate the API keys of web-app')).toBeTruthy()
    expect(panel.queryByText('Purge the cache after a deploy')).toBeNull()
    const header = view.container.querySelector('header')!
    expect(within(header).getByRole('heading', { level: 1 }).textContent?.trim()).toBe(
      'Rotate the API keys of web-app'
    )
  })

  it('reports Snooze and Settle with the event and the conversation key', async () => {
    const view = render(AiChat, { props: { threads, projects } })
    const history = await historyPanel(view.container)
    const row = within(history).getByText('Rotate the API keys of web-app').closest('li')!
    await userEvent.click(within(row).getByRole('button', { name: 'Snooze thread' }))
    const [[snoozeEvent, snoozed]] = view.emitted('snooze-chat') as [[Event, string]]
    expect(snoozeEvent).toBeInstanceOf(Event)
    expect(snoozed).toBe('t1')
    const moved = within(history).getByText('Rotate the API keys of web-app').closest('li')!
    await userEvent.click(within(moved).getByRole('button', { name: 'Settle thread' }))
    expect((view.emitted('settle-chat') as [Event, string][])[0]?.[1]).toBe('t1')
  })

  it('reports a new project with the event and the project', async () => {
    const view = render(AiChat, { props: { threads, projects } })
    const history = within(await historyPanel(view.container))
    await userEvent.click(history.getByRole('button', { name: 'Add project' }))
    await userEvent.click(await view.findByRole('button', { name: 'New firewall' }))
    const [[event, project]] = view.emitted('create-project') as [[Event, AiChatProject]]
    expect(event).toBeInstanceOf(MouseEvent)
    expect(project).toMatchObject({ kind: 'firewall', title: 'New firewall' })
  })

  describe('discarding a draft', () => {
    useToastRegion()

    it('reports the discard once its Undo window closes', async () => {
      const view = render(AiChat, { props: { threads, projects } })
      const panel = within(await historyPanel(view.container))
      await userEvent.click(panel.getByRole('button', { name: 'Discard draft' }))
      expect(view.emitted('discard-chat')).toBeUndefined()
      toast.dismiss()
      await waitFor(() => expect(view.emitted('discard-chat')).toHaveLength(1))
      expect((view.emitted('discard-chat') as [Event, string][])[0]?.[1]).toBe('t1')
    })

    it('reports nothing when the reader takes the discard back with Undo', async () => {
      const view = render(AiChat, { props: { threads, projects } })
      const panel = within(await historyPanel(view.container))
      await userEvent.click(panel.getByRole('button', { name: 'Discard draft' }))
      const undo = await waitFor(() => {
        const button = Array.from(document.body.querySelectorAll('button')).find(
          (candidate) => candidate.textContent?.trim() === 'Undo'
        )
        expect(button).toBeTruthy()
        return button!
      })
      await userEvent.click(undo)
      await waitFor(() => expect(panel.getByText('Rotate the API keys of web-app')).toBeTruthy())
      toast.dismiss()
      expect(view.emitted('discard-chat')).toBeUndefined()
    })
  })
})

describe('ai/ai-chat composer settings', () => {
  beforeEach(async () => {
    await page.viewport(1280, 900)
  })
  afterEach(async () => {
    await page.viewport(414, 896)
  })

  it('reports the mode buttons and the speed chosen at the foot of the model menu', async () => {
    const view = render(AiChat, { props: sampleChatProps })
    const panel = await openModelPicker(view)
    await userEvent.click(within(panel).getByRole('button', { name: 'Ultracode' }))
    expect(view.emitted('update:toggleKeys')).toEqual([[['ultracode']]])
    await userEvent.click(within(panel).getByRole('radio', { name: 'Fast' }))
    expect(view.emitted('update:speedKey')).toEqual([['fast']])
  })

  it('leaves out the mode buttons and the speed when their lists are empty', async () => {
    const panel = await openModelPicker(
      render(AiChat, { props: { ...sampleChatProps, toggles: [], speeds: [] } })
    )
    expect(within(panel).getByRole('list', { name: 'Thinking Level' })).toBeTruthy()
    expect(within(panel).queryByRole('button', { name: 'Ultracode' })).toBeNull()
    expect(within(panel).queryByRole('radio', { name: 'Fast' })).toBeNull()
  })

  it('offers the contexts the app passes in the composer footer', () => {
    const view = render(AiChat, {
      props: { contexts: [{ value: 'web-app', label: 'web-app' }], contextKey: 'web-app' }
    })
    const composer = view.getAllByTestId('prompt-input').at(-1)!
    expect(composer.textContent).toContain('web-app')
    expect(composer.textContent).not.toContain('acme-store')
  })

  it('leaves out the context picker when the contexts list is empty', () => {
    const view = render(AiChat, { props: { ...sampleChatProps, contexts: [] } })
    expect(view.queryByTestId('prompt-input-context-picker')).toBeNull()
    expect(
      render(AiChat, { props: sampleChatProps }).getAllByTestId('prompt-input-context-picker')
        .length
    ).toBeGreaterThan(0)
  })

  it('starts voice without a canned panel and reports it through v-model:voiceActive', async () => {
    const view = render(AiChat)
    await userEvent.click(view.getByRole('button', { name: 'Start voice conversation' }))
    expect(view.emitted('voice-start')).toHaveLength(1)
    expect(view.emitted('update:voiceActive')).toEqual([[true]])
    expect(view.container.textContent).not.toContain('Listening')
    expect(view.container.textContent).not.toContain('Try sample question')
    expect(view.emitted('send')).toBeUndefined()
  })
})

describe('ai/ai-chat-drawer data', () => {
  it('asks about the context that is picked, and shows the workload the app passes', () => {
    const view = render(AiChatDrawer, {
      props: {
        contexts: [{ value: 'web-app', label: 'web-app' }],
        contextKey: 'web-app',
        workload: {
          name: 'web-app',
          description: 'Workload · Staging',
          status: 'Healthy',
          severity: 'success',
          domains: 'app.example.com',
          origin: 'origin.example.com',
          cacheHitRatio: '88%',
          lastDeployment: 'Yesterday',
          region: 'US West'
        }
      }
    })
    expect(document.body.textContent).toContain('Ask about web-app')
    expect(document.body.textContent).not.toContain('Ask about storefront')
    expect(
      document.body.querySelector(
        '[placeholder="Ask about web-app"], [data-placeholder="Ask about web-app"], [aria-placeholder="Ask about web-app"]'
      )
    ).not.toBeNull()
    expect(view.getByRole('heading', { level: 1, name: 'web-app' })).toBeTruthy()
    expect(view.container.textContent).toContain('app.example.com')
  })

  it('asks the assistant in general when no context is picked', () => {
    render(AiChatDrawer, { props: { contexts: [], contextKey: '' } })
    expect(document.body.textContent).toContain('Ask the AI assistant')
  })

  it('reports the voice session through v-model:voiceActive', async () => {
    const view = render(AiChatDrawer)
    const start = await waitFor(() =>
      within(document.body).getByRole('button', { name: 'Start voice conversation' })
    )
    await userEvent.click(start)
    expect(view.emitted('voice-start')).toHaveLength(1)
    expect(view.emitted('update:voiceActive')).toEqual([[true]])
  })
})

describe('ai/ai-action-approval composer', () => {
  it('forwards voice-start and reports the voice session', async () => {
    const view = render(AiActionApproval)
    await userEvent.click(view.getByRole('button', { name: 'Start voice conversation' }))
    expect(view.emitted('voice-start')).toHaveLength(1)
    expect(view.emitted('update:voiceActive')).toEqual([[true]])
  })

  it('leaves voice out when voice is false', () => {
    const view = render(AiActionApproval, { props: { voice: false } })
    expect(view.queryByRole('button', { name: 'Start voice conversation' })).toBeNull()
  })

  it('offers the contexts the app passes', () => {
    const view = render(AiActionApproval, {
      props: { contexts: [{ value: 'web-app', label: 'web-app' }], contextKey: 'web-app' }
    })
    expect(view.container.textContent).toContain('web-app')
  })
})

describe('ai blocks with no data', () => {
  it.each([
    ['ai-chat', AiChat],
    ['ai-action-approval', AiActionApproval]
  ])('%s shows no conversation, model or context of its own', (_, block) => {
    const view = render(block)
    expect(view.queryByTestId('prompt-input-model-picker')).toBeNull()
    expect(view.queryByTestId('prompt-input-context-picker')).toBeNull()
    expect(view.container.textContent).not.toMatch(/storefront|Claude|GPT/i)
  })
})
