<script setup lang="ts">
  import { computed, defineAsyncComponent, onBeforeUnmount, ref, useAttrs } from 'vue'

  import { useAnnouncer } from '../../../composables/use-announcer'
  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import { copyText } from '../../../utils/clipboard'
  import { LazyTooltip } from '../../overlay/tooltip/lib/lazy-tooltip'
  import type { IconButtonSize, IconButtonVariant } from '../icon-button/icon-button.vue'
  import IconButton from '../icon-button/icon-button.vue'

  defineOptions({
    name: 'CopyButton',
    inheritAttrs: false
  })

  export interface CopyButtonProps {
    /** Text copied to the clipboard on activation. */
    value: string
    /** Accessible name while idle. Empty uses the locale catalog (`Copy`). */
    ariaLabel?: string
    /** Accessible name while the copied state is shown. Empty uses the locale catalog (`Copied`). */
    copiedLabel?: string
    /** Visual variant forwarded to `IconButton`. */
    variant?: IconButtonVariant
    /** Size token forwarded to `IconButton`. */
    size?: IconButtonSize
    /** Disables interaction and applies disabled tokens. */
    disabled?: boolean
    /** Why the copy is unavailable. While `disabled`, the button stays focusable and carries this text as its title. */
    disabledReason?: string
    /** Idle glyph; az az-link when the value is a link to a section. The check glyph replaces it after a copy. */
    icon?: string
  }

  const props = withDefaults(defineProps<CopyButtonProps>(), {
    ariaLabel: '',
    copiedLabel: '',
    variant: 'ghost',
    size: 'large',
    disabled: false,
    disabledReason: '',
    icon: 'az az-copy'
  })

  const emit = defineEmits<{
    copy: [event: MouseEvent, value: string]
  }>()

  const attrs = useAttrs()
  const { t } = useTranslate({ copyButton: en.copyButton, common: en.common })
  const { announce } = useAnnouncer()

  const CopyButtonFallback = defineAsyncComponent(() => import('./copy-button-fallback.vue'))

  const rootEl = ref<globalThis.HTMLElement | null>(null)
  const fallbackRequested = ref(false)
  const fallbackOpen = ref(false)

  const copied = ref(false)
  let copiedTimeoutId: ReturnType<typeof setTimeout> | null = null

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'copy-button')

  const icon = computed(() => (copied.value ? 'az az-check' : props.icon))

  const label = computed(() =>
    copied.value ? props.copiedLabel || t('common.copied') : props.ariaLabel || t('common.copy')
  )

  async function onCopy(event: MouseEvent) {
    event.stopPropagation()

    const { value } = props
    if (props.disabled || !value) return

    if (!(await copyText(value))) {
      fallbackRequested.value = true
      fallbackOpen.value = true
      return
    }

    copied.value = true
    announce(label.value)
    emit('copy', event, value)

    if (copiedTimeoutId) {
      clearTimeout(copiedTimeoutId)
    }

    copiedTimeoutId = setTimeout(() => {
      copied.value = false
      copiedTimeoutId = null
    }, 2000)
  }

  onBeforeUnmount(() => {
    if (copiedTimeoutId) {
      clearTimeout(copiedTimeoutId)
    }
  })
</script>

<template>
  <span
    data-slot="copy-button"
    v-bind="$attrs"
    ref="rootEl"
    class="relative inline-flex"
    :data-state="copied ? 'copied' : 'idle'"
    :data-disabled="disabled ? '' : undefined"
    :data-testid="testId"
  >
    <LazyTooltip
      :content="label"
      :disabled="disabled"
      :data-testid="`${testId}__tooltip`"
    >
      <IconButton
        :icon="icon"
        :aria-label="label"
        :variant="variant"
        :size="size"
        :disabled="disabled"
        :disabledReason="disabledReason"
        iconTransition
        @click="onCopy"
      />
    </LazyTooltip>
    <CopyButtonFallback
      v-if="fallbackRequested"
      v-model:open="fallbackOpen"
      :value="value"
      :anchor="rootEl?.querySelector('button') ?? rootEl"
      :test-id="testId"
    />
  </span>
</template>
