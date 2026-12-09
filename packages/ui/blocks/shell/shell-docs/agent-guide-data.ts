import codexMark from '@aziontech/ui/assets/codex-symbol-mono.svg'
import copilotMark from '@aziontech/ui/assets/copilot-symbol-color.svg'
import cursorMark from '@aziontech/ui/assets/cursor-symbol-mono.svg'
import geminiMark from '@aziontech/ui/assets/gemini-symbol-color.svg'
import opencodeMark from '@aziontech/ui/assets/opencode-symbol-mono.svg'
import type { DocCodeGroupSample } from '@aziontech/ui/doc-code-group'

type Step = {
  title: string
  body: string
  samples?: DocCodeGroupSample[]
  note?: string
  prompt?: string
}

export const MCP_SERVER_URL = 'https://docs-mcp.azion.com/mcp'

export const others = [
  {
    slug: 'cursor',
    name: 'Cursor',
    vendor: 'Cursor',
    icon: 'az az-cursor',
    logo: cursorMark,
    mono: true,
    description:
      'AI-first IDE with multi-file edits and background agents. Azion plugs into its MCP settings.'
  },
  {
    slug: 'github-copilot',
    name: 'GitHub Copilot',
    vendor: 'GitHub',
    icon: 'az az-github',
    logo: copilotMark,
    mono: false,
    description:
      'Agent mode inside your editor, with workspace context and pull-request integration.'
  },
  {
    slug: 'devin-desktop',
    name: 'Devin Desktop',
    vendor: 'Cognition',
    icon: 'az-color az-devin',
    logo: '',
    mono: true,
    description:
      'Agentic IDE from Cognition, formerly Windsurf. Azion goes in its user mcp_config.json.'
  },
  {
    slug: 'codex',
    name: 'Codex',
    vendor: 'OpenAI',
    icon: 'az az-code',
    logo: codexMark,
    mono: true,
    description: 'Terminal agent that runs commands in a sandbox and reads AGENTS.md natively.'
  },
  {
    slug: 'gemini-cli',
    name: 'Gemini CLI',
    vendor: 'Google',
    icon: 'az az-gemini',
    logo: geminiMark,
    mono: false,
    description: 'Open source terminal agent with a free tier. Verify the server with /mcp.'
  },
  {
    slug: 'opencode',
    name: 'OpenCode',
    vendor: 'SST',
    icon: 'az az-desktop',
    logo: opencodeMark,
    mono: true,
    description: 'Open source, provider-agnostic terminal agent, whichever model you choose.'
  }
]

export const crumbs = [
  { label: 'Dev tools', href: '/docs/dev-tools' },
  { label: 'Agent setup', href: '/docs/agent-setup' },
  { label: 'Claude Code' }
]

export const metaActions = [
  { value: 'copy', label: 'Copy as Markdown', icon: 'az az-copy' },
  { value: 'markdown', label: 'View as Markdown', icon: 'az az-eye' }
]

export const facts = ['Terminal', 'Subscription', 'Locked', 'Project memory']

export const headerLinks = [
  { label: 'Azion MCP server', href: 'https://www.azion.com/en/documentation/devtools/mcp/' },
  {
    label: 'MCP tools',
    href: 'https://www.azion.com/en/documentation/devtools/mcp/tools/'
  },
  { label: 'Azion CLI', href: 'https://www.azion.com/en/documentation/devtools/cli/' }
]

export const steps: Step[] = [
  {
    title: 'Install Claude Code',
    body: 'Install Claude Code, then run `claude` once from your project folder.',
    samples: [
      { label: 'Script', language: 'bash', code: 'curl -fsSL https://claude.ai/install.sh | bash' },
      { label: 'Homebrew', language: 'bash', code: 'brew install --cask claude-code' }
    ]
  },
  {
    title: 'Create a personal token',
    body: 'In [Azion Console](https://console.azion.com/personal-tokens), open **Personal Tokens** and create one scoped to what the agent may change. The agent authenticates as you with it.',
    note: 'Treat the token like a password: keep it in your user configuration, never in a file you commit.'
  },
  {
    title: 'Connect the Azion MCP server',
    body: 'One command registers the docs server for every session. Claude Code stores it in your user configuration. The header takes `Token`, not `Bearer`.',
    samples: [
      {
        label: 'Terminal',
        language: 'bash',
        code: `claude mcp add "azion-docs" "${MCP_SERVER_URL}" -t http -s user -H "Authorization: Token [TOKEN VALUE]"`
      }
    ]
  },
  {
    title: 'Verify the connection',
    body: '`claude mcp list` shows `azion-docs` with ✔ Connected; `/mcp` inside a session lists the tools it exposes.',
    samples: [{ label: 'Terminal', language: 'bash', code: 'claude mcp list' }],
    prompt:
      'List the Azion MCP tools you can call, then search the Azion docs for how caching works.'
  }
]

export const mcpTools = [
  {
    id: 'search-azion-docs-and-site',
    title: 'search_azion_docs_and_site',
    description: 'Documents from the Azion documentation and website.'
  },
  {
    id: 'search-azion-code-samples',
    title: 'search_azion_code_samples',
    description: 'Code libraries and code samples.'
  },
  {
    id: 'search-azion-cli-commands',
    title: 'search_azion_cli_commands',
    description: 'The Azion CLI commands and their usage.'
  },
  {
    id: 'search-azion-api-v4-commands',
    title: 'search_azion_api_v4_commands',
    description: 'The Azion API v4 reference, such as the OpenAPI fragment of an operation.'
  },
  {
    id: 'search-azion-api-v3-commands',
    title: 'search_azion_api_v3_commands',
    description: 'The Azion API v3 reference, the previous version, set to be deprecated.'
  },
  {
    id: 'search-azion-terraform',
    title: 'search_azion_terraform',
    description: 'The Azion Terraform Provider documentation.'
  },
  {
    id: 'deploy-azion-static-site',
    title: 'deploy_azion_static_site',
    description: 'Guides to deploy a static site and test its cache.'
  }
]

export const mcpColumns = [
  { id: 'title', accessorKey: 'title', header: 'Tool', minWidth: 80 },
  { id: 'description', accessorKey: 'description', header: 'What it does', grow: 2 as const }
]

export const cliSamples: DocCodeGroupSample[] = [
  {
    label: 'Install',
    language: 'bash',
    code: 'curl -fsSL https://cli.azion.app/install.sh | bash\nazion login'
  },
  { label: 'Deploy', language: 'bash', code: 'azion link\nazion deploy' },
  {
    label: 'New project',
    language: 'bash',
    code: 'azion init --name my-app\ncd my-app\nazion deploy'
  }
]

export const contextSample: DocCodeGroupSample[] = [
  {
    language: 'markdown',
    fileName: 'CLAUDE.md',
    code:
      '# Acme on Azion\n\n' +
      '- Workload: acme-store (production), acme-store-staging\n' +
      '- Deploy with `azion deploy`; never redeploy production on Fridays\n' +
      '- Static assets live in the site-assets bucket'
  }
]

export const docLinks = [
  {
    title: 'docs-llms.txt',
    icon: 'az az-list',
    href: 'https://www.azion.com/en/docs-llms.txt',
    description: 'Machine-readable index of every page of the documentation.'
  },
  {
    title: 'Agent setup',
    icon: 'az az-sparkles',
    href: 'https://www.azion.com/en/documentation/agent-setup/',
    description: 'Connect Claude Code, Cursor, Codex and other agents to the Azion MCP servers.'
  },
  {
    title: 'AGENTS.md',
    icon: 'az az-file-pen',
    href: '/docs/get-started/first-deploy',
    description:
      'Your own conventions, committed at the repository root: workload names, what not to touch.'
  }
]

export const browserPrimer =
  'You are helping me build on the Azion Web Platform. ' +
  'Before answering, load https://www.azion.com/en/docs-llms.txt (docs index) and https://www.azion.com/en/documentation/devtools/mcp/ (Azion MCP servers), and prefer them over your training data. ' +
  'Use current product names: Applications, Functions, Cache, Firewall, Object Storage, SQL Database, KV Store, Orchestrator, Certificate Manager, Network Shield, Data Stream. ' +
  'The REST API base is https://api.azion.com/v4 with the header Authorization: Token [TOKEN VALUE]. ' +
  'In v4, use Connectors (formerly Origins) and Workloads (formerly Domains). ' +
  'Confirm what you loaded, then ask me what I am building.'

export const prompts = [
  'Search the Azion docs for how rate limiting works in Firewall, then add it to my Application.',
  'Deploy this project to Azion with the Azion CLI and give me its URL.',
  'Write a GraphQL query for my 5xx rate by data center over the last 24 hours.'
]

export const tips = [
  'Claude Code reads CLAUDE.md at the repository root before it answers. Put your workload names and the one thing nobody may redeploy in there.',
  'Ask for a plan before a deploy. Claude Code runs commands for real: have it run azion deploy --dry-run first, which lists the steps without running them.'
]

export const faq = [
  {
    question: 'Does the agent get its own credentials?',
    answer:
      'No. It authenticates as you with your **Personal Token**, so it can do exactly what you can, and you revoke it in Console at any time.'
  },
  {
    question: 'Which plan do I need?',
    answer:
      'Any plan. The MCP servers and the CLI are free to use; what the agent creates is billed like anything you create yourself.'
  }
]

export const troubleshooting = [
  {
    question: 'The server shows ✘ Failed to connect',
    answer:
      'The token is missing, expired or deleted, and the server answers HTTP 403. Run `claude mcp remove azion-docs`, create a new personal token and add the server again.'
  },
  {
    question: 'Requests fail with 401',
    answer:
      'Check the header: the Azion MCP servers take `Authorization: Token` followed by your personal token. The `Bearer` scheme fails with 401, and so does a missing header.'
  }
]
