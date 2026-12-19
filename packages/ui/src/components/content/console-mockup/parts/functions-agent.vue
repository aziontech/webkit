<script setup lang="ts">
  import { curve, duration } from '@aziontech/theme/animations'
  import {
    type ComponentPublicInstance,
    computed,
    onMounted,
    onScopeDispose,
    ref,
    shallowRef
  } from 'vue'

  import { useTranslate } from '../../../../composables/use-translate'
  import { consoleMockup } from '../../../../locales/console-mockup/en'
  import ChatMessage from '../../../ai/chat-message/chat-message.vue'
  import PromptInput from '../../../ai/prompt-input/prompt-input.vue'
  import ToolCall from '../../../ai/tool-call/tool-call.vue'
  import KeyValueList from '../../key-value-list/index'
  import { useMockupMotion } from '../composables/use-mockup-motion'
  import { typeInto, useSceneScript } from '../composables/use-scene-script'
  import { agentTranscript, type AgentTranscriptEntry } from '../lib/functions-start'
  import { AGENT_CLIENTS } from '../lib/sample-functions-start'

  defineOptions({ name: 'FunctionsAgent' })

  const { t } = useTranslate({ consoleMockup })

  interface Props {
    /** Whether this transcript is the one showing; it plays only while it is. */
    active?: boolean
    /** Mark of the coding agent the transcript runs in. */
    client?: string
    /** Holds the transcript on its last entry; unset follows the reduced-motion preference. */
    paused?: boolean
  }

  const props = withDefaults(defineProps<Props>(), {
    active: true,
    client: 'claude',
    paused: undefined
  })

  const rootEl = ref<HTMLElement | null>(null)
  const windowEl = ref<HTMLElement | null>(null)
  const trackEl = ref<ComponentPublicInstance | null>(null)
  const shown = shallowRef<AgentTranscriptEntry[]>([])
  const draft = ref('')
  const heights = ref({ window: 0, track: 0 })
  const glide = ref(false)

  const { still: reduced } = useMockupMotion()

  let observer: globalThis.ResizeObserver | null = null

  const agent = computed(
    () => AGENT_CLIENTS.find((entry) => entry.mark === props.client) ?? AGENT_CLIENTS[0]
  )

  const trackStyle = computed(() => ({
    translate: `0 ${-Math.max(0, heights.value.track - heights.value.window)}px`,
    transition:
      reduced.value || !glide.value
        ? 'none'
        : `translate ${duration['moderate-02']} ${curve['productive-entrance']}`
  }))

  const trackElement = () => trackEl.value?.$el as HTMLElement | undefined

  const measure = () => {
    heights.value = {
      window: windowEl.value?.offsetHeight ?? 0,
      track: trackElement()?.offsetHeight ?? 0
    }
  }

  onMounted(() => {
    if (typeof globalThis.ResizeObserver !== 'function') return
    observer = new globalThis.ResizeObserver(measure)
    if (windowEl.value) observer.observe(windowEl.value)
    const track = trackElement()
    if (track) observer.observe(track)
    measure()
  })

  onScopeDispose(() => observer?.disconnect())

  const push = (entry: AgentTranscriptEntry) => {
    glide.value = true
    shown.value = [...shown.value, entry]
  }

  const rewrite = (entry: AgentTranscriptEntry) => {
    shown.value = [...shown.value.slice(0, -1), entry]
  }

  const transcript = computed(() => agentTranscript(t))

  useSceneScript(rootEl, {
    active: () => props.active,
    paused: () => props.paused,
    reset: () => {
      glide.value = false
      shown.value = []
      draft.value = transcript.value[0]?.text ?? ''
    },
    settle: () => {
      glide.value = false
      shown.value = transcript.value
      draft.value = ''
    },
    play: async (wait) => {
      const [prompt, ...replies] = transcript.value
      if (!prompt) return
      draft.value = ''
      push(prompt)
      await wait(900)
      for (const entry of replies) {
        if (entry.kind === 'tool') {
          push({ ...entry, status: 'running' })
          await wait(entry.status === 'preview' ? 900 : 700)
          rewrite(entry)
          await wait(entry.status === 'preview' ? 900 : 380)
          continue
        }
        const user = entry.kind === 'user'
        push({ ...entry, text: '' })
        await typeInto(wait, entry.text ?? '', (text) => rewrite({ ...entry, text }), {
          step: user ? 3 : 4,
          every: user ? 30 : 24
        })
        await wait(user ? 900 : 420)
      }
    }
  })

  const toolName = (entry: AgentTranscriptEntry) => entry.tool ?? ''

  const toolTitle = (entry: AgentTranscriptEntry) =>
    entry.status === 'preview'
      ? t('consoleMockup.dryRunOf', { action: entry.action ?? '' })
      : (entry.action ?? '')

  const toolStatus = (entry: AgentTranscriptEntry) =>
    entry.status === 'running' ? 'running' : 'success'
</script>

<template>
  <div
    ref="rootEl"
    class="flex h-full min-w-0 flex-col gap-(--spacing-md)"
  >
    <div
      ref="windowEl"
      class="min-h-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_24%)] [mask-mode:alpha]"
    >
      <TransitionGroup
        ref="trackEl"
        tag="ol"
        enter-from-class="opacity-0!"
        :style="trackStyle"
        class="m-0 flex list-none flex-col gap-(--spacing-lg) p-0 pt-(--spacing-xl) pb-(--spacing-2xs)"
      >
        <li
          v-for="(entry, index) in shown"
          :key="index"
          :data-active="index === shown.length - 1 || null"
          class="opacity-45 transition-opacity duration-moderate-02 ease-productive-entrance data-active:opacity-100 motion-reduce:opacity-100 motion-reduce:transition-none"
        >
          <ChatMessage
            key="chat-message-1"
            v-if="entry.kind === 'user'"
            from="user"
          >
            {{ entry.text }}
          </ChatMessage>

          <ChatMessage
            key="chat-message-2"
            v-else-if="entry.kind === 'agent'"
            :author="agent.name"
          >
            <p class="m-0 flex gap-(--spacing-xs)">
              <i
                :class="agent.icon"
                class="mt-[0.2em] shrink-0 text-label-sm leading-none"
                aria-hidden="true"
              />
              <span class="min-w-0">{{ entry.text }}</span>
            </p>
          </ChatMessage>

          <ToolCall
            v-else
            :name="toolName(entry)"
            :title="toolTitle(entry)"
            :status="toolStatus(entry)"
            :open="entry.status !== 'running'"
          >
            <template
              v-if="entry.status !== 'running'"
              #output
            >
              <KeyValueList variant="split">
                <KeyValueList.Item
                  v-for="[term, value] in entry.detail"
                  :key="term"
                  :label="term"
                >
                  {{ value }}
                </KeyValueList.Item>
              </KeyValueList>
            </template>
          </ToolCall>
        </li>
      </TransitionGroup>
    </div>

    <PromptInput
      class="shrink-0"
      :model-value="draft"
      :placeholder="t('consoleMockup.askAgent', { agent: agent.name })"
    />
  </div>
</template>
