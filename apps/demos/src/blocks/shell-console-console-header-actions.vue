<script setup lang="ts">
  import Button from '@aziontech/ui/button'
  import DropdownMenu from '@aziontech/ui/dropdown-menu'
  import HighlightButton from '@aziontech/ui/highlight-button'
  import IconButton from '@aziontech/ui/icon-button'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import { CONSOLE_COPY, type ConsoleCopy } from './shell-console.console-copy'
  import type { ShellConsoleCreateItem } from './shell-console.vue'

  const props = withDefaults(
    defineProps<{
      /** Icon-only controls with tooltips, for a compact header. */
      compact?: boolean
      /** Where Create links when it has no menu; empty keeps it a button that only emits `create`. */
      createHref?: string
      /** Where Agent links; empty leaves Agent out. */
      agentHref?: string
      /** Agent opens and closes the assistant beside the page while the header is not compact. */
      agentPanel?: boolean
      /** Entries of the Create menu; empty keeps Create a single link. */
      createItems?: ShellConsoleCreateItem[]
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<ConsoleCopy>
    }>(),
    {
      compact: false,
      createHref: '/create',
      agentHref: '/assistant',
      agentPanel: false,
      createItems: () => [],
      labels: () => ({})
    }
  )

  const emit = defineEmits<{
    create: [event: MouseEvent | KeyboardEvent]
    'create-select': [event: MouseEvent | KeyboardEvent, value: string]
  }>()

  const agentOpen = defineModel<boolean>('agentOpen', { default: false })

  const copy = computed<ConsoleCopy>(() => ({ ...CONSOLE_COPY, ...props.labels }))
  const hasMenu = computed(() => props.createItems.length > 0)
</script>

<template>
  <DropdownMenu
    v-if="hasMenu"
    @select="(event, value) => emit('create-select', event, String(value))"
  >
    <DropdownMenu.Trigger>
      <IconButton
        v-if="compact"
        icon="az az-circle-plus"
        variant="primary"
        size="medium"
        :aria-label="copy.create"
      />
      <Button
        v-else
        :label="copy.create"
        variant="primary"
        size="medium"
        icon="az az-circle-plus"
      />
    </DropdownMenu.Trigger>
    <DropdownMenu.Item
      v-for="item in createItems"
      :key="item.value"
      :value="item.value"
      :label="item.label"
      :href="item.href || undefined"
    >
      <template
        v-if="item.icon"
        #leading
      >
        <i
          :class="item.icon"
          aria-hidden="true"
        />
      </template>
    </DropdownMenu.Item>
  </DropdownMenu>
  <template v-else-if="compact">
    <Tooltip
      :content="copy.create"
      side="bottom"
    >
      <IconButton
        icon="az az-circle-plus"
        variant="primary"
        size="medium"
        :aria-label="copy.create"
        :href="createHref || undefined"
        @click="(event: MouseEvent) => emit('create', event)"
      />
    </Tooltip>
  </template>
  <Button
    v-else
    :label="copy.create"
    variant="primary"
    size="medium"
    icon="az az-circle-plus"
    :href="createHref || undefined"
    @click="(event: MouseEvent) => emit('create', event)"
  />

  <template v-if="agentHref">
    <Tooltip
      v-if="compact"
      :content="copy.agent"
      side="bottom"
    >
      <IconButton
        icon="az az-ask-azion"
        variant="outline"
        size="medium"
        :aria-label="copy.agent"
        :href="agentHref"
      />
    </Tooltip>
    <HighlightButton
      key="highlight-button-1"
      v-else-if="agentPanel"
      :label="copy.agent"
      size="medium"
      icon="az az-ask-azion"
      :aria-expanded="agentOpen"
      @click="agentOpen = !agentOpen"
    />
    <HighlightButton
      key="highlight-button-2"
      v-else
      :label="copy.agent"
      size="medium"
      icon="az az-ask-azion"
      :href="agentHref"
    />
  </template>
</template>
