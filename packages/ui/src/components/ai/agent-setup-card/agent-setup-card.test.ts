import '../../../test/reflow.css'

import userEvent from '@testing-library/user-event'
import { fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { defineComponent, h } from 'vue'

import ConnectedExample from '../../../../examples/agent-setup-card/connected.vue'
import DefaultExample from '../../../../examples/agent-setup-card/default.vue'
import DismissibleExample from '../../../../examples/agent-setup-card/dismissible.vue'
import { expectNoA11yViolations } from '../../../test/axe'
import { LOCALES } from '../../../test/locales'
import ConfigProvider from '../../layout/config-provider/config-provider.vue'
import AgentSetupCard from './agent-setup-card.vue'
import { AGENT_SETUP_IDS, agentSetupPrompt } from './lib/agents'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('AgentSetupCard', () => {
  it('keeps the card title larger than its description at phone, tablet and desktop width', async () => {
    try {
      for (const [width, height] of [
        [390, 844],
        [768, 1024],
        [1280, 800]
      ] as const) {
        await page.viewport(width, height)
        const view = render(AgentSetupCard)
        const title = view.getByRole('heading', { level: 2 })
        const description = title.nextElementSibling as HTMLElement
        const titleSize = parseFloat(getComputedStyle(title).fontSize)
        const descriptionSize = parseFloat(getComputedStyle(description).fontSize)
        expect(titleSize, `${width}px`).toBeGreaterThan(descriptionSize)
        view.unmount()
      }
    } finally {
      await page.viewport(414, 896)
    }
  })

  it('renders a named section with the catalog strings and every agent', () => {
    const { getByRole, getByTestId, getAllByRole } = render(AgentSetupCard)
    const root = getByTestId('agent-setup-card')
    expect(root.tagName).toBe('SECTION')
    expect(getByRole('region', { name: 'Set up your coding agent' })).toBe(root)
    expect(getByRole('heading', { level: 2, name: 'Set up your coding agent' })).toBeTruthy()
    expect(getByRole('radiogroup', { name: 'Select your agent' })).toBeTruthy()
    expect(getAllByRole('radio')).toHaveLength(AGENT_SETUP_IDS.length)
    expect(getByRole('radio', { name: 'Claude Code' })).toBeChecked()
    expect(root).toHaveAttribute('data-agent', 'claude-code')
  })

  it('shows the Azion docs command with the token placeholder and a link to create a token', () => {
    const { getByTestId } = render(AgentSetupCard)
    expect(getByTestId('agent-setup-card__command')).toMatchTextContent(
      'claude mcp add "azion-docs" "https://docs-mcp.azion.com/mcp" -t http -s user -H "Authorization: Token [TOKEN VALUE]"'
    )
    expect(getByTestId('agent-setup-card__token')).toHaveAttribute(
      'href',
      'https://console.azion.com/personal-tokens'
    )
  })

  it('links tokenHref from the token step', () => {
    const { getByTestId } = render(AgentSetupCard, {
      props: { tokenHref: '/account/personal-tokens' }
    })
    expect(getByTestId('agent-setup-card__token')).toHaveAttribute(
      'href',
      '/account/personal-tokens'
    )
  })

  it('writes a given token into the snippet and hides the create link', () => {
    const { getByTestId, queryByTestId } = render(AgentSetupCard, {
      props: { token: 'azion123', agent: 'gemini-cli' }
    })
    expect(getByTestId('agent-setup-card__command')).toMatchTextContent(
      'gemini mcp add --transport http -s user --header "Authorization: Token azion123" azion-docs https://docs-mcp.azion.com/mcp'
    )
    expect(queryByTestId('agent-setup-card__token')).toBeNull()
  })

  it('takes Tab from Dismiss to the agent picker, in DOM order', async () => {
    const user = userEvent.setup()
    const { getByRole } = render(AgentSetupCard)
    await user.tab()
    expect(document.activeElement).toBe(getByRole('button', { name: 'Dismiss agent setup' }))
    await user.tab()
    expect(document.activeElement).toBe(getByRole('radio', { name: 'Claude Code' }))
  })

  it('closes from Dismiss with Enter and with Space', async () => {
    const user = userEvent.setup()
    const enter = render(AgentSetupCard)
    enter.getByRole('button', { name: 'Dismiss agent setup' }).focus()
    await user.keyboard('{Enter}')
    expect(enter.emitted('update:open')).toEqual([[false]])
    enter.unmount()
    const space = render(AgentSetupCard)
    space.getByRole('button', { name: 'Dismiss agent setup' }).focus()
    await user.keyboard(' ')
    expect(space.emitted('update:open')).toEqual([[false]])
  })

  it('rewrites the snippet when another agent is picked and emits update:agent', async () => {
    const user = userEvent.setup()
    const { getByRole, getByTestId, emitted } = render(AgentSetupCard)
    await user.click(getByRole('radio', { name: 'Cursor' }))
    expect(emitted('update:agent')).toEqual([['cursor']])
    await waitFor(() =>
      expect(getByTestId('agent-setup-card__command')).toMatchTextContent('~/.cursor/mcp.json')
    )
  })

  it('overrides the title and the description', () => {
    const { getByRole, getByTestId } = render(AgentSetupCard, {
      props: { title: 'Connect your agent', description: 'One short line.' }
    })
    expect(getByRole('heading', { level: 2, name: 'Connect your agent' })).toBeTruthy()
    expect(getByTestId('agent-setup-card')).toMatchTextContent('One short line.')
  })

  it('emits copy-command with the picked agent when the setup is copied', async () => {
    vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
    const { getByRole, emitted } = render(AgentSetupCard, { props: { agent: 'opencode' } })
    await fireEvent.click(getByRole('button', { name: 'Copy the OpenCode setup' }))
    await waitFor(() =>
      expect(emitted('copy-command')).toEqual([[expect.any(MouseEvent), 'opencode']])
    )
  })

  it('builds the first prompt from the Azion docs, with no token in it', () => {
    const prompt = agentSetupPrompt('codex', 'https://docs-mcp.azion.com/mcp')
    expect(prompt).toContain('You are Codex,')
    expect(prompt).toContain('curl -fsSL https://cli.azion.app/install.sh | bash')
    expect(prompt).toContain('azion login')
    expect(prompt).toContain('azion deploy --dry-run')
    expect(prompt).toContain('https://www.azion.com/en/docs-llms.txt')
    expect(prompt).toContain('https://www.azion.com/en/documentation/devtools/mcp/prompt.md')
    expect(prompt).toContain('AGENTS.md')
    expect(prompt).not.toMatch(/Authorization|TOKEN VALUE/)
  })

  it('emits copy-prompt with the picked agent and copies the prompt', async () => {
    const write = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
    const { getByRole, emitted } = render(AgentSetupCard, { props: { agent: 'gemini-cli' } })
    await fireEvent.click(getByRole('button', { name: 'Copy first prompt' }))
    await waitFor(() =>
      expect(emitted('copy-prompt')).toEqual([[expect.any(MouseEvent), 'gemini-cli']])
    )
    expect(write).toHaveBeenCalledWith(
      agentSetupPrompt('gemini-cli', 'https://docs-mcp.azion.com/mcp')
    )
  })

  it('uses a custom prompt and MCP URL', async () => {
    const write = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
    const { getByRole, getByTestId } = render(AgentSetupCard, {
      props: { prompt: 'Custom.', mcpUrl: 'https://mcp.example.com' }
    })
    expect(getByTestId('agent-setup-card__command')).toMatchTextContent('https://mcp.example.com')
    await fireEvent.click(getByRole('button', { name: 'Copy first prompt' }))
    await waitFor(() => expect(write).toHaveBeenCalledWith('Custom.'))
  })

  it('dismisses through v-model:open and emits close', async () => {
    const user = userEvent.setup()
    const { getByRole, queryByTestId, emitted } = render(AgentSetupCard)
    await user.click(getByRole('button', { name: 'Dismiss agent setup' }))
    expect(emitted('update:open')).toEqual([[false]])
    expect(emitted('close')).toHaveLength(1)
    expect(queryByTestId('agent-setup-card')).toBeNull()
  })

  it('shows Dismiss by default, closable being true (F15-SP-8 item 11)', () => {
    const { getByRole } = render(AgentSetupCard)
    expect(getByRole('button', { name: 'Dismiss agent setup' })).toBeTruthy()
  })

  it('hides Dismiss when not closable and renders nothing when closed', () => {
    const a = render(AgentSetupCard, { props: { closable: false } })
    expect(a.queryByRole('button', { name: 'Dismiss agent setup' })).toBeNull()
    a.unmount()
    const b = render(AgentSetupCard, { props: { open: false } })
    expect(b.queryByTestId('agent-setup-card')).toBeNull()
  })

  it('shows the connection row only when a connection is passed', () => {
    const none = render(AgentSetupCard)
    expect(none.queryByTestId('agent-setup-card__status')).toBeNull()
    none.unmount()
    const waiting = render(AgentSetupCard, { props: { connection: { status: 'pending' } } })
    expect(waiting.getByTestId('agent-setup-card__status')).toHaveAttribute('role', 'status')
    expect(waiting.getByTestId('agent-setup-card__status')).toMatchTextContent(
      'Waiting for Claude Code'
    )
    waiting.unmount()
    const done = render(AgentSetupCard, {
      props: { connection: { status: 'success', agent: 'opencode' } }
    })
    expect(done.getByTestId('agent-setup-card__status')).toMatchTextContent('Connected')
    expect(done.getByTestId('agent-setup-card__status')).toMatchTextContent(
      'OpenCode reached your account.'
    )
  })

  it('reads its strings from the provider locale', () => {
    const InProvider = defineComponent({
      setup: () => () =>
        h(
          ConfigProvider,
          { catalogs: LOCALES, locale: 'pt-BR' },
          { default: () => h(AgentSetupCard) }
        )
    })
    const { getByRole } = render(InProvider)
    expect(getByRole('heading', { level: 2, name: 'Configure seu agente de código' })).toBeTruthy()
    expect(getByRole('button', { name: 'Dispensar configuração do agente' })).toBeTruthy()
  })

  it('renders the examples without axe violations', async () => {
    for (const example of [DefaultExample, DismissibleExample, ConnectedExample]) {
      const view = render(example)
      await expectNoA11yViolations(view.container)
      view.unmount()
    }
  })
})
