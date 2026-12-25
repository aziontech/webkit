import type { Severity } from '../../../../utils/severity'

/** Outcome of a chat's last run: running shows a spinner, error a danger mark. */
export type ConversationHistoryStatus = 'running' | 'success' | 'error'

/** A row action offered on every chat. */
export type ConversationHistoryItemAction = 'pin' | 'rename' | 'share' | 'lock' | 'move' | 'archive'

/** A row action offered on every project. */
export type ConversationHistoryProjectAction = 'pin' | 'settings' | 'remove' | 'chat-create'

/** How the chats outside projects are grouped: by last activity, or by status. */
export type ConversationHistoryGroupBy = 'date' | 'status'

/** A collapsible section whose open state lives in v-model:openSectionKeys. */
export type ConversationHistorySection = 'recents' | 'working' | 'settled'

/** Order of the projects: by their newest conversation, or by name. */
export type ConversationHistoryProjectSort = 'recent' | 'name'

/** State of a pull request: open, merged or closed without a merge. */
export type ConversationHistoryPullRequestState = 'open' | 'merged' | 'closed'

export interface ConversationHistoryPullRequest {
  /** Title of the pull request. */
  title: string
  /** Repository that holds it, such as acme/site. */
  repository: string
  /** Number of the pull request in its repository. */
  number: number
  /** Address of the pull request; its row in the list links there. */
  href?: string
  /** State of the pull request; sets its glyph and its label. */
  state?: ConversationHistoryPullRequestState
  /** Lines the pull request adds. */
  additions?: number
  /** Lines the pull request removes. */
  deletions?: number
}

export interface ConversationHistoryItem {
  /** Id of the conversation, the value of v-model while it is open. */
  id: string
  /** Title of the conversation. */
  title: string
  /** Time of the last message; it sets the date group, the order and the age. */
  updatedAt: string | number | Date
  /** Id of the project the conversation belongs to; it then shows under that project instead of in Recents. */
  projectId?: string
  /** Shows the conversation in the Pinned group on top. */
  pinned?: boolean
  /** Hides the conversation from the date groups; grouped by status it shows under Settled. */
  archived?: boolean
  /** Shows a lock glyph; the menu offers Unlock. */
  locked?: boolean
  /** Outcome of the last run: running shows a spinner and the Working group, error a danger mark. */
  status?: ConversationHistoryStatus
  /** Short text shown as a tag before the title. */
  tag?: string
  /** Colour meaning of the tag, such as danger for a bug; neutral when unset. */
  tagSeverity?: Severity
  /** Azion icon class drawn at the start of the tag, such as `az az-bug`. */
  tagIcon?: string
  /** Second line under the title, such as a project name. */
  description?: string
  /** Branch the conversation works on, shown with a branch glyph on the second line. */
  branch?: string
  /** Pull requests the conversation opened; the row shows their glyph and count, and opens the list. */
  pullRequests?: ConversationHistoryPullRequest[]
}

export interface ConversationHistoryProject {
  /** Id of the project, the key in v-model:openKeys. */
  id: string
  /** Name of the project. */
  title: string
  /** Lists the project first. */
  pinned?: boolean
}

/** Payload of item-rename. */
export interface ConversationHistoryRenamePayload {
  /** The conversation renamed. */
  item: ConversationHistoryItem
  /** The new title, trimmed. */
  title: string
}

/** Payload of item-move. */
export interface ConversationHistoryMovePayload {
  /** The conversation moved. */
  item: ConversationHistoryItem
  /** The project it moves to. */
  project: ConversationHistoryProject
}
