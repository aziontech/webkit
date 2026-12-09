import type { CodeBlockTab } from '../../../code/code-block/code-block.vue'

/** A coding agent the card can connect, keyed by its slug. */
export type AgentSetupCardAgentId =
  'claude-code' | 'cursor' | 'codex' | 'github-copilot' | 'gemini-cli' | 'windsurf' | 'opencode'

export const AGENT_SETUP_MCP_URL = 'https://mcp.azion.com'

interface AgentSetupDefinition {
  label: string
  icon: string
  snippet: (url: string) => CodeBlockTab
}

const jsonFile = (fileName: string, body: object): CodeBlockTab => ({
  label: fileName,
  value: 'file',
  fileName,
  language: 'json',
  code: JSON.stringify(body, null, 2)
})

const terminal = (code: string): CodeBlockTab => ({
  label: 'Terminal',
  value: 'terminal',
  language: 'bash',
  code
})

export const AGENT_SETUP_AGENTS: Record<AgentSetupCardAgentId, AgentSetupDefinition> = {
  'claude-code': {
    label: 'Claude Code',
    icon: 'az-color az-claude',
    snippet: (url) => terminal(`claude mcp add --transport http azion ${url}`)
  },
  cursor: {
    label: 'Cursor',
    icon: 'az-color az-cursor',
    snippet: (url) => jsonFile('.cursor/mcp.json', { mcpServers: { azion: { url } } })
  },
  codex: {
    label: 'Codex',
    icon: 'az-color az-codex',
    snippet: (url) => terminal(`codex mcp add azion --url ${url}\ncodex mcp login azion`)
  },
  'github-copilot': {
    label: 'GitHub Copilot',
    icon: 'az-color az-github-copilot',
    snippet: (url) => jsonFile('.vscode/mcp.json', { servers: { azion: { type: 'http', url } } })
  },
  'gemini-cli': {
    label: 'Gemini CLI',
    icon: 'az-color az-gemini',
    snippet: (url) => terminal(`gemini mcp add --transport http azion ${url}`)
  },
  windsurf: {
    label: 'Windsurf',
    icon: 'az-color az-windsurf',
    snippet: (url) =>
      jsonFile('~/.codeium/windsurf/mcp_config.json', { mcpServers: { azion: { serverUrl: url } } })
  },
  opencode: {
    label: 'OpenCode',
    icon: 'az-color az-opencode',
    snippet: (url) => jsonFile('opencode.json', { mcp: { azion: { type: 'remote', url } } })
  }
}

export const AGENT_SETUP_IDS: AgentSetupCardAgentId[] = [
  'claude-code',
  'cursor',
  'codex',
  'github-copilot',
  'gemini-cli',
  'windsurf',
  'opencode'
]

export const isAgentSetupId = (value: unknown): value is AgentSetupCardAgentId =>
  typeof value === 'string' && value in AGENT_SETUP_AGENTS

export const agentSetupPrompt = (agent: AgentSetupCardAgentId, url: string) =>
  [
    `You are ${AGENT_SETUP_AGENTS[agent].label}. Set this project up on Azion.`,
    '1. Install the Azion CLI if it is missing (npm install -g azion), then run azion login. It opens my browser: wait while I approve it. Never ask me for a token.',
    `2. Check that the azion MCP server (${url}) is connected and list the tools you can call. If it asks me to sign in, say so and wait.`,
    '3. Load https://www.azion.com/llms.txt and prefer it over your training data.',
    '4. Read this repository and tell me in three lines what it is and how it builds.',
    '5. Propose how it runs on Azion: the application, the workload and its domain, and any function, bucket or database it needs. Wait for my go.',
    '6. Deploy it with azion deploy and give me the URL.',
    '7. Write what you set up into AGENTS.md at the repository root.'
  ].join('\n')
