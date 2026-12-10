<script setup lang="ts">
  import DropdownMenuGroup from '@aziontech/ui/dropdown-menu-group'
  import DropdownMenuItem from '@aziontech/ui/dropdown-menu-item'
  import DropdownMenu from '@aziontech/ui/dropdown-menu-root'
  import DropdownMenuTrigger from '@aziontech/ui/dropdown-menu-trigger'
  import IconButton from '@aziontech/ui/icon-button'
  import Tooltip from '@aziontech/ui/tooltip'
  import { computed } from 'vue'

  import { AI_CHAT_COPY, type AiChatCopy } from '../lib/ai-chat-copy'
  import type { AiChatThread } from '../sample'

  const props = withDefaults(
    defineProps<{
      thread: AiChatThread
      /** Copy that replaces the English defaults, key by key. */
      labels?: Partial<AiChatCopy>
    }>(),
    { labels: () => ({}) }
  )

  const emit = defineEmits<{
    snooze: [event: MouseEvent | KeyboardEvent, id: string]
    settle: [event: MouseEvent | KeyboardEvent, id: string]
    discard: [event: MouseEvent | KeyboardEvent, id: string]
  }>()

  const copy = computed<AiChatCopy>(() => ({ ...AI_CHAT_COPY, ...props.labels }))

  function onSelect(event: MouseEvent | KeyboardEvent, value: string | number) {
    if (value === 'snooze') emit('snooze', event, props.thread.id)
    else if (value === 'settle') emit('settle', event, props.thread.id)
    else if (value === 'discard') emit('discard', event, props.thread.id)
  }
</script>

<template>
  <span class="flex items-center gap-0.5 pointer-coarse:hidden">
    <Tooltip
      v-if="thread.draft"
      key="discard"
      :content="copy.discardDraft"
    >
      <IconButton
        icon="az az-x"
        :aria-label="copy.discardDraft"
        variant="ghost"
        size="small"
        @click="emit('discard', $event, thread.id)"
      />
    </Tooltip>
    <Tooltip
      key="snooze"
      :content="thread.snoozed ? copy.unsnooze : copy.snooze"
    >
      <IconButton
        icon="az az-clock"
        :aria-label="thread.snoozed ? copy.unsnoozeThread : copy.snoozeThread"
        variant="ghost"
        size="small"
        @click="emit('snooze', $event, thread.id)"
      />
    </Tooltip>
    <Tooltip
      key="settle"
      :content="thread.settled ? copy.reopen : copy.settle"
    >
      <IconButton
        icon="az az-check"
        :aria-label="thread.settled ? copy.reopenThread : copy.settleThread"
        variant="ghost"
        size="small"
        @click="emit('settle', $event, thread.id)"
      />
    </Tooltip>
  </span>
  <span class="hidden pointer-coarse:flex">
    <DropdownMenu
      side="bottom"
      align="end"
      data-testid="ai-chat-history-actions__menu"
      @select="onSelect"
    >
      <DropdownMenuTrigger>
        <IconButton
          icon="az az-ellipsis"
          :aria-label="copy.threadActions"
          variant="ghost"
          size="small"
        />
      </DropdownMenuTrigger>
      <DropdownMenuGroup>
        <DropdownMenuItem
          value="snooze"
          :label="thread.snoozed ? copy.unsnooze : copy.snooze"
        />
        <DropdownMenuItem
          value="settle"
          :label="thread.settled ? copy.reopen : copy.settle"
        />
      </DropdownMenuGroup>
      <DropdownMenuGroup v-if="thread.draft">
        <DropdownMenuItem
          value="discard"
          severity="danger"
          :label="copy.discardDraft"
        />
      </DropdownMenuGroup>
    </DropdownMenu>
  </span>
</template>
