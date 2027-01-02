<script setup lang="ts">
  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import EmptyState from '../../../feedback/empty-state/empty-state.vue'
  import { useCommandContext } from '../composables/use-command-context'
  import CommandClearSearch from './command-clear-search.vue'

  defineOptions({ name: 'CommandNoMatch' })

  const { t } = useTranslate({ command: en.command })
  const ctx = useCommandContext()
</script>

<template>
  <EmptyState
    role="none"
    size="small"
    icon="az az-search"
    :heading-level="3"
    :title="ctx.noMatchText.value"
    :description="t('command.noMatchDescription')"
  >
    <template #actions>
      <CommandClearSearch />
    </template>
  </EmptyState>
</template>
