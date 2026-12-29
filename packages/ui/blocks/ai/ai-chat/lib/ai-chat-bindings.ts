import type { AiChatProps } from '../ai-chat.vue'

type Defaulted = 'hydrating' | 'accept' | 'maxFiles' | 'maxFileSize' | 'attachable' | 'voice'
type OptionKeys =
  | 'models'
  | 'providers'
  | 'modes'
  | 'contexts'
  | 'speeds'
  | 'toggles'
  | 'accessModes'
  | 'toolOptions'
  | 'threads'
  | 'projects'
type StatusKeys = 'connection' | 'resuming' | 'sessionGenerating' | 'loading' | 'interruptErrors'

export type AiChatResolvedProps = AiChatProps &
  Required<Pick<AiChatProps, Defaulted | OptionKeys | StatusKeys | 'labels'>>

export const composerPropsOf = (props: AiChatResolvedProps) => ({
  hydrating: props.hydrating,
  accept: props.accept,
  maxFiles: props.maxFiles,
  maxFileSize: props.maxFileSize,
  attachable: props.attachable,
  voice: props.voice,
  models: props.models,
  providers: props.providers,
  modes: props.modes,
  contexts: props.contexts,
  speeds: props.speeds,
  toggles: props.toggles,
  accessModes: props.accessModes,
  tools: props.toolOptions,
  connection: props.connection,
  resuming: props.resuming,
  sessionGenerating: props.sessionGenerating,
  loading: props.loading,
  interruptErrors: props.interruptErrors,
  labels: props.labels
})

export const historyPropsOf = (props: AiChatResolvedProps) => ({
  threads: props.threads,
  projects: props.projects,
  now: props.now,
  labels: props.labels
})
