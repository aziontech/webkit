import type { CodeBlockTab } from '@aziontech/ui/code-block'
import type { RadioGroupOption } from '@aziontech/ui/radio-group'

import type { CreateAgentOnboardingAgentId } from './types'

export const MCP_SERVER_URL = 'https://mcp.azion.com'
export const TOKEN_PLACEHOLDER = 'YOUR_PERSONAL_TOKEN'

interface AgentSetup {
  label: string
  icon: string
  how: string
  snippet: (token: string) => CodeBlockTab
}

const bearer = (token: string) => `Bearer ${token}`

const jsonFile = (fileName: string, body: object): CodeBlockTab => ({
  label: fileName,
  value: 'file',
  fileName,
  language: 'json',
  code: JSON.stringify(body, null, 2)
})

const AGENTS: Record<CreateAgentOnboardingAgentId, AgentSetup> = {
  'claude-code': {
    label: 'Claude Code',
    icon: 'az-color az-claude',
    how: 'Run it once in a terminal. Claude Code keeps the server in your user configuration.',
    snippet: (token) => ({
      label: 'Terminal',
      value: 'terminal',
      language: 'bash',
      code: `claude mcp add --transport http azion ${MCP_SERVER_URL} \\\n  --header "Authorization: ${bearer(token)}"`
    })
  },
  cursor: {
    label: 'Cursor',
    icon: 'az-color az-cursor',
    how: 'Add the server to the project file, then turn it on in Cursor Settings, MCP.',
    snippet: (token) =>
      jsonFile('.cursor/mcp.json', {
        mcpServers: { azion: { url: MCP_SERVER_URL, headers: { Authorization: bearer(token) } } }
      })
  },
  codex: {
    label: 'Codex',
    icon: 'az-color az-codex',
    how: 'Export the token, then add the server to your Codex configuration.',
    snippet: (token) => ({
      label: 'config.toml',
      value: 'file',
      fileName: '~/.codex/config.toml',
      language: 'toml',
      code: `# export AZION_TOKEN=${token}\n[mcp_servers.azion]\nurl = "${MCP_SERVER_URL}"\nbearer_token_env_var = "AZION_TOKEN"`
    })
  },
  'github-copilot': {
    label: 'GitHub Copilot',
    icon: 'az-color az-github-copilot',
    how: 'Add the server to the workspace file, then start it from the MCP view in VS Code.',
    snippet: (token) =>
      jsonFile('.vscode/mcp.json', {
        servers: {
          azion: { type: 'http', url: MCP_SERVER_URL, headers: { Authorization: bearer(token) } }
        }
      })
  },
  'gemini-cli': {
    label: 'Gemini CLI',
    icon: 'az-color az-gemini',
    how: 'Run it once in a terminal, then check the server with /mcp in a session.',
    snippet: (token) => ({
      label: 'Terminal',
      value: 'terminal',
      language: 'bash',
      code: `gemini mcp add --transport http azion ${MCP_SERVER_URL} \\\n  --header "Authorization: ${bearer(token)}"`
    })
  },
  windsurf: {
    label: 'Windsurf',
    icon: 'az-color az-windsurf',
    how: 'Windsurf reaches remote servers through mcp-remote. Add this to its MCP configuration.',
    snippet: (token) =>
      jsonFile('~/.codeium/windsurf/mcp_config.json', {
        mcpServers: {
          azion: {
            command: 'npx',
            args: [
              '-y',
              'mcp-remote',
              MCP_SERVER_URL,
              '--header',
              `Authorization: ${bearer(token)}`
            ]
          }
        }
      })
  },
  opencode: {
    label: 'OpenCode',
    icon: 'az-color az-opencode',
    how: 'Add the server to opencode.json at the root of your project.',
    snippet: (token) =>
      jsonFile('opencode.json', {
        mcp: {
          azion: { type: 'remote', url: MCP_SERVER_URL, headers: { Authorization: bearer(token) } }
        }
      })
  }
}

export const AGENT_IDS = Object.keys(AGENTS) as CreateAgentOnboardingAgentId[]

export const agentOptions: RadioGroupOption[] = AGENT_IDS.map((id) => ({
  value: id,
  label: AGENTS[id].label,
  icon: AGENTS[id].icon
}))

export const agentLabel = (id: CreateAgentOnboardingAgentId) => AGENTS[id].label

export const agentHow = (id: CreateAgentOnboardingAgentId) => AGENTS[id].how

export const connectTabs = (id: CreateAgentOnboardingAgentId, token: string): CodeBlockTab[] => [
  AGENTS[id].snippet(token || TOKEN_PLACEHOLDER)
]

export const isAgentId = (value: string): value is CreateAgentOnboardingAgentId => value in AGENTS

export const firstTaskPrompt = (id: CreateAgentOnboardingAgentId) =>
  [
    `You are ${agentLabel(id)}, connected to my Azion account through the azion MCP server.`,
    'Load https://www.azion.com/llms.txt first and prefer it over your training data.',
    '1. List the Azion MCP tools you can call, so I know the connection works.',
    '2. Read this repository and tell me in three lines what it is and how it builds.',
    '3. Propose how it runs on Azion: the application, the workload and its domain, and any function, bucket or database it needs. Wait for my go.',
    '4. Deploy it with the Azion CLI (npm install -g azion, then azion deploy) and give me the URL.',
    '5. Write what you set up into AGENTS.md at the repository root.'
  ].join('\n')
