<script setup lang="ts">
  import type { ChatMessageFeedbackValue } from '@aziontech/ui/chat-message'
  import Conversation from '@aziontech/ui/conversation'
  import type { FeedbackReasonDialogPayload } from '@aziontech/ui/feedback-reason-dialog'
  import { type McpAppFrameMessage, type McpAppFrameResource } from '@aziontech/ui/mcp-app-frame'
  import type { PromptInputFile, PromptInputMenuOption } from '@aziontech/ui/prompt-input'
  import type { SuggestionGroupItem } from '@aziontech/ui/suggestion-group'
  import { useAiChatTools } from '@aziontech/ui/use-ai-chat-tools'
  import { useAiChatTurnStatus } from '@aziontech/ui/use-ai-chat-turn-status'
  import { useAiChatVersions } from '@aziontech/ui/use-ai-chat-versions'
  import { useLocale } from '@aziontech/ui/use-locale'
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
    type AiChatUiResourcePart
  } from '@aziontech/ui/utils/ai-chat'
  import { computed, ref, useSlots, watch } from 'vue'

  import { useChatComposerBindings } from './composables/use-chat-composer-bindings'
  import { useChatSend } from './composables/use-chat-send'
  import { useComposerFocus } from './composables/use-composer-focus'
  import type { AiChatArtifact } from './lib/ai-chat-artifacts'
  import { historyPropsOf } from './lib/ai-chat-bindings'
  import { AI_CHAT_COPY, type AiChatCopy } from './lib/ai-chat-copy'
  import { turnTime } from './lib/ai-chat-failure'
  import type { AiChatProject, AiChatThread } from './lib/ai-chat-history'
  import AiChatArtifactCards from './parts/ai-chat-artifact-cards.vue'
  import AiChatComposer from './parts/ai-chat-composer.vue'
  import AiChatHeader, { type AiChatHeaderAction } from './parts/ai-chat-header.vue'
  import AiChatHistory from './parts/ai-chat-history.vue'
  import AiChatSkeleton from './parts/ai-chat-skeleton.vue'
  import AiChatSplit from './parts/ai-chat-split.vue'
  import AiChatStart from './parts/ai-chat-start.vue'
  import AiChatThreadEnd from './parts/ai-chat-thread-end.vue'
  import AiChatTurn from './parts/ai-chat-turn.vue'

  export type { AiChatArtifact, AiChatProject, AiChatThread }

  /** Copy that replaces the English defaults, key by key. */
  export type AiChatLabels = Partial<AiChatCopy>

  export interface AiChatProps {
    /** The conversation, oldest first, as TanStack AI's `useChat` returns `messages`. Empty, the empty state renders. */
    messages?: ReadonlyArray<AiChatMessage>
    /** Starter prompts under the empty state. Left out, none show. */
    suggestions?: SuggestionGroupItem[]
    /** Follow-up questions shown under the last finished response. */
    followUps?: SuggestionGroupItem[]
    /** The documents the assistant wrote, each with its versions; the card shows under the message that wrote it and the document opens in the side panel. */
    artifacts?: AiChatArtifact[]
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
    /** An empty composer shows the round Start voice conversation control in place of Send; it emits `voice-start` and the app owns the audio session. */
    voice?: boolean
    /** The files the reader may attach, in the native accept syntax. */
    accept?: string
    /** Most files attached to one message. */
    maxFiles?: number
    /** Largest file in bytes. */
    maxFileSize?: number
    /** Turns a widget's resource into a trusted https address when it has no inline HTML; left out, only inline widgets show. */
    resolveAppUrl?: (resource: McpAppFrameResource) => string | Promise<string>
    /** The models the composer picks from; left out, the composer has no model picker. Read the chosen one from `v-model:modelKey`. */
    models?: PromptInputMenuOption[]
    /** The makers of `models`, with their marks; each model names its own in `provider`. Left out, the picker shows no provider filter. */
    providers?: PromptInputMenuOption[]
    /** The tools the composer turns on (web search, deep research); left out, it offers none. Read the turned-on ones from `v-model:toolKeys`. */
    toolOptions?: PromptInputMenuOption[]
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
    /** The conversations the history lists; left out, the history is empty. */
    threads?: AiChatThread[]
    /** The projects the history groups conversations under; left out, there are none. */
    projects?: AiChatProject[]
    /** Reference time the history groups by (Today, Yesterday); left out, the current time. */
    now?: string | number | Date
    /** Shows the conversation history panel and its header toggles; false leaves them out, for an app that keeps the history elsewhere. */
    history?: boolean
    /** Copy that replaces the English defaults, key by key. */
    labels?: AiChatLabels
  }

  const props = withDefaults(defineProps<AiChatProps>(), {
    messages: () => [],
    suggestions: () => [],
    followUps: undefined,
    artifacts: () => [],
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
    toolOptions: () => [],
    modes: () => [],
    contexts: () => [],
    speeds: () => [],
    toggles: () => [],
    accessModes: () => [],
    threads: () => [],
    projects: () => [],
    now: undefined,
    history: true,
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
    'share-chat': [event: MouseEvent | KeyboardEvent, key: string | null]
    'rename-chat': [event: MouseEvent | KeyboardEvent, key: string | null]
    'archive-chat': [event: MouseEvent | KeyboardEvent, key: string | null]
    'remove-chat': [event: MouseEvent | KeyboardEvent, key: string | null]
    'snooze-chat': [event: MouseEvent | KeyboardEvent, key: string]
    'settle-chat': [event: MouseEvent | KeyboardEvent, key: string]
    'discard-chat': [event: MouseEvent | KeyboardEvent, key: string]
    'create-project': [event: MouseEvent, project: AiChatProject]
    'pin-project': [event: MouseEvent, key: string]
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

  const activeKey = defineModel<string | null>('activeKey', { default: null })
  /** The document open in the side panel, one of `artifacts`; null closes the panel. */
  const artifactKey = defineModel<string | null>('artifactKey', { default: null })
  /** The model chosen in the composer, one of `models`; pass it to `sendMessage` as `{ body: { model } }`. */
  const modelKey = defineModel<string>('modelKey', { default: '' })
  /** The tools turned on in the composer, in `toolOptions` order; pass them to `sendMessage` as `{ body: { tools } }`. */
  const toolKeys = defineModel<string[]>('toolKeys', { default: () => [] })
  /** The thinking level chosen in the model picker, one of `modes`. */
  const modeKey = defineModel<string>('modeKey', { default: 'medium' })
  /** The project or workload chosen in the composer footer, one of `contexts`. */
  const contextKey = defineModel<string>('contextKey', { default: '' })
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
    /** Content after an assistant response, such as the card of a file it produced. */
    'turn-end'?(props: { turn: AiChatMessage }): unknown
    /** Your own side pane in place of the document panel, given as a Resizable handle and pane. */
    canvas?(): unknown
    /** Your own view of a tool's result, shown under the call's row, such as a StatTile or a Chart; render nothing for tools you leave to the row. */
    tool?(props: AiChatToolView): unknown
    /** Your own view of a structured answer, in place of its JSON; `data` is the partial object while it streams. */
    structured?(props: AiChatStructuredView): unknown
  }>()

  const slots = useSlots()
  const copy = computed<AiChatCopy>(() => ({ ...AI_CHAT_COPY, ...props.labels }))
  const { formatDate } = useLocale()
  const versions = useAiChatVersions(() => props.messages)

  const prompt = ref('')
  const files = ref<PromptInputFile[]>([])
  const { send, sendSuggestion } = useChatSend({
    prompt,
    files,
    ready: () => state.value === 'ready' || queueable.value,
    onSend: (event, content, typed) => {
      refocusAfterWelcome(typed)
      emit('send', event, content)
    }
  })
  const splitEl = ref<InstanceType<typeof AiChatSplit> | null>(null)
  const composerEl = ref<InstanceType<typeof AiChatComposer> | null>(null)
  const stoppedIds = ref<Set<string>>(new Set())
  const answers = ref<Record<string, AiChatAnswer>>({})
  const historyPanel = ref(true)
  const historyDrawer = ref(false)

  const turns = computed(() =>
    props.messages.filter((message) => message.role === 'user' || message.role === 'assistant')
  )
  const chatTools = useAiChatTools({
    turns: () => turns.value,
    interrupts: () => props.interrupts,
    tools: () => props.tools,
    onAnswerInterrupt: (event, item, value) => emit('answer-interrupt', event, item, value),
    onAnswerTool: (event, answer) => emit('answer-tool', event, answer),
    onApprove: (event, call, input) => emit('approve', event, call, input),
    onDeny: (event, call) => emit('deny', event, call)
  })
  const queueable = computed(() => props.queue !== undefined)
  const welcome = computed(() => !turns.value.length && !props.hydrating)
  const { last, failure, waiting, state, lastAnswer, statusOf, stopped } = useAiChatTurnStatus({
    turns,
    loading: () => props.loading,
    error: () => props.error,
    interruptedText: () => copy.value.connectionInterrupted,
    stoppedIds
  })
  const typed = { modelValue: prompt, files, modelKey, toolKeys, modeKey, contextKey }
  const bound = { ...typed, accessKey, speedKey, toggleKeys, favoriteKeys, voiceActive }
  const { composer } = useChatComposerBindings({ props, state, queueable, models: bound })

  const { refocusAfterWelcome } = useComposerFocus(composerEl, () => props.loading, welcome)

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
    activeKey.value = null
    emit('new-chat', event)
  }

  function openChat(key: string | null) {
    if (key !== activeKey.value) versions.clear()
    activeKey.value = key
  }

  watch(activeKey, (_key, before) => {
    if (before !== null) versions.clear()
  })

  function onChatAction(event: MouseEvent | KeyboardEvent, action: AiChatHeaderAction) {
    if (action === 'share') emit('share-chat', event, activeKey.value)
    else if (action === 'rename') emit('rename-chat', event, activeKey.value)
    else if (action === 'archive') emit('archive-chat', event, activeKey.value)
    else emit('remove-chat', event, activeKey.value)
  }

  function removeQueued(event: MouseEvent, id: string) {
    const item = props.queue?.find((entry) => entry.id === id)
    if (item) emit('remove-queued', event, item)
  }
</script>

<template>
  <section
    data-block="ai/ai-chat"
    aria-labelledby="ai-chat-title"
    data-layout-fill
    class="flex min-h-0 w-full grow basis-0 [--conversation-scroll-top:--spacing(16)]"
  >
    <AiChatHistory
      v-if="history"
      :model-value="activeKey"
      v-model:drawer-open="historyDrawer"
      v-bind="historyPropsOf(props)"
      :panel-open="historyPanel"
      @update:model-value="openChat"
      @create="newChat"
      @snooze="(event, key) => emit('snooze-chat', event, key)"
      @settle="(event, key) => emit('settle-chat', event, key)"
      @discard="(event, key) => emit('discard-chat', event, key)"
      @create-project="(event, project) => emit('create-project', event, project)"
      @pin-project="(event, key) => emit('pin-project', event, key)"
    />
    <AiChatSplit
      ref="splitEl"
      v-model:artifact-key="artifactKey"
      :artifacts="artifacts"
      :labels="labels"
    >
      <AiChatHeader
        :empty="!turns.length"
        :history-open="history ? historyPanel : null"
        :conversation-key="activeKey"
        :threads="threads"
        :labels="labels"
        @new-chat="newChat"
        @open-history="historyDrawer = true"
        @toggle-history="historyPanel = !historyPanel"
        @action="onChatAction"
      />
      <AiChatStart
        v-if="welcome"
        :starters="suggestions"
        :labels="labels"
        @select="(event, item) => sendSuggestion(event, item.label)"
      >
        <AiChatComposer
          ref="composerEl"
          v-bind="composer"
          @submit="send"
          @stop="stop"
          @voice-start="emit('voice-start', $event)"
          @retry-interrupts="emit('retry-interrupts', $event)"
          @remove-queued="removeQueued"
        />
      </AiChatStart>
      <Conversation
        v-else
        :aria-label="copy.conversation"
        :more-messages="moreMessages"
        :loading-more="loadingMore"
        @load-more="emit('load-more', $event)"
      >
        <div
          aria-hidden="true"
          class="h-(--spacing-lg) shrink-0 max-md:h-12"
        />
        <AiChatSkeleton
          v-if="!turns.length"
          :labels="labels"
        />
        <AiChatTurn
          v-for="turn in turns"
          :key="turn.id"
          v-model:answers="answers"
          :turn="turn"
          :messages="messages"
          :status="statusOf(turn)"
          :time="turnTime(turn, formatDate)"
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
          <template #end>
            <AiChatArtifactCards
              :artifacts="artifacts"
              :turn="turn"
              :labels="labels"
              @open="(event, key, version) => splitEl?.open(event, key, version)"
            />
            <slot
              name="turn-end"
              :turn="turn"
            />
          </template>
          <template #tool="view">
            <slot
              name="tool"
              v-bind="view"
            />
          </template>
          <template #structured="view">
            <slot
              name="structured"
              v-bind="view"
            />
          </template>
        </AiChatTurn>
        <AiChatThreadEnd
          :waiting="waiting && Boolean(last)"
          :failure="failure"
          :follow-ups="lastAnswer ? followUps : []"
          :labels="labels"
          @retry="(event) => last && emit('retry', event, last)"
          @select="(event, item) => sendSuggestion(event, item.label)"
        />
        <template #composer>
          <AiChatComposer
            ref="composerEl"
            v-bind="composer"
            @submit="send"
            @stop="stop"
            @voice-start="emit('voice-start', $event)"
            @retry-interrupts="emit('retry-interrupts', $event)"
            @remove-queued="removeQueued"
          />
        </template>
      </Conversation>
      <template
        v-if="slots.canvas"
        #canvas
      >
        <slot name="canvas" />
      </template>
    </AiChatSplit>
  </section>
</template>
