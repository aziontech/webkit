<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import { useCommandContext } from '../composables/use-command-context'
  import CommandDataItems from '../parts/command-data-items.vue'

  defineOptions({
    name: 'CommandList',
    inheritAttrs: false
  })

  defineSlots<{
    default(): unknown
  }>()

  const attrs = useAttrs()
  const ctx = useCommandContext()
  const { t } = useTranslate({ command: en.command })

  const testId = computed(() => (attrs['data-testid'] as string | undefined) ?? 'command-list')
</script>

<template>
  <div
    v-bind="attrs"
    :id="ctx.listId"
    :role="ctx.hasVisibleItems.value ? 'listbox' : undefined"
    :aria-label="ctx.hasVisibleItems.value ? t('command.title') : undefined"
    :aria-busy="ctx.busy.value || undefined"
    :data-testid="testId"
    data-slot="command-list"
    :data-ranked="ctx.ranking.value || undefined"
    class="data-[ranked]:flex data-[ranked]:flex-col max-h-[24rem] overflow-y-auto px-(--spacing-2xs) py-(--spacing-xs)"
  >
    <slot>
      <CommandDataItems />
    </slot>
  </div>
</template>
