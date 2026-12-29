<script setup lang="ts">
  import Alert from '@aziontech/ui/alert'
  import type { ChatMessageFeedbackValue } from '@aziontech/ui/chat-message'
  import ChatMessage from '@aziontech/ui/chat-message-root'
  import Conversation from '@aziontech/ui/conversation'
  import DrawerContent from '@aziontech/ui/drawer-content'
  import Drawer from '@aziontech/ui/drawer-root'
  import type { FeedbackReasonDialogPayload } from '@aziontech/ui/feedback-reason-dialog'
  import { type McpAppFrameMessage, type McpAppFrameResource } from '@aziontech/ui/mcp-app-frame'
  import type { PromptInputFile, PromptInputMenuOption } from '@aziontech/ui/prompt-input'
  import PromptQueue from '@aziontech/ui/prompt-queue'
  import SuggestionGroup, { type SuggestionGroupItem } from '@aziontech/ui/suggestion-group'
  import { useAiChatTools } from '@aziontech/ui/use-ai-chat-tools'
  import { useAiChatTurnStatus } from '@aziontech/ui/use-ai-chat-turn-status'
  import { useAiChatVersions } from '@aziontech/ui/use-ai-chat-versions'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { useMediaQuery } from '@aziontech/ui/use-media-query'
  import { useModelBindings } from '@aziontech/ui/use-model-bindings'
  import {
    type AiChatAnswer,
    type AiChatConnection,
    type AiChatInterrupt,
    type AiChatInterruptError,
    type AiChatMessage,
    type AiChatQueuedMessage,
    type AiChatSendContent,
    type AiChatStructuredView,
    type AiChatTool,
    type AiChatToolAnswer,
    type AiChatToolCallPart,
    type AiChatToolView,
    type AiChatUiResourcePart,
    contentOf,
    interruptErrorText,
    queueItemOf
  } from '@aziontech/ui/utils/ai-chat'
  import { computed, ref } from 'vue'

  import { CHAT_DRAWER_COPY, type ChatDrawerCopy } from './ai-chat-drawer.chat-drawer-copy'
  import type { AiChatDrawerWorkload } from './ai-chat-drawer.chat-drawer-workload'
  import { useDrawerComposerFocus } from './ai-chat-drawer.use-drawer-composer-focus'
  import { useDrawerFullScreen } from './ai-chat-drawer.use-drawer-full-screen'
  import AiChatConnectionStatus from './ai-chat-drawer-ai-chat-connection-status.vue'
  import AiChatTurn from './ai-chat-drawer-ai-chat-turn.vue'
  import DrawerChatComposer from './ai-chat-drawer-drawer-chat-composer.vue'
  import DrawerChatHeader from './ai-chat-drawer-drawer-chat-header.vue'
  import DrawerChatStart from './ai-chat-drawer-drawer-chat-start.vue'
  import WorkloadOverview from './ai-chat-drawer-workload-overview.vue'

  /** Copy that replaces the English defaults, key by key. */
  export type AiChatDrawerLabels = Partial<ChatDrawerCopy>

  export type { AiChatDrawerWorkload }

  export interface AiChatDrawerProps {
    /** The conversation, oldest first, as TanStack AI's `useChat` returns `messages`. Empty, the empty state renders. */
    messages?: ReadonlyArray<AiChatMessage>
    /** Starter prompts under the empty state. Left out, none show. */
    suggestions?: SuggestionGroupItem[]
    /** Follow-up questions shown under the last finished response. */
    followUps?: SuggestionGroupItem[]
    /** The assistant is responding, as `useChat` returns `isLoading`. */
    loading?: boolean
    /** Why the last response failed: a sentence, or the `error` of `useChat`, which shows the standard sentence. */
    error?: string | { message: string } | null
    /** How each tool reads, by tool name; a tool left out shows its name. */
    tools?: Record<string, AiChatTool>
    /** Pending requests, as `useChat` returns `interrupts`; Approve and Deny resolve the matching approval, a generic one asks its question, and an unbound one asks it for the app to route. */
    interrupts?: ReadonlyArray<AiChatInterrupt>
    /** Why the answers to pending requests were not sent, as `useChat` returns `interruptErrors`; a retryable one offers Try again. */
    interruptErrors?: ReadonlyArray<AiChatInterruptError>
    /** Messages waiting to be sent, as `useChat` returns `queue`; given, the composer sends while a response runs. */
    queue?: ReadonlyArray<AiChatQueuedMessage>
    /** Older messages exist, as `useChat` returns `hasOlderMessages`. */
    moreMessages?: boolean
    /** The older messages are loading. */
    loadingMore?: boolean
    /** The connection to the chat, as `useChat` returns `connectionStatus`. */
    connection?: AiChatConnection
    /** The chat is rejoining a run after a reload, as `useChat` returns `resuming`. */
    resuming?: boolean
    /** The conversation is being restored, as `useChat` returns `isHydrating`; placeholders show in place of the empty state. */
    hydrating?: boolean
    /** A response is being generated for this chat elsewhere, as `useChat` returns `sessionGenerating`. */
    sessionGenerating?: boolean
    /** The reader may attach files from the Attach control at the start of the composer; `send` then hands over the multimodal content `sendMessage` takes. */
    attachable?: boolean
    /** The files the reader may attach, in the native accept syntax. */
    accept?: string
    /** Most files attached to one message. */
    maxFiles?: number
    /** Largest file in bytes. */
    maxFileSize?: number
    /** Turns a widget's resource into a trusted https address when it has no inline HTML; left out, only inline widgets show. */
    resolveAppUrl?: (resource: McpAppFrameResource) => string | Promise<string>
    /** An empty composer shows Start voice conversation in place of Send; it emits `voice-start`. */
    voice?: boolean
    /** The models the composer picks from; left out, the composer has no model picker. Read the chosen one from `v-model:modelKey`. */
    models?: PromptInputMenuOption[]
    /** The makers of `models`, with their marks; each model names its own in `provider`. Left out, the picker shows no provider filter. */
    providers?: PromptInputMenuOption[]
    /** The thinking levels of the chosen model; left out, the picker shows none. Read the chosen one from `v-model:modeKey`. */
    modes?: PromptInputMenuOption[]
    /** The projects or workloads the composer can scope a conversation to; left out, the composer has no context picker. Read the chosen one from `v-model:contextKey`. */
    contexts?: PromptInputMenuOption[]
    /** The response speeds at the foot of the model picker (Standard, Fast), one chosen at a time; left out, none show. Read the chosen one from `v-model:speedKey`. */
    speeds?: PromptInputMenuOption[]
    /** The on/off buttons at the foot of the model picker (Ultracode); left out, none show. Read the ones turned on from `v-model:toggleKeys`. */
    toggles?: PromptInputMenuOption[]
    /** The access modes at the foot of the model picker, or under the composer with no `models`; left out, the composer has no access picker. Read the chosen one from `v-model:accessKey`. */
    accessModes?: PromptInputMenuOption[]
    /** The tools the composer turns on (web search, deep research); left out, it offers none. Read the turned-on ones from `v-model:toolKeys`. */
    toolOptions?: PromptInputMenuOption[]
    /** The workload the page behind the drawer shows; left out, the page says the workload was not found. */
    workload?: AiChatDrawerWorkload
    /** Copy that replaces the English defaults, key by key. */
    labels?: AiChatDrawerLabels
  }

  const props = withDefaults(defineProps<AiChatDrawerProps>(), {
    messages: () => [],
    suggestions: () => [],
    followUps: undefined,
    loading: false,
    error: '',
    tools: () => ({}),
    interrupts: () => [],
    interruptErrors: () => [],
    queue: undefined,
    moreMessages: false,
    loadingMore: false,
    connection: 'connected',
    resuming: false,
    hydrating: false,
    sessionGenerating: false,
    attachable: true,
    voice: true,
    accept: 'image/*,application/pdf',
    maxFiles: 4,
    maxFileSize: 10485760,
    resolveAppUrl: undefined,
    models: () => [],
    providers: () => [],
    modes: () => [],
    contexts: () => [],
    toolOptions: () => [],
    speeds: () => [],
    toggles: () => [],
    accessModes: () => [],
    workload: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    send: [event: MouseEvent | KeyboardEvent, content: AiChatSendContent]
    stop: [event: MouseEvent]
    'voice-start': [event: MouseEvent]
    retry: [event: MouseEvent | KeyboardEvent, message: AiChatMessage]
    share: [event: MouseEvent | KeyboardEvent, message: AiChatMessage]
    branch: [event: MouseEvent | KeyboardEvent, message: AiChatMessage]
    edit: [event: MouseEvent | KeyboardEvent, message: AiChatMessage, text: string]
    'version-change': [messages: AiChatMessage[]]
    'new-chat': [event: MouseEvent]
    feedback: [
      value: ChatMessageFeedbackValue | null,
      message: AiChatMessage,
      reason?: FeedbackReasonDialogPayload
    ]
    approve: [event: MouseEvent, call: AiChatToolCallPart, input?: unknown]
    deny: [event: MouseEvent, call: AiChatToolCallPart]
    'remove-queued': [event: MouseEvent, item: AiChatQueuedMessage]
    'app-message': [
      message: McpAppFrameMessage,
      part: AiChatUiResourcePart,
      reply: (message: McpAppFrameMessage) => void
    ]
    'load-more': [event: Event]
    'answer-interrupt': [event: Event, interrupt: AiChatInterrupt, value: AiChatAnswer]
    'answer-tool': [event: Event, answer: AiChatToolAnswer]
    'retry-interrupts': [event: MouseEvent]
  }>()

  /** Whether the assistant drawer is open; Agent opens it and its close button closes it. */
  const open = defineModel<boolean>('open', { default: true })
  /** The conversation covers the whole screen instead of the drawer; the button in the header and Escape switch it back. */
  const fullScreen = defineModel<boolean>('fullScreen', { default: false })
  /** The model chosen in the composer, one of `models`. */
  const modelKey = defineModel<string>('modelKey', { default: '' })
  /** The thinking level chosen in the composer, one of `modes`. */
  const modeKey = defineModel<string>('modeKey', { default: 'medium' })
  /** The project or workload chosen in the composer footer, one of `contexts`. */
  const contextKey = defineModel<string>('contextKey', { default: '' })
  /** The tools turned on in the composer, in `toolOptions` order; pass them to `sendMessage` as `{ body: { tools } }`. */
  const toolKeys = defineModel<string[]>('toolKeys', { default: () => [] })
  /** The access mode chosen in the model picker's footer, one of `accessModes`. */
  const accessKey = defineModel<string>('accessKey', { default: 'full' })
  /** The response speed chosen at the foot of the model picker, one of `speeds`. */
  const speedKey = defineModel<string>('speedKey', { default: 'standard' })
  /** The values of `toggles` turned on in the model picker's footer. */
  const toggleKeys = defineModel<string[]>('toggleKeys', { default: () => [] })
  /** The models starred as favorites in the model picker. */
  const favoriteKeys = defineModel<string[]>('favoriteKeys', { default: () => [] })
  /** A voice conversation is on: set by Start voice conversation and cleared by End; the app runs the audio session and may end it. */
  const voiceActive = defineModel<boolean>('voiceActive', { default: false })

  defineSlots<{
    /** Your own view of a tool's result, shown under the call's row, such as a StatTile or a Chart; render nothing for tools you leave to the row. */
    tool?(props: AiChatToolView): unknown
    /** Your own view of a structured answer, in place of its JSON; `data` is the partial object while it streams. */
    structured?(props: AiChatStructuredView): unknown
  }>()

  const { formatDate } = useLocale()
  const copy = computed<ChatDrawerCopy>(() => ({ ...CHAT_DRAWER_COPY, ...props.labels }))
  const versions = useAiChatVersions(() => props.messages)

  const wide = useMediaQuery('(min-width: 64rem)', true)
  const bodyEl = ref<HTMLElement | null>(null)
  const { expandable, covering } = useDrawerFullScreen(fullScreen, open, bodyEl)

  const prompt = ref('')
  const files = ref<PromptInputFile[]>([])
  const composerEl = ref<InstanceType<typeof DrawerChatComposer> | null>(null)
  const stoppedIds = ref<Set<string>>(new Set())
  const answers = ref<Record<string, AiChatAnswer>>({})

  const turns = computed(() =>
    props.messages.filter((message) => message.role === 'user' || message.role === 'assistant')
  )
  const chatTools = useAiChatTools({
    turns: () => turns.value,
    interrupts: () => props.interrupts,
    tools: () => props.tools,
    onAnswerInterrupt: (event, interrupt, value) =>
      emit('answer-interrupt', event, interrupt, value),
    onAnswerTool: (event, answer) => emit('answer-tool', event, answer),
    onApprove: (event, call, input) => emit('approve', event, call, input),
    onDeny: (event, call) => emit('deny', event, call)
  })
  const composerModels = useModelBindings({ modelValue: prompt, files, modelKey, toolKeys })
  const settingModels = useModelBindings({ modeKey, contextKey, accessKey, speedKey })
  const toggleModels = useModelBindings({ toggleKeys, favoriteKeys, voiceActive })
  const askTitle = computed(() => {
    const context = props.contexts.find((option) => option.value === contextKey.value)
    return context ? copy.value.askAbout(context.label) : copy.value.askAnything
  })
  const { last, failure, waiting, state, lastAnswer, statusOf, stopped } = useAiChatTurnStatus({
    turns,
    loading: () => props.loading,
    error: () => props.error,
    interruptedText: () => copy.value.connectionInterrupted,
    stoppedIds
  })
  const queueable = computed(() => props.queue !== undefined)
  const queued = computed(() => (props.queue ?? []).map(queueItemOf))
  const retryable = computed(() => props.interruptErrors.some((error) => error.retryable !== false))

  function timeOf(turn: AiChatMessage): string {
    return turn.createdAt ? formatDate(turn.createdAt, { hour: '2-digit', minute: '2-digit' }) : ''
  }

  useDrawerComposerFocus(composerEl, () => props.loading, open)

  async function send(event: MouseEvent | KeyboardEvent, text: string) {
    const attached = files.value
    const picked = attached.flatMap((item) => (item.file instanceof File ? [item.file] : []))
    if ((!text.trim() && !picked.length) || (state.value !== 'ready' && !queueable.value)) return
    prompt.value = ''
    files.value = []
    let content: AiChatSendContent
    try {
      content = await contentOf(text, picked)
    } catch {
      prompt.value = text
      files.value = attached
      return
    }
    emit('send', event, content)
  }

  function sendSuggestion(event: MouseEvent | KeyboardEvent, text: string) {
    if (!text.trim() || (state.value !== 'ready' && !queueable.value)) return
    emit('send', event, text)
  }

  function stop(event: MouseEvent) {
    if (props.loading && last.value?.role === 'assistant') stoppedIds.value.add(last.value.id)
    emit('stop', event)
  }

  function newChat(event: MouseEvent) {
    prompt.value = ''
    files.value = []
    stoppedIds.value.clear()
    answers.value = {}
    chatTools.reset()
    versions.clear()
    emit('new-chat', event)
  }

  function removeQueued(event: MouseEvent, id: string) {
    const item = props.queue?.find((entry) => entry.id === id)
    if (item) emit('remove-queued', event, item)
  }
</script>

<template>
  <div
    data-block="ai/ai-chat-drawer"
    :data-drawer-open="open || null"
    class="w-full lg:data-drawer-open:pe-[max(30vw,var(--container-md))]"
  >
    <WorkloadOverview
      :open="open"
      :workload="workload"
      :labels="labels"
      @open="open = true"
    />

    <Drawer
      v-model:open="open"
      side="end"
      size="medium"
      :modal="!wide"
      :full-screen="covering"
      :dismissible="!covering"
    >
      <DrawerContent>
        <div
          ref="bodyEl"
          class="flex min-h-0 flex-1 flex-col"
        >
          <DrawerChatHeader
            v-model:full-screen="fullScreen"
            :expandable="expandable"
            :empty="!turns.length"
            :labels="labels"
            @new-chat="newChat"
          />
          <div
            class="flex min-h-0 flex-1 flex-col [--conversation-composer-fade:var(--bg-surface)]"
          >
            <Conversation
              :aria-label="copy.conversation"
              :more-messages="moreMessages"
              :loading-more="loadingMore"
              @load-more="emit('load-more', $event)"
            >
              <DrawerChatStart
                v-if="!turns.length"
                :hydrating="hydrating"
                :starters="suggestions"
                :title="askTitle"
                :labels="labels"
                @select="(event, item) => sendSuggestion(event, item.label)"
              />
              <AiChatTurn
                v-for="turn in turns"
                :key="turn.id"
                v-model:answers="answers"
                :turn="turn"
                :messages="messages"
                :status="statusOf(turn)"
                :time="timeOf(turn)"
                :failure="failure"
                :tools="tools"
                :busy="loading && turn === last"
                :ready="state === 'ready'"
                :stopped="stopped(turn)"
                :chat-tools="chatTools"
                :resolve-app-url="resolveAppUrl"
                :versions="versions"
                :labels="labels"
                @retry="emit('retry', $event, turn)"
                @rate="(value, reason) => emit('feedback', value, turn, reason)"
                @share="(event) => emit('share', event, turn)"
                @branch="(event) => emit('branch', event, turn)"
                @edit-prompt="(event, text) => emit('edit', event, turn, text)"
                @version-change="(next) => emit('version-change', next)"
                @app-message="(message, part, reply) => emit('app-message', message, part, reply)"
              >
                <template #tool="scope">
                  <slot
                    name="tool"
                    v-bind="scope"
                  />
                </template>
                <template #structured="scope">
                  <slot
                    name="structured"
                    v-bind="scope"
                  />
                </template>
              </AiChatTurn>
              <ChatMessage
                v-if="waiting && last"
                :status="failure ? 'error' : 'pending'"
                :error-message="failure || undefined"
                @retry="emit('retry', $event, last)"
              />
              <SuggestionGroup
                v-if="lastAnswer && followUps?.length"
                :items="followUps"
                :aria-label="copy.followUps"
                @select="(event, item) => sendSuggestion(event, item.label)"
              />
              <template #composer>
                <AiChatConnectionStatus
                  :connection="connection"
                  :resuming="resuming"
                  :session-generating="sessionGenerating"
                  :loading="loading"
                  :labels="labels"
                />
                <Alert
                  v-if="interruptErrors.length"
                  severity="danger"
                  size="small"
                  :title="copy.answerNotSent"
                  :action-label="retryable ? copy.retry : ''"
                  @action="emit('retry-interrupts', $event)"
                >
                  {{ interruptErrorText(interruptErrors) }}
                </Alert>
                <PromptQueue
                  :items="queued"
                  @remove="(event, item) => removeQueued(event, item.id)"
                />
                <DrawerChatComposer
                  ref="composerEl"
                  v-bind="{ ...composerModels, ...settingModels, ...toggleModels }"
                  :state="state"
                  :queueable="queueable"
                  :hydrating="hydrating"
                  :empty="!turns.length"
                  :accept="accept"
                  :max-files="maxFiles"
                  :max-file-size="maxFileSize"
                  :attachable="attachable"
                  :voice="voice"
                  :models="models"
                  :providers="providers"
                  :modes="modes"
                  :contexts="contexts"
                  :speeds="speeds"
                  :toggles="toggles"
                  :access-modes="accessModes"
                  :tools="toolOptions"
                  :placeholder="askTitle"
                  :labels="labels"
                  @submit="send"
                  @stop="stop"
                  @voice-start="emit('voice-start', $event)"
                />
              </template>
            </Conversation>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  </div>
</template>
