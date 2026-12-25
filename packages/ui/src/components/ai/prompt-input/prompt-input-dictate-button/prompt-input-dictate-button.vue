<script setup lang="ts">
  import { computed, useAttrs, watch } from 'vue'

  import { useAnnouncer } from '../../../../composables/use-announcer/use-announcer'
  import { useLocale } from '../../../../composables/use-locale/use-locale'
  import * as en from '../../../../locales/en'
  import IconButton from '../../../action/icon-button/icon-button.vue'
  import { usePromptInputContext } from '../composables/use-prompt-input-context'
  import { usePromptInputDictation } from '../composables/use-prompt-input-dictation'

  defineOptions({
    name: 'PromptInputDictateButton',
    inheritAttrs: false
  })

  /** Who turns speech into text: the browser's speech recognition, or the app. */
  export type PromptInputDictateTranscriber = 'browser' | 'app'

  export interface PromptInputDictateButtonProps {
    /** Accessible name while idle. Empty uses the locale catalog (`Dictate`). */
    ariaLabel?: string
    /** Language to listen in, a BCP 47 tag. Empty uses the provider locale. */
    lang?: string
    /** `browser` uses the Web Speech API and hides the control where it is missing; `app` only toggles `listening` and the app writes the text. */
    transcriber?: PromptInputDictateTranscriber
    /** Why dictation is unavailable during a voice conversation. The control then stays focusable and carries this text as its description. */
    disabledReason?: string
  }

  const props = withDefaults(defineProps<PromptInputDictateButtonProps>(), {
    ariaLabel: '',
    lang: '',
    transcriber: 'browser',
    disabledReason: ''
  })

  /** Whether dictation is on. */
  const listening = defineModel<boolean>('listening', { default: false })

  const attrs = useAttrs()
  const { t, locale } = useLocale({ promptInput: en.promptInput })
  const { disabled, voiceActive, getText, setText } = usePromptInputContext()

  const { announce } = useAnnouncer()

  const { supported, start, stop } = usePromptInputDictation({
    lang: () => props.lang || locale.value,
    getText,
    setText,
    onEnd: (reason) => {
      listening.value = false
      announce(
        reason === 'blocked'
          ? t('promptInput.dictationBlocked')
          : reason === 'failed'
            ? t('promptInput.dictationFailed')
            : t('promptInput.dictationEnded')
      )
    }
  })

  const testId = computed<string>(
    () => (attrs['data-testid'] as string | undefined) ?? 'prompt-input-dictate-button'
  )
  const available = computed<boolean>(() => props.transcriber === 'app' || supported.value)

  function begin(): void {
    announce(t('promptInput.listening'))
    if (props.transcriber === 'browser') start()
  }

  function end(): void {
    if (props.transcriber === 'browser') stop()
    else announce(t('promptInput.dictationEnded'))
  }

  watch(listening, (on) => (on ? begin() : end()))
  watch(
    () => disabled.value || voiceActive.value,
    (off) => {
      if (off && listening.value) listening.value = false
    }
  )
</script>

<template>
  <template v-if="available">
    <IconButton
      data-slot="prompt-input-dictate-button"
      v-bind="$attrs"
      :icon="
        voiceActive ? 'az az-microphone-off' : listening ? 'az az-stop-fill' : 'az az-microphone'
      "
      :variant="voiceActive || listening ? 'secondary' : 'ghost'"
      size="medium"
      :aria-label="listening ? t('promptInput.dictateStop') : ariaLabel || t('promptInput.dictate')"
      :disabled="disabled || voiceActive"
      :disabled-reason="disabledReason || undefined"
      :data-testid="testId"
      :data-listening="listening || null"
      @click="listening = !listening"
    />
  </template>
</template>
