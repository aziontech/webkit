import {
  sampleAccessModes,
  sampleContexts,
  sampleHistoryNow,
  sampleModels,
  sampleModes,
  sampleProjects,
  sampleThreads,
  sampleToggles,
  sampleTools
} from './ai-chat.sample'
import type { AiChatProps } from './ai-chat.vue'

type Defaulted = 'hydrating' | 'accept' | 'maxFiles' | 'maxFileSize' | 'attachable' | 'voice'
type StatusKeys = 'connection' | 'resuming' | 'sessionGenerating' | 'loading' | 'interruptErrors'

export type AiChatResolvedProps = AiChatProps &
  Required<Pick<AiChatProps, Defaulted | StatusKeys | 'labels'>>

export const FAVORITE_KEYS = ['gemini-4-neon', 'claude-opus-4-5']

export const composerPropsOf = (props: AiChatResolvedProps) => ({
  hydrating: props.hydrating,
  accept: props.accept,
  maxFiles: props.maxFiles,
  maxFileSize: props.maxFileSize,
  attachable: props.attachable,
  voice: props.voice,
  models: props.models ?? sampleModels,
  modes: props.modes ?? sampleModes,
  contexts: props.contexts ?? sampleContexts,
  toggles: props.toggles ?? sampleToggles,
  accessModes: props.accessModes ?? sampleAccessModes,
  tools: props.toolOptions ?? sampleTools,
  connection: props.connection,
  resuming: props.resuming,
  sessionGenerating: props.sessionGenerating,
  loading: props.loading,
  interruptErrors: props.interruptErrors,
  labels: props.labels
})

export const historyPropsOf = (props: AiChatResolvedProps) => ({
  threads: props.threads ?? sampleThreads,
  projects: props.projects ?? sampleProjects,
  now: props.now ?? (props.threads ? undefined : sampleHistoryNow),
  labels: props.labels
})
