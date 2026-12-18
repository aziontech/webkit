<script setup lang="ts">
  import {
    computed,
    defineAsyncComponent,
    h,
    nextTick,
    onBeforeUnmount,
    ref,
    useAttrs,
    useId
  } from 'vue'

  import { useAnnouncer } from '../../../composables/use-announcer'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import { copyText } from '../../../utils/clipboard'
  import { placeOf, tabbableNearPlace } from '../../../utils/tabbable'
  import Tooltip from '../../overlay/tooltip/tooltip.vue'

  defineOptions({ name: 'CopyPromptButton', inheritAttrs: false })

  /** One coding agent the prompt works with, drawn as a single-colour mark after the label. */
  export type CopyPromptButtonAgent = {
    /** Brand name, read by screen readers in the "Works with" description. */
    name: string
    /** Icon-font class of the single-colour mark, such as `az az-claude`; used when `logo` is not set. */
    icon?: string
    /** URL of the agent's mark file, such as the `@aziontech/ui/assets/claude-symbol-color.svg` asset, drawn through `ThirdPartyLogo` in the chip's own ink. */
    logo?: string
  }

  export interface CopyPromptButtonProps {
    /** The prompt copied to the clipboard on activation. */
    value: string
    /** Visible text and accessible name while idle; empty uses the catalog's `Copy prompt`. */
    label?: string
    /** Visible text announced after a copy; empty uses the catalog's `Copied`. */
    copiedLabel?: string
    /** The agents whose marks follow the label, in order; an empty list draws no marks. */
    agents?: CopyPromptButtonAgent[]
    /** Disables the button; `copy` is not emitted. */
    disabled?: boolean
    /** Why the copy is unavailable. While `disabled`, the button stays focusable and carries this text as its title. */
    disabledReason?: string
    /** Shows a dismiss button beside the chip; activating it removes both from the layout and emits `close`. */
    closable?: boolean
  }

  const props = withDefaults(defineProps<CopyPromptButtonProps>(), {
    label: '',
    copiedLabel: '',
    agents: () => [
      { name: 'Claude', icon: 'az az-claude' },
      { name: 'ChatGPT', icon: 'az az-openai' },
      { name: 'Gemini', icon: 'az az-gemini' },
      { name: 'Cursor', icon: 'az az-cursor' }
    ],
    disabled: false,
    disabledReason: '',
    closable: false
  })

  const emit = defineEmits<{
    copy: [event: MouseEvent, value: string]
    close: [event: MouseEvent]
  }>()

  /** Whether the chip is shown (v-model:open). The dismiss button sets it to false; bind it to persist or restore the dismissal. */
  const open = defineModel<boolean>('open', { default: true })

  const attrs = useAttrs()
  const { t, locale } = useTranslate({ copyPromptButton: en.copyPromptButton })
  const { announce } = useAnnouncer()

  const CopyButtonFallback = defineAsyncComponent(
    () => import('../copy-button/copy-button-fallback.vue')
  )
  const ThirdPartyLogo = defineAsyncComponent({
    loader: () => import('../../content/third-party-logo/third-party-logo.vue'),
    loadingComponent: () => h('span', { 'aria-hidden': 'true', class: 'inline-block size-5' }),
    delay: 0
  })
  const IconButton = defineAsyncComponent({
    loader: () => import('../icon-button/icon-button.vue'),
    loadingComponent: () => h('span', { 'aria-hidden': 'true', class: 'inline-block size-7' }),
    delay: 0
  })

  const testId = computed(
    () => (attrs['data-testid'] as string | undefined) ?? 'copy-prompt-button'
  )
  const describedBy = useId()

  const idleLabel = computed(() => props.label || t('copyPromptButton.label'))
  const doneLabel = computed(() => props.copiedLabel || t('copyPromptButton.copied'))
  const worksWith = computed(() =>
    props.agents.length
      ? t('copyPromptButton.worksWith', {
          agents: new Intl.ListFormat(locale.value, { type: 'conjunction' }).format(
            props.agents.map((agent) => agent.name)
          )
        })
      : ''
  )

  const rootEl = ref<globalThis.HTMLButtonElement | null>(null)
  const copied = ref(false)
  const fallbackRequested = ref(false)
  const fallbackOpen = ref(false)
  let resetTimer: ReturnType<typeof setTimeout> | null = null

  async function onClick(event: MouseEvent) {
    if (props.disabled || !props.value || typeof globalThis.navigator === 'undefined') return
    if (!(await copyText(props.value))) {
      fallbackRequested.value = true
      fallbackOpen.value = true
      return
    }
    copied.value = true
    announce(doneLabel.value)
    emit('copy', event, props.value)
    if (resetTimer) clearTimeout(resetTimer)
    resetTimer = setTimeout(() => {
      copied.value = false
      resetTimer = null
    }, 2000)
  }

  const reasoned = computed(() => props.disabled && !!props.disabledReason)
  const layerTheme = computed(() => (props.disabled ? undefined : 'dark'))

  const frameEl = ref<HTMLElement | null>(null)

  async function onClose(event: MouseEvent) {
    const frame = frameEl.value
    const place = frame?.contains(document.activeElement) ? placeOf(frame) : null
    open.value = false
    emit('close', event)
    if (!place) return
    await nextTick()
    const nearest = tabbableNearPlace(place)
    if (nearest) {
      nearest.focus()
      return
    }
    const container = place.startContainer
    if (!(container instanceof HTMLElement)) return
    if (!container.hasAttribute('tabindex')) container.setAttribute('tabindex', '-1')
    container.focus()
  }

  onBeforeUnmount(() => {
    if (resetTimer) clearTimeout(resetTimer)
  })

  const BUTTON_CLASS =
    'group/copy-prompt relative isolate inline-flex h-10 min-w-0 max-w-full cursor-pointer items-center overflow-hidden rounded-(--shape-button) border ' +
    'border-(length:--border-width-default) border-(--secondary-mask) p-px text-button-lg whitespace-nowrap transition-colors duration-fast-02 ease-productive-entrance ' +
    'focus-ring-offset data-[disabled]:cursor-not-allowed ' +
    'data-[disabled]:border-transparent data-[disabled]:bg-(--bg-disabled) motion-reduce:transition-none pointer-coarse:min-h-11 forced-colors:border-[ButtonBorder]'

  const BORDER_SWEEP_CLASS =
    'pointer-events-none absolute inset-0 animate-spin-settle ' +
    '[background:linear-gradient(90deg,var(--text-default),var(--brand-blue),var(--primary))] [filter:blur(12px)] ' +
    'motion-reduce:animate-none group-data-[disabled]/copy-prompt:hidden'

  const GRADIENT_FILL_CLASS =
    'pointer-events-none absolute inset-px rounded-[inherit] ' +
    '[background-image:linear-gradient(120deg,var(--color-brand-accent-900)_17%,var(--color-brand-accent-100)_53%,var(--color-brand-accent-600)_96%)] transition-opacity duration-moderate-02 ' +
    'ease-productive-entrance motion-reduce:transition-none group-enabled/copy-prompt:group-hover/copy-prompt:opacity-25 group-data-[disabled]/copy-prompt:hidden'

  const BACKDROP_FILL_CLASS =
    'pointer-events-none absolute inset-px rounded-[inherit] bg-(--bg-backdrop) transition-opacity duration-moderate-02 ease-productive-entrance ' +
    'motion-reduce:transition-none group-enabled/copy-prompt:group-hover/copy-prompt:opacity-25 group-data-[disabled]/copy-prompt:hidden'

  const CONTENT_CLASS =
    'relative z-1 inline-flex h-full w-full min-w-0 items-center gap-(--spacing-xs) ps-(--spacing-md) pe-(--spacing-sm) text-(--text-default) ' +
    'sm:gap-(--spacing-sm) group-data-[disabled]/copy-prompt:text-(--text-disabled)'
</script>

<template>
  <span
    v-if="open"
    ref="frameEl"
    :data-testid="`${testId}__frame`"
    class="inline-flex max-w-full items-center gap-(--spacing-2xs)"
  >
    <Tooltip
      :content="t('copyPromptButton.tooltip')"
      side="top"
      :data-testid="`${testId}__tooltip`"
      class="min-w-0 max-w-full shrink!"
    >
      <button
        data-slot="copy-prompt-button"
        ref="rootEl"
        type="button"
        v-bind="$attrs"
        :data-testid="testId"
        :data-state="copied ? 'copied' : 'idle'"
        :data-disabled="disabled ? '' : undefined"
        :disabled="disabled && !reasoned"
        :aria-disabled="reasoned || undefined"
        :title="reasoned ? disabledReason : undefined"
        :aria-describedby="worksWith ? describedBy : undefined"
        :class="BUTTON_CLASS"
        @click="onClick"
      >
        <span
          aria-hidden="true"
          :data-theme="layerTheme"
          :class="BORDER_SWEEP_CLASS"
        />
        <span
          aria-hidden="true"
          :data-theme="layerTheme"
          :class="GRADIENT_FILL_CLASS"
        />
        <span
          aria-hidden="true"
          :data-theme="layerTheme"
          :class="BACKDROP_FILL_CLASS"
        />
        <span
          :data-theme="layerTheme"
          :class="CONTENT_CLASS"
        >
          <span class="grid min-w-0">
            <span
              :data-testid="`${testId}__label`"
              :aria-hidden="copied || undefined"
              class="truncate [grid-area:1/1] group-data-[state=copied]/copy-prompt:invisible"
              >{{ idleLabel }}</span
            >
            <span
              :aria-hidden="copied ? undefined : 'true'"
              class="invisible inline-flex items-center gap-(--spacing-2xs) [grid-area:1/1] group-data-[state=copied]/copy-prompt:visible"
            >
              <i
                class="az az-check text-body-sm"
                aria-hidden="true"
              />{{ doneLabel }}</span
            >
          </span>
          <span
            v-if="agents.length"
            aria-hidden="true"
            :data-testid="`${testId}__agents`"
            class="inline-flex shrink-0 items-center gap-(--spacing-2xs) sm:gap-(--spacing-xs)"
          >
            <template
              v-for="agent in agents"
              :key="agent.name"
            >
              <ThirdPartyLogo
                v-if="agent.logo"
                :name="agent.name"
                :src="agent.logo"
                variant="current"
                decorative
                :data-agent="agent.name"
                class="size-5"
              />
              <i
                v-else
                :class="agent.icon"
                class="text-label-lg leading-none"
                :data-agent="agent.name"
              />
            </template>
          </span>
        </span>
      </button>
    </Tooltip>
    <Tooltip
      v-if="closable"
      :content="t('copyPromptButton.dismiss')"
      side="top"
    >
      <IconButton
        icon="az az-x"
        variant="ghost"
        size="small"
        :aria-label="t('copyPromptButton.dismiss')"
        :data-testid="`${testId}__close`"
        @click="onClose"
      />
    </Tooltip>
    <span
      v-if="worksWith"
      :id="describedBy"
      class="sr-only"
      >{{ worksWith }}</span
    >
    <CopyButtonFallback
      v-if="fallbackRequested"
      v-model:open="fallbackOpen"
      :value="value"
      :anchor="rootEl"
      :test-id="testId"
    />
  </span>
</template>
