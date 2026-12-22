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

  /** One coding agent the prompt works with, drawn as a mark after the label. */
  export type CopyPromptButtonAgent = {
    /** Brand name, read by screen readers in the "Works with" description. */
    name: string
    /** Icon-font class of the mark, such as `az az-claude`, or `az-color az-claude` to keep the brand colour; used when `logo` is not set. */
    icon?: string
    /** URL of the agent's mark file, such as the `@aziontech/ui/assets/claude-symbol-color.svg` asset, drawn through `ThirdPartyLogo` in the chip's own ink. */
    logo?: string
  }

  /** Size token, the steps of `Button`. */
  export type CopyPromptButtonSize = 'small' | 'medium' | 'large'

  export interface CopyPromptButtonProps {
    /** The prompt copied to the clipboard on activation. */
    value: string
    /** Visible text and accessible name while idle; empty uses the catalog's `Copy prompt`. */
    label?: string
    /** Visible text announced after a copy; empty uses the catalog's `Copied`. */
    copiedLabel?: string
    /** The agents whose marks follow the label, in order; an empty list draws no marks. */
    agents?: CopyPromptButtonAgent[]
    /** Size token, the steps of `Button`: `large` (40px) beside a large primary action, `medium` (32px) in a console card or toolbar, `small` (28px) in a dense row. */
    size?: CopyPromptButtonSize
    /** Disables the button; `copy` is not emitted. */
    disabled?: boolean
    /** Why the copy is unavailable. While `disabled`, the button stays focusable and carries this text as its title. */
    disabledReason?: string
    /** Shows a dismiss button inside the chip's end edge, on hover and focus; activating it removes the chip from the layout and emits `close`. */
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
    size: 'large',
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
    loadingComponent: () => h('span', { 'aria-hidden': 'true', class: 'inline-block size-3' }),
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
    const { value } = props
    if (props.disabled || !value || typeof globalThis.navigator === 'undefined') return
    if (!(await copyText(value))) {
      fallbackRequested.value = true
      fallbackOpen.value = true
      return
    }
    copied.value = true
    announce(doneLabel.value)
    emit('copy', event, value)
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
    'group/copy-prompt relative isolate inline-flex min-w-0 max-w-full cursor-pointer items-center rounded-(--shape-button) ' +
    'border border-(length:--border-width-default) border-(--secondary-mask) whitespace-nowrap ' +
    'data-[size=large]:h-(--height-control-lg) data-[size=large]:text-button-lg data-[size=medium]:h-(--height-control-md) data-[size=medium]:text-button-md ' +
    'data-[size=small]:h-(--height-control-sm) data-[size=small]:text-button-md ' +
    'focus-ring-offset forced-colors:border-[ButtonBorder] ' +
    'data-[disabled]:cursor-not-allowed data-[disabled]:border-transparent data-[disabled]:bg-(--bg-disabled)'

  const GLOW_CLASS =
    'absolute top-1/2 left-1/2 aspect-square w-[150%] -translate-1/2 animate-spin-settle motion-reduce:animate-none ' +
    '[background:linear-gradient(90deg,var(--text-default),var(--brand-blue),var(--primary))] [filter:blur(12px)]'

  const FILL_CLASS =
    'absolute inset-px rounded-[inherit] transition-opacity duration-moderate-02 ease-productive-entrance motion-reduce:transition-none ' +
    'group-hover/copy-prompt:opacity-75'

  const PRESS_CLASS =
    'absolute inset-0 rounded-[inherit] bg-(--bg-hover) opacity-0 transition-opacity duration-fast-02 ease-productive-entrance ' +
    'motion-reduce:transition-none group-active/copy-prompt:opacity-100'

  const CONTENT_CLASS =
    'relative z-1 grid h-full w-full min-w-0 items-center text-(--text-default) group-data-[disabled]/copy-prompt:text-(--text-disabled) ' +
    'group-data-[size=large]/copy-prompt:px-(--spacing-md) group-data-[size=medium]/copy-prompt:px-(--spacing-sm) group-data-[size=small]/copy-prompt:px-(--spacing-xs) ' +
    'group-data-[closable]/copy-prompt:pe-9 ' +
    'transition-transform duration-fast-02 ease-productive-entrance motion-reduce:transition-none ' +
    'group-not-data-[disabled]/copy-prompt:group-active/copy-prompt:scale-97 ' +
    'motion-reduce:group-not-data-[disabled]/copy-prompt:group-active/copy-prompt:scale-100'

  const STATE_CLASS =
    'inline-flex pointer-events-none min-w-0 items-center justify-center gap-(--spacing-xs) opacity-0 blur-xs [grid-area:1/1] group-data-[size=large]/copy-prompt:sm:gap-(--spacing-sm) ' +
    'transition duration-moderate-01 ease-productive-exit motion-reduce:transition-none '

  const IDLE_CLASS =
    STATE_CLASS +
    'group-data-[state=copied]/copy-prompt:-translate-y-1 ' +
    'group-data-[state=idle]/copy-prompt:opacity-100 group-data-[state=idle]/copy-prompt:blur-none ' +
    'group-data-[state=idle]/copy-prompt:duration-moderate-02 group-data-[state=idle]/copy-prompt:ease-productive-entrance'

  const COPIED_CLASS =
    STATE_CLASS +
    'group-data-[state=idle]/copy-prompt:translate-y-1 ' +
    'group-data-[state=copied]/copy-prompt:opacity-100 group-data-[state=copied]/copy-prompt:blur-none ' +
    'group-data-[state=copied]/copy-prompt:duration-moderate-02 group-data-[state=copied]/copy-prompt:ease-productive-entrance'

  const CHECK_CLASS =
    'az az-check shrink-0 text-body-sm scale-50 transition-transform duration-moderate-02 ease-expressive-entrance ' +
    'motion-reduce:transition-none group-data-[state=copied]/copy-prompt:scale-100'

  const CLOSE_CLASS =
    'absolute inset-y-0 end-(--spacing-xs) z-1 flex items-center opacity-0 transition-opacity duration-fast-02 ease-productive-entrance motion-reduce:transition-none ' +
    'group-hover/copy-prompt-frame:opacity-100 group-focus-within/copy-prompt-frame:opacity-100 pointer-coarse:opacity-100'
</script>

<template>
  <span
    v-if="open"
    ref="frameEl"
    :data-testid="`${testId}__frame`"
    class="group/copy-prompt-frame relative inline-flex max-w-full items-center"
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
        :data-size="size"
        :data-state="copied ? 'copied' : 'idle'"
        :data-disabled="disabled ? '' : undefined"
        :data-closable="closable || undefined"
        :disabled="disabled && !reasoned"
        :aria-disabled="reasoned || undefined"
        :title="reasoned ? disabledReason : undefined"
        :aria-describedby="worksWith ? describedBy : undefined"
        :class="BUTTON_CLASS"
        @click="onClick"
      >
        <span
          v-if="!disabled"
          aria-hidden="true"
          data-theme="dark"
          :data-testid="`${testId}__glow`"
          class="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
        >
          <span :class="GLOW_CLASS" />
          <span
            :class="FILL_CLASS"
            class="[background-image:linear-gradient(120deg,var(--color-brand-accent-900)_17%,var(--color-brand-accent-100)_53%,var(--color-brand-accent-600)_96%)]"
          />
          <span
            :class="FILL_CLASS"
            class="bg-(--bg-backdrop)"
          />
          <span :class="PRESS_CLASS" />
        </span>
        <span
          :data-theme="layerTheme"
          :class="CONTENT_CLASS"
        >
          <span
            :data-testid="`${testId}__label`"
            :aria-hidden="copied || undefined"
            :class="IDLE_CLASS"
          >
            <span class="truncate">{{ idleLabel }}</span>
            <span
              v-if="agents.length"
              aria-hidden="true"
              :data-testid="`${testId}__agents`"
              class="flex shrink-0 items-center gap-(--spacing-2xs) group-data-[size=large]/copy-prompt:sm:gap-(--spacing-xs)"
            >
              <span
                v-for="agent in agents"
                :key="agent.name"
                :data-agent="agent.name"
                class="flex size-4 shrink-0 items-center justify-center group-data-[size=large]/copy-prompt:size-5"
              >
                <ThirdPartyLogo
                  v-if="agent.logo"
                  :name="agent.name"
                  :src="agent.logo"
                  variant="current"
                  decorative
                  class="size-full"
                />
                <i
                  v-else
                  :class="agent.icon"
                  class="text-label-md leading-none group-data-[size=large]/copy-prompt:text-label-lg"
                />
              </span>
            </span>
          </span>
          <span
            :aria-hidden="copied ? undefined : 'true'"
            :class="COPIED_CLASS"
          >
            <i
              :class="CHECK_CLASS"
              aria-hidden="true"
            />
            <span class="truncate">{{ doneLabel }}</span>
          </span>
        </span>
        <span
          aria-hidden="true"
          data-slot="touch-target"
          class="absolute inset-x-0 inset-y-[min(0rem,calc(50%-22px))] hidden pointer-coarse:block"
        />
      </button>
    </Tooltip>
    <span
      v-if="closable"
      :data-theme="layerTheme"
      :class="CLOSE_CLASS"
    >
      <Tooltip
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
    </span>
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
