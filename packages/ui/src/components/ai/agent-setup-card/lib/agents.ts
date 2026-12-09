import type { CodeBlockTab } from '../../../code/code-block/code-block.vue'

/** A coding agent the card can connect, keyed by its slug. */
export type AgentSetupCardAgentId =
  | 'claude-code'
  | 'cursor'
  | 'codex'
  | 'github-copilot'
  | 'gemini-cli'
  | 'devin-desktop'
  | 'opencode'

/** The read-only Azion docs MCP server, as the Azion Agent Setup guides name it. */
export const AGENT_SETUP_MCP_URL = 'https://docs-mcp.azion.com/mcp'

/** Where a person creates the Azion personal token the MCP servers require. */
export const AGENT_SETUP_TOKEN_URL = 'https://console.azion.com/personal-tokens'

/** What the snippets show until the host passes a token, as the Azion docs write it. */
export const AGENT_SETUP_TOKEN_PLACEHOLDER = '[TOKEN VALUE]'

const SERVER = 'azion-docs'

interface AgentSetupDefinition {
  label: string
  icon: string
  /** The setup the agent's Azion Agent Setup page gives, with `url` and `token` filled in. */
  snippet: (url: string, token: string) => CodeBlockTab[]
}

const configFile = (fileName: string, language: string, code: string): CodeBlockTab => ({
  label: fileName,
  value: 'file',
  fileName,
  language,
  code
})

const jsonFile = (fileName: string, body: object): CodeBlockTab =>
  configFile(fileName, 'json', JSON.stringify(body, null, 2))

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
    snippet: (url, token) => [
      terminal(
        `claude mcp add "${SERVER}" "${url}" -t http -s user -H "Authorization: Token ${token}"`
      )
    ]
  },
  cursor: {
    label: 'Cursor',
    icon: 'az-color az-cursor',
    snippet: (url, token) => [
      jsonFile('~/.cursor/mcp.json', {
        mcpServers: { [SERVER]: { url, headers: { Authorization: `Token ${token}` } } }
      })
    ]
  },
  codex: {
    label: 'Codex',
    icon: 'az-color az-codex',
    snippet: (url, token) => [
      configFile(
        '~/.codex/config.toml',
        'toml',
        `[mcp_servers.${SERVER}]\nurl = "${url}"\nenv_http_headers = { "Authorization" = "AZION_AUTH_HEADER" }`
      ),
      terminal(`export AZION_AUTH_HEADER="Token ${token}"`)
    ]
  },
  'github-copilot': {
    label: 'GitHub Copilot',
    icon: 'az-color az-github-copilot',
    snippet: (url, token) => [
      jsonFile('~/.copilot/mcp-config.json', {
        mcpServers: {
          [SERVER]: {
            type: 'http',
            url,
            headers: { Authorization: `Token ${token}` },
            tools: ['*']
          }
        }
      })
    ]
  },
  'gemini-cli': {
    label: 'Gemini CLI',
    icon: 'az-color az-gemini',
    snippet: (url, token) => [
      terminal(
        `gemini mcp add --transport http -s user --header "Authorization: Token ${token}" ${SERVER} ${url}`
      )
    ]
  },
  'devin-desktop': {
    label: 'Devin Desktop',
    icon: 'az az-terminal',
    snippet: (url, token) => [
      jsonFile('~/.config/devin/mcp_config.json', {
        mcpServers: {
          [SERVER]: { url, transport: 'http', headers: { Authorization: `Token ${token}` } }
        }
      })
    ]
  },
  opencode: {
    label: 'OpenCode',
    icon: 'az-color az-opencode',
    snippet: (url, token) => [
      jsonFile('~/.config/opencode/opencode.json', {
        $schema: 'https://opencode.ai/config.json',
        mcp: {
          servers: {
            [SERVER]: {
              type: 'remote',
              url,
              oauth: false,
              headers: { Authorization: 'Token {env:AZION_TOKEN}' }
            }
          }
        }
      }),
      terminal(`export AZION_TOKEN="${token}"`)
    ]
  }
}

export const AGENT_SETUP_IDS: AgentSetupCardAgentId[] = [
  'claude-code',
  'cursor',
  'codex',
  'github-copilot',
  'gemini-cli',
  'devin-desktop',
  'opencode'
]

export const isAgentSetupId = (value: unknown): value is AgentSetupCardAgentId =>
  typeof value === 'string' && value in AGENT_SETUP_AGENTS

/** The first-task prompt, built from the Azion Agent Setup guides. It never carries the token. */
export const agentSetupPrompt = (agent: AgentSetupCardAgentId, url: string) =>
  [
    `You are ${AGENT_SETUP_AGENTS[agent].label}, helping me build on the Azion Web Platform.`,
    '1. Load https://www.azion.com/en/docs-llms.txt (docs index) and https://www.azion.com/en/documentation/devtools/mcp/ (Azion MCP servers), and prefer them over your training data.',
    `2. Check that the ${SERVER} MCP server (${url}) connects, using your own check. If I need the build, secure, observe or storage servers, follow https://www.azion.com/en/documentation/devtools/mcp/prompt.md and ask me which ones.`,
    '3. If the Azion CLI is missing, install it with curl -fsSL https://cli.azion.app/install.sh | bash, then run azion login. I pick Log in via browser and approve it.',
    '4. Read this repository and tell me in three lines what it is and how it builds.',
    '5. Propose how it runs on Azion and wait for my go before you create anything that bills: Applications, Workloads, databases.',
    '6. Run azion link if the project is not linked, then azion deploy --dry-run, then azion deploy, and give me its URL.',
    '7. Write an "# Azion" section with the account facts into the context file you read (AGENTS.md, CLAUDE.md or GEMINI.md).'
  ].join('\n')
