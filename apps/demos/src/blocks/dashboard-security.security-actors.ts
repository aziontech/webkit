import type { FilteringProperty } from '@aziontech/ui/property-filter'
import type { SeverityTagSeverity } from '@aziontech/ui/severity-tag'

import type { SecurityCopy } from './dashboard-security.security-copy'

/** What a rule did with one request. */
export type ActorOutcome = 'allowed' | 'blocked' | 'held' | 'approved' | 'denied'

/** One row of the Requests table. */
export interface ActorActivityRow {
  /** Stable row key. */
  id: string
  /** When the request arrived. */
  time: string
  /** Who sent it. */
  actor: string
  /** What the rule did. */
  outcome: ActorOutcome
  /** The category of the action. */
  category: string
  /** How severe the action is. */
  severity: SeverityTagSeverity
  /** The host it went to. */
  destination: string
  /** The HTTP method. */
  method: string
  /** The rule that decided it. */
  rule: string
}

/** A tile of the Request activity page. */
export type ActorFigureId = 'requests' | ActorOutcome | 'over-budget'

/** The figure of each tile; a tile left out reads as a dash. */
export type ActorFigures = Partial<
  Record<ActorFigureId, { value: number | null; delta: number | null }>
>

/** The fixed part of one tile. */
export interface ActorFigureDefinition {
  /** Which figure the tile shows. */
  id: ActorFigureId
  /** The tile label. */
  label: string
  /** One sentence that defines the figure. */
  description: string
  /** A rise is a regression. */
  inverse: boolean
}

export const actorFigures = (copy: SecurityCopy): ActorFigureDefinition[] => [
  {
    id: 'requests',
    label: copy.requests,
    description: copy.actorRequestsHint,
    inverse: false
  },
  {
    id: 'allowed',
    label: copy.outcomeAllowed,
    description: copy.outcomeAllowedHint,
    inverse: false
  },
  {
    id: 'blocked',
    label: copy.outcomeBlocked,
    description: copy.outcomeBlockedHint,
    inverse: true
  },
  { id: 'held', label: copy.outcomeHeld, description: copy.outcomeHeldHint, inverse: true },
  {
    id: 'approved',
    label: copy.outcomeApproved,
    description: copy.outcomeApprovedHint,
    inverse: false
  },
  { id: 'denied', label: copy.outcomeDenied, description: copy.outcomeDeniedHint, inverse: true },
  { id: 'over-budget', label: copy.overBudget, description: copy.overBudgetHint, inverse: true }
]

export const actorFilterProperties = (
  copy: SecurityCopy,
  actors: string[],
  categories: string[]
): FilteringProperty[] => [
  {
    key: 'actor',
    label: copy.columnActor,
    operators: ['=', '!='],
    options: actors.map((value) => ({ value }))
  },
  {
    key: 'outcome',
    label: copy.columnOutcome,
    operators: ['=', '!='],
    options: [
      { value: 'allowed', label: copy.outcomeAllowed },
      { value: 'blocked', label: copy.outcomeBlocked },
      { value: 'held', label: copy.outcomeHeld },
      { value: 'approved', label: copy.outcomeApproved },
      { value: 'denied', label: copy.outcomeDenied }
    ]
  },
  {
    key: 'category',
    label: copy.columnCategory,
    operators: ['=', '!='],
    options: categories.map((value) => ({ value }))
  },
  { key: 'destination', label: copy.columnDestination, operators: [':', '!:', '='] }
]
