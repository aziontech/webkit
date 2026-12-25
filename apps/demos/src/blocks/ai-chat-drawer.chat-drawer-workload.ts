import type { StatusIndicatorSeverity } from '@aziontech/ui/status-indicator'

/** The workload the page behind the drawer shows. */
export interface AiChatDrawerWorkload {
  /** The workload's name, the page heading. */
  name: string
  /** One line under the heading. */
  description: string
  /** The workload's health, in words. */
  status: string
  /** The colour the status reads in. */
  severity: StatusIndicatorSeverity
  /** The domains it serves, comma separated. */
  domains: string
  /** The origin it reads from. */
  origin: string
  /** The cache hit ratio, formatted. */
  cacheHitRatio: string
  /** When it was last deployed, formatted. */
  lastDeployment: string
  /** Where it runs. */
  region: string
}
