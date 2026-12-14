<script setup lang="ts">
  import { computed, ref, useAttrs, useId, watch } from 'vue'

  import { useAnnouncer } from '../../../composables/use-announcer/use-announcer'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import Button from '../../action/button/button.vue'

  defineOptions({
    name: 'Reasoning',
    inheritAttrs: false
  })

  export interface ReasoningProps {
    /** The model is still reasoning: the label reads `Thinking` and shimmers; when it turns false the label shows how long it took. */
    streaming?: boolean
    /** Seconds the reasoning took, when the server reports it. Without it the component measures from `streaming` turning on to turning off. */
    duration?: number
    /** Initial open state when uncontrolled; collapsed is the default in a chat, where the response is the main content. */
    defaultOpen?: boolean
    /** Offers `Skip thinking` while streaming, for a model that can answer before it finishes reasoning. */
    skippable?: boolean
  }

  const props = withDefaults(defineProps<ReasoningProps>(), {
    streaming: false,
    duration: undefined,
    defaultOpen: false,
    skippable: false
  })

  const emit = defineEmits<{
    /** The reader asked for the response now; the owner stops the reasoning and sets `streaming` to false. */
    skip: [event: MouseEvent]
  }>()

  /** Controlled open state. Use with `v-model:open`; while unbound it follows `defaultOpen` and toggles locally. */
  const open = defineModel<boolean>('open', { default: undefined as never })

  defineSlots<{
    /** The reasoning trace: short narration, steps, inline code for identifiers. It stays as it was once thinking ends. */
    default(): unknown
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ reasoning: en.reasoning })
  const { announce } = useAnnouncer()
  const uid = useId()
  const panelId = `${uid}-panel`

  const testId = computed<string>(() => (attrs['data-testid'] as string | undefined) ?? 'reasoning')

  const isOpen = computed<boolean>(() => open.value ?? props.defaultOpen)

  function toggle(): void {
    open.value = !isOpen.value
  }

  const startedAt = ref<number | null>(props.streaming ? Date.now() : null)
  const measured = ref<number | null>(null)

  watch(
    () => props.streaming,
    (now) => {
      if (now) {
        startedAt.value = Date.now()
        measured.value = null
      } else if (startedAt.value !== null) {
        measured.value = Math.max(1, Math.round((Date.now() - startedAt.value) / 1000))
        startedAt.value = null
      }
    }
  )

  const seconds = computed<number | null>(() =>
    props.duration !== undefined ? Math.max(1, Math.round(props.duration)) : measured.value
  )
  const label = computed<string>(() => {
    if (props.streaming) return t('reasoning.thinking')
    if (seconds.value === null) return t('reasoning.thoughtBriefly')
    return t('reasoning.thought', { count: seconds.value })
  })

  watch(label, (text) => {
    if (!props.streaming) announce(text)
  })

  const TRIGGER_CLASS =
    'relative inline-flex min-h-8 w-fit items-center gap-(--spacing-2xs) rounded-(--shape-control) text-body-sm text-(--text-muted) ' +
    'transition-colors duration-fast-02 ease-productive-entrance pointer-coarse:min-h-11 ' +
    'motion-reduce:transition-none hover:text-(--text-default) focus-ring'

  const LABEL_CLASS =
    'data-[streaming]:motion-safe:bg-[linear-gradient(90deg,var(--text-muted)_0%,var(--text-muted)_35%,var(--text-default)_50%,var(--text-muted)_65%,var(--text-muted)_100%)] ' +
    'data-[streaming]:motion-safe:bg-[length:200%_100%] data-[streaming]:motion-safe:bg-clip-text data-[streaming]:motion-safe:text-transparent ' +
    'data-[streaming]:motion-safe:animate-shimmer motion-reduce:animate-none'

  const CHEVRON_CLASS =
    'az az-chevron-right text-body-xs transition-[rotate] duration-fast-02 ease-productive-entrance motion-reduce:transition-none ' +
    'data-[state=open]:rotate-90 rtl:data-[state=open]:-rotate-90'
</script>

<template>
  <div
    v-bind="$attrs"
    :data-testid="testId"
    data-slot="reasoning"
    :data-state="isOpen ? 'open' : 'closed'"
    :data-streaming="streaming || null"
    class="flex w-full flex-col"
  >
    <div class="flex flex-wrap items-center gap-(--spacing-sm)">
      <button
        type="button"
        :aria-expanded="isOpen ? 'true' : 'false'"
        :aria-controls="panelId"
        :data-testid="`${testId}__trigger`"
        :class="TRIGGER_CLASS"
        @click="toggle"
      >
        <span
          class="flex size-4 shrink-0 items-center justify-center"
          aria-hidden="true"
        >
          <i
            :data-state="isOpen ? 'open' : 'closed'"
            :class="CHEVRON_CLASS"
          />
        </span>
        <span
          :data-testid="`${testId}__label`"
          :data-streaming="streaming || null"
          :class="LABEL_CLASS"
          >{{ label }}</span
        >
        <span
          aria-hidden="true"
          data-slot="touch-target"
          class="absolute hidden inset-[min(0rem,calc(50%-22px))] pointer-coarse:block"
        />
      </button>
      <Button
        v-if="skippable && streaming"
        :label="t('reasoning.skip')"
        variant="ghost"
        size="small"
        :data-testid="`${testId}__skip`"
        @click="(event: MouseEvent) => emit('skip', event)"
      />
    </div>
    <Transition
      enter-active-class="
        transition-[grid-template-rows] duration-fast-02 ease-productive-entrance motion-reduce:transition-none *:transition-opacity *:duration-fast-02
        *:ease-productive-entrance *:motion-reduce:transition-none
      "
      enter-from-class="grid-rows-[0fr] *:opacity-0"
      enter-to-class="grid-rows-[1fr] *:opacity-100"
      leave-active-class="
        transition-[grid-template-rows] duration-fast-02 ease-productive-exit motion-reduce:transition-none *:transition-opacity *:duration-fast-02 *:ease-
        productive-exit *:motion-reduce:transition-none
      "
      leave-from-class="grid-rows-[1fr] *:opacity-100"
      leave-to-class="grid-rows-[0fr] *:opacity-0"
    >
      <div
        v-show="isOpen"
        :id="panelId"
        :data-testid="`${testId}__content`"
        class="grid"
      >
        <div class="min-h-0 overflow-hidden">
          <div
            class="mt-(--spacing-2xs) flex flex-col gap-(--spacing-xs) ms-(--spacing-xs) border-s border-(--border-default) ps-(--spacing-md) text-body-sm text-(--text-muted)"
          >
            <slot />
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>
