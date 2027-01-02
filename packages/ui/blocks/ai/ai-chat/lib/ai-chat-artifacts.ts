import type { AiChatMessage } from '@aziontech/ui/utils/ai-chat'

export interface AiChatArtifactVersion {
  /** The `id` of the assistant message that wrote this version; its card shows under that message. */
  messageId: string
  /** The whole text of this version. */
  content: string
}

export interface AiChatArtifact {
  /** Unique key, the value of `v-model:artifactKey`. */
  id: string
  /** The file name or title. */
  title: string
  /** `code` draws a code block; `document` draws Markdown. */
  type?: 'code' | 'document'
  /** The syntax colours of `code`, such as `sql`. */
  language?: string
  /** What the card and the panel call the format, such as `SQL`. */
  format?: string
  /** A new version is being written: the panel locks its pager and says so. */
  streaming?: boolean
  /** Every version, oldest first. */
  versions: AiChatArtifactVersion[]
}

export interface AiChatArtifactRef {
  artifact: AiChatArtifact
  version: number
}

export const artifactsOf = (
  artifacts: AiChatArtifact[],
  turn: AiChatMessage
): AiChatArtifactRef[] =>
  artifacts.flatMap((artifact) =>
    artifact.versions.flatMap((item, version) =>
      item.messageId === turn.id ? [{ artifact, version }] : []
    )
  )
