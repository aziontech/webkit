<script setup lang="ts">
  import AgentQuestion from '@aziontech/ui/agent-question'
  import Alert from '@aziontech/ui/alert'
  import Button from '@aziontech/ui/button'
  import ChatMessage, { type ChatMessageStatus } from '@aziontech/ui/chat-message'
  import CodeBlock from '@aziontech/ui/code-block'
  import Conversation from '@aziontech/ui/conversation'
  import ImageGallery from '@aziontech/ui/image-gallery'
  import type { PromptInputMenuOption, PromptInputStatus } from '@aziontech/ui/prompt-input'
  import StreamingResponse from '@aziontech/ui/streaming-response'
  import ToolApproval from '@aziontech/ui/tool-approval'
  import ToolCall from '@aziontech/ui/tool-call'
  import { useLocale } from '@aziontech/ui/use-locale'
  import { useModelBindings } from '@aziontech/ui/use-model-bindings'
  import {
    type AiChatAnswer,
    type AiChatInterrupt,
    type AiChatInterruptError,
    type AiChatMessage,
    type AiChatQuestion,
    type AiChatSendContent,
    type AiChatTool,
    type AiChatToolCallPart,
    answerInterrupt,
    approvalOf,
    hasAnswer,
    hasText,
    isQuestion,
    isToolCallPart,
    isToolResultPart,
    json,
    needsApproval,
    parsesAsJson,
    questionOf,
    resolveInterrupt,
    segmentsOf,
    skipInterrupt,
    structuredOf,
    textOf,
    toolContentOf,
    toolStatusOf
  } from '@aziontech/ui/utils/ai-chat'
  import { computed, ref } from 'vue'

  import { ACTION_APPROVAL_COPY, type ActionApprovalCopy } from './ai-action-approval.action-approval-copy'
  import { sampleMessages, sampleTools } from './ai-action-approval.sample'
  import AiActionApprovalComposer from './ai-action-approval-composer.vue'

  /** Copy that replaces the English defaults, key by key. */
  export type AiActionApprovalLabels = Partial<ActionApprovalCopy>

  export interface AiActionApprovalProps {
    /** The conversation, oldest first, as TanStack AI's `useChat` returns `messages`. Left out, the sample deployment renders. */
    messages?: ReadonlyArray<AiChatMessage>
    /** The assistant is responding or an approved call runs, as `useChat` returns `isLoading`. */
    loading?: boolean
    /** Why the last response failed: a sentence, or the `error` of `useChat`, which shows the standard sentence. */
    error?: string | { message: string } | null
    /** How each tool reads, by tool name: the call's title, the approval question, its verb and whether it is irreversible. */
    tools?: Record<string, AiChatTool>
    /** Pending requests, as `useChat` returns `interrupts`; the approve button and Deny resolve the matching one, a generic one asks its question, and an unbound one asks it for the app to route. */
    interrupts?: ReadonlyArray<AiChatInterrupt>
    /** Why the decisions were not sent, as `useChat` returns `interruptErrors`; a retryable one offers Try again. */
    interruptErrors?: ReadonlyArray<AiChatInterruptError>
    /** The reader may attach images and PDFs (up to 4, 10 MB each) from the Attach control at the start of the composer; `send` then hands over the multimodal content `sendMessage` takes. */
    attachable?: boolean
    /** An empty composer shows Start voice conversation in place of Send; it emits `voice-start` and the app owns the audio session. */
    voice?: boolean
    /** The models the composer picks from; left out, the sample models show. Read the chosen one from `v-model:modelKey`. */
    models?: PromptInputMenuOption[]
    /** The effort modes of the chosen model; left out, the sample modes show. Read the chosen one from `v-model:modeKey`. */
    modes?: PromptInputMenuOption[]
    /** The projects the composer can scope a conversation to; left out, the sample projects show. Read the chosen one from `v-model:contextKey`. */
    contexts?: PromptInputMenuOption[]
    /** The tools the composer turns on; left out, the sample tools show. Read the turned-on ones from `v-model:toolKeys`. */
    toolOptions?: PromptInputMenuOption[]
    /** Copy that replaces the English defaults, key by key. */
    labels?: AiActionApprovalLabels
  }

  const props = withDefaults(defineProps<AiActionApprovalProps>(), {
    messages: undefined,
    loading: false,
    error: '',
    tools: undefined,
    interrupts: () => [],
    interruptErrors: () => [],
    attachable: true,
    voice: true,
    models: undefined,
    modes: undefined,
    contexts: undefined,
    toolOptions: undefined,
    labels: () => ({})
  })

  const emit = defineEmits<{
    approve: [event: MouseEvent, call: AiChatToolCallPart, input?: unknown]
    deny: [event: MouseEvent, call: AiChatToolCallPart]
    stop: [event: MouseEvent]
    retry: [event: MouseEvent, message: AiChatMessage]
    send: [event: MouseEvent | KeyboardEvent, content: AiChatSendContent]
    'answer-interrupt': [event: Event, interrupt: AiChatInterrupt, value: AiChatAnswer]
    'retry-interrupts': [event: MouseEvent]
    'voice-start': [event: MouseEvent]
  }>()

  /** The model chosen in the composer, one of `models`. */
  const modelKey = defineModel<string>('modelKey', { default: 'auto' })
  /** The effort mode chosen in the composer, one of `modes`. */
  const modeKey = defineModel<string>('modeKey', { default: 'medium' })
  /** The project chosen in the composer footer, one of `contexts`. */
  const contextKey = defineModel<string>('contextKey', { default: 'storefront' })
  /** The tools turned on in the composer, in `toolOptions` order. */
  const toolKeys = defineModel<string[]>('toolKeys', { default: () => [] })
  /** A voice conversation is on: set by Start voice conversation and cleared by End; the app runs the audio session and may end it. */
  const voiceActive = defineModel<boolean>('voiceActive', { default: false })
  const composerModels = useModelBindings({ modelKey, modeKey, contextKey, toolKeys, voiceActive })

  const { formatDate } = useLocale()

  const copy = computed<ActionApprovalCopy>(() => ({ ...ACTION_APPROVAL_COPY, ...props.labels }))

  const edits = ref<Record<string, string>>({})
  const answers = ref<Record<string, AiChatAnswer>>({})
  const settled = ref<Record<string, AiChatQuestion>>({})
  const routed = ref<Record<string, boolean>>({})

  const turns = computed(() =>
    (props.messages ?? sampleMessages).filter(
      (message) => message.role === 'user' || message.role === 'assistant'
    )
  )
  const toolLabels = computed(() => props.tools ?? (props.messages ? {} : sampleTools))
  const last = computed(() => turns.value[turns.value.length - 1])
  const failure = computed(() => {
    if (!props.error) return ''
    if (typeof props.error === 'string') return props.error
    return copy.value.connectionInterrupted
  })

  function statusOf(turn: AiChatMessage): ChatMessageStatus {
    if (turn.role === 'user' || turn !== last.value) return 'success'
    if (failure.value) return 'error'
    if (props.loading && !runs(turn)) return hasAnswer(turn) ? 'streaming' : 'pending'
    return 'success'
  }

  function runs(turn: AiChatMessage): boolean {
    return turn.parts.some(
      (part) =>
        isToolCallPart(part) &&
        ['running', 'streaming'].includes(toolStatusOf(part)) &&
        (!needsApproval(part) || approvalOf(part) === 'approved')
    )
  }

  function failedCall(turn: AiChatMessage): AiChatToolCallPart | undefined {
    const results = turn.parts.filter(isToolResultPart)
    return turn.parts.find(
      (part): part is AiChatToolCallPart =>
        isToolCallPart(part) &&
        toolStatusOf(
          part,
          results.find((result) => result.toolCallId === part.id)
        ) === 'error'
    )
  }

  function retryLabelOf(turn: AiChatMessage): string {
    const call = failedCall(turn)
    const verb = call ? toolOf(call).approveLabel : ''
    return verb ? copy.value.actionAgain(verb) : copy.value.retry
  }

  const state = computed<PromptInputStatus>(() => {
    if (!props.loading) return 'ready'
    return last.value?.role === 'assistant' && (hasAnswer(last.value) || runs(last.value))
      ? 'streaming'
      : 'pending'
  })

  function timeOf(turn: AiChatMessage): string {
    return turn.createdAt ? formatDate(turn.createdAt, { hour: '2-digit', minute: '2-digit' }) : ''
  }

  function toolOf(call: AiChatToolCallPart): AiChatTool {
    return toolLabels.value[call.name] ?? { title: '' }
  }

  function editOf(call: AiChatToolCallPart): string {
    return edits.value[call.id] ?? json(call.input ?? call.arguments)
  }

  function approve(event: MouseEvent, call: AiChatToolCallPart, text: string) {
    const edited =
      toolOf(call).editable && text !== json(call.input ?? call.arguments)
        ? (JSON.parse(text) as unknown)
        : undefined
    emit('approve', event, call, edited)
    resolveInterrupt(props.interrupts, call, true, edited)
  }

  function deny(event: MouseEvent, call: AiChatToolCallPart) {
    emit('deny', event, call)
    resolveInterrupt(props.interrupts, call, false)
  }

  const pendingQuestions = computed(() => props.interrupts.filter(isQuestion))
  const retryable = computed(() => props.interruptErrors.some((error) => error.retryable !== false))

  const questions = computed(() => {
    const live = pendingQuestions.value
      .map(questionOf)
      .map((question) =>
        !question.bound && routed.value[question.id]
          ? { ...question, status: 'running' as const }
          : question
      )
    const ids = new Set(live.map((question) => question.id))
    return [...live, ...Object.values(settled.value).filter((question) => !ids.has(question.id))]
  })

  function answer(event: Event, question: AiChatQuestion, value: AiChatAnswer) {
    const interrupt = pendingQuestions.value.find((item) => item.id === question.id)
    settled.value[question.id] = { ...question, status: 'success', error: '' }
    if (question.bound) {
      answerInterrupt(interrupt, value)
    } else {
      routed.value[question.id] = true
      if (interrupt) emit('answer-interrupt', event, interrupt, value)
    }
  }

  function skip(question: AiChatQuestion) {
    const interrupt = pendingQuestions.value.find((item) => item.id === question.id)
    settled.value[question.id] = { ...question, status: 'skipped', error: '' }
    skipInterrupt(interrupt)
  }
</script>

<template>
  <section
    data-block="ai/ai-action-approval"
    aria-labelledby="ai-approval-title"
    class="flex min-h-0 w-full grow basis-0 flex-col"
  >
    <header class="px-(--spacing-md) py-(--spacing-sm)">
      <h1
        id="ai-approval-title"
        class="text-label-md text-(--text-default)"
      >
        {{ copy.heading }}
      </h1>
    </header>
    <Conversation :aria-label="copy.conversation">
      <ChatMessage
        v-for="turn in turns"
        :key="turn.id"
        :from="turn.role === 'user' ? 'user' : 'assistant'"
        :status="statusOf(turn)"
        :timestamp="timeOf(turn)"
        :error-message="statusOf(turn) === 'error' ? failure : undefined"
        @retry="emit('retry', $event, turn)"
      >
        <template v-if="turn.role === 'user'">{{ textOf(turn, '\n') }}</template>
        <template v-else>
          <template
            v-for="segment in segmentsOf(turn)"
            :key="segment.key"
          >
            <StreamingResponse
              v-if="segment.type === 'text'"
              :content="segment.content"
              :streaming="statusOf(turn) === 'streaming'"
            />
            <template v-else-if="segment.type === 'tool'">
              <ToolApproval
                v-if="needsApproval(segment.call)"
                :title="
                  toolOf(segment.call).question ||
                  toolOf(segment.call).title ||
                  copy.runTool(segment.call.name)
                "
                :description="toolOf(segment.call).description"
                :approve-label="toolOf(segment.call).approveLabel"
                :variant="toolOf(segment.call).variant"
                :confirmation-phrase="toolOf(segment.call).confirmationPhrase"
                :status="approvalOf(segment.call)"
                :loading="loading && turn === last"
                :editable="toolOf(segment.call).editable"
                :invalid="toolOf(segment.call).editable && !parsesAsJson(editOf(segment.call))"
                :model-value="editOf(segment.call)"
                @update:model-value="(text) => (edits[segment.call.id] = text)"
                @approve="(event, text) => approve(event, segment.call, text)"
                @deny="deny($event, segment.call)"
              >
                <CodeBlock
                  v-if="
                    !toolOf(segment.call).editable &&
                    json(segment.call.input ?? segment.call.arguments)
                  "
                  :code="json(segment.call.input ?? segment.call.arguments)"
                  language="json"
                  :show-line-numbers="false"
                  show-label
                />
              </ToolApproval>
              <ToolCall
                v-if="!needsApproval(segment.call) || approvalOf(segment.call) !== 'pending'"
                :name="segment.call.name"
                :title="toolOf(segment.call).title"
                :status="toolStatusOf(segment.call, segment.result)"
              >
                <template
                  v-if="json(segment.call.input ?? segment.call.arguments)"
                  #input
                >
                  <CodeBlock
                    :code="json(segment.call.input ?? segment.call.arguments)"
                    language="json"
                    :show-line-numbers="false"
                    show-label
                  />
                </template>
                <template
                  v-if="
                    !segment.result?.error &&
                    segment.call.output === undefined &&
                    toolContentOf(segment.result?.content)
                  "
                  #output
                >
                  <p
                    v-if="toolContentOf(segment.result?.content)?.text"
                    class="whitespace-pre-line text-body-sm text-(--text-default)"
                  >
                    {{ toolContentOf(segment.result?.content)?.text }}
                  </p>
                  <ImageGallery
                    v-if="toolContentOf(segment.result?.content)?.images.length"
                    :items="toolContentOf(segment.result?.content)?.images ?? []"
                  />
                </template>
                <template
                  v-else-if="
                    json(segment.result?.error || segment.call.output || segment.result?.content)
                  "
                  #output
                >
                  <CodeBlock
                    :code="
                      json(segment.result?.error || segment.call.output || segment.result?.content)
                    "
                    language="json"
                    :show-line-numbers="false"
                    show-label
                  />
                </template>
              </ToolCall>
            </template>
            <template v-else-if="segment.type === 'structured'">
              <Alert
                v-if="segment.part.status === 'error'"
                severity="danger"
                size="small"
                :title="copy.structuredFailed"
              >
                {{ segment.part.errorMessage || copy.structuredMismatch }}
              </Alert>
              <CodeBlock
                v-else-if="structuredOf(segment.part)"
                :code="structuredOf(segment.part)"
                language="json"
                :show-line-numbers="false"
                show-label
                :aria-busy="segment.part.status === 'streaming' || undefined"
              />
            </template>
          </template>
        </template>
        <template
          v-if="
            turn.role === 'assistant' &&
            hasText(turn) &&
            statusOf(turn) === 'success' &&
            !(loading && turn === last)
          "
          #actions
        >
          <ChatMessage.Actions
            copyable
            show-read-aloud
            :copy-text="textOf(turn)"
            :read-aloud-text="textOf(turn)"
          >
            <Button
              v-if="turn === last && failedCall(turn)"
              :label="retryLabelOf(turn)"
              variant="outline"
              size="small"
              icon="az az-refresh"
              @click="emit('retry', $event, turn)"
            />
          </ChatMessage.Actions>
        </template>
      </ChatMessage>
      <ChatMessage
        v-if="questions.length"
        from="assistant"
      >
        <AgentQuestion
          v-for="question in questions"
          :key="question.id"
          v-model="answers[question.id]"
          :title="question.title"
          :type="question.options.length ? 'choice' : 'text'"
          :options="question.options"
          :status="question.status"
          :error="question.error"
          :skippable="question.bound"
          @submit="(event, value) => answer(event, question, value)"
          @skip="skip(question)"
        />
      </ChatMessage>
      <template #composer>
        <AiActionApprovalComposer
          v-bind="composerModels"
          :state="state"
          :options="{ models, modes, contexts, tools: toolOptions }"
          :voice="voice"
          :attachable="attachable"
          :interrupt-errors="interruptErrors"
          :retryable="retryable"
          :labels="labels"
          @send="(event, content) => emit('send', event, content)"
          @stop="emit('stop', $event)"
          @voice-start="emit('voice-start', $event)"
          @retry-interrupts="emit('retry-interrupts', $event)"
        />
      </template>
    </Conversation>
  </section>
</template>
