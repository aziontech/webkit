<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { useTranslate } from '../../../composables/use-translate'
  import * as en from '../../../locales/en'
  import CopyButton from '../../action/copy-button/copy-button.vue'
  import CopyTextValue from '../../content/copy-text/parts/copy-text-value.vue'

  defineOptions({ name: 'CopyCommandSection', inheritAttrs: false })

  export interface CopyCommandSectionProps {
    /** Text on the line, copied as written. */
    value: string
    /** Draws the shell prompt before the text; turn off for a prompt meant for an agent. */
    shell?: boolean
  }

  const props = withDefaults(defineProps<CopyCommandSectionProps>(), { shell: true })

  const attrs = useAttrs()
  const { t } = useTranslate({ copyCommandSection: en.copyCommandSection })

  const testId = computed(
    () => (attrs['data-testid'] as string | undefined) ?? 'copy-command-section'
  )

  const label = computed(() =>
    t(props.shell ? 'copyCommandSection.command' : 'copyCommandSection.prompt')
  )

  const COMMAND_CLASS =
    'min-h-(--height-control-lg) flex-1 text-body-code-sm text-(--text-default) *:px-(--spacing-md)'

  const PROMPT_CLASS =
    'm-0 flex min-h-(--height-control-lg) min-w-0 flex-1 items-center px-(--spacing-md) py-(--spacing-xs) text-start text-body-code-sm whitespace-pre-wrap text-(--text-default) ' +
    'break-words'

  const copyLabel = computed(() =>
    t(props.shell ? 'copyCommandSection.copyCommand' : 'copyCommandSection.copyPrompt')
  )
</script>

<template>
  <div
    v-bind="$attrs"
    :data-testid="testId"
    data-slot="copy-command-section"
    :data-shell="shell || null"
    class="group w-full max-w-(--container-md) min-w-0 data-[shell]:lg:w-(--container-md)"
  >
    <div
      role="group"
      :aria-label="label"
      class="flex items-start rounded-(--shape-control) border border-(--border-input) bg-(--bg-surface)"
    >
      <span
        v-if="shell"
        aria-hidden="true"
        :data-testid="`${testId}__prompt`"
        class="shrink-0 self-stretch border-e border-(--border-input) px-(--spacing-md) text-label-code-sm text-(--text-muted)"
      >
        <span class="flex min-h-(--height-control-lg) items-center">$</span>
      </span>
      <CopyTextValue
        v-if="shell"
        :value="value"
        :data-testid="`${testId}__text`"
        :class="COMMAND_CLASS"
      />
      <p
        v-else
        dir="auto"
        :data-testid="`${testId}__text`"
        :class="PROMPT_CLASS"
      >
        {{ value }}
      </p>
      <CopyButton
        size="large"
        :value="value"
        :aria-label="copyLabel"
        class="shrink-0"
      />
    </div>
  </div>
</template>
