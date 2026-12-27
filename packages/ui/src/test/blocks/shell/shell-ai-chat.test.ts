import userEvent from '@testing-library/user-event'
import { cleanup, render, screen, within } from '@testing-library/vue'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { defineComponent, h, ref } from 'vue'

import {
  sampleAccount,
  sampleChats,
  sampleNow,
  samplePickers,
  sampleProjects
} from '../../../../blocks/shell/shell-ai-chat/sample'
import ShellAiChat from '../../../../blocks/shell/shell-ai-chat/shell-ai-chat.vue'
import { expectNoA11yViolations } from '../../axe'

const data = {
  chats: sampleChats,
  projects: sampleProjects,
  account: sampleAccount,
  pickers: samplePickers,
  now: sampleNow
}

beforeEach(async () => {
  await page.viewport(1280, 900)
})

afterEach(async () => {
  await page.viewport(414, 896)
  cleanup()
  localStorage.removeItem('shell-ai-chat')
})

describe('shell/shell-ai-chat', () => {
  it('renders the rail with the chats, one main with the welcome composer and no header bar', async () => {
    const view = render(ShellAiChat, { props: data })
    const rail = view.getByRole('navigation', { name: 'Azion AI' })
    expect(within(rail).getByText('Purge the cache after a deploy')).toBeTruthy()
    expect(within(rail).getAllByRole('button', { name: 'New chat' })).toHaveLength(1)
    expect(view.getAllByRole('main')).toHaveLength(1)
    expect(within(view.getByRole('main')).getByRole('heading', { level: 1 })).toHaveTextContent(
      'What can I help with, Jane?'
    )
    expect(view.getByRole('textbox', { name: 'Message the assistant' })).toBeTruthy()
    expect(view.queryByTestId('shell-ai-chat__bar')).toBeNull()
    await expectNoA11yViolations(view.container)
  })

  it('shows no sample chat, account or model when nothing is passed', () => {
    const view = render(ShellAiChat)
    expect(view.queryByText('Purge the cache after a deploy')).toBeNull()
    expect(view.queryByTestId('shell-ai-chat__account')).toBeNull()
    expect(view.container.textContent).not.toContain('Gemini')
    expect(view.getByRole('heading', { level: 1 })).toHaveTextContent('What can I help with?')
  })

  it('opens a chat through v-model:activeKey and clears it with New chat', async () => {
    const activeKey = ref<string | null>(null)
    const created: string[] = []
    render(
      defineComponent({
        setup: () => () =>
          h(ShellAiChat, {
            ...data,
            activeKey: activeKey.value,
            'onUpdate:activeKey': (value: string | null) => (activeKey.value = value),
            onNewChat: () => created.push('new')
          })
      })
    )
    await userEvent.click(screen.getByText('Purge the cache after a deploy'))
    expect(activeKey.value).toBe('c2')
    await userEvent.click(screen.getByTestId('shell-ai-chat__new-chat'))
    expect(activeKey.value).toBeNull()
    expect(created).toEqual(['new'])
  })

  it('renders the page body in the default slot instead of the welcome', () => {
    const view = render(ShellAiChat, { slots: { default: () => h('p', 'Chat page') } })
    expect(within(view.getByRole('main')).getByText('Chat page')).toBeTruthy()
    expect(view.queryByTestId('shell-ai-chat-welcome')).toBeNull()
  })

  it('shows Open chats and New chat in a top row on a phone, where the rail is a drawer', async () => {
    await page.viewport(414, 896)
    const view = render(ShellAiChat, { props: data })
    const bar = await view.findByTestId('shell-ai-chat__bar')
    await userEvent.click(within(bar).getByRole('button', { name: 'Open chats' }))
    const drawer = await screen.findByRole('dialog', { name: 'Chats' })
    expect(within(drawer).getByText('Purge the cache after a deploy')).toBeTruthy()
  })

  it('groups the chats it is given by the current time when now is left out', () => {
    const view = render(ShellAiChat, {
      props: {
        chats: [
          { id: 'a', title: 'Roll back production', updatedAt: new Date().toISOString() },
          { id: 'b', title: 'Old cache rules', updatedAt: '2026-12-03T11:10:00Z' }
        ],
        projects: []
      }
    })
    const today = view.container.querySelector<HTMLElement>('[data-group="today"]')!
    expect(within(today).getByText('Roll back production')).toBeTruthy()
    expect(within(today).queryByText('Old cache rules')).toBeNull()
  })

  it('emits the account item the reader picks', async () => {
    const view = render(ShellAiChat, { props: data })
    await userEvent.click(view.getByRole('button', { name: 'Account menu' }))
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Settings' }))
    expect(view.emitted<unknown[]>('account-select')?.[0]?.[1]).toBe('settings')
  })

  it('emits retry from Try again on a history that failed', async () => {
    const view = render(ShellAiChat, {
      props: { chats: [], projects: [], error: 'The server did not answer.' }
    })
    await userEvent.click(await view.findByRole('button', { name: 'Try again' }))
    expect(view.emitted<unknown[]>('retry')?.[0]?.[0]).toBeInstanceOf(MouseEvent)
  })

  it('marks its root and reads every visible string from labels', () => {
    const view = render(ShellAiChat, {
      props: {
        ...data,
        labels: {
          brand: 'Acme AI',
          greeting: (name: string) => `Hello, ${name}`,
          messageAssistant: 'Write to the assistant'
        }
      }
    })
    expect(view.getByTestId('shell-ai-chat').dataset['block']).toBe('shell/shell-ai-chat')
    expect(view.getByRole('navigation', { name: 'Acme AI' })).toBeTruthy()
    expect(view.getByRole('heading', { level: 1 })).toHaveTextContent('Hello, Jane')
    expect(view.getByRole('textbox', { name: 'Write to the assistant' })).toBeTruthy()
  })

  it('takes its records as props', () => {
    const view = render(ShellAiChat, {
      props: {
        chats: [{ id: 'x1', title: 'Set up a domain', updatedAt: '2026-12-03T11:00:00Z' }],
        projects: [],
        account: { name: 'Sam Lee', email: 'sam.lee@example.com', plan: 'Free plan' }
      }
    })
    expect(view.getByText('Set up a domain')).toBeTruthy()
    expect(view.queryByText('Purge the cache after a deploy')).toBeNull()
    expect(view.getByText('Free plan')).toBeTruthy()
    cleanup()
    const loading = render(ShellAiChat, { props: { loading: true } })
    expect(loading.queryByText('Purge the cache after a deploy')).toBeNull()
  })
})
