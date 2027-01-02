export const agentSetupCard = {
  title: 'Set up your coding agent',
  description:
    'Connect the agent you already use to the Azion MCP servers with a personal token, then let it build and deploy with the Azion CLI.',
  pickAgent: 'Select your agent',
  token: 'Create a personal token',
  tokenHint:
    'The Azion MCP servers sign every call with your personal token. The console shows it only once: put it in your user configuration, never in a file you commit.',
  tokenReady:
    'Your personal token is already in the setup below. Keep it out of any file you commit.',
  createToken: 'Create a personal token',
  connect: 'Connect Azion',
  howClaudeCode:
    'Run it once in a terminal. It adds the server to your user configuration. Check it with claude mcp list, or /mcp in a session.',
  howCursor:
    'Add the server to ~/.cursor/mcp.json, which applies to every project. Check it in the Output panel, MCP Logs.',
  howCodex:
    'Add the server to ~/.codex/config.toml and set AZION_AUTH_HEADER in the shell that starts Codex. Check it with codex mcp list.',
  howGithubCopilot:
    'Add the server to ~/.copilot/mcp-config.json. Check it in VS Code with MCP: List Servers in the Command Palette.',
  howGeminiCli:
    'Run it once in a terminal. It writes the server to ~/.gemini/settings.json. Check it with /mcp in a session.',
  howDevinDesktop:
    'Add the server to ~/.config/devin/mcp_config.json. Check it in Customize, MCPs, where azion-docs is listed and on.',
  howOpencode:
    'Add the server to ~/.config/opencode/opencode.json and set AZION_TOKEN in the shell that starts OpenCode. Check it with /mcps.',
  copyCommand: 'Copy the {agent} setup',
  firstTask: 'Give it a first task',
  firstTaskHint:
    'Paste the prompt in {agent} from your project folder. It installs the Azion CLI, runs azion login in your browser and asks before it creates anything that bills.',
  copyPrompt: 'Copy first prompt',
  waiting: 'Waiting for {agent}',
  waitingHint: 'This changes to Connected on the first call {agent} makes to your account.',
  connected: 'Connected',
  connectedHint: '{agent} reached your account. It can build and deploy here now.',
  dismiss: 'Dismiss agent setup',
  dismissTooltip: 'Dismiss'
} as const
