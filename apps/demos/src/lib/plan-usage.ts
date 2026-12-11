/** One metered resource of the plan, shown in the rail's plan usage card. */
export interface ShellConsoleLimit {
  /** Stable key. */
  id: string
  /** What is metered. */
  label: string
  /** How much of it the account has used this cycle. */
  used: number
  /** How much the plan includes. */
  included: number
  /** The unit both amounts are in: `M` joins the number (`82M`), any other follows it (`88 GB`). */
  unit: string
}

export const NEAR_LIMIT = 80

export const agentPrompt =
  'Set up the Azion CLI, connect the Azion docs over MCP and link this project to my Azion account.'

export const limits: ShellConsoleLimit[] = [
  { id: 'object-storage', label: 'Object Storage', used: 88, included: 100, unit: 'GB' },
  { id: 'firewall-requests', label: 'Firewall requests', used: 82, included: 100, unit: 'M' },
  {
    id: 'function-compute',
    label: 'Function compute time',
    used: 31.5,
    included: 50,
    unit: 'hours'
  },
  { id: 'application-requests', label: 'Application requests', used: 6.2, included: 10, unit: 'M' },
  { id: 'sql-storage', label: 'SQL Database storage', used: 0.41, included: 1, unit: 'GB' },
  { id: 'events-storage', label: 'Real-Time Events storage', used: 2.3, included: 10, unit: 'GB' }
]
