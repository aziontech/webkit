<script setup lang="ts">
  import DrawerTitle from '@aziontech/ui/drawer-title'
  import IconButton from '@aziontech/ui/icon-button'
  import PanelHeader from '@aziontech/ui/panel-header'
  import Tag from '@aziontech/ui/tag'
  import { computed } from 'vue'

  import { CHAT_DRAWER_COPY, type ChatDrawerCopy } from './ai-chat-drawer.chat-drawer-copy'

  const props = withDefaults(
    defineProps<{
      empty: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<ChatDrawerCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{ 'new-chat': [event: MouseEvent] }>()

  const copy = computed<ChatDrawerCopy>(() => ({ ...CHAT_DRAWER_COPY, ...props.labels }))
</script>

<template>
  <PanelHeader class="w-full">
    <div class="flex min-w-0 items-center gap-(--spacing-xs)">
      <DrawerTitle>{{ copy.heading }}</DrawerTitle>
      <Tag
        :label="copy.preview"
        severity="info"
        size="small"
      />
    </div>
    <div class="flex items-center gap-(--spacing-2xs)">
      <IconButton
        icon="az az-square-pen"
        :aria-label="copy.newChat"
        variant="ghost"
        size="medium"
        :disabled="empty"
        @click="emit('new-chat', $event)"
      />
    </div>
  </PanelHeader>
</template>
