/** A coding agent the onboarding can connect, keyed by its slug. */
export type CreateAgentOnboardingAgentId =
  'claude-code' | 'cursor' | 'codex' | 'github-copilot' | 'gemini-cli' | 'windsurf' | 'opencode'

/** Whether the console has seen the agent yet. */
export type CreateAgentOnboardingStatus = 'waiting' | 'connected'

/** Another way to start, offered beside the agent steps. */
export type CreateAgentOnboardingDoor = 'git' | 'template' | 'cli'

/** What the console knows about the agent's connection. */
export interface CreateAgentOnboardingConnection {
  /** `waiting` until the first call signed with the token reaches the platform. */
  status: CreateAgentOnboardingStatus
  /** The agent that made the call, when the console can tell. */
  agent?: CreateAgentOnboardingAgentId
  /** The MCP tool or API operation of the first call, in the reader's words. */
  firstCall?: string
  /** When the first call arrived, as an ISO 8601 string. */
  connectedAt?: string
}

/** The personal token the agent signs its calls with, once it exists. */
export interface CreateAgentOnboardingToken {
  /** The token's name, as Personal tokens lists it. */
  name: string
  /** The secret, shown once while the page is open; filled into every command. */
  value: string
  /** When the token stops working, as an ISO 8601 string. */
  expiresAt: string
}
