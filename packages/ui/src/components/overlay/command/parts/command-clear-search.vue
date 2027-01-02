<script setup lang="ts">
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import Button from '../../../action/button/button.vue'
  import { useCommandContext } from '../composables/use-command-context'

  defineOptions({ name: 'CommandClearSearch' })

  const { t } = useTranslate({ command: en.command })
  const ctx = useCommandContext()

  function onClick(event: MouseEvent) {
    const target = event.currentTarget
    const dialog = target instanceof globalThis.Element ? target.closest('[role="dialog"]') : null
    ctx.setQuery('')
    dialog?.querySelector<globalThis.HTMLInputElement>('[data-slot="command-input"] input')?.focus()
  }
</script>

<template>
  <Button
    variant="secondary"
    size="small"
    :label="t('command.clearSearch')"
    :data-testid="`${ctx.testId}__clear-search`"
    @click="onClick"
  />
</template>
