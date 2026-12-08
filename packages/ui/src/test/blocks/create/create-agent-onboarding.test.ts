import { cleanup, fireEvent, render, screen } from '@testing-library/vue'
import { afterEach, describe, expect, it } from 'vitest'

import {
  connectTabs,
  firstTaskPrompt,
  TOKEN_PLACEHOLDER
} from '../../../../blocks/create/create-agent-onboarding/agents'
import CreateAgentOnboarding from '../../../../blocks/create/create-agent-onboarding/create-agent-onboarding.vue'
import { sampleToken } from '../../../../blocks/create/create-agent-onboarding/sample'
import Connected from '../../../../blocks/create/create-agent-onboarding/variants/connected.vue'
import TokenCreated from '../../../../blocks/create/create-agent-onboarding/variants/token-created.vue'
import TokenError from '../../../../blocks/create/create-agent-onboarding/variants/token-error.vue'
import { expectNoA11yViolations } from '../../axe'

afterEach(() => cleanup())

describe('create/create-agent-onboarding', () => {
  it('opens on Claude Code with the placeholder token and waits for the agent', async () => {
    const view = render(CreateAgentOnboarding)
    expect(screen.getByRole('heading', { level: 1, name: 'Onboard your agent' })).toBeTruthy()
    expect((screen.getByRole('radio', { name: 'Claude Code' }) as HTMLInputElement).checked).toBe(
      true
    )
    expect(view.container.textContent).toContain('claude mcp add --transport http azion')
    expect(view.container.textContent).toContain(TOKEN_PLACEHOLDER)
    expect(view.container.textContent).toContain('Waiting for Claude Code')
    expect(screen.queryByRole('button', { name: 'Go to Home' })).toBeNull()
    await expectNoA11yViolations(view.container as HTMLElement)
  })

  it('rewrites the setup for the agent picked and emits it with the token request', async () => {
    const view = render(CreateAgentOnboarding)
    await fireEvent.click(screen.getByRole('radio', { name: 'Cursor' }))
    expect(view.emitted('update:agent')?.[0]).toEqual(['cursor'])
    await fireEvent.click(screen.getByRole('button', { name: 'Create token' }))
    expect((view.emitted('create-token')?.[0] as unknown[] | undefined)?.[1]).toBe('cursor')
  })

  it('emits the door of each other way to start, and skip', async () => {
    const view = render(CreateAgentOnboarding)
    await fireEvent.click(screen.getByRole('button', { name: 'Import: Import a repository' }))
    await fireEvent.click(screen.getByRole('button', { name: 'Browse: Start from a template' }))
    await fireEvent.click(screen.getByRole('button', { name: 'Skip to Home' }))
    expect((view.emitted('start') as unknown[][] | undefined)?.map((args) => args[1])).toEqual([
      'git',
      'template'
    ])
    expect(view.emitted('skip')).toHaveLength(1)
  })

  it('puts the created token in the command and says it is shown once', () => {
    const view = render(TokenCreated)
    expect(view.container.textContent).toContain(sampleToken.value)
    expect(view.container.textContent).toContain('the token is shown once')
    expect(screen.queryByRole('button', { name: 'Create token' })).toBeNull()
  })

  it('keeps Create token for a retry when it failed', () => {
    const view = render(TokenError)
    expect(view.container.textContent).toContain("The token wasn't created.")
    expect(view.container.textContent).toContain('.cursor/mcp.json')
    expect(screen.getByRole('button', { name: 'Create token' })).toBeTruthy()
  })

  it('reads Connected and offers Go to Home once the first call arrived', async () => {
    const view = render(Connected)
    expect(view.container.textContent).toContain('Connected')
    expect(view.container.textContent).toContain('search_docs')
    expect(screen.getByRole('button', { name: 'Go to Home' })).toBeTruthy()
    await expectNoA11yViolations(view.container as HTMLElement)
  })

  it('writes a setup and a first prompt for every agent', () => {
    for (const agent of [
      'claude-code',
      'cursor',
      'codex',
      'github-copilot',
      'gemini-cli',
      'windsurf',
      'opencode'
    ] as const) {
      expect(connectTabs(agent, 'tok_1')[0]?.code).toContain('tok_1')
      expect(firstTaskPrompt(agent)).toContain('llms.txt')
    }
  })
})
