<script setup lang="ts">
  import { computed, useAttrs } from 'vue'

  import { useTranslate } from '../../../../composables/use-translate'
  import * as en from '../../../../locales/en'
  import CommandGroup from '../command-group/command-group.vue'
  import CommandItem from '../command-item/command-item.vue'
  import { useCommandContext } from '../composables/use-command-context'
  import { commandSections } from '../lib/command-sections'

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

  const sections = computed(() => commandSections(ctx.items.value))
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
      <template
        v-for="section in sections"
        :key="section.key"
      >
        <CommandGroup
          v-if="section.group !== null"
          :label="section.group"
        >
          <CommandItem
            v-for="item in section.items"
            :key="item.value"
            :value="item.value"
            :keywords="item.keywords"
            :disabled="item.disabled"
            :disabled-reason="item.disabledReason"
            :shortcut="item.shortcut"
            >{{ item.label || item.value }}</CommandItem
          >
        </CommandGroup>
        <template v-else>
          <CommandItem
            v-for="item in section.items"
            :key="item.value"
            :value="item.value"
            :keywords="item.keywords"
            :disabled="item.disabled"
            :disabled-reason="item.disabledReason"
            :shortcut="item.shortcut"
            >{{ item.label || item.value }}</CommandItem
          >
        </template>
      </template>
    </slot>
  </div>
</template>
