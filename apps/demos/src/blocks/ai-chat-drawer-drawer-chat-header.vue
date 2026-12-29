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
      /** The drawer can take the whole screen: false on a phone, where it already does. */
      expandable: boolean
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<ChatDrawerCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{ 'new-chat': [event: MouseEvent] }>()

  /** The chat covers the whole screen; the button switches it. */
  const fullScreen = defineModel<boolean>('fullScreen', { required: true })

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
      <IconButton
        v-if="expandable"
        :icon="fullScreen ? 'az az-minimize' : 'az az-maximize'"
        :aria-label="fullScreen ? copy.exitFullScreen : copy.enterFullScreen"
        variant="ghost"
        size="medium"
        @click="fullScreen = !fullScreen"
      />
    </div>
  </PanelHeader>
</template>
